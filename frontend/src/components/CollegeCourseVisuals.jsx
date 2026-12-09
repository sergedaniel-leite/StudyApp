import React, { useState } from 'react';
import './CourseReadingGraphs.css';

function Figure({ title, children, controls, caption }) {
  return <figure className="course-reading-figure" data-course-visual="college">
    <strong>{title}</strong>
    {children}
    {controls}
    <figcaption aria-live="polite">{caption}</figcaption>
  </figure>;
}

function Diagram({ label, height = 130, children }) {
  return <svg viewBox={`0 0 310 ${height}`} role="img" aria-label={label}>{children}</svg>;
}

function Options({ label, values, active, onChange }) {
  return <div className="course-reading-controls" role="group" aria-label={label}>
    {values.map((name, i) => <button key={name} type="button" aria-pressed={i === active} onClick={() => onChange(i)}>{name}</button>)}
  </div>;
}

function Fractions() {
  const [parts, setParts] = useState(3);
  return <Figure title="Lire une fraction sur une bande"
    controls={<Options label="Nombre de parts choisies" values={['1 part', '2 parts', '3 parts', '4 parts']} active={parts - 1} onChange={(i) => setParts(i + 1)} />}
    caption={`La bande entière est partagée en quatre parts égales. On en prend ${parts} : cela fait ${parts}/4.`}>
    <Diagram height={75} label={`Bande de 4 parts égales, ${parts} coloriées`}>
      {Array.from({ length: 4 }, (_, i) => <g key={i}>
        <rect x={15 + 70 * i} y="14" width="70" height="45"
          fill={i < parts ? 'var(--reading-accent)' : 'none'} fillOpacity=".22" stroke="currentColor" />
        {i < parts && <text x={50 + 70 * i} y="41" textAnchor="middle">1/4</text>}
      </g>)}
    </Diagram>
  </Figure>;
}

const water = [
  ['Solide', 'Dans le solide, les particules restent proches, dans une disposition régulière.'],
  ['Liquide', 'La fusion transforme le solide en liquide. Les particules restent proches, mais se déplacent les unes par rapport aux autres.'],
  ['Gaz', 'Lors de la vaporisation, des particules quittent le liquide. Dans le gaz, elles sont beaucoup plus espacées.'],
];
const dotOffsets = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1]];
function StatesOfWater() {
  const [stage, setStage] = useState(0);
  return <Figure title="La même eau, trois états"
    controls={<Options label="État de l’eau" values={water.map(([name]) => name)} active={stage} onChange={setStage} />}
    caption={water[stage][1]}>
    <Diagram height={120} label={`Représentation simplifiée de particules : ${water[stage][0]}`}>
      <rect x="70" y="12" width="170" height="92" rx="8" fill="none" stroke="currentColor" />
      {dotOffsets.map(([x, y], i) => {
        const pos = stage === 0 ? [127 + x * 18, 68 + y * 18]
          : stage === 1 ? [120 + x * 21 + (y ? 7 : -1), 64 + y * 21 + (i % 3) * 4]
            : [92 + x * 39 + (y ? 10 : 0), 28 + y * 48 + (i % 3) * 5];
        return <circle key={i} cx={pos[0]} cy={pos[1]} r="6" className="course-reading-mark" />;
      })}
    </Diagram>
  </Figure>;
}

function RelativeNumbers() {
  const x = (n) => 24 + (n + 7) * 29;
  return <Figure title="Comparer deux nombres négatifs" caption="−6 est à gauche de −4 sur la droite graduée : −6 < −4. Il est pourtant plus loin de zéro.">
    <Diagram height={81} label="Droite graduée de moins sept à deux, avec moins six à gauche de moins quatre">
      <path d="M12 37H298m-6-4 6 4-6 4" className="course-reading-axis" />
      {Array.from({ length: 10 }, (_, i) => i - 7).map((n) => <g key={n}>
        <line x1={x(n)} y1="31" x2={x(n)} y2="43" className="course-reading-axis" />
        {[-6, -4].includes(n) && <circle cx={x(n)} cy="37" r="5" className="course-reading-mark" />}
        <text x={x(n)} y="64" textAnchor="middle" className={[-6, -4].includes(n) ? 'course-reading-result' : ''}>{n < 0 ? `−${-n}` : n}</text>
      </g>)}
    </Diagram>
  </Figure>;
}

function Density() {
  return <Figure title="Même volume, masses différentes"
    caption="À volume égal, l’échantillon B est plus dense : A vaut 80 ÷ 100 = 0,8 g/mL et B vaut 120 ÷ 100 = 1,2 g/mL.">
    <Diagram height={140} label="Les deux récipients contiennent 100 millilitres ; l’échantillon A pèse 80 grammes et B 120 grammes">
      {[84, 226].map((x, i) => <g key={x}>
        <path d={`M${x - 37} 20V105h74V20`} className="course-reading-axis" />
        <rect x={x - 36} y="54" width="72" height="50" fill="var(--reading-accent)" fillOpacity={i ? '.30' : '.13'} />
        <line x1={x - 36} y1="54" x2={x + 36} y2="54" className="course-reading-guide" />
        <text x={x} y="41" textAnchor="middle">100 mL</text>
        <text x={x} y="130" textAnchor="middle" className="course-reading-result">{i ? 'B : 120 g' : 'A : 80 g'}</text>
      </g>)}
    </Diagram>
  </Figure>;
}

function Pythagoras() {
  const [step, setStep] = useState(0);
  return <Figure title="Repérer d’abord le bon côté"
    controls={<Options label="Repères du triangle" values={['Angle droit', 'Hypoténuse', 'Calcul']} active={step} onChange={setStep} />}
    caption={['Le petit carré indique que le triangle est rectangle en A.', 'Le côté BC, opposé à l’angle droit, est l’hypoténuse.', 'BC² = 6² + 8² = 36 + 64 = 100. Donc BC = 10 cm.'][step]}>
    <Diagram height={172} label={step === 2 ? 'Triangle rectangle en A, avec deux côtés de 6 et 8 centimètres et une hypoténuse de 10 centimètres' : 'Triangle rectangle en A, avec deux côtés de 6 et 8 centimètres'}>
      <path d="M74 29V134H224Z" className="course-reading-curve" />
      <path d="M74 117H91V134" className={step ? 'course-reading-axis' : 'course-reading-guide course-reading-measure'} />
      {step > 0 && <path d="M74 29L224 134" className="course-reading-guide course-reading-measure" style={{ strokeWidth: 4 }} />}
      <text x="60" y="149">A</text><text x="59" y="27">B</text><text x="231" y="143">C</text>
      <text x="23" y="86">6 cm</text><text x="132" y="155">8 cm</text>
      {step > 0 && <text x="158" y="67" className="course-reading-result">{step === 2 ? '10 cm' : 'BC'}</text>}
    </Diagram>
  </Figure>;
}

function Motion() {
  const [mode, setMode] = useState(0);
  const pts = mode ? [35, 78, 162, 275] : [35, 115, 195, 275];
  return <Figure title="Même durée entre les positions"
    controls={<Options label="Type de mouvement" values={['Vitesse constante', 'Vitesse qui augmente']} active={mode} onChange={setMode} />}
    caption={mode ? 'Les points sont de plus en plus espacés : la distance parcourue chaque seconde augmente.' : 'Les points sont régulièrement espacés : la même distance est parcourue chaque seconde.'}>
    <Diagram height={95} label={mode ? 'Quatre positions prises à une seconde d’intervalle, de plus en plus espacées' : 'Quatre positions prises à une seconde d’intervalle, régulièrement espacées'}>
      <path d="M18 45H294m-6-4 6 4-6 4" className="course-reading-axis" />
      {pts.map((x, i) => <g key={i}>
        <circle cx={x} cy="45" r="5" className="course-reading-mark" />
        <text x={x} y="70" textAnchor="middle">{i} s</text>
      </g>)}
    </Diagram>
  </Figure>;
}

const thalesPairs = [
  ['AD et AB', 'AD', 'AB'],
  ['AE et AC', 'AE', 'AC'],
  ['DE et BC', 'DE', 'BC'],
];
const thalesFigures = [
  { title: 'Triangles emboîtés', points: { A: [45, 31], D: [89.5, 93.5], E: [155, 93.5], B: [134, 156], C: [265, 156] },
    labels: { A: [31, 26], D: [74, 97], E: [164, 94], B: [122, 175], C: [270, 165] }, edges: ['AB', 'AC', 'DE', 'BC'] },
  { title: 'Configuration papillon', points: { A: [155, 93], D: [83, 61], E: [83, 125], B: [263, 141], C: [263, 45] },
    labels: { A: [153, 113], D: [67, 60], E: [68, 139], B: [271, 145], C: [271, 45] }, edges: ['DB', 'EC', 'DE', 'BC'] },
];

function Thales() {
  const [pair, setPair] = useState(0);
  const [mode, setMode] = useState(0);
  const [name, small, big] = thalesPairs[pair];
  const { title, points, labels, edges } = thalesFigures[mode];
  const line = ([first, last]) => 'M' + points[first].join(' ') + 'L' + points[last].join(' ');
  return <Figure title="Associer les côtés dans la figure de Thalès"
    controls={<>
      <Options label="Configuration de Thalès" values={thalesFigures.map(f => f.title)} active={mode} onChange={setMode} />
      <Options label="Paire de côtés" values={thalesPairs.map(([label]) => label)} active={pair} onChange={setPair} />
    </>}
    caption={`DE et BC sont parallèles. ${name} occupent la même place dans les triangles ADE et ABC : AD/AB = AE/AC = DE/BC.`}>
    <Diagram height={186} label={`${title} : DE parallèle à BC ; côtés correspondants sélectionnés : ${name}`}>
      <path d={edges.map(line).join(' ')} className="course-reading-axis" />
      <path d={line(big)} className="course-reading-guide course-reading-measure" style={{ strokeWidth: 4 }} />
      <path d={line(small)} className="course-reading-curve" style={{ strokeWidth: 3 }} />
      {Object.entries(labels).map(([label, [x, y]]) => <text key={label} x={x} y={y}>{label}</text>)}
    </Diagram>
  </Figure>;
}

const ohmValues = [['0,02', 2], ['0,04', 4], ['0,06', 6], ['0,08', 8]];
function Ohm() {
  const [index, setIndex] = useState(2);
  const [i, u] = ohmValues[index];
  const x = 48 + (index + 1) * 57;
  const y = 131 - u * 13;
  return <Figure title="Loi d’Ohm : relier le circuit et la droite"
    controls={<Options label="Intensité dans la résistance" values={ohmValues.map(([value]) => `${value} A`)} active={index} onChange={setIndex} />}
    caption={`R = 100 Ω. Pour I = ${i} A, on lit U = ${u} V sur la droite. On le retrouve par le calcul : U = R × I = 100 Ω × ${i} A = ${u} V.`}>
    <Diagram height={100} label="Schéma d’un générateur et d’une résistance de 100 ohms reliés en boucle">
      <path d="M133 47H52V79H136M176 79H255V47H176"
        className="course-reading-axis" />
      <rect x="133" y="37" width="43" height="20" fill="none" stroke="currentColor" />
      <text x="154" y="26" textAnchor="middle">100 Ω</text>
      <rect x="136" y="67" width="40" height="25" fill="var(--surface, white)" />
      <line x1="136" x2="150" y1="79" y2="79" className="course-reading-axis" />
      <line x1="150" x2="150" y1="69" y2="89" className="course-reading-axis" />
      <line x1="159" x2="159" y1="73" y2="85" className="course-reading-axis" />
      <line x1="159" x2="176" y1="79" y2="79" className="course-reading-axis" />
    </Diagram>
    <Diagram height={183} label={`Graphique de la tension en fonction de l’intensité, point sélectionné : ${i} ampère et ${u} volts`}>
      <path d="M48 13V131H293m-5-3 5 3-5 3M45 18l3-5 3 5" className="course-reading-axis" />
      <path d="M48 131L276 27" className="course-reading-curve" />
      <path d={`M48 ${y}H${x}V131`} className="course-reading-guide" />
      <circle cx={x} cy={y} r="5" className="course-reading-mark" />
      <text x="10" y="15">U (V)</text><text x="295" y="175" textAnchor="end">I (A)</text>
      <text x="39" y="144" textAnchor="end">0</text>
      {ohmValues.map(([value, tension], j) => <g key={value}>
        <text x={48 + (j + 1) * 57} y="152" textAnchor="middle">{value}</text>
        <text x="38" y={135 - tension * 13} textAnchor="end">{tension}</text>
      </g>)}
    </Diagram>
  </Figure>;
}

const collegeFigures = [
  ['6e', 'Fractions et partage', 'Comprendre : Fractions et partage', Fractions],
  ['6e', 'Fusion, solidification et évaporation', 'Comprendre : Fusion, solidification et évaporation', StatesOfWater],
  ['5e', 'Nombres relatifs : comparer', 'Comparer des relatifs', RelativeNumbers],
  ['5e', 'Masse, volume et masse volumique', 'Comparaison', Density],
  ['4e', 'Théorème de Pythagore', 'Hypoténuse et angle droit', Pythagoras],
  ['4e', 'Mouvement, trajectoire et vitesse', 'Vitesse moyenne', Motion],
  ['3e', 'Théorème de Thalès', 'Configuration', Thales],
  ['3e', 'Théorème de Thalès', 'Repérer les côtés qui se correspondent', Thales],
  ['3e', 'Loi d’Ohm et puissance électrique', "Loi d'Ohm", Ohm],
];

export default function CollegeCourseVisuals({ chapter, lessonTitle }) {
  const row = collegeFigures.find(([level, title, lesson]) =>
    chapter?.level === level && chapter?.title === title && lessonTitle === lesson);
  if (!row) return null;
  const Visual = row[3];
  return <Visual />;
}
