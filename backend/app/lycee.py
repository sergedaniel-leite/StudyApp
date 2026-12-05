"""Public level/track metadata without a database schema change."""
import json
from functools import lru_cache

from .content_pack import CONTENT_DIR

LYCEE_LEVELS = {"2nde": "seconde", "1re": "premiere", "tle": "terminale"}
LYCEE_PACKS = ("premiere_maths.json", "premiere_physique.json", "terminale_maths.json", "terminale_physique.json")
TRACK_LABELS = {
    "commun": "Mathématiques intégrées à l’enseignement scientifique",
    "specialite": "Spécialité",
    "complementaires": "Mathématiques complémentaires",
    "expertes": "Mathématiques expertes",
}


@lru_cache(maxsize=1)
def _tracks():
    result = {}
    for filename in LYCEE_PACKS:
        payload = json.loads((CONTENT_DIR / filename).read_text(encoding="utf-8"))
        for chapter in payload["chapters"]:
            result[chapter["level"], chapter["subject"], chapter["title"]] = (
                chapter.get("track") or "specialite"
            )
    return result


def chapter_track(chapter, slug):
    if chapter.level not in ("1re", "tle"):
        return None
    return _tracks().get((chapter.level, slug, chapter.title))


def level_label(level):
    return {"2nde": "seconde", "1re": "première", "tle": "terminale"}.get(level, level)
