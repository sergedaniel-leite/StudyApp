"""Install the approved 3e revision once, without reusing IDs for different skills."""
import json
from hashlib import sha256
from pathlib import Path

from sqlalchemy.orm import Session

from .models import Chapter, ContentPack, Exercise, ExerciseGuide, Lesson, Subject

PACK_ID = "3e-proportionnalite-coefficients-v1"
TITLE = "Proportionnalité, pourcentages et vitesses"
DATA = Path(__file__).resolve().parents[1] / "content" / "proportionnalite_3e_revision.json"
REUSED = {0, 4, 7}


def is_proportionnalite_3e(chapter, slug):
    return (chapter.level, slug, chapter.title) == ("3e", "mathematiques", TITLE)


def apply_proportionnalite_3e_patch(db: Session) -> dict:
    def result(status, **extra):
        return {"pack_id": PACK_ID, "status": status, **extra}

    if db.query(ContentPack).filter_by(slug=PACK_ID).first():
        return result("already_applied")
    chapter = (
        db.query(Chapter).join(Subject)
        .filter(Chapter.level == "3e", Chapter.title == TITLE, Subject.slug == "mathematiques")
        .one_or_none()
    )
    if chapter is None:
        return result("chapter_missing")

    content = json.loads(DATA.read_text(encoding="utf-8"))
    lessons = db.query(Lesson).filter_by(chapter_id=chapter.id).all()
    lesson_by_title = {row.title: row for row in lessons}
    current = {row.title: sha256(row.body.encode()).hexdigest() for row in lessons}
    if len(lessons) != len(content["source_lessons"]) or current != content["source_lessons"]:
        return result("lesson_edits_preserved")
    original = db.query(Exercise).filter_by(chapter_id=chapter.id).order_by(Exercise.order_index, Exercise.id).all()
    current_exercises = [{k: getattr(row, k) for k in ("statement", "correct_answer", "exercise_type", "correction")}
                         for row in original]
    if current_exercises != content["source_exercises"]:
        return result("exercise_edits_preserved")
    guides = {row.exercise_id: row for row in db.query(ExerciseGuide).filter(
        ExerciseGuide.exercise_id.in_([row.id for row in original])
    ).all()}
    if any(row.method or json.loads(row.steps_json or "[]") or json.loads(row.diagram_json or "null")
           for row in guides.values()):
        return result("exercise_guide_edits_preserved")

    def guide_for(row, hint, steps):
        guide = guides.get(row.id)
        if guide is None:
            guide = ExerciseGuide(exercise_id=row.id)
            db.add(guide)
        guide.hints_json = json.dumps([hint], ensure_ascii=False)
        guide.steps_json = json.dumps(steps, ensure_ascii=False)
        row.correction = "\n\n".join(steps)

    kept = {0: "Proportionnalité", 2: "Pourcentages", 6: "Vitesse moyenne"}
    for index, entry in enumerate(content["lessons"]):
        if index in kept:
            row = lesson_by_title[kept[index]]
        else:
            row = Lesson(chapter_id=chapter.id)
            db.add(row)
        row.title, row.body, row.order_index = entry["title"], entry["body"], index + 1

    for index, entry in enumerate(content["exercises"]):
        if index in REUSED:
            row = original[index]
            # The same operation and answer keep earlier attempts meaningful.
            assert row.correct_answer == entry["answer"] and not entry["options"]
        else:
            row = Exercise(chapter_id=chapter.id, points=10)
            db.add(row)
        row.title, row.statement = entry["title"], entry["statement"]
        row.correct_answer = entry["answer"]
        row.exercise_type = "mcq" if entry["options"] else "text"
        row.options_json = json.dumps(entry["options"], ensure_ascii=False)
        row.difficulty, row.order_index = entry["difficulty"], index + 1
        row.correction = "\n\n".join(entry["steps"])
        db.flush()
        guide_for(row, entry["hint"], entry["steps"])

    extra_order = len(content["exercises"])
    for key, (hint, steps) in content["extras"].items():
        extra_order += 1
        row = original[int(key)]
        row.order_index = extra_order
        guide_for(row, hint, steps)

    db.add(ContentPack(slug=PACK_ID, title="Proportionnalité 3e : cours et exercices révisés"))
    db.commit()
    return result("applied", exercises=extra_order)
