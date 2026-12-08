const fifthGradeTrials = {
  mathematiques: 'Additionner des fractions',
  'physique-chimie': 'Séparer les mélanges',
};

export function courseSubjectTrial(chapter) {
  const subject = chapter?.subject?.slug;
  if (chapter?.level !== '5e' || !Object.hasOwn(fifthGradeTrials, subject)) return null;
  return chapter.title === fifthGradeTrials[subject] ? subject : null;
}
