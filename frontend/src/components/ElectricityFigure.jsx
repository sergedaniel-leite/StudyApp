import React from 'react';
import './ElectricityFigure.css';

const captions = {
  series: ['En série : une seule boucle', 'Une pile et deux lampes se suivent dans une seule boucle, sans branchement.'],
  parallel: ['En dérivation : deux branches', 'Les deux lampes sont sur des branches différentes, reliées aux mêmes points de jonction.'],
  meters: ['A en série, V aux bornes de la lampe', 'L’ampèremètre A est inséré dans la boucle. Le voltmètre V relie les points P et Q de chaque côté de la lampe.'],
  identify: ['Observe le trajet dans le circuit.', 'Une pile en bas et deux lampes côte à côte en haut sont reliées par des fils formant un rectangle sans jonction.'],
  terminals: ['La tension à mesurer est celle de la lampe.', 'La lampe est placée entre les points P et Q sur le circuit. Aucun appareil de mesure n’est encore branché.'],
  voltmeter: ['Le voltmètre relie P et Q.', 'Le voltmètre V est en dérivation aux bornes de la lampe, entre P et Q.'],
  voltages: ['Quelle tension aux bornes de chaque lampe ?', 'Une pile fournit 6 volts à deux lampes en dérivation. Les tensions U₁ et U₂ sont à trouver.'],
  voltagesSolution: ['U₁ = U₂ = 6 V', 'Chaque lampe est reliée aux mêmes points de jonction que la pile : la tension à ses bornes vaut 6 volts.'],
};

function Symbol({ x, y, letter }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle r="12" />
    {letter ? <text y="1" dominantBaseline="middle" textAnchor="middle">{letter}</text> : <path d="M-8 -8 8 8 M-8 8 8 -8" />}
  </g>;
}

function Cell({ y }) {
  return <g>
    <path d={`M42 ${y} H134 M144 ${y} H238 M134 ${y - 12} v24 M144 ${y - 7} v14`} />
    <text x="117" y={y + 3} textAnchor="middle">+</text>
  </g>;
}

function Loop({ kind }) {
  const two = kind === 'series' || kind === 'identify';
  const voltage = kind === 'meters' || kind === 'voltmeter';
  const terminals = voltage || kind === 'terminals';
  return <>
    <path d={two ? 'M42 126 V68 H89 M113 68 H178 M202 68 H238' : 'M42 126 V68 H128 M152 68 H238'} />
    <path d={kind === 'meters' ? 'M238 68 V86 M238 110 V126' : 'M238 68 V126'} />
    <Cell y={126} />
    {two ? <><Symbol x={101} y={68} /><Symbol x={190} y={68} /></> : <Symbol x={140} y={68} />}
    {voltage && <g className="electricity-annotation">
      <path d="M92 68 V25 H128 M152 25 H188 V68" />
      <Symbol x={140} y={25} letter="V" />
    </g>}
    {kind === 'meters' && <g className="electricity-annotation"><Symbol x={238} y={98} letter="A" /></g>}
    {terminals && <g>
      <circle className="electricity-node" cx="92" cy="68" r="3" /><circle className="electricity-node" cx="188" cy="68" r="3" />
      <text x="92" y="91" textAnchor="middle">P</text><text x="188" y="91" textAnchor="middle">Q</text>
    </g>}
  </>;
}

function Branches({ kind }) {
  const measured = kind !== 'parallel';
  const solved = kind === 'voltagesSolution';
  return <>
    <path d="M42 126 V36 H128 M152 36 H238 V126 M42 81 H128 M152 81 H238" />
    <Cell y={126} />
    <Symbol x={140} y={36} /><Symbol x={140} y={81} />
    <circle className="electricity-node" cx="42" cy="81" r="3" /><circle className="electricity-node" cx="238" cy="81" r="3" />
    {measured && <g className="electricity-annotation">
      <text x="140" y="16" textAnchor="middle">U₁ = {solved ? '6 V' : '?'}</text>
      <text x="140" y="62" textAnchor="middle">U₂ = {solved ? '6 V' : '?'}</text>
      <text x="140" y="158" textAnchor="middle">Pile : 6 V</text>
    </g>}
  </>;
}

export default function ElectricityFigure({ kind }) {
  const caption = captions[kind];
  if (!caption) return null;
  const voltages = kind.startsWith('voltages');
  const branches = kind === 'parallel' || voltages;
  return <figure className="exercise-visual electricity-figure" data-electricity-figure={kind}>
    <svg viewBox={voltages ? '0 0 280 165' : branches ? '0 17 280 129' : ['meters', 'voltmeter'].includes(kind) ? '0 0 280 146' : '0 41 280 105'} role="img" aria-label={caption[1]}>
      {branches ? <Branches kind={kind} /> : <Loop kind={kind} />}
    </svg>
    <figcaption>{caption[0]}</figcaption>
  </figure>;
}
