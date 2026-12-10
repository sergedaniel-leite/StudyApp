import React, { useId, useState } from 'react';
import './CourseReadingGraphs.css';

export function EnergyBalance3eFigure() {
  const titleId = useId();
  return <figure className="course-reading-figure">
    <strong>Suivre les 150 joules reçus par le moteur</strong>
    <svg viewBox="0 0 310 148" role="img" aria-labelledby={titleId}>
      <title id={titleId}>Le moteur reçoit 150 joules sous forme électrique. Il cède 105 joules au mécanisme et 45 joules à l’environnement.</title>
      <g aria-hidden="true">
        <text x="155" y="21" textAnchor="middle">Énergie électrique reçue</text>
        <rect x="17" y="31" width="276" height="22" rx="4" fill="var(--line)" stroke="currentColor" />
        <text x="155" y="47" textAnchor="middle" fontWeight="bold">150 J</text>
        <path className="course-reading-axis" d="M155 58v20m-4-4 4 4 4-4" />
        <rect x="17" y="84" width="193.2" height="25" rx="4" fill="var(--reading-accent)" fillOpacity=".21" stroke="currentColor" />
        <rect x="210.2" y="84" width="82.8" height="25" rx="4" fill="var(--reading-accent)" fillOpacity=".07" stroke="currentColor" />
        <text x="113" y="101" textAnchor="middle" fontWeight="bold">105 J</text>
        <text x="252" y="101" textAnchor="middle" fontWeight="bold">45 J</text>
        <text x="113" y="126" textAnchor="middle">au mécanisme</text>
        <text x="252" y="126" textAnchor="middle">à l’environnement</text>
        <text x="252" y="142" textAnchor="middle">(chaleur)</text>
      </g>
    </svg>
    <figcaption>Une sortie utile et une sortie thermique : 105 + 45 = 150 J. Le moteur ne stocke pas d’énergie dans ce bilan.</figcaption>
  </figure>;
}

const timeX = (t) => 37 + 20 * t;
const tickTimes = [0, 2, 4, 6, 8, 10, 12];
const wave = (period) => Array.from({ length: 121 }, (_, i) => {
  const t = i / 10;
  return `${timeX(t).toFixed(2)},${(104 - 33 * Math.cos(2 * Math.PI * (t - 2) / period)).toFixed(2)}`;
}).join(' ');

export function SignalPeriod3eFigure() {
  const titleId = useId();
  const [period, setPeriod] = useState(4);
  const xStart = timeX(2);
  const xEnd = timeX(2 + period);
  return <figure className="course-reading-figure">
    <strong>Comparer la hauteur de deux sons</strong>
    <div className="course-reading-controls" role="group" aria-label="Choisir le signal">
      <button type="button" aria-pressed={period === 8} onClick={() => setPeriod(8)}>Son plus grave</button>
      <button type="button" aria-pressed={period === 4} onClick={() => setPeriod(4)}>Son plus aigu</button>
    </div>
    <svg viewBox="0 0 310 188" role="img" aria-labelledby={titleId}>
      <title id={titleId}>Signal de période {period} millisecondes : sommets successifs à 2 et {2 + period} millisecondes.</title>
      <g aria-hidden="true">
        {tickTimes.map(t => <line key={t} className="course-reading-grid" x1={timeX(t)} y1="49" x2={timeX(t)} y2="145" />)}
        <path className="course-reading-axis" d="M37 145H285m-5-3 5 3-5 3 M37 145V48m-3 5 3-5 3 5" />
        <text x="37" y="35" textAnchor="start">Signal</text>
        {tickTimes.map(t => <text key={t} x={timeX(t)} y="164" textAnchor="middle">{t}</text>)}
        <text x="279" y="182" textAnchor="end">Temps (ms)</text>
        <polyline className="course-reading-curve" points={wave(period)} />
        {[xStart, xEnd].map(x => <g key={x}>
          <line className="course-reading-guide" x1={x} y1="49" x2={x} y2="145" />
          <circle className="course-reading-mark" cx={x} cy="71" r="4" />
        </g>)}
        <path className="course-reading-axis" d={`M${xStart} 47v-6H${xEnd}v6`} />
        <text x={(xStart + xEnd) / 2} y="32" textAnchor="middle" fontWeight="bold">T = {period} ms</text>
      </g>
    </svg>
    <figcaption aria-live="polite">
      Les sommets sont à 2 ms et {2 + period} ms. La période vaut {period} ms et la fréquence {1000 / period} Hz.
      {' '}L’amplitude est la même pour les deux tracés : compare leur fréquence, pas leur volume.
    </figcaption>
  </figure>;
}
