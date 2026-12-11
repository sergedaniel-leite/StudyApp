import json
import unittest
from unittest.mock import patch

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.db import Base
from app.main import AnswerIn, answer_exercise, install_default_content_packs, public_chapter, public_exercises
from app.models import Chapter, Exercise, Lesson, Subject, User
from app.physique_chimie_college_revision import PREFIX, exercise_specs, install_college_exercises, lesson_specs
from app.public_seo import document_context
from app.seed import seed


class PcCollegeRevisionTest(unittest.TestCase):
    def test_scoped_course_revisions_and_additive_exercises(self):
        engine = create_engine("sqlite://")
        Base.metadata.create_all(engine)
        with Session(engine) as db:
            seed(db)
            with patch("app.physique_chimie_college_revision.install_college_exercises", return_value=0):
                install_default_content_packs(db)
            chapters = {(c.level, c.title): c for c in db.query(Chapter).join(Subject)
                        .filter(Subject.slug == "physique-chimie").all()}
            before = {ex.id: (ex.title, ex.statement, ex.correct_answer, ex.correction) for ex in db.query(Exercise).all()}
            updated = set()
            for (level, title), chapter in chapters.items():
                public = public_chapter(chapter.id, db)["lessons"]
                stored = {r.id for r in db.query(Lesson).filter_by(chapter_id=chapter.id)}
                self.assertEqual(stored, {r["id"] for r in public})
                for r in public:
                    key = level, title, r["title"]
                    if key not in lesson_specs():
                        continue
                    self.assertTrue(r["body"].startswith(PREFIX), key)
                    self.assertEqual(json.loads(r["body"][len(PREFIX):]), lesson_specs()[key]["blocks"], key)
                    updated.add(key)
            self.assertEqual(set(lesson_specs()), updated)
            self.assertEqual(len(updated), 93)
            c = chapters["6e", "Mélanges homogènes et hétérogènes"]
            seo = document_context(f"/decouvrir/cours/{c.id}", db)
            self.assertIn("huile", seo["content"].lower())
            lesson = db.query(Lesson).filter_by(chapter_id=c.id).first()
            lesson.body = "Cours personnalisé conservé."
            db.commit()
            self.assertIn(lesson.body, [r["body"] for r in public_chapter(c.id, db)["lessons"]])
            self.assertEqual(install_college_exercises(db), 34)
            self.assertEqual(install_college_exercises(db), 0)
            self.assertEqual(before, {ex.id: (ex.title, ex.statement, ex.correct_answer, ex.correction)
                                      for ex in db.query(Exercise).all() if ex.id in before})
            user = db.query(User).first()
            for key, specs in exercise_specs().items():
                c = chapters[key]
                sample = public_exercises(c.id, db)["exercises"]
                self.assertEqual(len(sample), 5)
                for data in specs:
                    row = db.query(Exercise).filter_by(chapter_id=c.id, title=data["title"]).one()
                    result = answer_exercise(row.id, AnswerIn(answer="99e99"), db, user)
                    self.assertFalse(result["is_correct"])
                    self.assertTrue(answer_exercise(row.id, AnswerIn(answer=row.correct_answer), db, user)["is_correct"])
                    self.assertGreaterEqual(len(result["steps"]), 2)
                if c.level != "3e":
                    example = next(p for p in sample if p["title"] == specs[0]["title"])
                    self.assertEqual(example["steps"], specs[0]["steps"])
