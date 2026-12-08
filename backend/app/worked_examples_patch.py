"""Install reviewed course examples once, without touching exercises or custom lessons."""
import json
import re
from collections import defaultdict

from sqlalchemy import bindparam, select, update
from sqlalchemy.orm import Session

from .content_pack import CONTENT_DIR
from .models import Chapter, ContentPack, Lesson, Subject

PACK_ID = "worked-course-examples-v1"
PREFIX = "@@studysprint-blocks@@"
LEVEL_FILES = (
    "6e_4e", "5e", "3e", "seconde", "premiere", "terminale",
)


def _load(name):
    return json.loads((CONTENT_DIR / name).read_text(encoding="utf-8"))


def _known_bodies():
    """Only bodies from the versioned content sources can be rewritten."""
    bodies = defaultdict(set)
    by_title = defaultdict(set)
    for path in sorted(CONTENT_DIR.glob("*.json")):
        if path.name.startswith(("quality_", "worked_examples_")):
            continue
        pack = _load(path.name)
        for chapter in pack.get("chapters", []):
            for lesson in chapter.get("lessons", []):
                key = (chapter["level"], chapter["subject"], chapter["title"], lesson["title"])
                bodies[key].add(lesson["body"])
                by_title[(key[0], key[2], key[3])].add(key)
    for name in ("quality_v106.json", "quality_v107.json"):
        for patch in _load(name)["lessons"]:
            keys = by_title[(patch["level"], patch["chapter"], patch["title"])]
            if len(keys) == 1:
                bodies[next(iter(keys))].add(patch["body"])
    return bodies


def _examples():
    entries = {}
    allowed_levels = {"6e", "5e", "4e", "3e", "2nde", "1re", "tle"}
    allowed_subjects = {"mathematiques", "physique-chimie"}
    for suffix in LEVEL_FILES:
        for row in _load(f"worked_examples_{suffix}.json"):
            key = tuple(row[field] for field in ("level", "subject", "chapter", "lesson"))
            value = row["example"].strip()
            if key[0] not in allowed_levels or key[1] not in allowed_subjects:
                raise ValueError(f"Unknown level or subject in worked example: {key}")
            if key in entries or not value:
                raise ValueError(f"Duplicate or empty worked example: {key}")
            entries[key] = re.sub(r"\$\$([\s\S]+?)\$\$", lambda match: r"\[" + match[1].strip() + r"\]", value)
    return entries


# Old model formulas already superseded by the new worked example.
SUPERSEDED_FORMULA = {
    ("3e", "mathematiques", "Calcul littéral et équations", "Calculer une expression"): "3(x+2)=3x+6",
    ("5e", "mathematiques", "Additionner des fractions", "Fin du calcul"): r"rac{1}{2}+rac{1}{3}=rac{3}{6}+rac{2}{6}=rac{5}{6}",
}


def _with_example(body, example, key=()):
    if not body.startswith(PREFIX):
        return None
    blocks = json.loads(body[len(PREFIX):])
    if not isinstance(blocks, list) or not blocks:
        return None
    old_formula = SUPERSEDED_FORMULA.get(key)
    if old_formula:
        blocks = [block for block in blocks if not (block.get("type") == "formula" and block.get("content") == old_formula)]
    # Keep any additional worked examples, and keep substantive recap notes.
    first_example = next((i for i, block in enumerate(blocks) if block.get("type") == "example"), None)
    if first_example is not None:
        blocks.pop(first_example)
    def comparable(text):
        return " ".join(str(text).casefold().split()).rstrip(".!?")
    rules = {comparable(block.get("content", "")) for block in blocks if block.get("type") == "paragraph"}
    blocks = [block for block in blocks if block.get("type") != "note" or comparable(block.get("content", "")) not in rules]
    recap = next((i for i, block in enumerate(blocks) if block.get("type") == "note"), len(blocks))
    index = min(first_example if first_example is not None else recap, recap)
    blocks.insert(index, {"type": "example", "content": example})
    return PREFIX + json.dumps(blocks, ensure_ascii=False)


def apply_worked_examples(db: Session) -> dict:
    if db.query(ContentPack).filter_by(slug=PACK_ID).first():
        return {"pack_id": PACK_ID, "status": "already_applied"}
    known = _known_bodies()
    entries = _examples()
    unmapped = entries.keys() - known.keys()
    if unmapped:
        raise ValueError(f"Worked examples not found in repository content: {sorted(unmapped)}")
    rows = db.execute(select(Lesson.id, Lesson.body, Chapter.level, Subject.slug, Chapter.title, Lesson.title)
                      .select_from(Lesson).join(Chapter, Lesson.chapter_id == Chapter.id)
                      .join(Subject, Chapter.subject_id == Subject.id))
    updates, seen = [], set()
    preserved = 0
    for lesson_id, body, level, slug, chapter, lesson in rows:
        key = (level, slug, chapter, lesson)
        if key not in entries:
            continue
        seen.add(key)
        if body not in known[key]:
            preserved += 1
            continue
        new_body = _with_example(body, entries[key], key)
        if new_body is None:
            preserved += 1
        elif new_body != body:
            updates.append({"lesson_key": lesson_id, "body_before": body, "body_after": new_body})
    count = 0
    if updates:
        table = Lesson.__table__
        result = db.connection().execute(
            update(table).where(table.c.id == bindparam("lesson_key"), table.c.body == bindparam("body_before"))
            .values(body=bindparam("body_after")), updates)
        # Some PostgreSQL executemany drivers do not expose rowcount.
        count = result.rowcount if result.rowcount >= 0 else None
    db.add(ContentPack(slug=PACK_ID, title="Exemples travaillés des cours d’ExoDéclic"))
    db.commit()
    return {"pack_id": PACK_ID, "status": "applied", "updated": count, "preserved": preserved,
            "missing": len(entries.keys() - seen)}
