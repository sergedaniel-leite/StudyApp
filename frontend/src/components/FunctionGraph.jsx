import React from 'react';
import { BookOpen } from 'lucide-react';

const graphs = {
  image: { name: 'f', calculate: x => x + 1, yMin: -2, yMax: 5, result: 3, inputs: [2], mode: 'image' },
  antecedents: { name: 'f', calculate: x => x * x, yMin: -1, yMax: 9, result: 4, inputs: [-2, 2], mode: 'antecedents' },
  rappelImage: { name: 'g', calculate: x => 1 - x, yMin: -2, yMax: 5, result: 2, inputs: [-1], mode: 'image' },
  rappelAntecedents: { name: 'g', calculate: x => x + 2, yMin: -2, yMax: 5, result: 1, inputs: [-1], mode: 'antecedents' },
};

export function isFunctionGraph(diagram) {
  return diagram?.type === 'function_graph' && Object.hasOwn(graphs, diagram.variant);
}

const range = (min, max) => Array.from({ length: max - min + 1 }, (_, i) => i + min);
const number = n => String(n).replace('-', '−');

function GuideArrow({ from, to }) {
  const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const a = [to[0] - 8 * Math.cos(angle - 0.48), to[1] - 8 * Math.sin(angle - 0.48)];
  const b = [to[0] - 8 * Math.cos(angle + 0.48), to[1] - 8 * Math.sin(angle + 0.48)];
  return <>
    <path d={`M${from.join(' ')} L${to.join(' ')}`} className="function-graph-guide-line" />
    <path d={`M${a.join(' ')} L${to.join(' ')} L${b.join(' ')}`} className="function-graph-guide-tip" />
  </>;
}

export default function FunctionGraph({ diagram, showReading = false }) {
  if (!isFunctionGraph(diagram)) return null;
  const { name, calculate, yMin, yMax, result, inputs, mode } = graphs[diagram.variant];
  const x = n => 32 + (n + 3) * 42;
  const y = n => 226 - ((n - yMin) * 200) / (yMax - yMin);
  const xValues = range(-3, 3);
  const yValues = range(yMin, yMax);
  const points = range(0, 60).map(i => {
    const n = -3 + i / 10;
    return `${x(n).toFixed(2)},${y(calculate(n)).toFixed(2)}`;
  }).join(' ');
  return <figure className="function-graph">
    <svg viewBox="0 0 320 256" role="img"
      aria-label={`Courbe de ${name} sur un repère gradué. Axe horizontal : x. Axe vertical : ${name}(x). Les coordonnées sont disponibles sous le graphique.`}>
      <g className="function-graph-grid" aria-hidden="true">
        {xValues.map(n => <line key={n} x1={x(n)} y1={y(yMax)} x2={x(n)} y2={y(yMin)} />)}
        {yValues.map(n => <line key={n} x1={x(-3)} y1={y(n)} x2={x(3)} y2={y(n)} />)}
      </g>
      <g className="function-graph-axes" aria-hidden="true">
        <path d={`M${x(-3)-5} ${y(0)} H${x(3)+13} m-6 -4 l6 4 -6 4`} />
        <path d={`M${x(0)} ${y(yMin)+6} V${y(yMax)-12} m-4 6 l4 -6 4 6`} />
      </g>
      <g className="function-graph-labels" aria-hidden="true">
        {xValues.filter(n => n).map(n => <text key={n} x={x(n)} y={y(0)+18} textAnchor="middle">{number(n)}</text>)}
        {yValues.filter(n => n).map(n => <text key={n} x={x(0)-8} y={y(n)+5} textAnchor="end">{number(n)}</text>)}
        <text x={x(0)+7} y={y(0)+16} textAnchor="start">0</text>
        <text x={x(3)+19} y={y(0)+5}>x</text>
        <text x={x(0)+10} y={16}>{name}(x)</text>
      </g>
      <polyline className="function-graph-curve" points={points} aria-hidden="true" />
      {showReading && <g aria-hidden="true">
        {inputs.map(n => <g key={n}>
          {mode === 'image' ? <>
            <GuideArrow from={[x(n), y(0)]} to={[x(n), y(result)]} />
            <GuideArrow from={[x(n), y(result)]} to={[x(0), y(result)]} />
          </> : <>
            <GuideArrow from={[x(0), y(result)]} to={[x(n), y(result)]} />
            <GuideArrow from={[x(n), y(result)]} to={[x(n), y(0)]} />
          </>}
          <circle className="function-graph-mark" cx={x(n)} cy={y(result)} r="4.3" />
        </g>)}
      </g>}
    </svg>
    <figcaption>{showReading ? 'Les flèches montrent le sens de lecture.' : `Courbe de la fonction ${name} · 1 unité par graduation.`}</figcaption>
    {!showReading && <details className="function-graph-coordinates">
      <summary>Lire les coordonnées sous forme de tableau</summary>
      <table>
        <caption>Coordonnées de la courbe pour les abscisses entières représentées</caption>
        <thead><tr><th scope="col">x</th><th scope="col">{name}(x)</th></tr></thead>
        <tbody>{xValues.map(n => <tr key={n}><th scope="row">{number(n)}</th><td>{number(calculate(n))}</td></tr>)}</tbody>
      </table>
    </details>}
  </figure>;
}

export function FunctionCourseReminder({ diagram }) {
  if (!isFunctionGraph(diagram)) return null;
  const image = graphs[diagram.variant].mode === 'image';
  return <details className="function-course-reminder">
    <summary><BookOpen size={18} aria-hidden="true" /> Rappel de cours</summary>
    <div className="function-course-copy">
      <p>{image
        ? 'Pour lire une image, pars de la valeur de x sur l’axe horizontal. Va verticalement jusqu’à la courbe, puis horizontalement jusqu’à l’axe vertical.'
        : 'Pour lire les antécédents, pars de la valeur cherchée sur l’axe vertical. Va horizontalement jusqu’à chaque intersection avec la courbe, puis lis les abscisses.'}</p>
      <p><strong>Autre exemple :</strong> {image ? 'sur cette courbe de g, l’image de −1 est 2.' : 'sur cette courbe de g, un antécédent de 1 est −1.'}</p>
      <FunctionGraph diagram={{ type: 'function_graph', variant: image ? 'rappelImage' : 'rappelAntecedents' }} showReading />
    </div>
  </details>;
}
