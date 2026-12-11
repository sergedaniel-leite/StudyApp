import unittest
from unittest.mock import patch

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.db import Base
from app.main import AnswerIn, answer_exercise, install_default_content_packs, public_chapter, public_exercises
from app.models import Chapter, Exercise, Lesson, Subject, User
from app.physique_chimie_lycee_revision import PREFIX, exercise_specs, install_lycee_exercises, lesson_specs
from app.public_seo import document_context
from app.seed import seed


class PcLyceeRevisionTest(unittest.TestCase):
    def setUp(self):
        engine = create_engine("sqlite://")
        Base.metadata.create_all(engine)
        self.db = Session(engine)
        self.addCleanup(self.db.close)
        seed(self.db)
        with patch("app.physique_chimie_lycee_revision.install_lycee_exercises", return_value=0):
            install_default_content_packs(self.db)

    def test_scoped_read_only_lessons_and_graded_exercises(self):
        db = self.db
        chapters = db.query(Chapter).join(Subject).filter(
            Chapter.level.in_(("2nde", "1re", "tle")), Subject.slug == "physique-chimie"
        ).all()
        before = {ex.id: (ex.title, ex.statement, ex.correct_answer, ex.correction) for ex in db.query(Exercise).all()}
        self.assertEqual(len(chapters), 31)
        self.assertEqual(len(lesson_specs()), 63)
        for c in chapters:
            stored = {r.id: r.body for r in db.query(Lesson).filter_by(chapter_id=c.id)}
            served = public_chapter(c.id, db)["lessons"]
            self.assertEqual({r["id"] for r in served}, set(stored))
            self.assertTrue(all(r["body"].startswith(PREFIX) and r["body"] != stored[r["id"]] for r in served))
        revised_chapter = next(c for c in chapters if c.title == "Diffraction, interférences et effet Doppler")
        self.assertIn("interfrange", document_context(f"/decouvrir/cours/{revised_chapter.id}", db)["content"].lower())
        edited = db.query(Lesson).filter_by(chapter_id=revised_chapter.id).first()
        edited.body = "Un texte personnalisé conservé."
        db.commit()
        self.assertEqual(next(r for r in public_chapter(revised_chapter.id, db)["lessons"] if r["id"] == edited.id)["body"], edited.body)
        self.assertEqual(install_lycee_exercises(db), 9)
        self.assertEqual(install_lycee_exercises(db), 0)
        self.assertEqual({x.id: (x.title,x.statement,x.correct_answer,x.correction) for x in db.query(Exercise).all() if x.id in before}, before)
        user = db.query(User).first()
        for c in chapters:
            spec = exercise_specs().get((c.level,c.title))
            if not spec:
                continue
            row = db.query(Exercise).filter_by(chapter_id=c.id, title=spec[0]["title"]).one()
            page = public_exercises(c.id, db)
            matching = next(x for x in page["exercises"] if x["id"] == row.id)
            self.assertEqual(len(page["exercises"]), 5)
            self.assertGreaterEqual(len(matching["steps"]), 2)
            self.assertFalse(answer_exercise(row.id, AnswerIn(answer="99e99"),db,user)["is_correct"])
            self.assertTrue(answer_exercise(row.id, AnswerIn(answer=row.correct_answer),db,user)["is_correct"])
