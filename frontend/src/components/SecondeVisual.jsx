import React from 'react';

const numberLabel = n => String(n).replace('-', '−').replace('.', ',');
const finite = n => typeof n === 'number' && Number.isFinite(n);

function DataTable({ headers, rows }) {
  return <table className="seconde-table">
    <thead><tr>{headers.map((value, i) => <th key={i} scope="col">{value}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={i}>{row.map((value, j) => <td key={j}>{value}</td>)}</tr>)}</tbody>
  </table>;
}

function Graph({ diagram }) {
  const { xMin, xMax, yMin, yMax, xLabel = 'x', yLabel = 'y' } = diagram;
  const points = (diagram.points || []).filter(p => Array.isArray(p) && p.length === 2 && p.every(finite));
  const valid = [xMin, xMax, yMin, yMax].every(finite) && xMax > xMin && yMax > yMin && points.length > 1;
  if (!valid) return null;
  const x = n => 49 + (n - xMin) / (xMax - xMin) * 254;
  const y = n => 198 - (n - yMin) / (yMax - yMin) * 155;
  const ticks = (min, max) => {
    const span = max - min;
    if (Number.isInteger(min) && Number.isInteger(max) && span >= 1 && span <= 12) return Array.from({ length: span + 1 }, (_, i) => min + i);
    return Array.from({ length: 5 }, (_, i) => Number((min + span * i / 4).toPrecision(4)));
  };
  const xTicks = ticks(xMin, xMax);
  const yTicks = ticks(yMin, yMax);
  const axisX = x(Math.max(xMin, Math.min(0, xMax)));
  const axisY = y(Math.max(yMin, Math.min(0, yMax)));
  return <>
    <svg viewBox="0 0 320 226" role="img" aria-label={`Graphique : ${xLabel} en abscisse et ${yLabel} en ordonnée.`}>
      <g className="seconde-grid">
        {xTicks.map(t => <line key={t} x1={x(t)} y1="43" x2={x(t)} y2="198" />)}
        {yTicks.map(t => <line key={t} x1="49" y1={y(t)} x2="303" y2={y(t)} />)}
      </g>
      <path className="seconde-axes" d={`M49 ${axisY} H303 M${axisX} 43 V198`} />
      <g className="seconde-labels">
        {xTicks.map(t => <text key={t} x={x(t)} y="216" textAnchor="middle">{numberLabel(t)}</text>)}
        {yTicks.map(t => <text key={t} x="43" y={y(t)+4} textAnchor="end">{numberLabel(t)}</text>)}
        <text x="49" y="25">{yLabel}</text><text x="285" y="27" textAnchor="end">{xLabel}</text>
      </g>
      <polyline className="seconde-line" points={points.map(([a,b]) => `${x(a)},${y(b)}`).join(' ')} />
      {points.length < 21 && points.map(([a,b], i) => <circle key={i} className="seconde-point" cx={x(a)} cy={y(b)} r="3" />)}
    </svg>
    <details>
      <summary>Lire les valeurs du graphique dans un tableau</summary>
      <DataTable headers={[xLabel, yLabel]} rows={points.map(row => row.map(numberLabel))} />
    </details>
  </>;
}

function Schematic({ kind, variant }) {
  if (kind === 'optics') return <svg viewBox="0 0 320 190" role="img" aria-label="Rayon incident et rayon réfracté de part et d’autre de l’interface ; la normale est en pointillés.">
    <path d="M25 92 H295" className="seconde-axes" /><path d="M160 22 V169" className="seconde-axes" strokeDasharray="4 4"/>
    <path d="M65 28 L160 92 L202 158 m-11 -7 l11 7 -2 -12" className="seconde-line"/>
    <g className="seconde-labels"><text x="169" y="28">Normale</text><text x="227" y="83">Milieu 1</text><text x="227" y="116">Milieu 2</text></g>
  </svg>;
  const parallel = variant === 'parallel';
  const bulb = (x,y) => <g key={`${x},${y}`}><circle cx={x} cy={y} r="12" className="seconde-grid" fill="var(--card)" /><path d={`M${x-6} ${y-6} l12 12 m0 -12 l-12 12`} className="seconde-axes" /></g>;
  return <svg viewBox="0 0 320 190" role="img" aria-label={parallel ? 'Une pile alimente deux lampes en dérivation sur deux branches différentes.' : 'Une pile alimente deux lampes sur une seule boucle, en série.'}>
    <path d={parallel ? 'M52 51 H268 V149 H52 V51 M52 99 H268' : 'M52 51 H268 V149 H52 V51'} className="seconde-axes" />
    <rect x="145" y="39" width="30" height="23" fill="var(--card)" />
    <path d="M151 38 V64 M169 43 V59" className="seconde-axes" />
    <g className="seconde-labels"><text x="141" y="35">+</text><text x="166" y="35">−</text></g>
    {parallel ? [bulb(160,99), bulb(160,149)] : [bulb(110,149), bulb(213,149)]}
  </svg>;
}

export default function SecondeVisual({ diagram }) {
  if (diagram?.type !== 'seconde_visual') return null;
  const { kind, headers, rows, caption, variant } = diagram;
  if (!['graph', 'table', 'optics', 'circuit'].includes(kind)) return null;
  if (kind === 'table' && (!Array.isArray(headers) || !Array.isArray(rows))) return null;
  return <figure className="seconde-visual" data-visual-kind={kind}>
    {kind === 'graph' ? <Graph diagram={diagram} />
      : kind === 'table' ? <DataTable headers={headers} rows={rows} />
      : <Schematic kind={kind} variant={variant} />}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>;
}
