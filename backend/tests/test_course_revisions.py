import unittest
from hashlib import sha256
from types import SimpleNamespace
from unittest.mock import patch

from app import course_revisions as revisions


class CourseRevisionsTest(unittest.TestCase):
    def setUp(self):
        self.chapter = SimpleNamespace(level="3e", title="Théorème de Thalès")
        self.rows = [
            SimpleNamespace(id=i, title=title, body=f"old {i}")
            for i, title in enumerate(revisions._THALES_SOURCE, 1)
        ]
        self.snapshot = {row.title: sha256(row.body.encode()).hexdigest() for row in self.rows}

    def test_published_revision_uses_existing_ids_and_four_approved_lessons(self):
        with patch.object(revisions, "_THALES_SOURCE", self.snapshot):
            out = revisions.course_lessons(self.chapter, "mathematiques", self.rows)
        self.assertEqual(len(out), 4)
        self.assertEqual(out[0]["id"], self.rows[1].id)
        self.assertTrue(all(row["body"].startswith(revisions._PREFIX) for row in out))
        self.assertIn("8{,}75", out[1]["body"])
        self.assertIn("réciproque", out[2]["body"])
        self.assertIn("contraposée", out[3]["body"])
        self.assertEqual(self.rows[1].title, "Configuration")

    def test_latest_admin_edits_and_other_chapters_are_not_overridden(self):
        with patch.object(revisions, "_THALES_SOURCE", self.snapshot):
            other = revisions.course_lessons(self.chapter, "physique-chimie", self.rows)
            self.rows[0].body = "new administrative edit"
            edited = revisions.course_lessons(self.chapter, "mathematiques", self.rows)
        self.assertEqual(len(other), 5)
        self.assertEqual(len(edited), 5)
        self.assertEqual(edited[0]["body"], "new administrative edit")
