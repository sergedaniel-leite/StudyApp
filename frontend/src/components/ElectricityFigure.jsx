import React from 'react';
import './ElectricityFigure.css';

const captions = {
  closedSwitch: ['Circuit fermé : la lampe s’allume.', 'L’interrupteur est fermé. Le fil, la pile et la lampe forment une boucle complète ; la lampe est allumée.'],
  openSwitch: ['Circuit ouvert : la lampe est éteinte.', 'L’interrupteur ouvert rompt la boucle. Aucun courant ne traverse la lampe.'],
  switchExercise: ['Observe la position de l’interrupteur.', 'La pile et la lampe sont en série avec un interrupteur dont le levier ne touche pas le second contact.'],
  identifyParallel: ['Observe les connexions des deux lampes.', 'Les deux lampes sont dessinées l’une au-dessus de l’autre. Chacune est reliée aux mêmes points à gauche et à droite.'],
  branchExercise: ['La branche du haut est ouverte.', 'Dans le montage, un interrupteur est ouvert sur la branche du haut. La branche du bas est reliée à la pile sans interrupteur.'],
  branchSolution: ['La branche du bas reste alimentée.', 'La lampe du haut est éteinte. La lampe du bas est allumée, car sa boucle avec la pile est fermée.'],
  ammeter: ['L’ampèremètre A fait partie de la boucle.', 'L’ampèremètre est branché en série, sur le même trajet que la lampe.'],
  ohmCourse: ['Pour R = 100 Ω : à 0,10 A, on lit 10 V.', 'Graphique de la tension U en volts en fonction de l’intensité I en ampères. La droite passe par l’origine et par le point 0,10 ampère, 10 volts.'],
  ohmExercise: ['Repère 0,5 A sur l’axe horizontal pour trouver U.', 'Droite d’un conducteur de 20 ohms. Le guide vertical à 0,5 ampère s’arrête au niveau de la droite. La tension se lit sur l’axe vertical, gradué de 0 à 20 volts par pas de 5.'],
  ohmSolution: ['À 0,5 A, on lit 10 V : U = 20 × 0,5.', 'La lecture sur l’axe vertical donne 10 volts pour une intensité de 0,5 ampère.'],
  series: ['En série : une seule boucle', 'Une pile et deux lampes se suivent dans une seule boucle, sans branchement.'],
  parallel: ['En dérivation : deux branches', 'Les deux lampes sont sur des branches différentes, reliées aux mêmes points de jonction.'],
  meters: ['A en série, V aux bornes de la lampe', 'L’ampèremètre A est inséré dans la boucle. Le voltmètre V relie les points P et Q de chaque côté de la lampe.'],
  identify: ['Observe le trajet dans le circuit.', 'Une pile en bas et deux lampes côte à côte en haut sont reliées par des fils formant un rectangle sans jonction.'],
  terminals: ['La tension à mesurer est celle de la lampe.', 'La lampe est placée entre les points P et Q sur le circuit. Aucun appareil de mesure n’est encore branché.'],
  voltmeter: ['Le voltmètre relie P et Q.', 'Le voltmètre V est en dérivation aux bornes de la lampe, entre P et Q.'],
  voltages: ['Quelle tension aux bornes de chaque lampe ?', 'Une pile fournit 6 volts à deux lampes en dérivation. Les tensions U₁ et U₂ sont à trouver.'],
  voltagesSolution: ['U₁ = U₂ = 6 V', 'Chaque lampe est reliée aux mêmes points de jonction que la pile : la tension à ses bornes vaut 6 volts.'],
};

function Symbol({ x, y, letter, lit = false }) {
  return <g transform={`translate(${x} ${y})`}>
    {lit && <path className="electricity-annotation" d="M-17 -9 l-5 -3 M0 -17 v-5 M17 -9 l5 -3" />}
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

function Switch({ y, closed }) {
  return <g>
    <path d={closed ? `M185 ${y} H215` : `M185 ${y} L213 ${y - 14}`} />
    <circle className="electricity-node" cx="185" cy={y} r="2.5" />
    <circle className="electricity-node" cx="215" cy={y} r="2.5" />
  </g>;
}

function SwitchLoop({ kind }) {
  const closed = kind === 'closedSwitch';
  return <>
    <path d="M42 126 V68 H92 M116 68 H185 M215 68 H238 V126" />
    <Switch y={68} closed={closed} />
    <Symbol x={104} y={68} lit={closed} />
    <Cell y={126} />
  </>;
}

function OhmGraph({ kind }) {
  const course = kind === 'ohmCourse';
  const solved = kind !== 'ohmExercise';
  const x = 56, y = 160, dx = 44, dy = 28;
  return <>
    <path d="M56 42 V160 H244 m-5 -4 5 4 -5 4 M52 47 l4 -5 4 5" />
    <text x="50" y="23">U (V)</text><text x="212" y="212">I (A)</text>
    {[0, 1, 2, 3, 4].map(t => <g className="electricity-axis" key={t}>
      <text x={x - 11} y={y - t * dy + 5} textAnchor="end">{t * 5}</text>
      {t > 0 && <>
        <path className="electricity-grid" d={`M${x} ${y - t * dy} H${x + 4 * dx} M${x + t * dx} ${y} V${y - 4 * dy}`} />
        <text x={x + t * dx} y={y + 22} textAnchor="middle">{(t * (course ? 0.05 : 0.25)).toFixed(2).replace('.', ',').replace(/0$/, '').replace(/,0$/, '')}</text>
      </>}
    </g>)}
    <path d="M56 160 L232 48" className="electricity-annotation" />
    <g className="electricity-annotation">
      <path d={solved ? 'M144 160 V104 H56' : 'M144 160 V104'} strokeDasharray="4 4" />
      <circle className="electricity-node" cx="144" cy="104" r="4" />
    </g>
  </>;
}

function Loop({ kind }) {
  const two = kind === 'series' || kind === 'identify';
  const voltage = kind === 'meters' || kind === 'voltmeter';
  const terminals = voltage || kind === 'terminals';
  return <>
    <path d={two ? 'M42 126 V68 H89 M113 68 H178 M202 68 H238' : 'M42 126 V68 H128 M152 68 H238'} />
    <path d={['meters', 'ammeter'].includes(kind) ? 'M238 68 V86 M238 110 V126' : 'M238 68 V126'} />
    <Cell y={126} />
    {two ? <><Symbol x={101} y={68} /><Symbol x={190} y={68} /></> : <Symbol x={140} y={68} />}
    {voltage && <g className="electricity-annotation">
      <path d="M92 68 V25 H128 M152 25 H188 V68" />
      <Symbol x={140} y={25} letter="V" />
    </g>}
    {['meters', 'ammeter'].includes(kind) && <g className="electricity-annotation"><Symbol x={238} y={98} letter="A" /></g>}
    {terminals && <g>
      <circle className="electricity-node" cx="92" cy="68" r="3" /><circle className="electricity-node" cx="188" cy="68" r="3" />
      <text x="92" y="91" textAnchor="middle">P</text><text x="188" y="91" textAnchor="middle">Q</text>
    </g>}
  </>;
}

function Branches({ kind }) {
  const measured = kind.startsWith('voltages');
  const open = kind.startsWith('branch');
  const solved = kind === 'voltagesSolution';
  return <>
    <path d={open ? "M42 126 V36 H128 M152 36 H185 M215 36 H238 V126 M42 81 H128 M152 81 H238" : "M42 126 V36 H128 M152 36 H238 V126 M42 81 H128 M152 81 H238"} />
    {open && <Switch y={36} closed={false} />}
    <Cell y={126} />
    <Symbol x={140} y={36} /><Symbol x={140} y={81} lit={kind === 'branchSolution'} />
    <circle className="electricity-node" cx="42" cy="81" r="3" /><circle className="electricity-node" cx="238" cy="81" r="3" />
    {measured && <g className="electricity-annotation">
      <text x="140" y="16" textAnchor="middle">U₁ = {solved ? '6 V' : '?'}</text>
      <text x="140" y="62" textAnchor="middle">U₂ = {solved ? '6 V' : '?'}</text>
      <text x="140" y="158" textAnchor="middle">Pile : 6 V</text>
    </g>}
  </>;
}

export default function ElectricityFigure({ kind }) {
  const caption = Object.hasOwn(captions, kind) ? captions[kind] : null;
  if (!caption) return null;
  const voltages = kind.startsWith('voltages');
  const branches = ['parallel', 'identifyParallel'].includes(kind) || voltages || kind.startsWith('branch');
  const switchLoop = ['closedSwitch', 'openSwitch', 'switchExercise'].includes(kind);
  const ohm = kind.startsWith('ohm');
  const viewBox = ohm ? '0 0 280 220'
    : voltages ? '0 0 280 165'
    : branches ? '0 10 280 136'
    : ['meters', 'voltmeter'].includes(kind) ? '0 0 280 146' : '0 41 280 105';
  return <figure className="exercise-visual electricity-figure" data-electricity-figure={kind}>
    <svg viewBox={viewBox} role="img" aria-label={caption[1]}>
      {ohm ? <OhmGraph kind={kind} /> : switchLoop ? <SwitchLoop kind={kind} /> : branches ? <Branches kind={kind} /> : <Loop kind={kind} />}
    </svg>
    <figcaption>{caption[0]}</figcaption>
  </figure>;
}
