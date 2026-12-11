import React, { useId, useState } from 'react';
import './CourseReadingGraphs.css';
import './LyceeCourseVisuals.css';
import './WaveLessonFigures.css';

const num = (x, digits = 1) => x.toLocaleString('fr-FR', { maximumFractionDigits: digits });
const lambda = 600e-9, screenDist = 2;
const sinc = (x) => Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x;

function Control({ label, unit, value, min, max, step, update }) {
  return <label className="lycee-visual-slider">
    <span>{label} : <strong>{num(value, 2)} {unit}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value}
      aria-valuetext={num(value, 2) + ' ' + unit} onChange={(e) => update(Number(e.target.value))} />
  </label>;
}

export function ScreenWaves() {
  const titleId = useId();
  const [mode, setMode] = useState('fente');
  const [width, setWidth] = useState(0.2);
  const [separation, setSeparation] = useState(0.4);
  const single = mode === 'fente';
  const halfWidth = lambda * screenDist / (width * 1e-3) * 1e3;
  const fringe = lambda * screenDist / (separation * 1e-3) * 1e3;
  const X = (x) => 34 + (x + 24) * (284 / 48);
  const readings = Array.from({ length: 193 }, (_, i) => -24 + i / 4).map(x => {
    const envelope = single ? sinc(Math.PI * x / halfWidth) ** 2 : 1;
    return [x, envelope * (single ? 1 : Math.cos(Math.PI * x / fringe) ** 2)];
  });
  const a = single ? -halfWidth : 0, b = single ? halfWidth : fringe;
  const detail = single ? 'Largeur de la tache centrale : ' + num(halfWidth * 2) + ' mm' : 'Distance entre deux franges brillantes : ' + num(fringe) + ' mm';
  return <figure className="course-reading-figure lycee-course-visual wave-lesson-figure" data-course-visual="diffraction-young">
    <strong>Observer l’intensité sur l’écran</strong>
    <div className="course-reading-controls" role="group" aria-label="Choisir le montage">
      <button type="button" aria-pressed={single} onClick={() => setMode('fente')}>Une fente</button>
      <button type="button" aria-pressed={!single} onClick={() => setMode('young')}>Deux fentes</button>
    </div>
    <svg viewBox="0 0 340 177" role="img" aria-labelledby={titleId}>
      <title id={titleId}>{detail}. Position horizontale en millimètres ; intensité relative en hauteur.</title>
      <path d="M34 22V118H320" className="course-reading-axis" />
      {[-20,-10,0,10,20].map(x => <g key={x}>
        <line x1={X(x)} x2={X(x)} y1="28" y2="118" className="course-reading-grid" />
        <text x={X(x)} y="134" textAnchor="middle">{x}</text>
      </g>)}
      <text x="34" y="16">Intensité relative</text>
      <text x="317" y="170" textAnchor="end">Position (mm)</text>
      <polyline points={readings.map(([x, y]) => X(x) + ',' + (117 - 83 * y)).join(' ')} className="course-reading-curve" />
      <path d={`M${X(a)} 139v12H${X(b)}v-12`} className="lycee-accent-line" fill="none" />
      <text x={(X(a)+X(b))/2} y="165" textAnchor="middle">{single ? 'L' : 'i'} = {num(single ? halfWidth * 2 : fringe)} mm</text>
    </svg>
    {single ? <Control label="Largeur de la fente a" unit="mm" min={0.10} max={0.45} step={0.01} value={width} update={setWidth} />
      : <Control label="Écart entre les deux fentes b" unit="mm" min={0.20} max={0.60} step={0.01} value={separation} update={setSeparation} />}
    <figcaption><span aria-live="polite">{detail}.</span> Écran à 2,0 m, lumière à 600 nm. {single ? 'Quand la fente rétrécit, les premiers minima s’écartent.' : 'Quand les fentes s’écartent, les franges se rapprochent. Le modèle ne montre pas l’enveloppe de diffraction.'}</figcaption>
  </figure>;
}

export function DopplerFronts() {
  const titleId = useId();
  const [speed, setSpeed] = useState(24);
  const [step, setStep] = useState(0);
  const f = 600, c = 343;
  const approaching = f * c / (c-speed), receding = f * c / (c+speed);
  const ratio = speed / c;
  const latest = 169 + step * ratio * 13;
  return <figure className="course-reading-figure lycee-course-visual wave-lesson-figure" data-course-visual="doppler-fronts">
    <strong>Une même source, deux fréquences reçues</strong>
    <svg viewBox="0 0 340 185" role="img" aria-labelledby={titleId}>
      <title id={titleId}>Source qui avance vers la droite. Les fronts d’onde sont plus rapprochés à droite qu’à gauche lorsque la source bouge.</title>
      <path d="M22 84H318" className="course-reading-grid" />
      {Array.from({ length: 6 }, (_, index) => {
        const age = index + 1 + (step % 4) / 4;
        return <circle key={index} cx={latest - ratio * age * 13} cy="84" r={age * 13} className="wave-front" />;
      })}
      <circle cx={latest} cy="84" r="4" className="course-reading-mark" />
      {speed > 0 && <path d={`M${latest+9} 84h17m-6 -5l6 5-6 5`} className="lycee-accent-line" fill="none" />}
      <text x="20" y="169">Derrière</text><text x="320" y="169" textAnchor="end">Devant</text>
      <text x="20" y="183">{num(receding)} Hz</text><text x="320" y="183" textAnchor="end">{num(approaching)} Hz</text>
    </svg>
    <Control label="Vitesse de la source" unit="m/s" min={0} max={80} step={1} value={speed} update={setSpeed} />
    <div className="course-reading-controls">
      <button type="button" onClick={() => setStep((s) => (s + 1) % 4)}>Avancer d’un pas</button>
    </div>
    <figcaption aria-live="polite">La source émet à 600 Hz. À {num(speed)} m/s, un observateur immobile reçoit {num(approaching)} Hz devant et {num(receding)} Hz derrière. {speed ? 'L’air est immobile, avec une célérité de 343 m/s.' : 'Sans déplacement de la source, il n’y a pas de décalage.'}</figcaption>
  </figure>;
}
