import React from 'react';
import './proportionalityLessonTable.css';

export default function ProportionalityLessonTable() {
  return <figure className="proportionality-lesson-table">
    <table>
      <caption>Combien coûtent 10 mètres de ruban ?</caption>
      <thead>
        <tr><th scope="col">Longueur</th><th scope="col">4 m</th><th scope="col">10 m</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">Prix</th><td>11 €</td><td><strong aria-label="Prix à trouver">x</strong></td></tr>
      </tbody>
    </table>
    <figcaption>Multiplie en diagonale : 4 × x = 10 × 11.</figcaption>
  </figure>;
}
