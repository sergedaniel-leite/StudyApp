import React, { useId, useState } from 'react';
import './CourseReadingGraphs.css';
import './LyceeCourseVisuals.css';

const number = (n, digits = 2) => n.toLocaleString('fr-FR', { maximumFractionDigits: digits });
const signed = (n) => n < 0 ? '−' + number(-n) : number(n);
const between = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const seq = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);

function Plot({ name, xRange, yRange, xTicks, yTicks, xLabel, yLabel, children, ...handlers }) {
  const titleId = useId();
  const arrowId = useId();
  const [xmin, xmax] = xRange, [ymin, ymax] = yRange;
  const X = (x) => 43 + 246 * (x - xmin) / (xmax - xmin);
  const Y = (y) => 178 - 139 * (y - ymin) / (ymax - ymin);
  const points = (pairs) => pairs.map(([x, y]) => X(x) + ',' + Y(y)).join(' ');
  return <svg viewBox="0 0 310 227" role="img" aria-labelledby={titleId} {...handlers}>
    <title id={titleId}>{name}</title>
    <defs>
      <marker id={arrowId} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path className="lycee-arrow-tip" d="M0 0L8 4L0 8Z" />
      </marker>
    </defs>
    <g aria-hidden="true">
      {xTicks.map(x => <g key={x}>
        <line x1={X(x)} x2={X(x)} y1="39" y2="178" className="course-reading-grid" />
        <text x={X(x)} y="197" textAnchor="middle">{signed(x)}</text>
      </g>)}
      {yTicks.map(y => <g key={y}>
        <line y1={Y(y)} y2={Y(y)} x1="43" x2="289" className="course-reading-grid" />
        <text x="35" y={Y(y) + 4} textAnchor="end">{signed(y)}</text>
      </g>)}
      <path d="M43 32V178H296" className="course-reading-axis" />
      <text x="44" y="21">{yLabel}</text><text x="292" y="218" textAnchor="end">{xLabel}</text>
      {children({ X, Y, points, arrow: 'url(#' + arrowId + ')' })}
    </g>
  </svg>;
}

function Figure({ kind, title, children, controls, caption }) {
  return <figure className="course-reading-figure lycee-course-visual" data-course-visual={kind}>
    <strong>{title}</strong>
    {children}
    {controls}
    <figcaption>{caption}</figcaption>
  </figure>;
}

function Slider({ label, min, max, step = 1, value, set, display }) {
  return <label className="lycee-visual-slider">
    <span>{label} : <strong>{display ?? number(value)}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value}
      aria-valuetext={display ?? number(value)} onChange={event => set(Number(event.target.value))} />
  </label>;
}

function Vector() {
  const [start, setStart] = useState([-1, 2]);
  const [x, y] = start;
  const move = (a, b) => setStart([between(a, -3, 0), between(b, 1, 3)]);
  const drag = (event) => {
    const svg = event.currentTarget;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(ctm.inverse());
    move(Math.round(-4 + 9 * (p.x - 43) / 246), Math.round(-2.5 + 6 * (178 - p.y) / 139));
  };
  return <Figure kind="vector" title="Déplacer un vecteur sans le modifier"
    controls={<div className="course-reading-controls" aria-label="Déplacer le point de départ" role="group">
      {[[-1, 0, '←', 'Gauche'], [1, 0, '→', 'Droite'], [0, 1, '↑', 'Haut'], [0, -1, '↓', 'Bas']].map(([dx, dy, symbol, label]) =>
        <button key={label} type="button" aria-label={'Déplacer vers ' + label.toLowerCase()}
          disabled={x + dx < -3 || x + dx > 0 || y + dy < 1 || y + dy > 3}
          onClick={() => move(x + dx, y + dy)}>{symbol} {label}</button>)}
    </div>}
    caption={<span aria-live="polite">A({signed(x)} ; {y}) et B({x + 4} ; {signed(y - 3)}). Le déplacement reste <strong>(4 ; −3)</strong> : 4 unités à droite et 3 vers le bas.</span>}>
    <Plot name="Vecteur translatable dans un repère. Pour déplacer son départ, utiliser les boutons ou faire glisser le point A."
      xRange={[-4, 5]} yRange={[-2.5, 3.5]} xTicks={[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5]} yTicks={[-2, -1, 0, 1, 2, 3]} xLabel="Abscisse x" yLabel="Ordonnée y"
      className="lycee-visual-drag" onPointerDown={(e) => { if (e.button !== 0 || !e.target.classList.contains('lycee-drag-handle')) return; e.currentTarget.setPointerCapture(e.pointerId); drag(e); }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e); }}>
      {({ X, Y, points, arrow }) => <>
        <line x1={X(0)} x2={X(0)} y1={Y(-2.5)} y2={Y(3.5)} className="course-reading-axis" />
        <line x1={X(-4)} x2={X(5)} y1={Y(0)} y2={Y(0)} className="course-reading-axis" />
        <polyline points={points([[x, y], [x + 4, y], [x + 4, y - 3]])} className="course-reading-guide" />
        <line x1={X(x)} y1={Y(y)} x2={X(x + 4)} y2={Y(y - 3)} className="lycee-accent-line" markerEnd={arrow} />
        <circle cx={X(x)} cy={Y(y)} r="4" className="course-reading-mark" />
        <circle cx={X(x)} cy={Y(y)} r="13" className="lycee-drag-handle" />
        <text x={X(x) - 7} y={Y(y) - 8}>A</text><text x={X(x + 4) + 7} y={Y(y - 3) + 5}>B</text>
      </>}
    </Plot>
  </Figure>;
}

const motion = [[3.8, 0.4], [3.3, 0.4], [2.5, 1], [2.2, 1.4]];
function Motion() {
  const [index, set] = useState(0);
  const [x, y] = motion[index], [nx, ny] = motion[index + 1];
  const distance = Math.hypot(nx - x, ny - y);
  return <Figure kind="motion-vector" title="D’un déplacement au vecteur vitesse"
    controls={<Slider label="Instant observé" min={0} max={2} value={index} set={set} display={'M' + (index + 1) + ' → M' + (index + 2)} />}
    caption={<>Entre M{index + 1} et M{index + 2}, le mobile parcourt {number(distance)} m en 0,20 s. On approche sa vitesse par <strong>{number(distance)} ÷ 0,20 = {number(distance / 0.2)} m/s</strong>. La flèche part de M{index + 1} et pointe dans le sens du mouvement.</>}>
    <Plot name={'Quatre positions successives. Déplacement de M' + (index + 1) + ' à M' + (index + 2) + ' mis en évidence.'}
      xRange={[1.1, 4.2]} yRange={[-0.1, 1.65]} xTicks={[1.5, 2, 2.5, 3, 3.5, 4]} yTicks={[0, 0.5, 1, 1.5]} xLabel="Position x (m)" yLabel="Position y (m)">
      {({ X, Y, points, arrow }) => <>
        <polyline points={points(motion)} className="course-reading-guide" />
        <line x1={X(x)} y1={Y(y)} x2={X(nx)} y2={Y(ny)} className="lycee-accent-line" markerEnd={arrow} />
        {motion.map(([a, b], i) => <g key={a}>
          <circle cx={X(a)} cy={Y(b)} r={i === index ? 4 : 2.7} className={i === index ? 'course-reading-mark' : 'lycee-quiet-mark'} />
          <text x={X(a)} y={Y(b) - 9} textAnchor="middle">M{i + 1}</text>
        </g>)}
      </>}
    </Plot>
  </Figure>;
}

function Tangent() {
  const [i, set] = useState(0);
  const h = [2, 1, 0.5, 0.2, 0][i], secant = (x) => 16 + (8 + h) * (x - 4);
  return <Figure kind="tangent" title="Quand la sécante se rapproche de la tangente"
    controls={<Slider label="Écart h" min={0} max={4} value={i} set={set} display={h === 0 ? '0, position limite' : number(h)} />}
    caption={h === 0 ? <>À la limite, la tangente en x = 4 a pour pente <strong>8</strong>. On n’a pas divisé par zéro : on a observé la limite de 8 + h.</>
      : <>La sécante relie le point (4 ; 16) au point d’abscisse {number(4 + h)}. Sa pente vaut <strong>8 + {number(h)} = {number(8 + h)}</strong>.</>}>
    <Plot name={'Parabole f(x) = x² et ' + (h ? 'sécante de pente ' + number(8 + h) : 'tangente de pente 8') + ' au point d’abscisse 4.'}
      xRange={[2, 6.25]} yRange={[0, 40]} xTicks={[2, 3, 4, 5, 6]} yTicks={[0, 8, 16, 24, 32, 40]} xLabel="Abscisse x" yLabel="Valeur f(x)">
      {({ X, Y, points }) => <>
        <polyline points={points(seq(2, 6.25, 50).map(x => [x, x ** 2]))} className="course-reading-curve" />
        <line x1={X(2.5)} y1={Y(secant(2.5))} x2={X(6.2)} y2={Y(secant(6.2))} className={h === 0 ? 'lycee-accent-line' : 'course-reading-guide'} />
        <circle cx={X(4)} cy={Y(16)} r="4" className="course-reading-mark" />
        {h > 0 && <circle cx={X(4 + h)} cy={Y((4 + h) ** 2)} r="4" className="course-reading-mark" />}
      </>}
    </Plot>
  </Figure>;
}

function Calibration() {
  const [a, setA] = useState(0.36);
  const c = a / 0.2;
  return <Figure kind="calibration" title="Lire une concentration sur une droite d’étalonnage"
    controls={<Slider label="Absorbance A (sans unité)" min={0.12} max={0.48} step={0.04} value={a} set={setA} />}
    caption={<>Pars de A = {number(a)} sur l’axe vertical, rejoins la droite, puis redescends vers l’axe des concentrations. On retrouve <strong>c = {number(a)} ÷ 0,20 = {number(c)} mmol/L</strong>.</>}>
    <Plot name={'Droite d’étalonnage. À l’absorbance ' + number(a) + ' correspond la concentration ' + number(c) + ' millimoles par litre.'}
      xRange={[0, 3]} yRange={[0, 0.6]} xTicks={[0, 0.5, 1, 1.5, 2, 2.5, 3]} yTicks={[0, 0.12, 0.24, 0.36, 0.48, 0.6]} xLabel="Concentration c (mmol/L)" yLabel="Absorbance A">
      {({ X, Y, points, arrow }) => <>
        <line x1={X(0)} y1={Y(0)} x2={X(3)} y2={Y(0.6)} className="course-reading-curve" />
        <polyline points={points([[0, a], [c, a], [c, 0]])} className="course-reading-guide" markerEnd={arrow} />
        <circle cx={X(c)} cy={Y(a)} r="4" className="course-reading-mark" />
      </>}
    </Plot>
  </Figure>;
}

function Area() {
  const [i, set] = useState(0);
  const n = [2, 4, 8, 16, 32][i], dx = 2 / n;
  return <Figure kind="integral-area" title="Approcher une aire avec des rectangles"
    controls={<Slider label="Nombre de rectangles" min={0} max={4} value={i} set={set} display={String(n)} />}
    caption={<>Sur [0 ; 2], la courbe y = x est positive ou nulle. En prenant la hauteur au bord gauche, l’aire des rectangles vaut <strong>{number(2 - 2 / n, 4)} unités d’aire</strong>. Plus ils sont fins, plus la somme se rapproche de l’aire du triangle : 2 × 2 ÷ 2 = 2.</>}>
    <Plot name={n + ' rectangles sous la droite y = x, entre les abscisses 0 et 2.'}
      xRange={[0, 2.15]} yRange={[0, 2.15]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[0, 0.5, 1, 1.5, 2]} xLabel="Abscisse x" yLabel="Hauteur f(x)">
      {({ X, Y, points }) => <>
        <polygon points={points([[0, 0], [2, 0], [2, 2]])} className="lycee-area" />
        {Array.from({ length: n - 1 }, (_, i) => {
          const left = (i + 1) * dx;
          return <rect key={i} x={X(left)} y={Y(left)} width={X(dx) - X(0)} height={Y(0) - Y(left)} className="lycee-rectangle" />;
        })}
        <line x1={X(0)} y1={Y(0)} x2={X(2)} y2={Y(2)} className="course-reading-curve" />
      </>}
    </Plot>
  </Figure>;
}

function Capacitor() {
  const [t, set] = useState(2);
  const charge = (x) => 6 * (1 - Math.exp(-x / 2));
  const u = charge(t);
  return <Figure kind="rc-charge" title="Voir la charge d’un condensateur"
    controls={<div><Slider label="Instant de mesure (s)" min={0} max={10} step={0.5} value={t} set={set} />
      <div className="course-reading-controls"><button type="button" onClick={() => set(2)}>Afficher t = τ</button></div></div>}
    caption={<>La tension finale vaut 6 V, et τ = RC = 2 s. À t = {number(t)} s, on lit <strong>{number(u)} V</strong>, soit {number(u / 6 * 100, 0)} % de la tension finale. {t !== 2 && 'À t = τ, le repère indique environ 63 %.'}</>}>
    <Plot name={'Courbe de charge du condensateur. Repère à 2 secondes, environ 3,8 volts. Instant choisi : ' + number(t) + ' secondes.'}
      xRange={[0, 10]} yRange={[0, 6]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 1, 2, 3, 4, 5, 6]} xLabel="Temps t (s)" yLabel="Tension uC (V)">
      {({ X, Y, points }) => <>
        <polyline points={points([[0, charge(2)], [2, charge(2)], [2, 0]])} className="course-reading-guide" />
        <polyline points={points(seq(0, 10, 48).map(x => [x, charge(x)]))} className="course-reading-curve" />
        <circle cx={X(2)} cy={Y(charge(2))} r="3" className="lycee-quiet-mark" />
        <circle cx={X(t)} cy={Y(u)} r="4" className="course-reading-mark" />
        <text x={X(2) + 7} y={Y(charge(2)) + 18} className="course-reading-result">τ : 63 %</text>
      </>}
    </Plot>
  </Figure>;
}

const visuals = [
  ['2nde', 'Vecteurs et géométrie repérée', 'Déplacements et opérations', Vector],
  ['2nde', 'Décrire un mouvement', 'Vitesse moyenne et vecteur vitesse', Motion],
  ['1re', 'Dérivation : taux de variation et tangente', 'D’un écart à une pente instantanée', Tangent],
  ['1re', 'Quantité de matière et étalonnage', 'Beer-Lambert et dosage', Calibration],
  ['tle', 'Primitives, équations différentielles et intégrales', 'Intégration et aire', Area],
  ['tle', 'Condensateurs et circuits RC', 'Solutions temporelles et temps caractéristique', Capacitor],
];

export default function LyceeCourseVisuals({ chapter, lessonTitle }) {
  const Visual = visuals.find(([level, title, lesson]) =>
    chapter?.level === level && chapter?.title === title && lessonTitle === lesson)?.[3];
  return Visual ? <Visual /> : null;
}
