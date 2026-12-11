"""Reviewed lycée physics lessons without overwriting existing course data."""
import json
from functools import lru_cache
from hashlib import sha256
from pathlib import Path

PREFIX = "@@studysprint-blocks@@"
CONTENT_DIR = Path(__file__).resolve().parents[1] / "content_revisions"


@lru_cache(maxsize=1)
def lesson_specs():
    specs = {}
    for path in sorted(CONTENT_DIR.glob("pc_lycee_rev_*.json")):
        for lesson in json.loads(path.read_text(encoding="utf-8")):
            key = (lesson["level"], lesson["chapter"], lesson["lesson"])
            if key in specs:
                raise ValueError(f"Duplicate lycée lesson: {key}")
            specs[key] = lesson
    return specs


def revised_pc_lycee_lessons(chapter, slug, original):
    if slug != "physique-chimie" or chapter.level not in ("2nde", "1re", "tle"):
        return None
    changed = False
    revised = []
    for row in original:
        spec = lesson_specs().get((chapter.level, chapter.title, row["title"]))
        body = row["body"]
        if spec and isinstance(body, str) and sha256(body.encode()).hexdigest() in spec["source_sha"]:
            changed = True
            row = {**row, "body": PREFIX + json.dumps(spec["blocks"], ensure_ascii=False)}
        revised.append(row)
    return revised if changed else None


@lru_cache(maxsize=1)
def exercise_specs():
    path = CONTENT_DIR / "pc_lycee_exercises.json"
    if not path.exists():
        return {}
    return {(r["level"], r["chapter"]): r["exercises"] for r in json.loads(path.read_text(encoding="utf-8"))}


def enrich_lycee_public_sample(chapter, slug, exercises):
    additions = exercise_specs().get((chapter.level, chapter.title)) if slug == "physique-chimie" else None
    if not additions or len(exercises) < 5:
        return exercises[:5]
    titles = {r["title"]: r["statement"] for r in additions}
    selected = next((e for e in exercises if titles.get(e.title) == e.statement), None)
    if selected is not None and selected not in exercises[:5]:
        return [*exercises[:4], selected]
    return exercises[:5]


def install_lycee_exercises(db):
    from .models import Chapter, ContentPack, Exercise, ExerciseGuide, Subject

    total = 0
    processed = False
    for (level, title), additions in exercise_specs().items():
        key = sha256((level + "|" + title).encode()).hexdigest()[:14]
        pack_slug = "pc-lycee-applications-v1-" + key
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
                           exercise_type="text", options_json="[]", correct_answer=data["answer"],
                           correction="\n\n".join(data["steps"]), difficulty=data.get("difficulty", 2),
                           points=10, order_index=order)
            db.add(row)
            db.flush()
            db.add(ExerciseGuide(exercise_id=row.id, hints_json=json.dumps([data["hint"]], ensure_ascii=False),
                                 steps_json=json.dumps(data["steps"], ensure_ascii=False),
                                 diagram_json=json.dumps(data.get("diagram"), ensure_ascii=False)))
            titles.add(data["title"])
            statements.add(data["statement"])
            total += 1
        db.add(ContentPack(slug=pack_slug, title="Physique-chimie lycée · " + title))
        processed = True
    if processed:
        db.commit()
    return total
