"""Question selection for the optional, unrecorded 5e fractions check."""
from .fractions_5e_patch import ORIGINAL_STATEMENTS, PRACTICE


SKILLS = (
    "Additionner des fractions de même dénominateur",
    "Mettre des fractions au dénominateur commun donné",
    "Choisir un dénominateur commun pour soustraire",
    "Repérer l’erreur d’addition des dénominateurs",
    "Calculer la part restante dans un problème",
)


def is_fractions_chapter(chapter, subject):
    return bool(chapter and subject and (subject.slug, chapter.level, chapter.title) == (
        "mathematiques", "5e", "Additionner des fractions",
    ))


def select_questions(chapter, subject, exercises):
    if not is_fractions_chapter(chapter, subject):
        return []
    expected = [ORIGINAL_STATEMENTS[0], *(entry[1] for entry in PRACTICE)]
    by_statement = {item.statement: item for item in exercises if item.exercise_type == "text"}
    if not all(statement in by_statement for statement in expected):
        return []
    return [by_statement[statement] for statement in expected]
