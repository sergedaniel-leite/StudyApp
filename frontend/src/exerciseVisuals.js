// First illustrated exercises. Key on the authored wording, not database IDs:
// an edited statement must not inherit stale measurements or a misleading marking.
const figures = new Map([
  // Théorème de Pythagore · 4e
  ["ABC rectangle en A : quelle est l’hypoténuse ?", {"type": "triangle", "vertices": "ABC", "right": true, "labels": [null, null, null]}],
  ["Triangle rectangle : côtés de l’angle droit 3 cm et 4 cm. Hypoténuse ? (en cm)", {"type": "triangle", "right": true, "labels": ["3 cm", "4 cm", "?"], "unknown": "hypoténuse"}],
  ["Un triangle a des côtés 3,4,5 cm. Est-il rectangle ?", {"type": "triangle", "right": false, "rightInSolution": true, "labels": ["3 cm", "4 cm", "5 cm"]}],
  ["Triangle rectangle : hypoténuse 10 cm, autre côté 6 cm. Troisième côté ? (en cm)", {"type": "triangle", "right": true, "labels": ["6 cm", "?", "10 cm"], "unknown": "autre côté de l’angle droit"}],
  ["Triangle rectangle : côtés de l’angle droit 5 cm et 12 cm. Hypoténuse ?", {"type": "triangle", "right": true, "labels": ["5 cm", "12 cm", "?"], "unknown": "hypoténuse"}],
  // Volumes de solides · 4e
  ["Pavé 2 cm × 3 cm × 4 cm : volume ? (en cm³)", {"type": "box", "edges": ["4 cm", "3 cm", "2 cm"], "shape": "Pavé droit"}],
  ["Cube de 3 cm de côté : volume ? (en cm³)", {"type": "box", "edges": ["3 cm", null, null], "shape": "Cube"}],
  ["Pavé : aire de base 12 cm², hauteur 5 cm : volume ? (en cm³)", {"type": "box", "edges": [null, null, "5 cm"], "shape": "Pavé droit", "base": "12 cm²"}],
  ["Cylindre : rayon 2 cm, hauteur 3 cm. Volume sous la forme kπ : donne k.", {"type": "cylinder", "radius": "2 cm", "height": "3 cm"}],
  // Théorème de Thalès · 3e
  ["Dans le triangle ABC, D appartient à [AB], E appartient à [AC] et (DE) est parallèle à (BC). On sait que AB/AC = 2/5 et AD = 6 cm. Quelle est la longueur AE (en cm) ?", {"type": "thales", "length": "6 cm"}],
  ["Dans le triangle ABC, D appartient à [AB], E appartient à [AC] et (DE) est parallèle à (BC). On sait que AB/AC = 3/4 et AD = 9 cm. Quelle est la longueur AE (en cm) ?", {"type": "thales", "length": "9 cm"}],
  ["Dans le triangle ABC, D appartient à [AB], E appartient à [AC] et (DE) est parallèle à (BC). On sait que AB/AC = 4/7 et AD = 8 cm. Quelle est la longueur AE (en cm) ?", {"type": "thales", "length": "8 cm"}],
]);

export function exerciseVisual(statement = '') {
  return figures.get(String(statement ?? '').normalize('NFC').replace(/\s+/gu, ' ').trim()) ?? null;
}
