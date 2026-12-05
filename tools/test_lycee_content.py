"""Validate the Première and Terminale content packs (no network or database)."""
import json
import math
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1]
prefix = "@@studysprint-blocks@@"
overall = Counter()
for filename, level, slug, tracks in (
    ("premiere_maths", "1re", "mathematiques", {"commun", "specialite"}),
    ("premiere_physique", "1re", "physique-chimie", {"specialite"}),
    ("terminale_maths", "tle", "mathematiques", {"specialite", "complementaires", "expertes"}),
    ("terminale_physique", "tle", "physique-chimie", {"specialite"}),
):
    pack = json.loads((root / "backend/content" / f"{filename}.json").read_text())
    chapters = pack["chapters"]
    assert pack["level"] == level
    assert {c.get("track", "specialite") for c in chapters} == tracks
    assert len({c["title"] for c in chapters}) == len(chapters)
    assert len({c["order_index"] for c in chapters}) == len(chapters)
    counts = Counter(chapters=len(chapters))
    for c in chapters:
        assert c["level"] == level and c["subject"] == slug and c["summary"]
        assert len(c["lessons"]) >= 2 and len(c["exercises"]) >= 6, c["title"]
        counts["fiches"] += len(c["lessons"])
        counts["exercises"] += len(c["exercises"])
        for l in c["lessons"]:
            assert l["title"] and l["body"]
            if l["body"].startswith(prefix):
                assert json.loads(l["body"][len(prefix):])
        seen = set()
        for e in c["exercises"]:
            assert e["title"] not in seen and e["statement"] and e["correct_answer"], e
            assert e["correction"] and len(e["steps"]) >= 2 and all(e["steps"]), e
            assert e["difficulty"] in (1, 2, 3) and e["points"] > 0
            seen.add(e["title"])
            if e["exercise_type"] == "mcq":
                assert len(set(e["options"])) == len(e["options"]) >= 2 and e["correct_answer"] in e["options"], e
            else:
                assert e["exercise_type"] == "text" and not e["options"], e
            if (v := e.get("diagram")):
                assert v["type"] == "seconde_visual" and v["kind"] in {"graph", "table", "optics", "circuit"}, v
                if v["kind"] == "table":
                    assert v["rows"] and all(len(r) == len(v["headers"]) for r in v["rows"]), v
                if v["kind"] == "graph":
                    assert len(v["points"]) >= 2 and v["xMin"] < v["xMax"] and v["yMin"] < v["yMax"], v
                    assert all(v["xMin"] <= x <= v["xMax"] and v["yMin"] <= y <= v["yMax"]
                               and math.isfinite(x) and math.isfinite(y) for x, y in v["points"]), v
                counts["figures"] += 1
        assert {e["difficulty"] for e in c["exercises"]} == {1, 2, 3}, c["title"]
        assert len({e["order_index"] for e in c["exercises"]}) == len(c["exercises"])
    if slug == "physique-chimie":
        for i in range(1, len(chapters)+1):
            asset = root / "frontend/public/illustrations/physics/lycee" / f"{level}-{i:02}.webp"
            assert asset.stat().st_size > 10_000 and asset.read_bytes()[8:12] == b"WEBP"
    overall.update(counts)
    print(filename, dict(counts))
print("total", dict(overall))
