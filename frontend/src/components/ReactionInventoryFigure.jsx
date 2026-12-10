import React, { useState } from 'react';
import './reactionInventoryFigure.css';

const counts = {
  draft: { equation: "H₂ + O₂ → H₂O", atoms: [[2, 2], [2, 1]] },
  balanced: { equation: "2 H₂ + O₂ → 2 H₂O", atoms: [[4, 4], [2, 2]] },
};
const substances = ['Hydrogène H', 'Oxygène O'];

export default function ReactionInventoryFigure() {
  const [mode, setMode] = useState('draft');
  const current = counts[mode];
  const balanced = mode === 'balanced';
  return <figure className="reaction-inventory">
    <div className="reaction-inventory-controls" role="group" aria-label="Comparer les écritures de la réaction">
      <button type="button" aria-pressed={!balanced} onClick={() => setMode('draft')}>Avant ajustement</button>
      <button type="button" aria-pressed={balanced} onClick={() => setMode('balanced')}>Après ajustement</button>
    </div>
    <div aria-live="polite">
      <p className="reaction-inventory-equation" aria-label="Équation de la réaction">{current.equation}</p>
      <table>
        <caption>Nombre d’atomes de chaque élément</caption>
        <thead><tr><th scope="col">Élément</th><th scope="col">Réactifs</th><th scope="col">Produits</th></tr></thead>
        <tbody>
          {current.atoms.map(([left, right], i) => <tr key={substances[i]} data-match={left === right}>
            <th scope="row">{substances[i]}</th><td>{left}</td><td>{right}</td>
          </tr>)}
        </tbody>
      </table>
      <p className="reaction-inventory-result">{balanced
        ? 'Même nombre de H et de O des deux côtés : l’équation est équilibrée.'
        : 'Il y a deux atomes O à gauche mais un seul à droite. Cette écriture n’est pas équilibrée.'}</p>
    </div>
    <figcaption>Les indices ₂ restent en place. Lorsque tu ajustes, seuls les grands nombres devant les formules peuvent changer.</figcaption>
  </figure>;
}
