"""Reviewed 3e science course and exercise updates.

Course revisions are read-only and preserve admin edits. Exercise data is
updated once against known content, without touching answer keys or attempts.
"""
import json
from functools import lru_cache
from hashlib import sha256
from pathlib import Path

from sqlalchemy.orm import Session

from .models import Chapter, ContentPack, Exercise, ExerciseGuide, Subject

PREFIX = "@@studysprint-blocks@@"
CONTENT_DIR = Path(__file__).resolve().parents[1] / "content_revisions"
PACK_PREFIX = "pc3e-revision-2026-v1-"


@lru_cache(maxsize=1)
def chapter_specs():
    result = {}
    for path in sorted(CONTENT_DIR.glob("pc3e_rev_*.json")):
        for entry in json.loads(path.read_text(encoding="utf-8")):
            if entry["title"] in result:
                raise ValueError(f"Duplicate PC 3e chapter: {entry['title']}")
            result[entry["title"]] = entry
    return result


def pc3e_chapter_spec(chapter, slug):
    if chapter.level != "3e" or slug != "physique-chimie":
        return None
    return chapter_specs().get(chapter.title)


def revised_pc3e_lessons(chapter, slug, original):
    spec = pc3e_chapter_spec(chapter, slug)
    if not spec or not spec["lessons"]:
        return None
    by_title = {row["title"]: row for row in original}
    if len(original) != len(spec["lessons"]) or set(by_title) != {row["source_title"] for row in spec["lessons"]}:
        return None
    revised = []
    for lesson in spec["lessons"]:
        row = by_title[lesson["source_title"]]
        body = row["body"]
        if not isinstance(body, str) or sha256(body.encode()).hexdigest() != lesson["source_sha"]:
            return None
        revised.append({**row, "title": lesson["title"],
                        "body": PREFIX + json.dumps(lesson["blocks"], ensure_ascii=False)})
    return revised


def science_public_sample(chapter, slug, exercises):
    """Keep 5 free exercises; include one of the new application problems."""
    spec = pc3e_chapter_spec(chapter, slug)
    if spec:
        first_new = next((row for row in exercises if spec["new_exercises"] and
                          row.statement == spec["new_exercises"][0]["statement"]), None)
        if first_new is not None and first_new not in exercises[:4]:
            return [*exercises[:4], first_new]
    from .physique_chimie_college_revision import college_public_sample
    sample = college_public_sample(chapter, slug, exercises)
    if sample is not None:
        return sample
    from .physique_chimie_lycee_revision import enrich_lycee_public_sample
    return enrich_lycee_public_sample(chapter, slug, exercises)


def apply_pc3e_exercises(db: Session):
    results = []
    for title, spec in chapter_specs().items():
        pack_id = f"{PACK_PREFIX}{spec['id']}"
        if db.query(ContentPack).filter_by(slug=pack_id).first():
            continue
        chapter = db.query(Chapter).join(Subject).filter(
            Chapter.level == "3e", Chapter.title == title, Subject.slug == "physique-chimie"
        ).one_or_none()
        if chapter is None:
            continue
        rows = db.query(Exercise).filter_by(chapter_id=chapter.id).all()
        lookup = {}
        for row in rows:
            lookup.setdefault(row.statement, []).append(row)
        guides = {row.exercise_id: row for row in db.query(ExerciseGuide).filter(
            ExerciseGuide.exercise_id.in_([ex.id for ex in rows])
        ).all()}
        changed = added = 0

        def write_guide(exercise, content):
            guide = guides.get(exercise.id)
            if guide is None:
                guide = ExerciseGuide(exercise_id=exercise.id)
                db.add(guide)
            guide.hints_json = json.dumps([content["hint"]], ensure_ascii=False)
            guide.steps_json = json.dumps(content["steps"], ensure_ascii=False)
            if content.get("diagram"):
                guide.diagram_json = json.dumps(content["diagram"], ensure_ascii=False)
            exercise.correction = "\n\n".join(content["steps"])

        for content in spec["exercises"]:
            matches = [row for row in lookup.get(content["statement"], []) if
                       row.correction == content["source_correction"] and
                       (content["answer"] is None or
                        " ".join(row.correct_answer.split()) == " ".join(content["answer"].split()))]
            if len(matches) != 1:
                continue
            row = matches[0]
            guide = guides.get(row.id)
            if guide and (guide.method or json.loads(guide.steps_json or "[]")):
                # A pre-existing authored correction has priority over a stock update.
                continue
            write_guide(row, content)
            changed += 1

        order = max((row.order_index for row in rows), default=0)
        for content in spec["new_exercises"]:
            if content["statement"] in lookup or any(ex.title == content["title"] for ex in rows):
                continue
            options = content["options"]
            if options and (len(set(options)) != len(options) or content["answer"] not in options):
                raise ValueError(f"Invalid options: {title} / {content['title']}")
            order += 1
            row = Exercise(chapter_id=chapter.id, title=content["title"], statement=content["statement"],
                           exercise_type="mcq" if options else "text", options_json=json.dumps(options, ensure_ascii=False),
                           correct_answer=content["answer"], correction="\n\n".join(content["steps"]),
                           difficulty=content["difficulty"], points=10, order_index=order)
            db.add(row)
            db.flush()
            write_guide(row, content)
            lookup[row.statement] = [row]
            added += 1
        db.add(ContentPack(slug=pack_id, title=f"Physique-chimie 3e · {title}"))
        db.commit()
        results.append({"chapter": title, "updated": changed, "added": added})
    return results
