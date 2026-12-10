import unittest
from unittest.mock import patch

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.db import Base
from app.main import install_default_content_packs, public_chapter, public_exercises
from app.models import Attempt, Chapter, Exercise, Subject, User
from app.physique_chimie_3e import apply_pc3e_exercises, chapter_specs
from app.public_seo import document_context
from app.seed import seed


class Pc3eRevisionTest(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://")
        Base.metadata.create_all(self.engine)
        self.db = Session(self.engine)
        self.addCleanup(self.db.close)
        seed(self.db)
        with patch("app.physique_chimie_3e.apply_pc3e_exercises", return_value=[]):
            install_default_content_packs(self.db)

    def test_scoped_update_preserves_results_and_shows_diverse_public_sample(self):
        db = self.db
        atoms = db.query(Chapter).join(Subject).filter(
            Chapter.level == "3e", Chapter.title == "Atomes, ions et molécules", Subject.slug == "physique-chimie"
        ).one()
        original = db.query(Exercise).filter_by(chapter_id=atoms.id).order_by(Exercise.order_index).all()
        before = {row.id: row.correct_answer for row in original}
        unchanged = original[-1]
        unchanged.correction = "Corrigé personnalisé existant."
        user = db.query(User).first()
        db.add(Attempt(user_id=user.id, exercise_id=original[0].id, attempt_number=1,
                       answer=original[0].correct_answer, is_correct=True))
        db.commit()

        self.assertEqual(len(chapter_specs()), 10)
        results = apply_pc3e_exercises(db)
        self.assertEqual(len(results), 10)
        self.assertEqual(apply_pc3e_exercises(db), [])
        self.assertEqual({idx: db.get(Exercise, idx).correct_answer for idx in before}, before)
        self.assertEqual(db.get(Exercise, unchanged.id).correction, "Corrigé personnalisé existant.")
        self.assertTrue(db.query(Attempt).filter_by(exercise_id=original[0].id).first().is_correct)
        public = public_exercises(atoms.id, db)
        self.assertEqual(len(public["exercises"]), 5)
        self.assertEqual(public["exercise_count"], len(original) + len(chapter_specs()[atoms.title]["new_exercises"]))
        self.assertNotIn(public["exercises"][-1]["id"], before)
        self.assertIn("course_reminder", public["exercises"][-1])
        self.assertGreaterEqual(len(public["exercises"][-1]["steps"]), 2)
        self.assertIn("Rappel de cours", document_context(f"/decouvrir/exercices/{atoms.id}", db)["content"])
        self.assertEqual(len(public_chapter(atoms.id, db)["lessons"]), 3)


if __name__ == "__main__":
    unittest.main()
