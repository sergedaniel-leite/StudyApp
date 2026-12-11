"""Original collège science enrichment. Existing lesson IDs and grades are preserved."""
import json
from functools import lru_cache
from hashlib import sha256
from pathlib import Path

from .models import Chapter, ContentPack, Exercise, ExerciseGuide, Subject

PREFIX = "@@studysprint-blocks@@"
CONTENT_DIR = Path(__file__).resolve().parents[1] / "content_revisions"
LEVELS = ("6e", "5e", "4e", "3e")


@lru_cache(maxsize=1)
def lesson_specs():
    result = {}
    for path in sorted(CONTENT_DIR.glob("pc_college_rev_*.json")):
        for lesson in json.loads(path.read_text(encoding="utf-8")):
            key = (lesson["level"], lesson["chapter"], lesson["lesson"])
            if key in result:
                raise ValueError(f"Duplicate collège lesson: {key}")
            result[key] = lesson
    return result


def revise_college_lessons(chapter, slug, lessons):
    if slug != "physique-chimie" or chapter.level not in LEVELS:
        return lessons
    specs = lesson_specs()
    revised = []
    for row in lessons:
        spec = specs.get((chapter.level, chapter.title, row["title"]))
        body = row["body"]
        if spec and isinstance(body, str) and sha256(body.encode()).hexdigest() in spec["source_sha"]:
            row = {**row, "body": PREFIX + json.dumps(spec["blocks"], ensure_ascii=False)}
        revised.append(row)
    return revised


@lru_cache(maxsize=1)
def exercise_specs():
    result = {}
    for path in sorted(CONTENT_DIR.glob("pc_college_exercises_*.json")):
        for chapter in json.loads(path.read_text(encoding="utf-8")):
            key = (chapter["level"], chapter["chapter"])
            if key in result:
                raise ValueError(f"Duplicate collège exercise specification: {key}")
            result[key] = chapter["exercises"]
    return result


def college_exercise_is_new(chapter, slug, row):
    if slug != "physique-chimie" or chapter.level not in LEVELS:
        return False
    return any(s["title"] == row.title and s["statement"] == row.statement
               for s in exercise_specs().get((chapter.level, chapter.title), ()))


def college_public_sample(chapter, slug, exercises):
    if slug != "physique-chimie" or chapter.level not in LEVELS or len(exercises) < 5:
        return None
    if chapter.level == "3e":
        # Keep the application already selected by the previous 3e release.
        return None
    new = next((row for row in exercises if college_exercise_is_new(chapter, slug, row)), None)
    if new is not None and new not in exercises[:5]:
        return [*exercises[:4], new]
    return None


def install_college_exercises(db):
    n = 0
    processed = False
    for (level, title), additions in exercise_specs().items():
        pack_slug = "pc-college-applications-v1-" + sha256((level + "|" + title).encode()).hexdigest()[:14]
        if db.query(ContentPack).filter_by(slug=pack_slug).first():
            continue
        chapter = db.query(Chapter).join(Subject).filter(
            Chapter.level == level, Chapter.title == title, Subject.slug == "physique-chimie"
        ).one_or_none()
        if chapter is None:
            continue
        rows = db.query(Exercise).filter_by(chapter_id=chapter.id).all()
        titles = {row.title for row in rows}
        statements = {row.statement for row in rows}
        order = max((row.order_index for row in rows), default=0)
        for data in additions:
            if data["title"] in titles or data["statement"] in statements:
                continue
            order += 1
            row = Exercise(chapter_id=chapter.id, title=data["title"], statement=data["statement"],
                           exercise_type=data.get("type", "text"),
                           options_json=json.dumps(data.get("options", []), ensure_ascii=False),
                           correct_answer=data["answer"], correction="\n\n".join(data["steps"]),
                           difficulty=data.get("difficulty", 2), points=10, order_index=order)
            db.add(row)
            db.flush()
            db.add(ExerciseGuide(exercise_id=row.id, hints_json=json.dumps([data["hint"]], ensure_ascii=False),
                                 steps_json=json.dumps(data["steps"], ensure_ascii=False),
                                 diagram_json=json.dumps(data.get("diagram"), ensure_ascii=False)))
            titles.add(data["title"])
            statements.add(data["statement"])
            n += 1
        db.add(ContentPack(slug=pack_slug, title="Physique-chimie collège · " + title))
        processed = True
    if processed:
        db.commit()
    return n
