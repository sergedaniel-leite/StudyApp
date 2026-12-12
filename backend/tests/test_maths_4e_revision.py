import unittest

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.content_pack import install_content_pack
from app.db import Base
from app.maths_4e_revision import install_maths_4e_revision, maths_4e_public_sample
from app.models import Chapter, Exercise, ExerciseGuide, Lesson
from app.seed import seed


class Maths4eRevisionTests(unittest.TestCase):
    def test_scoped_idempotent_and_preserves_admin_changes(self):
        engine = create_engine("sqlite://")
        Base.metadata.create_all(engine)
        with Session(engine) as db:
            seed(db)
            install_content_pack(db, "4e_2026_v1.json")
            chapter = db.query(Chapter).filter_by(level="4e", title="Puissances de dix").one()
            old = db.query(Exercise).filter_by(chapter_id=chapter.id).order_by(Exercise.order_index).all()
            initial = [(r.id, r.statement, r.correct_answer, r.options_json) for r in old]
            first_lesson = db.query(Lesson).filter_by(chapter_id=chapter.id, title="Définition").one()
            first_lesson.body = "Exemple personnalisé"
            db.add(ExerciseGuide(exercise=old[0], hints_json='["Indice personnalisé"]'))
            db.commit()

            result = install_maths_4e_revision(db)
            self.assertEqual(result["chapters"], 13)
            self.assertEqual(result["exercises_added"], 17)
            self.assertEqual(first_lesson.body, "Exemple personnalisé")
            self.assertEqual(old[0].guide.hints_json, '["Indice personnalisé"]')
            self.assertEqual(initial, [(r.id, r.statement, r.correct_answer, r.options_json) for r in old])
            rows = db.query(Exercise).filter_by(chapter_id=chapter.id).order_by(Exercise.order_index, Exercise.id).all()
            self.assertEqual(len(rows), 11)
            self.assertEqual(maths_4e_public_sample(chapter, "mathematiques", rows)[:5], old[:5])
            self.assertEqual(len(maths_4e_public_sample(chapter, "mathematiques", rows)), 7)
            self.assertIsNone(maths_4e_public_sample(chapter, "physique-chimie", rows))
            self.assertEqual(install_maths_4e_revision(db)["chapters"], 0)


if __name__ == "__main__":
    unittest.main()
