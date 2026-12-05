export const collegeLevels = ['6e', '5e', '4e', '3e'];
export const levels = [...collegeLevels, '2nde'];
export const levelLabel = level => level === '2nde' ? 'Seconde' : level;
export const levelPath = level => level === '2nde' ? '/lycee/seconde' : `/college/${level}`;
