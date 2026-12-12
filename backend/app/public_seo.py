"""Server-side HTML for public ExoDéclic pages.

React still owns the interface. The initial HTTP response also contains the
public educational content so that crawlers and users without JS can read it.
Do not use this module on private/student routes.
"""
from __future__ import annotations

import html
import json
import re

from sqlalchemy import func
from sqlalchemy.orm import Session

from .course_revisions import course_lessons
from .physique_chimie_3e import pc3e_chapter_spec, science_public_sample
from .proportionnalite_3e_patch import is_proportionnalite_3e
from .maths_4e_revision import is_maths_4e, maths_4e_public_sample
from .lycee import LYCEE_LEVELS, TRACK_LABELS, chapter_track, level_label
from .models import Chapter, Exercise, Lesson, Subject

PREFIX = "@@studysprint-blocks@@"  # Existing storage marker: do not rename it.
PUBLIC_PREFIX = "/decouvrir/cours/"
PUBLIC_EXERCISES_PREFIX = "/decouvrir/exercices/"


COLLEGE_LEVELS = ("6e", "5e", "4e", "3e")


LYCEE_PATHS = {f"/lycee/{slug}": level for level, slug in LYCEE_LEVELS.items()}


def level_url(level: str) -> str:
    return f"/lycee/{LYCEE_LEVELS[level]}" if level in LYCEE_LEVELS else f"/college/{level}"


def college_links() -> str:
    links = " · ".join(f'<a href="/college/{level}">{level}</a>' for level in COLLEGE_LEVELS)
    links += "".join(f' · <a href="{path}">{level_label(level).capitalize()}</a>' for path, level in LYCEE_PATHS.items())
    return f'<nav aria-label="Choisir une classe">{links}</nav>'


def esc(value: object) -> str:
    return html.escape(str(value or ""), quote=True)


def lesson_fragment(raw: str, *, course: bool = False) -> str:
    """Render old plain text and current structured lessons without accepting HTML."""
    raw = raw or ""
    if raw.startswith(PREFIX):
        try:
            blocks = json.loads(raw[len(PREFIX):])
        except (ValueError, TypeError):
            blocks = []
        fragments = []
        if not isinstance(blocks, list):
            blocks = []
        def comparison_key(text: object) -> str:
            return re.sub(r"[.!?]+$", "", " ".join(str(text or "").lower().replace("’", "'").replace("‘", "'").split())).rstrip()
        seen = {
            comparison_key(value)
            for block in blocks if isinstance(block, dict) and block.get("type") != "note"
            for value in ((block.get("items") or []) if block.get("type") == "list" else [block.get("content")])
        } if course else set()
        for block in blocks:
            if not isinstance(block, dict):
                continue
            if block.get("type") == "list":
                items = "".join(f"<li>{esc(item)}</li>" for item in (block.get("items") or []))
                if items:
                    fragments.append(f"<ul>{items}</ul>")
            else:
                text = str(block.get("content") or "").strip()
                if text:
                    is_note = block.get("type") == "note"
                    if course and is_note:
                        key = comparison_key(text)
                        if not key or key in seen:
                            continue
                        seen.add(key)
                    tag = "blockquote" if is_note and not course else "p"
                    fragments.append(f"<{tag}>{esc(text)}</{tag}>")
        return "".join(fragments)
    return "".join(f"<p>{esc(part.strip())}</p>" for part in re.split(r"\n+", raw) if part.strip())


def public_exercise_hint(exercise: Exercise) -> str:
    """Expose just the first existing guide hint on a public exercise."""
    guide = exercise.guide
    if not guide:
        return ""
    try:
        values = json.loads(guide.hints_json or "[]")
    except (ValueError, TypeError):
        return ""
    if not isinstance(values, list):
        return ""
    return next((value.strip() for value in values if isinstance(value, str) and value.strip()), "")


def document_context(path: str, db: Session) -> dict | None:
    """Returns search metadata and a readable initial snapshot for public pages."""
    if path == "/":
        return {
            "title": "ExoDéclic — Cours et exercices corrigés du collège à la terminale",
            "description": "Cours gratuits et exercices corrigés de maths et de physique-chimie de la 6e à la terminale. Révise à ton rythme avec ExoDéclic.",
            "content": (
                "<h1>ExoDéclic : cours et exercices corrigés du collège à la terminale</h1>"
                "<p>Progresse en mathématiques et en physique-chimie, de la 6e à la terminale. "
                "Retrouve des fiches de cours gratuites et entraîne-toi avec des exercices corrigés.</p>"
                '<p><a href="/decouvrir/cours">Découvrir les cours gratuits</a> · '
                '<a href="/decouvrir/exercices">Faire les exercices corrigés</a></p>'
                + college_links()
            ),
        }
    if path in LYCEE_PATHS or (path.startswith("/college/") and path.removeprefix("/college/") in COLLEGE_LEVELS):
        level = LYCEE_PATHS.get(path) or path.removeprefix("/college/")
        label = level_label(level)
        title = f"{label.capitalize()} : cours et exercices corrigés" if level in LYCEE_LEVELS else f"Maths {level} : cours et exercices corrigés"
        description = (f"Révise les maths en {level} : retrouve les cours et les exercices "
                       "corrigés disponibles par chapitre, sans compte. Découvre aussi la physique-chimie.")
        if level in LYCEE_LEVELS:
            path_label = "générale et technologique" if level == "2nde" else "générale"
            description = f"Cours et exercices corrigés de maths et de physique-chimie en {label} {path_label}. Essaie les exercices sans compte."
        chapters = (
            db.query(Chapter, Subject)
            .join(Subject, Chapter.subject_id == Subject.id)
            .filter(Chapter.level == level, Subject.slug.in_(("mathematiques", "physique-chimie")))
            .order_by(Subject.id, Chapter.order_index, Chapter.id).all()
        )
        with_exercises = {
            row[0] for row in db.query(Exercise.chapter_id).join(Chapter, Exercise.chapter_id == Chapter.id)
            .filter(Chapter.level == level).distinct()
        }
        parts = [f"<h1>{esc(title)}</h1><p>{esc(description)}</p>", college_links()]
        groups = {}
        for chapter, subject in chapters:
            track = chapter_track(chapter, subject.slug)
            heading = TRACK_LABELS.get(track, subject.name)
            if track == "specialite":
                heading = f"{subject.name} · Spécialité"
            groups.setdefault(heading, []).append(chapter)
        for heading, items in groups.items():
            parts.append(f"<section><h2>{esc(heading)} · {esc(label)}</h2><ol>")
            for chapter in items:
                exercise_link = (f' · <a href="/decouvrir/exercices/{chapter.id}">Exercices corrigés</a>'
                                 if chapter.id in with_exercises else "")
                parts.append(f'<li><h3>{esc(chapter.title)}</h3><p>{esc(chapter.summary)}</p>'
                             f'<a href="/decouvrir/cours/{chapter.id}">Lire le cours</a>{exercise_link}</li>')
            parts.append("</ol></section>")
        return {"title": f"{title} | ExoDéclic", "description": description, "content": "".join(parts)}
    if path == "/decouvrir/cours":
        subjects = db.query(Subject).filter(Subject.slug.in_(("mathematiques", "physique-chimie"))).order_by(Subject.id).all()
        parts = ["<h1>Cours gratuits de maths et de physique-chimie du collège à la terminale</h1>",
                 "<p>Choisis une matière puis un chapitre de la 6e à la terminale.</p>", college_links()]
        for subject in subjects:
            parts.append(f"<section><h2>{esc(subject.name)}</h2><ul>")
            chapters = db.query(Chapter).filter(Chapter.subject_id == subject.id).order_by(Chapter.level, Chapter.order_index).all()
            for chapter in chapters:
                parts.append(f'<li><a href="/decouvrir/cours/{chapter.id}">{esc(chapter.title)} — {esc(level_label(chapter.level))}</a> : {esc(chapter.summary)}</li>')
            parts.append("</ul></section>")
        return {
            "title": "Cours gratuits de maths et physique-chimie (6e à terminale) | ExoDéclic",
            "description": "Découvre les cours gratuits de maths et physique-chimie de la 6e à la terminale. Fiches de révision et exercices corrigés sur ExoDéclic.",
            "content": "".join(parts),
        }
    if path == "/decouvrir/exercices":
        subjects = db.query(Subject).filter(Subject.slug.in_(("mathematiques", "physique-chimie"))).order_by(Subject.id).all()
        parts = ["<h1>Exercices corrigés gratuits de maths et physique-chimie du collège à la terminale</h1>",
                 "<p>Entraîne-toi gratuitement de la 6e à la terminale avec des exercices classés par chapitre et leur correction.</p>", college_links()]
        counts = dict(db.query(Exercise.chapter_id, func.count(Exercise.id)).group_by(Exercise.chapter_id).all())
        for subject in subjects:
            parts.append(f"<section><h2>Exercices de {esc(subject.name)}</h2><ul>")
            chapters = db.query(Chapter).filter(Chapter.subject_id == subject.id).order_by(Chapter.level, Chapter.order_index).all()
            for chapter in chapters:
                count = counts.get(chapter.id, 0)
                if count:
                    parts.append(f'<li><a href="/decouvrir/exercices/{chapter.id}">{esc(chapter.title)} — {esc(level_label(chapter.level))}</a> : {count} exercices corrigés</li>')
            parts.append("</ul></section>")
        return {"title": "Exercices corrigés de maths et physique-chimie (6e à terminale) | ExoDéclic",
                "description": "Exercices corrigés gratuits de maths et physique-chimie de la 6e à la terminale. Entraîne-toi par chapitre avec ExoDéclic.",
                "content": "".join(parts)}
    if path.startswith(PUBLIC_EXERCISES_PREFIX) and path[len(PUBLIC_EXERCISES_PREFIX):].isdigit():
        chapter = db.get(Chapter, int(path[len(PUBLIC_EXERCISES_PREFIX):]))
        if chapter is None:
            return None
        subject = db.get(Subject, chapter.subject_id)
        if subject is None or subject.slug not in ("mathematiques", "physique-chimie"):
            return None
        exercises = db.query(Exercise).filter(Exercise.chapter_id == chapter.id).order_by(Exercise.order_index, Exercise.id).all()
        if not exercises:
            return None
        parts = [f'<p><a href="/decouvrir/exercices">Exercices corrigés</a> / {esc(subject.name)} / <a href="{esc(level_url(chapter.level))}">{esc(level_label(chapter.level))}</a></p>',
                 f'<h1>Exercices corrigés : {esc(chapter.title)} — {esc(level_label(chapter.level))}</h1>',
                 f'<p>{esc(chapter.summary)}</p>']
        maths4 = is_maths_4e(chapter, subject.slug)
        revision = maths4 or is_proportionnalite_3e(chapter, subject.slug) or bool(pc3e_chapter_spec(chapter, subject.slug))
        sample = maths_4e_public_sample(chapter, subject.slug, exercises)
        if sample is None:
            sample = science_public_sample(chapter, subject.slug, exercises)
        for i, exercise in enumerate(sample, 1):
            guide = exercise.guide if maths4 else None
            hints = json.loads(guide.hints_json or "[]") if guide else []
            hint = hints[0] if hints else public_exercise_hint(exercise)
            hint_title = "Rappel de cours" if revision else "Voir un indice"
            hint_html = f'<details><summary>{hint_title}</summary>{lesson_fragment(hint)}</details>' if hint and chapter.level not in LYCEE_LEVELS else ''
            options_html = ""
            if (chapter.level in LYCEE_LEVELS or revision) and exercise.exercise_type == "mcq":
                options = json.loads(exercise.options_json or "[]")
                options_html = "<ul>" + "".join(f"<li>{esc(option)}</li>" for option in options) + "</ul>"
            parts.append(f'<article><h2>Exercice {i}</h2>{lesson_fragment(exercise.statement)}'
                         f'{options_html}{hint_html}<details><summary>Voir la correction</summary>'
                         f'{lesson_fragment(exercise.correction)}</details></article>')
        parts.append(f'<p><a href="/decouvrir/cours/{chapter.id}">Revoir le cours : {esc(chapter.title)}</a></p>')
        parts.append('<p><a href="/inscription">Créer un compte gratuit pour faire tous les exercices et suivre sa progression</a></p>')
        return {"title": f"{chapter.title} {level_label(chapter.level)} : exercices corrigés gratuits | ExoDéclic",
                "description": f"Exercices corrigés gratuits sur {chapter.title} en {level_label(chapter.level)}. Entraîne-toi en {subject.name} avec des exercices et corrections ExoDéclic."[:225],
                "content": "".join(parts)}
    if path.startswith(PUBLIC_PREFIX) and path[len(PUBLIC_PREFIX):].isdigit():
        chapter = db.get(Chapter, int(path[len(PUBLIC_PREFIX):]))
        if chapter is None:
            return None
        subject = db.get(Subject, chapter.subject_id)
        if subject is None or subject.slug not in ("mathematiques", "physique-chimie"):
            return None
        lesson_rows = db.query(Lesson).filter(Lesson.chapter_id == chapter.id).order_by(Lesson.order_index, Lesson.id).all()
        parts = [f'<p><a href="/decouvrir/cours">Cours gratuits</a> / {esc(subject.name)} / <a href="{esc(level_url(chapter.level))}">{esc(level_label(chapter.level))}</a></p>',
                 f'<h1>{esc(chapter.title)} — {esc(level_label(chapter.level))}</h1>',
                 f'<p>{esc(chapter.summary)}</p>']
        for lesson in course_lessons(chapter, subject.slug, lesson_rows):
            parts.append(f'<section><h2>{esc(lesson["title"])}</h2>{lesson_fragment(lesson["body"], course=True)}</section>')
        if db.query(Exercise.id).filter(Exercise.chapter_id == chapter.id).first():
            parts.append(f'<p><a href="/decouvrir/exercices/{chapter.id}">Faire les exercices corrigés</a> · '
                         '<a href="/inscription">Garder ma progression</a></p>')
        description = f"{chapter.title} en {level_label(chapter.level)} : {chapter.summary} Cours gratuit de {subject.name} sur ExoDéclic."
        return {"title": f"{chapter.title} — {subject.name} {level_label(chapter.level)} | ExoDéclic",
                "description": description[:225], "content": "".join(parts)}
    if path == "/confidentialite":
        return {"title": "Confidentialité et cookies | ExoDéclic",
                "description": "Information sur la confidentialité, les cookies et la mesure d’audience de la plateforme ExoDéclic.",
                "content": "<h1>Confidentialité et cookies</h1><p>Informations concernant l'utilisation de la plateforme ExoDéclic et le suivi d'audience facultatif.</p>"}
    return None


def render_index(index_html: str, context: dict | None, url: str, path: str) -> str:
    """Add canonical/OG metadata and a visible, escaped public HTML snapshot."""
    if context is None:
        title = "Espace élève | ExoDéclic"
        description = "ExoDéclic, cours et exercices de mathématiques et physique-chimie pour le collège."
        robots = "noindex,nofollow"
    else:
        title = context["title"]
        description = context["description"]
        robots = "index,follow"

    for selector, attr, value in [
        (r'<title>.*?</title>', None, f"<title>{esc(title)}</title>"),
        (r'<meta name="description"[^>]*>', "content", description),
        (r'<meta name="robots"[^>]*>', "content", robots),
        (r'<meta property="og:title"[^>]*>', "content", title),
        (r'<meta property="og:description"[^>]*>', "content", description),
    ]:
        replacement = value if attr is None else re.sub(r'content="[^"]*"', lambda _: f'content="{esc(value)}"',
                                                         re.search(selector, index_html).group(0), count=1)
        index_html = re.sub(selector, lambda _: replacement, index_html, count=1, flags=re.DOTALL)

    if context is not None:
        head = (f'<link rel="canonical" href="{esc(url)}" />'
                f'<meta property="og:url" content="{esc(url)}" />')
        if path == "/":
            # Publish the preferred site name and its accent-free spelling on the canonical homepage only.
            site_name = {"@context": "https://schema.org", "@type": "WebSite",
                         "url": url, "name": "ExoDéclic", "alternateName": "Exodeclic"}
            structured_data = json.dumps(site_name, ensure_ascii=False).replace("<", "\\u003c")
            head += f'<script type="application/ld+json">{structured_data}</script>'
        index_html = index_html.replace("</head>", f"    {head}\n  </head>", 1)
        # React replaces this snapshot immediately. Search engines can read it
        # even if their JS renderer is delayed or unavailable.
        snapshot = ('<main class="seo-snapshot" style="max-width:980px;margin:36px auto;padding:20px;'
                    'font-family:system-ui,sans-serif;line-height:1.7;color:#26334a">'
                    f'{context["content"]}</main>')
        index_html = index_html.replace('<div id="root"></div>', f'<div id="root">{snapshot}</div>', 1)
    return index_html
