import React, { useId, useState } from 'react';
import './CourseReadingGraphs.css';

function TraceArrow({ id, from, to }) {
  return <line className="course-reading-guide" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} markerEnd={`url(#${id})`} />;
}

function Arrow({ id, reverse = false }) {
  return <marker id={id} markerWidth="7" markerHeight="7" refX="6" refY="3.5"
    orient={reverse ? 'auto-start-reverse' : 'auto'} markerUnits="userSpaceOnUse">
    <path d="M1 1 L6 3.5 L1 6" className="course-reading-arrow" />
  </marker>;
}

const functionX = (n) => 43 + n * 59;
const functionY = (n) => 186 - n * 22;
const curve = Array.from({ length: 81 }, (_, i) => {
  const x = i / 20;
  return `${functionX(x).toFixed(2)},${functionY((x - 2) ** 2 + 3).toFixed(2)}`;
}).join(' ');

export function FunctionReadingLessonFigure() {
  const id = useId();
  const [mode, setMode] = useState('image');
  const isImage = mode === 'image';
  const values = isImage ? [1] : [1, 3];
  const steps = isImage
    ? 'Pars de 1 sur l’axe horizontal, monte jusqu’à la courbe, puis lis 4 sur l’axe vertical : f(1) = 4.'
    : 'Pars de 4 sur l’axe vertical. La ligne horizontale coupe la courbe deux fois : redescends vers 1 et 3. Ce sont les antécédents de 4 sur ce graphique.';

  return <figure className="course-reading-figure">
    <strong>Lire une courbe, dans les deux sens</strong>
    <div className="course-reading-controls" role="group" aria-label="Sens de lecture">
      <button type="button" aria-pressed={isImage} onClick={() => setMode('image')}>Lire une image</button>
      <button type="button" aria-pressed={!isImage} onClick={() => setMode('antecedents')}>Lire les antécédents</button>
    </div>
    <svg viewBox="0 0 310 218" role="img" aria-labelledby={`${id}-title`}>
      <title id={`${id}-title`}>Courbe en U passant par les points (1 ; 4) et (3 ; 4)</title>
      <defs><Arrow id={`${id}-arrow`} /></defs>
      <g aria-hidden="true">
        {[1, 2, 3, 4].map(n => <line key={n} className="course-reading-grid" x1={functionX(n)} y1="27" x2={functionX(n)} y2="186" />)}
        {[1, 2, 3, 4, 5, 6, 7].map(n => <line key={n} className="course-reading-grid" x1="43" y1={functionY(n)} x2="279" y2={functionY(n)} />)}
        <path className="course-reading-axis" d="M43 186H288m-5-3 5 3-5 3 M43 186V24m-3 5 3-5 3 5" />
        <text x="44" y="16" textAnchor="middle">f(x)</text>
        <text x="299" y="190" textAnchor="middle">x</text>
        {[0, 1, 2, 3, 4].map(n => <text key={n} x={functionX(n)} y="206" textAnchor="middle">{n}</text>)}
        {[1, 2, 3, 4, 5, 6, 7].map(n => <text key={n} x="34" y={functionY(n) + 4} textAnchor="end">{n}</text>)}
        <polyline className="course-reading-curve" points={curve} />
        {isImage
          ? <TraceArrow id={`${id}-arrow`} from={[functionX(1), functionY(4)]} to={[43, functionY(4)]} />
          : <TraceArrow id={`${id}-arrow`} from={[43, functionY(4)]} to={[functionX(3), functionY(4)]} />}
        {values.map(n => <g key={n}>
          <TraceArrow id={`${id}-arrow`} from={[functionX(n), functionY(isImage ? 0 : 4)]}
            to={[functionX(n), functionY(isImage ? 4 : 0)]} />
          <circle className="course-reading-mark" cx={functionX(n)} cy={functionY(4)} r="4.3" />
        </g>)}
      </g>
    </svg>
    <figcaption aria-live="polite">{steps}</figcaption>
  </figure>;
}

const timeX = (t) => 39 + t * 24;
const peakY = 76;
const soundCurve = Array.from({ length: 161 }, (_, i) => {
  const t = i / 16;
  return `${timeX(t).toFixed(2)},${(112 - 36 * Math.cos(2 * Math.PI * (t - 2) / 5)).toFixed(2)}`;
}).join(' ');

export function SoundReadingLessonFigure() {
  const id = useId();
  const [showPeriod, setShowPeriod] = useState(true);

  return <figure className="course-reading-figure">
    <strong>Mesurer une période sur le signal</strong>
    <svg viewBox="0 0 310 204" role="img" aria-labelledby={`${id}-title`}>
      <title id={`${id}-title`}>Signal périodique avec deux sommets consécutifs à 2 et à 7 millisecondes</title>
      <defs><Arrow id={`${id}-measure`} reverse /></defs>
      <g aria-hidden="true">
        {[1, 3, 4, 5, 6, 8, 9, 10].map(n => <line key={n} className="course-reading-grid" x1={timeX(n)} y1="64" x2={timeX(n)} y2="160" />)}
        <path className="course-reading-axis" d="M39 160H287m-5-3 5 3-5 3 M39 160V28m-3 5 3-5 3 5" />
        <text x="40" y="18">Amplitude (u.a.)</text>
        <text x="284" y="192" textAnchor="end">Temps (ms)</text>
        {[0, 2, 4, 6, 7, 8, 10].map(n => <text key={n} x={timeX(n)} y="178" textAnchor="middle">{n}</text>)}
        <polyline className="course-reading-curve" points={soundCurve} />
        {showPeriod && <>
          {[2, 7].map(n => <g key={n}>
            <line className="course-reading-guide" x1={timeX(n)} y1="50" x2={timeX(n)} y2="160" />
            <circle className="course-reading-mark" cx={timeX(n)} cy={peakY} r="4.3" />
          </g>)}
          <line className="course-reading-guide course-reading-measure" x1={timeX(2)} y1="50" x2={timeX(7)} y2="50"
            markerStart={`url(#${id}-measure)`} markerEnd={`url(#${id}-measure)`} />
          <text className="course-reading-result" x={timeX(4.5)} y="41" textAnchor="middle">T = 5 ms</text>
        </>}
      </g>
    </svg>
    <div className="course-reading-controls">
      <button type="button" aria-pressed={showPeriod} onClick={() => setShowPeriod(value => !value)}>Repères de période</button>
    </div>
    <figcaption aria-live="polite">{showPeriod
      ? <>Deux sommets consécutifs : <strong>T = 7 − 2 = 5 ms</strong>, soit 0,005 s. Donc <strong>f = 1 ÷ 0,005 = 200 Hz</strong>.</>
      : 'Repère deux sommets consécutifs pour lire la période.'}</figcaption>
  </figure>;
}
