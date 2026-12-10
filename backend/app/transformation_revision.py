"""Reviewed original lesson cards for 3e transformations; no storage writes."""
import json
from hashlib import sha256

_PREFIX = "@@studysprint-blocks@@"
_CHAPTER = ("3e", "mathematiques", "Transformations et homothéties")
# The first digest for each card comes from the reviewed production API.
# The alternative is the unchanged raw statement in the legacy 3e pack.
_SOURCE = {
    "Isométries": (
        "fa6a58f03c6a44e44aa61ddbb63accd1c7bb42d893411b82a96b65bbadc9147d",
        "Translations, rotations et symétries conservent longueurs et angles.",
    ),
    "Homothétie": (
        "e5e0439740a1407caa6bd74c4084fc9ff6d99670338f5a5af4490be1f174608b",
        "Une homothétie de rapport k multiplie les longueurs par |k|.",
    ),
    "Aires et volumes": (
        "13ae9bc25cb702f99a6ec8f76439199f3e4252c5a138f03f1ec55e935f5b1cf3",
        "Les aires sont multipliées par k² et les volumes par |k|³.",
    ),
}

_BLOCKS = {
    "Isométries": (
        ("paragraph", "Une isométrie conserve les longueurs et les angles : la figure ne change ni de forme ni de taille. Change de transformation sur la figure pour voir ce qui se déplace."),
        ("list", [
            "Translation : reporte la même flèche depuis chaque sommet. Sa direction, son sens et sa longueur ne changent pas.",
            "Rotation : fais tourner chaque sommet autour de O, en gardant sa distance à O. Il faut connaître l’angle et le sens.",
            "Symétrie axiale : place chaque sommet de l’autre côté de l’axe, à la même distance, sur la perpendiculaire à l’axe.",
            "Symétrie centrale : fais un demi-tour autour de O. Le centre O est le milieu du segment qui relie chaque point à son image.",
        ]),
        ("formula", r"A'B'=AB"),
        ("example", r"""Un segment [AB] mesure 3 cm. On lui applique une rotation d’un quart de tour.

\[A'B'=AB=3\ \mathrm{cm}\]

Si A est à 5 cm du centre O, le sommet A′ se trouve aussi à 5 cm de O, après un quart de tour dans le sens demandé."""),
    ),
    "Homothétie": (
        ("paragraph", "Une homothétie place chaque point et son image sur la même droite passant par O. Le signe du rapport indique de quel côté placer l’image ; sa valeur absolue indique à quelle distance."),
        ("formula", r"OA'=|k|\times OA"),
        ("list", [
            "Si k est positif, A et A′ sont du même côté de O. Si k est négatif, ils sont de part et d’autre de O.",
            "Si |k| > 1, la figure est agrandie. Si 0 < |k| < 1, elle est réduite. Si |k| = 1, sa taille ne change pas.",
            "Le centre O ne bouge pas. Avec k = −1, on obtient une symétrie centrale.",
        ]),
        ("example", r"""On veut placer A′ avec OA = 8 cm et un rapport de −0,5.

\[OA'=0{,}5\times8=4\ \mathrm{cm}\]

Place A′ à 4 cm de O sur la droite (OA), du côté opposé à A. Répète pour les autres sommets, puis relie leurs images."""),
        ("paragraph", "Les angles sont conservés. Les côtés correspondants sont parallèles ou sur la même droite ; toutes les longueurs sont multipliées par |k|."),
    ),
    "Aires et volumes": (
        ("paragraph", "Posons r = |k|. Dans un agrandissement ou une réduction, une longueur se multiplie par r, une aire par r² et un volume par r³. Le signe du rapport ne rend jamais une mesure négative."),
        ("formula", r"\ell'=r\ell\qquad A'=r^2A\qquad V'=r^3V"),
        ("example", r"""On réalise une maquette deux fois plus petite en longueur : r = 1/2. Le solide initial a une aire de 60 dm² et un volume de 40 dm³.

\[A'=60\times\left(\frac12\right)^2=15\ \mathrm{dm}^2\]

\[V'=40\times\left(\frac12\right)^3=5\ \mathrm{dm}^3\]

Le volume est divisé par 8, et non par 2 : chacune des trois dimensions est divisée par 2."""),
    ),
}


def revised_transformation_lessons(chapter, subject_slug: str, original: list[dict]) -> list[dict] | None:
    if (chapter.level, subject_slug, chapter.title) != _CHAPTER:
        return None

    result = []
    for row in original:
        title, body = row["title"], row["body"]
        expected = _SOURCE.get(title)
        if expected and isinstance(body, str) and (
            sha256(body.encode()).hexdigest() == expected[0] or body == expected[1]
        ):
            blocks = [
                {"type": kind, "items" if kind == "list" else "content": value}
                for kind, value in _BLOCKS[title]
            ]
            row = {**row, "body": _PREFIX + json.dumps(blocks, ensure_ascii=False)}
        result.append(row)
    return result
