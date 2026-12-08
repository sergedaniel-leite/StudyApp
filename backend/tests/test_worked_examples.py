import json
import unittest
from unittest.mock import patch

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.content_pack import install_default_content_packs
from app.db import Base
from app.models import Chapter, Exercise, Lesson, Subject
from app.seed import seed
from app.worked_examples_patch import PREFIX, apply_worked_examples


class WorkedExamplesTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://")
        Base.metadata.create_all(self.engine)
        self.db = Session(self.engine)
        seed(self.db)
        # Reproduce an existing installation upgraded from the last release.
        with patch("app.worked_examples_patch.apply_worked_examples", return_value={}):
            install_default_content_packs(self.db)

    def tearDown(self):
        self.db.close()
        self.engine.dispose()

    def lessons(self):
        return self.db.execute(select(Lesson.id, Lesson.body, Chapter.level, Subject.slug, Chapter.title, Lesson.title)
                               .select_from(Lesson).join(Chapter, Lesson.chapter_id == Chapter.id)
                               .join(Subject, Chapter.subject_id == Subject.id)).all()

    def test_existing_installation_gets_an_example_in_every_standard_fiche(self):
        before = self.lessons()
        exercises = self.db.execute(select(Exercise.id, Exercise.statement, Exercise.correction)).all()
        counts = apply_worked_examples(self.db)
        self.assertGreater(counts["updated"], 0)
        self.assertEqual((counts["preserved"], counts["missing"]), (0, 0))
        after = self.lessons()
        self.assertEqual([x[0] for x in before], [x[0] for x in after])
        self.assertEqual(exercises, self.db.execute(select(Exercise.id, Exercise.statement, Exercise.correction)).all())
        self.assertEqual({x[2] for x in after}, {"6e", "5e", "4e", "3e", "2nde", "1re", "tle"})
        for _, body, *key in after:
            self.assertTrue(body.startswith(PREFIX), key)
            blocks = json.loads(body[len(PREFIX):])
            self.assertTrue(any(x.get("type") == "example" and x.get("content") for x in blocks), key)
        fraction = next(x for x in after if x[4:] == ("Additionner des fractions", "Mettre au même dénominateur"))
        self.assertIn(r"\frac{10}{24}", fraction[1])
        self.assertNotIn("$$", fraction[1])
        self.assertEqual(apply_worked_examples(self.db)["status"], "already_applied")
        self.assertEqual(after, self.lessons())

    def test_preserves_a_lesson_that_was_edited_in_admin(self):
        row = next(x for x in self.lessons() if x[4:] == ("Additionner des fractions", "Mettre au même dénominateur"))
        lesson = self.db.get(Lesson, row[0])
        lesson.body = "Fiche personnalisée"
        self.db.commit()
        self.assertEqual(apply_worked_examples(self.db)["preserved"], 1)
        self.assertEqual(self.db.get(Lesson, row[0]).body, "Fiche personnalisée")


if __name__ == "__main__":
    unittest.main()
