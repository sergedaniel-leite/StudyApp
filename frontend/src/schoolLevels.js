export const collegeLevels = ['6e', '5e', '4e', '3e'];
export const lyceeLevels = ['2nde', '1re', 'tle'];
export const levels = [...collegeLevels, ...lyceeLevels];
const names = { '2nde': 'Seconde', '1re': 'Première', tle: 'Terminale' };
const paths = { '2nde': 'seconde', '1re': 'premiere', tle: 'terminale' };
export const levelLabel = level => names[level] || level;
export const levelPath = level => paths[level] ? `/lycee/${paths[level]}` : `/college/${level}`;
export const trackLabel = track => ({
  commun: 'Maths du tronc commun',
  specialite: 'Spécialité',
  complementaires: 'Maths complémentaires',
  expertes: 'Maths expertes',
})[track];
