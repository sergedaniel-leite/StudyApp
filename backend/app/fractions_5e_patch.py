"""Insert the new public practice sequence without reusing attempted exercises."""
import json

from sqlalchemy.orm import Session

from .models import Chapter, ContentPack, Exercise, ExerciseGuide, Subject


PACK_ID = "5e-fractions-progression-v1"
ORIGINAL_STATEMENTS = (
    "Calcule 6/10 + 4/10 et simplifie le résultat.",
    "Calcule 9/16 + 7/16 et simplifie le résultat.",
    "Calcule 12/20 + 8/20 et simplifie le résultat.",
    "Calcule 10/10 − 4/10.",
    "Calcule 16/16 − 7/16.",
)

# Four new exercises follow the existing warm-up.
PRACTICE = (
    (
        "Additionner avec un dénominateur commun donné",
        r"Calcule \(\frac{1}{4}+\frac{1}{6}\). Utilise 12 comme dénominateur commun. Écris ta réponse sous la forme a/b, sans espaces.",
        "5/12",
        1,
        (
            "12 est divisible par 4 et par 6. On peut donc partager chaque unité en 12 parts égales et exprimer les deux fractions en douzièmes.",
            r"On multiplie le numérateur et le dénominateur par le même nombre : \(\frac{1}{4}=\frac{3}{12}\) et \(\frac{1}{6}=\frac{2}{12}\).",
            r"On additionne les nombres de parts, pas leur taille : \(\frac{3}{12}+\frac{2}{12}=\frac{5}{12}\).",
        ),
    ),
    (
        "Choisir un dénominateur commun pour soustraire",
        r"Calcule \(\frac{5}{6}-\frac{1}{4}\). Choisis toi-même un dénominateur commun, puis écris le résultat sous la forme d’une fraction irréductible a/b, sans espaces.",
        "7/12",
        2,
        (
            "Cherche un multiple de 6 qui soit aussi un multiple de 4. 6 ne convient pas, mais 12 convient : 12 = 2 × 6 et 12 = 3 × 4.",
            r"On réécrit les fractions : \(\frac{5}{6}=\frac{10}{12}\) et \(\frac{1}{4}=\frac{3}{12}\).",
            r"On retire 3 douzièmes de 10 douzièmes : \(\frac{10}{12}-\frac{3}{12}=\frac{7}{12}\). La fraction ne se simplifie pas.",
        ),
    ),
    (
        "Repérer l’erreur dans une addition de fractions",
        r"Noa écrit \(\frac{1}{3}+\frac{1}{4}=\frac{2}{7}\). Trouve son erreur et justifie ton calcul au brouillon. Saisis le vrai résultat sous la forme d’une fraction irréductible a/b, sans espaces.",
        "7/12",
        2,
        (
            "Noa a additionné les dénominateurs. Mais un tiers et un quart n’ont pas la même taille : les compter comme deux septièmes n’a pas de sens.",
            r"12 est divisible par 3 et par 4. On obtient deux fractions avec des parts de même taille : \(\frac{1}{3}=\frac{4}{12}\) et \(\frac{1}{4}=\frac{3}{12}\).",
            r"On compte les parts : \(\frac{4}{12}+\frac{3}{12}=\frac{7}{12}\).",
        ),
    ),
    (
        "Calculer la part restante d’un trajet",
        r"Lina parcourt \(\frac{2}{5}\) de son trajet le matin et \(\frac{1}{4}\) du trajet total l’après-midi. Quelle fraction du trajet lui reste-t-il à parcourir ? Écris une fraction irréductible a/b, sans espaces.",
        "7/20",
        3,
        (
            "Les deux fractions sont des parts du même trajet. 20 est un multiple de 5 et de 4 : on peut tout compter en vingtièmes.",
            r"Le matin, Lina parcourt \(\frac{2}{5}=\frac{8}{20}\) du trajet. L’après-midi, elle parcourt \(\frac{1}{4}=\frac{5}{20}\) du trajet.",
            r"Au total, elle a parcouru \(\frac{8}{20}+\frac{5}{20}=\frac{13}{20}\) du trajet.",
            r"Le trajet entier vaut \(\frac{20}{20}\). Il lui reste \(\frac{20}{20}-\frac{13}{20}=\frac{7}{20}\) du trajet.",
        ),
    ),
)


def apply_fractions_5e_patch(db: Session) -> dict:
    if db.query(ContentPack).filter_by(slug=PACK_ID).first():
        return {"pack_id": PACK_ID, "status": "already_applied"}

    chapter = (
        db.query(Chapter).join(Subject)
        .filter(Subject.slug == "mathematiques", Chapter.level == "5e",
                Chapter.title == "Additionner des fractions")
        .one_or_none()
    )
    if chapter is None:
        return {"pack_id": PACK_ID, "status": "chapter_missing"}

    exercises = (
        db.query(Exercise).filter_by(chapter_id=chapter.id)
        .order_by(Exercise.order_index, Exercise.id).all()
    )
    # Do not replace a sequence that was customised separately in /admin.
    if tuple(item.statement for item in exercises[:5]) != ORIGINAL_STATEMENTS:
        return {"pack_id": PACK_ID, "status": "sequence_preserved"}

    start = exercises[0].order_index
    if tuple(item.order_index for item in exercises[1:5]) != tuple(range(start + 1, start + 5)) or (
        len(exercises) > 5 and exercises[5].order_index <= start + 4
    ):
        return {"pack_id": PACK_ID, "status": "sequence_preserved"}

    # Keep old links, attempts and solutions intact, moving superseded drills to the end.
    last = max(item.order_index for item in exercises)
    for position, old in enumerate(exercises[1:5], start=1):
        old.order_index = last + position

    for offset, (title, statement, answer, difficulty, steps) in enumerate(PRACTICE, start=1):
        exercise = Exercise(
            chapter_id=chapter.id, title=title, statement=statement, exercise_type="text",
            options_json="[]", correct_answer=answer, correction="\n\n".join(steps),
            difficulty=difficulty, points=10, order_index=start + offset,
        )
        db.add(exercise)
        db.flush()
        db.add(ExerciseGuide(exercise_id=exercise.id, steps_json=json.dumps(steps, ensure_ascii=False)))

    db.add(ContentPack(slug=PACK_ID, title="Fractions en 5e : quatre nouveaux exercices progressifs"))
    db.commit()
    return {"pack_id": PACK_ID, "status": "applied", "created": 4}
