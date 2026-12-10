"""Original 3e matter lessons; do not shadow later edits in the admin."""
import json
from hashlib import sha256

_SOURCE = {
    "Atome": "bbb6576160071dfb21b074b7fb5de60235569e06c66fa508ef31fd76f2c8a729",
    "Ions": "bb4c6ba9bbcf0e24c18401be2c6d10eb950942035ea1d1fb9bdda9ed9e9562ea",
    "Molécules": "ad7fe9d784359d22abe568dc7776cecd8c4a1c8a15602692320d7f42d94be678",
}

_LESSONS = {
    "Atome": (
        ("paragraph", "Un atome est formé d’un noyau et d’électrons autour de lui. Le noyau contient les protons, chargés positivement, et les neutrons, sans charge. Chaque électron porte une charge négative qui compense celle d’un proton."),
        ("paragraph", "Le numéro atomique Z donne le nombre de protons : c’est lui qui identifie l’élément. Le nombre de masse A compte tous les protons et neutrons du noyau."),
        ("formula", r"N_{\text{neutrons}}=A-Z"),
        ("paragraph", "Dans un atome neutre, les charges positives et négatives se compensent. Le nombre d’électrons est alors égal à Z."),
        ("example", r"""Le carbone 12 a pour numéro atomique Z = 6. Son noyau contient 6 protons.

\[N_{\text{neutrons}}=12-6=6\]

Comme l’atome est neutre, il possède aussi 6 électrons. Les 6 charges positives du noyau sont compensées par les 6 charges négatives des électrons."""),
    ),
    "Ions": (
        ("paragraph", "Un atome devient un ion monoatomique lorsqu’il perd ou gagne des électrons. Son noyau ne change pas : le nombre de protons et l’élément restent les mêmes."),
        ("list", ["Perdre des électrons laisse un excès de charges positives : on obtient un cation.", "Gagner des électrons crée un excès de charges négatives : on obtient un anion."]),
        ("formula", r"q/e=N_{\text{protons}}-N_{\text{électrons}}"),
        ("paragraph", "Dans cette formule, q/e est le nombre de charges élémentaires signées. On écrit la charge en haut à droite du symbole : Ca²⁺ porte deux charges positives ; Cl⁻ en porte une négative."),
        ("example", r"""Le calcium neutre a 20 protons et 20 électrons. Après la perte de 2 électrons, il en reste 18.

\[20-18=+2\]

Son ion s’écrit Ca²⁺. À l’inverse, un atome de chlore ayant 17 protons devient Cl⁻ s’il gagne un électron : 17 − 18 = −1."""),
    ),
    "Molécules": (
        ("paragraph", "Une molécule est formée d’atomes liés entre eux et elle est électriquement neutre. Sa formule indique les éléments et combien d’atomes de chacun la composent."),
        ("list", ["Un petit chiffre en bas à droite (indice) compte les atomes de l’élément qui le précède. Sans indice, il y en a un seul.", "Un grand nombre placé devant la formule multiplie tous les atomes de la molécule. Un chiffre suivi de + ou − en haut à droite indique une charge, pas un nombre d’atomes."]),
        ("paragraph", "Pour un élément donné, N désigne le nombre total de ses atomes et m le nombre de molécules identiques."),
        ("formula", r"N=m\times\text{indice}"),
        ("example", r"""Une molécule d’eau H₂O contient 2 atomes d’hydrogène et 1 atome d’oxygène.

Pour 3 molécules d’eau, notées 3 H₂O :

\[3\times2=6\ \text{atomes d’hydrogène}\]

\[3\times1=3\ \text{atomes d’oxygène}\]

On compte 9 atomes au total, répartis en 3 molécules."""),
        ("paragraph", "Attention : 2 O représente deux atomes d’oxygène séparés ; O₂ représente une molécule de dioxygène formée de deux atomes liés."),
    ),
}


def revised_atomes_lessons(chapter, subject_slug: str, original: list[dict]) -> list[dict] | None:
    if (chapter.level, subject_slug, chapter.title) != ("3e", "physique-chimie", "Atomes, ions et molécules"):
        return None
    if len(original) != len(_SOURCE) or {row["title"] for row in original} != set(_SOURCE):
        return None
    for row in original:
        body = row["body"]
        if not isinstance(body, str) or sha256(body.encode()).hexdigest() != _SOURCE[row["title"]]:
            return None
    return [
        {**row, "body": "@@studysprint-blocks@@" + json.dumps(
            [{"type": kind, "content": value} if kind != "list" else {"type": kind, "items": value}
             for kind, value in _LESSONS[row["title"]]], ensure_ascii=False
        )}
        for row in original
    ]
