import React, { useId, useState } from 'react';
import './CourseReadingGraphs.css';
import './LyceeCourseVisuals.css';

const number = (value, fraction = 1) => value.toLocaleString('fr-FR', { maximumFractionDigits: fraction });
const seq = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);

function Frame({ title, kind, description, content, controls, caption, height = 190 }) {
  const titleId = useId();
  return <figure className="course-reading-figure lycee-course-visual" data-course-visual={kind}>
    <strong>{title}</strong>
    <svg viewBox={`0 0 310 ${height}`} role="img" aria-labelledby={titleId}>
      <title id={titleId}>{description}</title>
      <g aria-hidden="true">{content}</g>
    </svg>
    {controls}
    <figcaption>{caption}</figcaption>
  </figure>;
}

function Range({ min, max, value, set, label, units, step = 1 }) {
  const formatted = `${number(value)} ${units}`;
  return <label className="lycee-visual-slider">
    <span>{label} : <strong>{formatted}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value}
      aria-valuetext={formatted} onChange={(event) => set(Number(event.target.value))} />
  </label>;
}

function Curve({ xMax, yMax, xTicks, yTicks, xLabel, yLabel, curve, xMark, yMark, horizontal = null, reference = null }) {
  const X = (x) => 38 + 249 * x / xMax;
  const Y = (y) => 154 - 121 * y / yMax;
  const dots = seq(0, xMax, 100).map((x) => `${X(x)},${Y(curve(x))}`).join(' ');
  return <>
    {xTicks.map((x) => <g key={x}>
      <path d={`M${X(x)} 33V154`} className="course-reading-grid" />
      <text x={X(x)} y="171" textAnchor="middle">{number(x)}</text>
    </g>)}
    {yTicks.map((y) => <g key={y}>
      <path d={`M38 ${Y(y)}H287`} className="course-reading-grid" />
      <text x="30" y={Y(y) + 4} textAnchor="end">{number(y)}</text>
    </g>)}
    <path d="M38 31V154H292" className="course-reading-axis" />
    <text x="39" y="21">{yLabel}</text><text x="290" y="188" textAnchor="end">{xLabel}</text>
    {horizontal !== null && <path d={`M38 ${Y(horizontal)}H287`} className="course-reading-guide" />}
    <polyline points={dots} className="course-reading-curve" />
    {reference !== null && <circle cx={X(reference)} cy={Y(curve(reference))} r="3" className="lycee-quiet-mark" />}
    <path d={`M38 ${Y(yMark)}H${X(xMark)}V154`} className="course-reading-guide" />
    <circle cx={X(xMark)} cy={Y(yMark)} r="4" className="course-reading-mark" />
  </>;
}


function Cinetique() {
  const [t, set] = useState(4);
  const x = (z) => 10 * (1 - 2 ** (-z / 4));
  return <Frame kind="cinetique-demi-reaction-tle" title="Lire un temps de demi-réaction" height={202}
    description={`Courbe d’avancement vers un palier de 10 mmol. À 4 s, la courbe atteint 5 mmol. À ${number(t)} s, on lit ${number(x(t))} mmol.`}
    content={<Curve xMax={24} yMax={11} xTicks={[0, 4, 8, 12, 16, 20, 24]} yTicks={[0, 2.5, 5, 7.5, 10]}
      xLabel="Temps t (s)" yLabel="Avancement x (mmol)" curve={x} xMark={t} yMark={x(t)} reference={4} horizontal={10} />}
    controls={<Range min={0} max={24} step={0.5} value={t} set={set} label="Date de lecture" units="s" />}
    caption={<>Exemple : le palier est à 10 mmol, donc on cherche 5 mmol. La courbe atteint ce niveau à <strong>4 s</strong>.
      À {number(t)} s, on lit {number(x(t))} mmol.</>} />;
}


function Orbite() {
  const [angle, set] = useState(35);
  const marker = useId();
  const r = 51, cx = 155, cy = 91, theta = Math.PI * angle / 180;
  const c = Math.cos(theta), s = Math.sin(theta);
  const x = cx + r * c, y = cy - r * s;
  return <Frame kind="orbite-vecteurs-tle" title="Vitesse tangente, accélération vers le centre"
    description={`Satellite placé à ${angle} degrés sur son orbite circulaire. Sa vitesse est tangente et son accélération pointe vers le centre.`}
    content={<>
      <defs><marker id={marker} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path className="lycee-arrow-tip" d="M0 0L8 4L0 8Z" /></marker></defs>
      <circle cx={cx} cy={cy} r={r} className="course-reading-axis" fill="none" />
      <circle cx={cx} cy={cy} r="10" className="lycee-area" />
      <circle cx={cx} cy={cy} r="3" className="lycee-quiet-mark" />
      <circle cx={x} cy={y} r="4" className="course-reading-mark" />
      <line x1={x} y1={y} x2={x - 29 * s} y2={y - 29 * c} className="lycee-accent-line" markerEnd={`url(#${marker})`} />
      <line x1={x} y1={y} x2={x - 28 * c} y2={y + 28 * s} className="lycee-accent-line" markerEnd={`url(#${marker})`} />
      <text x={x - 35 * s} y={y - 35 * c + 4} textAnchor="middle">v</text>
      <text x={x - 40 * c} y={y + 40 * s + 4} textAnchor="middle">a</text>
      <text x={cx} y="169" textAnchor="middle">Orbite circulaire, vue de face</text>
    </>}
    controls={<Range min={0} max={355} step={5} value={angle} set={set} label="Position du satellite" units="°" />}
    caption={<>Déplace le satellite : <strong>v</strong> suit la tangente et <strong>a</strong> pointe toujours vers l’astre. La valeur de la vitesse n’a pas à augmenter pour que le mouvement soit accéléré.</>} />;
}

function Debits() {
  const [area, set] = useState(0.5);
  const y = 23.5 * area;
  return <Frame kind="debit-conserve-tle" title="À débit fixé, une section plus petite accélère l’eau"
    description={`Écoulement de gauche à droite dans deux sections de 2 et ${number(area, 2)} centimètres carrés. Le débit est le même, les vitesses sont 0,30 et ${number(0.6 / area, 2)} m/s.`}
    content={<>
      <path d={`M18 45H109L167 ${92-y}H291M18 139H109L167 ${92+y}H291`} className="course-reading-axis" />
      <path d={`M18 45H109L167 ${92-y}H291V${92+y}H167L109 139H18Z`} className="lycee-area" />
      <path d={`M70 45V139M213 ${92-y}V${92+y}`} className="course-reading-guide" />
      <path d="M35 92H55m-6 -5 6 5-6 5" className="course-reading-curve" />
      <path d={`M175 92H${175 + 40 / area}m-6 -5 6 5-6 5`} className="course-reading-curve" />
      <text x="71" y="167" textAnchor="middle">S₁ : 2,0 cm²</text>
      <text x="213" y="167" textAnchor="middle">S₂ : {number(area, 2)} cm²</text>
    </>}
    controls={<Range min={0.5} max={2} step={0.25} value={area} set={set} label="Aire de la deuxième section" units="cm²" />}
    caption={<>Débit : 3,6 L/min partout. La vitesse passe de 0,30 m/s à <strong>{number(0.6 / area, 2)} m/s</strong>. Quand les deux aires sont égales, les vitesses sont égales.</>} />;
}

const figures = new Map([
  ['Cinétique chimique et radioactivité|Mesurer une transformation chimique dans le temps', Cinetique],
  ['Orbites et gravitation|Une force dirigée vers le centre', Orbite],
  ['Fluides en mouvement|Débit volumique et conservation', Debits],
]);

export default function TerminaleCourseFigures({ chapter, lessonTitle }) {
  const Figure = chapter?.level === 'tle' && figures.get(`${chapter.title}|${lessonTitle}`);
  return Figure ? <Figure /> : null;
}
