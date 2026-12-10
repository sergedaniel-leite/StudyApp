import unittest

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.db import Base
from app.models import Attempt, Chapter, Exercise, Lesson, Subject, User
from app.proportionnalite_3e_patch import TITLE, apply_proportionnalite_3e_patch
from app.main import exercise_detail, exercise_solution, install_default_content_packs, public_chapter, public_exercises
from app.public_seo import document_context
from app.seed import seed


class ProportionnaliteRevisionTest(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://")
        Base.metadata.create_all(self.engine)
        self.db = Session(self.engine)
        self.addCleanup(self.db.close)
        seed(self.db)
        # Production-like baseline: first install just the pre-revision packs.
        from unittest.mock import patch
        with patch("app.proportionnalite_3e_patch.apply_proportionnalite_3e_patch", return_value={}):
            install_default_content_packs(self.db)
        from app.v10_hints import upgrade_existing_hints
        upgrade_existing_hints(self.db)
        self.chapter = self.db.query(Chapter).join(Subject).filter(
            Chapter.level == "3e", Chapter.title == TITLE, Subject.slug == "mathematiques"
        ).one()

    def exercises(self):
        return self.db.query(Exercise).filter_by(chapter_id=self.chapter.id).order_by(Exercise.order_index).all()

    def test_revision_and_student_progress(self):
        baseline = self.exercises()
        old_ids = [row.id for row in baseline]
        old_answers = [row.correct_answer for row in baseline]
        user = self.db.query(User).first()
        self.db.add(Attempt(user_id=user.id, exercise_id=baseline[7].id, attempt_number=1, answer="100", is_correct=True))
        self.db.commit()
        self.assertEqual(apply_proportionnalite_3e_patch(self.db)["status"], "applied")
        self.assertEqual(apply_proportionnalite_3e_patch(self.db)["status"], "already_applied")
        rows = self.exercises()
        self.assertEqual(len(rows), 21)
        self.assertEqual(rows[7].id, old_ids[7])
        self.assertEqual([self.db.get(Exercise, i).correct_answer for i in old_ids], old_answers)
        self.assertEqual(len(public_chapter(self.chapter.id, self.db)["lessons"]), 7)
        public = public_exercises(self.chapter.id, self.db)["exercises"]
        self.assertEqual(len(public), 5)
        self.assertEqual(public[2]["options"], ["Oui", "Non"])
        self.assertIn("Part =", public[0]["course_reminder"])
        self.assertEqual(len(public[0]["steps"]), 3)
        html = document_context(f"/decouvrir/exercices/{self.chapter.id}", self.db)["content"]
        self.assertIn("Rappel de cours", html)
        self.assertNotIn("Voir un indice", html)
        detail = exercise_detail(rows[7].id, self.db, user)
        self.assertTrue(detail["last_attempt"]["is_correct"])
        self.assertEqual(detail["sequence_number"], 8)
        self.assertIn("80 × 1,25 = 100", exercise_solution(self.db, rows[7])["steps"][1])

    def test_manual_edit_is_preserved(self):
        lesson = self.db.query(Lesson).filter_by(chapter_id=self.chapter.id).first()
        lesson.body += "\nAjout manuel."
        self.db.commit()
        self.assertEqual(apply_proportionnalite_3e_patch(self.db)["status"], "lesson_edits_preserved")
        self.assertEqual(len(self.exercises()), 12)


if __name__ == "__main__":
    unittest.main()
