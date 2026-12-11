"""Approved course-only revisions served without rewriting stored lessons.

A revision matches the last reviewed source snapshot. If it is later edited
in admin, serve those edits rather than masking them with a bundled revision.
"""
import json
from hashlib import sha256

from .atomes_3e_revision import revised_atomes_lessons
from .physique_chimie_3e import revised_pc3e_lessons
from .physique_chimie_college_revision import revise_college_lessons
from .physique_chimie_lycee_revision import revised_pc_lycee_lessons
from .probability_course_revision import probability_course_revision
from .transformation_revision import revised_transformation_lessons

_PREFIX = "@@studysprint-blocks@@"
_THALES_SOURCE = {
    "Configuration et égalité des rapports": "cb2a53b8a35389377f5805cf5529c5425ab4e17fcb67bd4d7423cedd32fcca5f",
    "Configuration": "b285624501e6dc7b88a596f0f7148cc88e50835cfb20d1bc902b7fb4dadd82fd",
    "Méthode de résolution": "3a433b8c637b6f33a24a372aff8dbe8842d64f8b2f9a294128ca01e7c5f7106c",
    "Méthode": "90a6aaa91cdb53511ecf70cff94c55e0b0f6a7ce423585e273197dabd7da485c",
    "Agrandissement/réduction": "f2309163590824d8f6a2865f9539b305061f102b6b0f085f9ffee92972862b83",
}
_THALES = (
    ("Configuration", "Repérer les côtés qui se correspondent", (
        ("paragraph", "Les triangles ADE et ABC ont le même sommet A. Dans les deux figures, A, D et B sont alignés, ainsi que A, E et C. Les côtés qui se correspondent sont AD et AB, AE et AC, DE et BC."),
    )),
    ("Méthode", "Calculer une longueur", (
        ("paragraph", "Si (DE) est parallèle à (BC), le théorème de Thalès donne la même proportion pour chaque paire de côtés. Garde toujours le même triangle au numérateur."),
        ("formula", r"\frac{AD}{AB}=\frac{AE}{AC}=\frac{DE}{BC}"),
        ("example", r"""D est sur [AB], E est sur [AC], et (DE) est parallèle à (BC). On connaît AD = 5 cm, DB = 3 cm et BC = 14 cm.

\[AB=5+3=8\ \mathrm{cm}\]

\[\frac{DE}{14}=\frac{5}{8}\]

\[DE=14\times\frac{5}{8}=8{,}75\ \mathrm{cm}\]"""),
        ("paragraph", "Le lien avec les agrandissements : passer du grand triangle ABC au petit triangle ADE revient ici à multiplier ses longueurs par 5/8. Pour faire le trajet inverse, de ADE vers ABC, on multiplie par 8/5."),
    )),
    ("Méthode de résolution", "Démontrer que les droites sont parallèles", (
        ("paragraph", "Utilise la réciproque. Vérifie que les points sont alignés dans le même ordre de chaque côté : par exemple A, D, B sur une droite et A, E, C sur l’autre. En papillon, l’ordre est D, A, B et E, A, C."),
        ("paragraph", "Si AD/AB et AE/AC sont égaux, alors (DE) et (BC) sont parallèles."),
        ("example", r"""Les deux alignements sont dans le même ordre. AD = 6 cm, AB = 15 cm, AE = 8 cm et AC = 20 cm.

\[\frac{AD}{AB}=\frac{6}{15}=\frac{2}{5}\]

\[\frac{AE}{AC}=\frac{8}{20}=\frac{2}{5}\]

Les rapports sont égaux : (DE) et (BC) sont parallèles par la réciproque du théorème de Thalès."""),
    )),
    ("Agrandissement/réduction", "Démontrer que les droites ne sont pas parallèles", (
        ("paragraph", "Si les droites étaient parallèles, les rapports seraient égaux. S’ils diffèrent, elles ne sont pas parallèles. C’est la contraposée du théorème. Compare les fractions exactes : un arrondi peut faire disparaître une différence."),
        ("example", r"""On garde les alignements et les longueurs de l’exemple précédent, sauf AE, qui mesure maintenant 9 cm.

\[\frac{AD}{AB}=\frac{6}{15}=0{,}40\]

\[\frac{AE}{AC}=\frac{9}{20}=0{,}45\]

Les rapports diffèrent : (DE) et (BC) ne sont pas parallèles."""),
    )),
)


def course_lessons(chapter, subject_slug: str, lessons) -> list[dict]:
    original = [{"id": row.id, "title": row.title, "body": row.body} for row in lessons]
    for revision_for in (probability_course_revision, revised_transformation_lessons, revised_pc3e_lessons, revised_atomes_lessons, revised_pc_lycee_lessons):
        revision = revision_for(chapter, subject_slug, original)
        if revision is not None:
            return revise_college_lessons(chapter, subject_slug, revision)
    original = revise_college_lessons(chapter, subject_slug, original)
    if (chapter.level, subject_slug, chapter.title) != ("3e", "mathematiques", "Théorème de Thalès"):
        return original
    by_title = {row["title"]: row for row in original}
    if len(original) != len(_THALES_SOURCE) or set(by_title) != set(_THALES_SOURCE):
        return original
    for title, digest in _THALES_SOURCE.items():
        body = by_title[title]["body"]
        if not isinstance(body, str) or sha256(body.encode()).hexdigest() != digest:
            return original
    return [
        {"id": by_title[old]["id"], "title": title,
         "body": _PREFIX + json.dumps([{"type": kind, "content": value} for kind, value in blocks], ensure_ascii=False)}
        for old, title, blocks in _THALES
    ]
