"""One-time pedagogical revision of existing fourth-year maths chapters."""
import json
from functools import lru_cache
from hashlib import sha256
from pathlib import Path

from .models import Chapter, ContentPack, Exercise, ExerciseGuide, Lesson, Subject
from .v10_hints import contextual_hints

PACK = "maths-4e-pedagogie-v1"
PREFIX = "@@studysprint-blocks@@"
DATA = Path(__file__).resolve().parents[1] / "content_revisions" / "maths_4e_revision.json"


@lru_cache(maxsize=1)
def _revisions():
    return json.loads(DATA.read_text(encoding="utf-8"))


def is_maths_4e(chapter, slug):
    return chapter.level == "4e" and slug == "mathematiques"


def maths_4e_public_sample(chapter, slug, rows):
    """Keep the original free exercises; expose up to two new applications too."""
    if not is_maths_4e(chapter, slug) or chapter.title not in _revisions():
        return None
    additions = {(r["title"], r["statement"]) for r in _revisions()[chapter.title]["add"]}
    baseline = rows[:5]
    new = [row for row in rows[5:] if (row.title, row.statement) in additions]
    return [*baseline, *new[:2]]


def _body(spec):
    return PREFIX + json.dumps(spec["blocks"], ensure_ascii=False)


def _stock_match(row, spec):
    return (
        row.title == spec["title"] and row.statement == spec["statement"]
        and row.exercise_type == spec["exercise_type"]
        and row.correct_answer == spec["answer"]
        and json.loads(row.options_json or "[]") == spec["options"]
        and row.correction in spec["source_corrections"]
    )


def _stock_guide(row, chapter, spec):
    guide = row.guide
    if guide is None:
        return True
    hints = json.loads(guide.hints_json or "[]")
    return (
        not guide.method and json.loads(guide.steps_json or "[]") == spec["source_steps"]
        and not json.loads(guide.diagram_json or "null")
        and (not hints or hints in (
            contextual_hints(chapter.title, row.statement, row.exercise_type, row.options_json),
            contextual_hints(chapter.title, "", row.exercise_type, row.options_json),
        ))
    )


def install_maths_4e_revision(db):
    result = {"pack_id": PACK, "chapters": 0, "lessons_updated": 0,
              "lessons_added": 0, "guides_updated": 0, "exercises_added": 0}
    revisions = _revisions()
    chapters = db.query(Chapter).join(Subject).filter(
        Chapter.level == "4e", Subject.slug == "mathematiques",
        Chapter.title.in_(list(revisions)),
    ).all()
    for chapter in chapters:
        slug = PACK + "-" + sha256(chapter.title.encode()).hexdigest()[:12]
        if db.query(ContentPack).filter_by(slug=slug).first():
            continue
        spec = revisions[chapter.title]
        lessons = db.query(Lesson).filter_by(chapter_id=chapter.id).all()
        lesson_titles = {row.title for row in lessons}
        order = max((row.order_index for row in lessons), default=0)
        for row in lessons:
            entry = spec["lessons"].get(row.title)
            if entry and sha256(row.body.encode()).hexdigest() in entry["source_sha"]:
                row.body = _body(entry)
                result["lessons_updated"] += 1
        for entry in spec["append"]:
            if entry["title"] in lesson_titles:
                continue
            order += 1
            db.add(Lesson(chapter_id=chapter.id, title=entry["title"], body=_body(entry), order_index=order))
            lesson_titles.add(entry["title"])
            result["lessons_added"] += 1

        rows = db.query(Exercise).filter_by(chapter_id=chapter.id).all()
        guide_specs = {r["statement"]: r for r in spec["guides"]}
        exercise_titles = {row.title for row in rows}
        statements = {row.statement for row in rows}
        order = max((row.order_index for row in rows), default=0)
        for row in rows:
            entry = guide_specs.get(row.statement)
            if entry and _stock_match(row, entry) and _stock_guide(row, chapter, entry):
                guide = row.guide
                if guide is None:
                    guide = ExerciseGuide(exercise=row)
                    db.add(guide)
                guide.hints_json = json.dumps([entry["hint"]], ensure_ascii=False)
                # Keep the existing detailed Pythagore solutions.
                if not entry["source_steps"]:
                    row.correction = "\n\n".join(entry["steps"])
                    guide.steps_json = json.dumps(entry["steps"], ensure_ascii=False)
                result["guides_updated"] += 1
        for entry in spec["add"]:
            if entry["title"] in exercise_titles or entry["statement"] in statements:
                continue
            order += 1
            row = Exercise(chapter_id=chapter.id, title=entry["title"], statement=entry["statement"],
                           exercise_type="text", correct_answer=entry["answer"], difficulty=entry["difficulty"],
                           order_index=order, correction="\n\n".join(entry["steps"]))
            db.add(row)
            db.add(ExerciseGuide(exercise=row, hints_json=json.dumps([entry["hint"]], ensure_ascii=False),
                                 steps_json=json.dumps(entry["steps"], ensure_ascii=False)))
            exercise_titles.add(entry["title"])
            statements.add(entry["statement"])
            result["exercises_added"] += 1
        db.add(ContentPack(slug=slug, title="Mathématiques 4e · " + chapter.title))
        result["chapters"] += 1
    if result["chapters"]:
        db.commit()
    return result
