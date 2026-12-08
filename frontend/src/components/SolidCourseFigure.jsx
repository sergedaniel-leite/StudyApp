import React, { useId, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { project, solidLessonKind, solids } from '../solidCourse';
import { Formula } from './RichContent';
import './SolidCourseFigure.css';

const defaultView = { yaw: -.53, pitch: .40 };
const viewModes = ['box', 'cube', 'cylinder', 'cone', 'pyramid', 'sphere'];
const limit = (v, min, max) => Math.min(max, Math.max(min, v));
const add = (a,b) => a.map((v,i) => v + b[i]);
const path = (points) => points.map(p => p.slice(0,2).map(v => v.toFixed(2)).join(',')).join(' ');
const rings = [
  a => [Math.cos(a),0,Math.sin(a)],
  a => [Math.cos(a),Math.sin(a),0],
  a => [0,Math.sin(a),Math.cos(a)],
];

function SolidDiagram({ model, titleId, descriptionId, view, setView, belowFigure }) {
  const id = useId();
  const drag = useRef(null);
  const solid = solids[model];
  const p = (point) => project(point, view.yaw, view.pitch, solid.scale);
  const visible = (solid.faces || []).map(f => {
    const points = f.points.map(p);
    return { ...f, points, depth: points.reduce((v,q) => v + q[2], 0) / points.length };
  }).sort((a,b) => a.depth - b.depth);
  const turn = (yaw,pitch) => setView(v => ({yaw:(v.yaw+yaw) % (2*Math.PI), pitch:limit(v.pitch+pitch,-1.21,1.21)}));
  const controls = [[ArrowLeft,'Tourner à gauche',-.27,0],[ArrowRight,'Tourner à droite',.27,0],
    [ArrowUp,'Incliner vers le haut',0,.19],[ArrowDown,'Incliner vers le bas',0,-.19],
    [RotateCcw,'Réinitialiser la vue',0,0]];
  return <>
    <svg className="solid-course-stage" viewBox="0 0 360 270" role="img" aria-labelledby={`${titleId} ${descriptionId}`}
      tabIndex="0"
      onKeyDown={(e) => {
        const keys = { ArrowLeft: [-.27,0], ArrowRight: [.27,0], ArrowUp:[0,.19], ArrowDown:[0,-.19] };
        if (keys[e.key]) { e.preventDefault(); turn(...keys[e.key]); }
        if (e.key === 'Home') { e.preventDefault(); setView(defaultView); }
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const prev=drag.current;
        if (!prev || e.pointerId!==prev.id) return;
        turn((e.clientX-prev.x)*.012,(e.clientY-prev.y)*.012);
        drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};
      }}
      onLostPointerCapture={() => { drag.current=null; }}>
      <desc id={descriptionId}>{solid.dimensions.map(d=>d.text).join(', ')}. Utilise les flèches pour faire tourner la figure.</desc>
      <defs>
        <radialGradient id={id} cx="30%" cy="24%" r="80%">
          <stop offset="0%" stopColor="var(--solid-light)" />
          <stop offset="100%" stopColor="var(--solid-deep)" />
        </radialGradient>
      </defs>
      <g aria-hidden="true">
        {visible.map((f,i) => <polygon key={i} points={path(f.points)}
          className={`solid-face ${f.shade || 'body'} ${f.cap ? 'rim' : ''}`}
          style={{'--solid-tone': `${Math.round(20+19*Math.cos(f.tone*Math.PI/20))}%`}} />)}
        {solid.radius && <>
          <circle cx="180" cy="135" r={solid.radius*solid.scale} fill={`url(#${id})`} className="solid-outline" />
          {rings.map((circle, k) => <g key={k}>
            {Array.from({length:48}, (_,i) => {
              const pts = [i,i+1].map(n => p(circle(n*Math.PI/24).map(v=>v*solid.radius)));
              return pts.every(v=>v[2]>=-.001) ? <polyline key={i} points={path(pts)} className="solid-grid-line" /> : null;
            })}
          </g>)}
        </>}
        {solid.dimensions.map((dim,i) => {
          const a0=p(dim.a), b0=dim.screenRadius?[180+solid.radius*solid.scale,135]:p(dim.b);
          const a=p(add(dim.a,dim.offset)), b=dim.screenRadius?b0:p(add(dim.b,dim.offset));
          const width=dim.text.length*8.6+13;
          const dx=b[0]-a[0],dy=b[1]-a[1], length=Math.hypot(dx,dy)||1;
          let x=(a[0]+b[0])/2, y=(a[1]+b[1])/2;
          const n=[-dy/length,dx/length];
          const side=(x-180)*n[0]+(y-135)*n[1]>=0?1:-1;
          x+=n[0]*side*24;y+=n[1]*side*20;
          x=limit(x,width/2+3,357-width/2);y=limit(y,15,254);
          return <g key={dim.text} className={`solid-dimension dimension-${i}`}>
            <polyline points={path([a0,a,b,b0])} className="solid-measure" />
            <circle cx={a0[0]} cy={a0[1]} r={dim.center?3.5:2.4} /><circle cx={b0[0]} cy={b0[1]} r="2.4" />
            <rect x={x-width/2} y={y-11} rx="5" width={width} height="22" />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central">{dim.text}</text>
          </g>;
        })}
      </g>
    </svg>
    {belowFigure}
    <div className="solid-course-actions" aria-label="Orientation de la figure">
      {controls.map(([Icon,label,yaw,pitch]) => <button key={label} type="button" aria-label={label} title={label}
        onClick={() => (yaw || pitch) ? turn(yaw,pitch) : setView(defaultView)}>
        <Icon size={18} aria-hidden="true" />
      </button>)}
    </div>
  </>;
}

export function SolidExplorer({ kind }) {
  const [picked,setPicked] = useState('box');
  const [view,setView] = useState(defaultView);
  const titleId = useId(), descriptionId = useId();
  const selected = kind === 'section' ? 'section' : picked;
  const solid = solids[selected];
  return <figure className="solid-course" aria-labelledby={titleId}>
    <figcaption className="solid-course-heading">
      <strong id={titleId}>{kind === 'section' ? 'Observer une section en 3D' : 'Explorer les volumes en 3D'}</strong>
      <small>Glisse pour tourner la figure, ou utilise les flèches.</small>
    </figcaption>
    {kind !== 'section' && <div className="solid-course-picker" aria-label="Choisir le solide">
      {viewModes.map(key => <button type="button" key={key} aria-pressed={key === selected}
        onClick={() => {setPicked(key);setView(defaultView);}}>{solids[key].name}</button>)}
    </div>}
    <SolidDiagram model={selected} titleId={titleId} descriptionId={descriptionId} view={view} setView={setView}
      belowFigure={kind === 'volumes' ? <div className="solid-course-notebook" aria-live="polite" aria-atomic="true">
        <Formula value={solid.formula} caption={solid.calculation} />
      </div> : null} />
    {kind === 'section' && <div className="solid-course-formula"><strong>{solid.rule}</strong><span>{solid.calculation}</span></div>}
  </figure>;
}

export default function SolidCourseFigure({ chapter, lessonTitle }) {
  const kind = solidLessonKind(chapter, lessonTitle);
  return kind ? <SolidExplorer kind={kind} /> : null;
}
