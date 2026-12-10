"""Public and signed-in course rewrite; stored exercises and progress stay intact."""
import json
from hashlib import sha256

_PREFIX = "@@studysprint-blocks@@"
_SOURCE = {
    "Expérience aléatoire": "f2e60dbd32e8fe05918a830e1f41734b7d7316cf8c29892247323766a1a5df03",
    "Probabilité": "b57234f39c2f74b45344d43f0cbb46db7c178aab2312dcdfe7237c39659d6d85",
    "Contraire et fréquence": "da8c9de70d2afe695b656dde20983813f1736ab7577f3d1d23132edaed5ba225",
}
# The curriculum and the Maths et tiques 3e PDF (19Proba3e.pdf) were
# checked for coverage. Explanations, worked examples and figures are original.
_SECTIONS = (
    ("Expérience aléatoire", "Repérer les issues et l’événement", (
        ("paragraph", "Une expérience est aléatoire si on ne sait pas à l’avance quel résultat on va obtenir. Une issue est un résultat précis. Un événement regroupe les issues qui répondent à une condition."),
        ("example", "On prend au hasard un ticket numéroté de 1 à 8. « Tirer le 3 » est une issue. L’événement A « tirer un multiple de 3 » se réalise si le ticket porte 3 ou 6. Il a donc deux issues favorables."),
        ("paragraph", "Un événement impossible ne peut jamais se produire ; un événement certain se produit à chaque fois. Toute probabilité se situe entre ces deux valeurs."),
        ("formula", r"P(\text{impossible})=0\quad ;\quad P(\text{certain})=1"),
    )),
    ("Probabilité", "Calculer quand toutes les issues ont la même chance", (
        ("paragraph", "Calcul en situation d’équiprobabilité. Lorsque toutes les issues ont la même chance de se produire, on parle d’équiprobabilité. Compte d’abord les issues favorables, puis toutes les issues possibles."),
        ("formula", r"P(A)=\frac{\text{issues favorables à } A}{\text{issues possibles}}"),
        ("example", r"""Sur la roue d’un jeu, 12 secteurs ont la même taille. Trois secteurs portent une étoile. On s’intéresse à l’événement E « la flèche s’arrête sur une étoile ».

\[P(E)=\frac{3}{12}=\frac{1}{4}\]

\[\frac{1}{4}=0{,}25=25\,\%\]

La probabilité vaut 25 %. Cela ne veut pas dire qu’une étoile sortira exactement une fois tous les quatre tours."""),
        ("paragraph", "Si les secteurs n’ont pas la même taille, compter seulement les secteurs ne suffit pas. Si on connaît les probabilités des issues, on additionne celles des issues favorables. Par exemple, deux secteurs gagnants de probabilités 0,10 et 0,25 donnent une probabilité de gain de 0,35."),
    )),
    ("Contraire et fréquence", "Utiliser l’événement contraire", (
        ("paragraph", "L’événement contraire de A, noté « A barre », se réalise exactement quand A ne se réalise pas. Le contraire de « au moins un » est « aucun » : ce n’est pas « exactement un »."),
        ("formula", r"P(\overline{A})=1-P(A)"),
        ("example", r"""Un sachet contient 4 jetons gris, 2 noirs et 4 blancs. On tire un jeton au hasard. Soit A « obtenir un jeton gris ». Quatre des dix jetons sont gris.

\[P(A)=\frac{4}{10}=0{,}4\]

\[P(\overline{A})=1-0{,}4=0{,}6\]

L’événement contraire est « tirer un jeton noir ou blanc ». Il a bien 2 + 4 = 6 issues favorables."""),
    )),
    (-13001, "Combiner deux épreuves : le tableau à double entrée", (
        ("paragraph", "Deux épreuves : le tableau à double entrée. Un jeu choisit d’abord un parcours A ou B avec la même chance. Indépendamment, il choisit l’un des trois décors 1, 2 ou 3 avec la même chance. Une issue complète donne le couple (parcours, décor)."),
        ("formula", r"\begin{array}{c|ccc} &1&2&3\\ \hline A&(A,1)&(A,2)&(A,3)\\ B&(B,1)&(B,2)&(B,3)\end{array}"),
        ("example", r"""Pour obtenir le parcours A sans le décor 3, repère la ligne A et garde les cases (A, 1) et (A, 2). Deux des six couples équiprobables conviennent.

\[P(\text{A sans le décor 3})=\frac{2}{6}=\frac{1}{3}\]"""),
        ("paragraph", "Un tableau aide à ne rien oublier, mais les cases ne sont pas forcément aussi probables. Ici elles le sont grâce aux deux choix uniformes et indépendants."),
    )),
    (-13002, "Comparer fréquence observée et probabilité", (
        ("paragraph", "La fréquence résume ce qu’on a obtenu lors d’essais. La probabilité est la valeur du modèle. En répétant beaucoup la même expérience dans les mêmes conditions, la fréquence tend à se rapprocher de la probabilité, sans y être forcément égale ni s’en rapprocher à chaque essai."),
        ("formula", r"f=\frac{\text{nombre de fois où } A \text{ se réalise}}{\text{nombre total d’essais}}"),
        ("example", r"""La roue du premier exemple donne une étoile 19 fois sur 80 tours.

\[f=\frac{19}{80}=0{,}2375=23{,}75\,\%\]

La fréquence observée est de 23,75 %. La probabilité théorique reste de 25 % : ces deux nombres répondent à des questions différentes."""),
    )),
)


def probability_course_revision(chapter, subject_slug: str, original: list[dict]) -> list[dict] | None:
    """Return a revision only for the exact audited production lessons."""
    if (chapter.level, subject_slug, chapter.title) != ("3e", "mathematiques", "Probabilités"):
        return None
    by_title = {row["title"]: row for row in original}
    if len(original) != len(_SOURCE) or set(by_title) != set(_SOURCE):
        return None
    for title, digest in _SOURCE.items():
        body = by_title[title]["body"]
        if not isinstance(body, str) or sha256(body.encode()).hexdigest() != digest:
            return None
    # Keep the existing three lesson IDs and catalog count. The first
    # page introduces the model, the second offers two worked methods,
    # and the last separates a model from observed results.
    cards = (
        ("Expérience aléatoire", "Issues, événements et équiprobabilité", (0, 1)),
        ("Probabilité", "Événement contraire et expériences à deux épreuves", (2, 3)),
        ("Contraire et fréquence", "Comparer fréquence observée et probabilité", (4,)),
    )
    return [
        {"id": by_title[key]["id"],
         "title": title,
         "body": _PREFIX + json.dumps(
             [{"type": kind, "content": value}
              for index in sections for kind, value in _SECTIONS[index][2]],
             ensure_ascii=False,
         )}
        for key, title, sections in cards
    ]
