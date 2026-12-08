const subjectAccents = new Set(['mathematiques', 'physique-chimie']);

export function courseSubjectAccent(chapter) {
  const subject = chapter?.subject?.slug;
  return subjectAccents.has(subject) ? subject : null;
}
