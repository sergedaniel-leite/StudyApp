import React, { useId, useState } from 'react';
import './CourseReadingGraphs.css';
import './LyceeCourseVisuals.css';

const number = (n, digits=2) => n.toLocaleString('fr-FR', { maximumFractionDigits: digits });

function Figure({ title, summary, children, controls, caption, kind }) {
  const titleId = useId();
  return <figure className="course-reading-figure lycee-course-visual" data-course-visual={kind}>
    <strong>{title}</strong>
    <svg viewBox="0 0 320 178" role="img" aria-labelledby={titleId}><title id={titleId}>{summary}</title>{children}</svg>
    {controls}
    <figcaption>{caption}</figcaption>
  </figure>;
}

function Range({ label, unit, value, min, max, step = 1, set }) {
  const display = number(value) + (unit ? ' ' + unit : '');
  return <label className="lycee-visual-slider">
    <span>{label} : <strong>{display}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value}
      aria-valuetext={display} onChange={(e) => set(Number(e.target.value))} />
  </label>;
}

export function Titration() {
  const [volume, set] = useState(10);
  const x = t => 37 + 13*t;
  const y = ph => 135 - 7.7*ph;
  const pH = t => 7 + 4.5*Math.tanh((t-10)*1.8);
  return <Figure kind="titration" title="Repérer l’équivalence d’un titrage pH-métrique"
    summary="Courbe schématique du pH : il augmente brusquement autour de 10 millilitres de base ajoutée."
    controls={<Range label="Volume ajouté" unit="mL" value={volume} min={0} max={20} step={0.5} set={set} />}
    caption={<span aria-live="polite">À {number(volume)} mL, le pH lu sur ce schéma est proche de {number(pH(volume),1)}. Dans cet exemple acide fort–base forte, l’équivalence se lit autour de 10 mL, au milieu du saut. Sur des données réelles, on peut repérer la pente maximale.</span>}>
    <path d="M37 18V135H306" className="course-reading-axis" />
    {[0, 7, 14].map(t => <g key={t}><line x1="37" x2="297" y1={y(t)} y2={y(t)} className="course-reading-grid" /><text x="30" y={y(t)+4} textAnchor="end">{t}</text></g>)}
    {[0,5,10,15,20].map(t => <text key={t} x={x(t)} y="151" textAnchor="middle">{t}</text>)}
    <text x="43" y="12">pH</text><text x="301" y="173" textAnchor="end">Volume (mL)</text>
    <polyline points={Array.from({length: 81}, (_, i) => [x(i/4),y(pH(i/4))].join(',')).join(' ')} className="course-reading-curve" />
    <path d={`M${x(volume)} 135V${y(pH(volume))}`} className="course-reading-guide" />
    <circle cx={x(volume)} cy={y(pH(volume))} r="4" className="course-reading-mark" />
  </Figure>;
}

export function HalfLife() {
  const [time, set] = useState(8);
  const x = t => 35 + 8.15*t, y = frac => 140 - 112*frac;
  const fraction = t => 2**(-t/8);
  return <Figure kind="half-life" title="Une demi-vie, c’est une division par deux"
    summary="Décroissance radioactive : il reste 50 pour cent après 8 jours et 25 pour cent après 16 jours."
    controls={<Range label="Temps écoulé" unit="jours" value={time} min={0} max={32} set={set}/>}
    caption={<span aria-live="polite">Avec une demi-vie de 8 jours, il reste <strong>{number(100*fraction(time),1)} %</strong> des noyaux radioactifs au bout de {time} jours. Après 16 jours, il en reste 25 %, pas zéro.</span>}>
    <path d="M35 19V140H300" className="course-reading-axis" /><text x="40" y="16">N / N₀ (%)</text>
    {[0,.25,.5,1].map(f => <g key={f}><line x1="35" y1={y(f)} x2="296" y2={y(f)} className="course-reading-grid"/><text x="28" y={y(f)+4} textAnchor="end">{100*f}</text></g>)}
    {[0,8,16,24,32].map(t => <text key={t} x={x(t)} y="157" textAnchor="middle">{t}</text>)}
    <text x="300" y="175" textAnchor="end">Temps (jours)</text>
    <polyline points={Array.from({length:65},(_,i) => [x(i/2),y(fraction(i/2))].join(',')).join(' ')} className="course-reading-curve"/>
    <path d={`M35 ${y(fraction(time))}H${x(time)}V140`} className="course-reading-guide"/>
    <circle cx={x(time)} cy={y(fraction(time))} r="4" className="course-reading-mark"/>
  </Figure>;
}

export function WaveSpacing() {
  const [mode, setMode] = useState('space');
  const space = mode === 'space', x = 33, X = u => x + u*260;
  return <Figure kind="wave-space-time" title="Même profil, deux façons de mesurer"
    summary={space ? "Instantané de l’onde : écart entre deux crêtes de 0,48 mètre." : "Mesure à un point fixe : temps entre deux crêtes de 0,20 seconde."}
    controls={<div role="group" aria-label="Choisir le type de mesure" className="course-reading-controls">
      <button type="button" aria-pressed={space} onClick={() => setMode('space')}>Photo à un instant</button>
      <button type="button" aria-pressed={!space} onClick={() => setMode('time')}>Mesure à un point</button>
    </div>}
    caption={space ? 'Sur une photo, la distance entre deux crêtes est la longueur d’onde : λ = 0,48 m.' : 'Au même endroit, la durée entre deux crêtes est la période : T = 0,20 s. Pour cette onde, λ ÷ T = 2,4 m/s.'}>
    <path d="M33 25V122H300M33 74H300" className="course-reading-axis" />
    <polyline points={Array.from({length:101},(_,i) => [X(i/100),74 - 36*Math.sin(4*Math.PI*i/100)].join(',')).join(' ')} className="course-reading-curve"/>
    <path d={`M${X(.125)} 34V27H${X(.625)}V34`} className="lycee-accent-line" fill="none"/>
    <text x={X(.375)} y="20" textAnchor="middle">{space ? 'λ = 0,48 m' : 'T = 0,20 s'}</text>
    {[0,.5,1].map(v => <text key={v} x={X(v)} y="140" textAnchor="middle">{number(v*(space?.96:.40))}</text>)}
    <text x="300" y="167" textAnchor="end">{space ? 'Position (m)' : 'Temps (s)'}</text>
  </Figure>;
}

export function SourceVoltage() {
  const [current, set] = useState(.4);
  const x = I => 40+200*I, y = U => 135-(U-2)*21;
  const voltage = 6-2*current;
  return <Figure kind="source-voltage" title="Voir la chute de tension d’une source réelle"
    summary="La tension aux bornes descend de six volts à courant nul à quatre volts à un ampère."
    controls={<Range label="Courant fourni" unit="A" value={current} min={0} max={1.2} step={.1} set={set}/>}
    caption={<span aria-live="polite">Force électromotrice : 6 V. Résistance interne : 2 Ω. À {number(current)} A, la chute interne vaut {number(2*current)} V et la tension utile vaut <strong>{number(voltage)} V</strong>.</span>}>
    <path d="M40 23V135H300" className="course-reading-axis" />
    {[2,3,4,5,6,7].map(u => <g key={u}><line x1="40" y1={y(u)} x2="280" y2={y(u)} className="course-reading-grid" /><text x="31" y={y(u)+4} textAnchor="end">{u}</text></g>)}
    {[0,.4,.8,1.2].map(i => <text key={i} x={x(i)} y="151" textAnchor="middle">{number(i)}</text>)}
    <text x="44" y="15">Tension (V)</text><text x="299" y="172" textAnchor="end">Courant (A)</text>
    <path d={`M${x(0)} ${y(6)}L${x(1.2)} ${y(3.6)}`} className="course-reading-curve"/>
    <path d={`M40 ${y(voltage)}H${x(current)}V135`} className="course-reading-guide"/>
    <circle cx={x(current)} cy={y(voltage)} r="4" className="course-reading-mark"/>
  </Figure>;
}

export function Telescope() {
  const titleId = useId();
  const [visible, setVisible] = useState(true);
  const x1=75, x2=230, focus=180, axis=102, yf=116;
  return <figure className="course-reading-figure lycee-course-visual" data-course-visual="telescope-rays">
    <strong>Suivre les rayons dans une lunette afocale</strong>
    <svg viewBox="0 0 320 179" role="img" aria-labelledby={titleId}>
      <title id={titleId}>Deux lentilles convergentes partagent un plan focal. Les rayons arrivent parallèles, se croisent dans ce plan, puis repartent parallèles avec une direction différente.</title>
      <path d="M8 102H312" className="course-reading-grid"/>
      {visible && <line x1={focus} x2={focus} y1="27" y2="152" className="course-reading-guide"/>}
      {[71,88,105].map(y1 => {
        const y2 = yf+(yf-y1)*(x2-focus)/(focus-x1);
        return <polyline key={y1} points={`10,${y1-(x1-10)*(yf-axis)/(focus-x1)} ${x1},${y1} ${focus},${yf} ${x2},${y2} 308,${y2-(308-x2)*(yf-axis)/(x2-focus)}`} className="course-reading-curve"/>;
      })}
      {[x1,x2].map(x => <path key={x} d={`M${x} 39V153m-5 -6 5 6 5-6M${x-5} 45l5-6 5 6`} className="lycee-accent-line" fill="none"/>)}
      <text x={x1} y="24" textAnchor="middle">Objectif</text><text x={x2} y="24" textAnchor="middle">Oculaire</text>
      {visible && <><circle cx={focus} cy={axis} r="3" className="course-reading-mark"/><text x={focus} y="170" textAnchor="middle">F′₁ = F₂</text></>}
    </svg>
    <div className="course-reading-controls"><button type="button" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? 'Masquer le plan focal' : 'Repérer le plan focal'}</button></div>
    <figcaption>L’objectif forme une image intermédiaire dans son plan focal image. Ce plan coïncide avec le plan focal objet de l’oculaire : pour un point d’objet lointain, les rayons ressortent parallèles. Le schéma n’est pas à l’échelle.</figcaption>
  </figure>;
}

export function Dispersion() {
  const [visible, set] = useState(true);
  const values = [10.1, 10.1, 10.2, 10.2, 10.2, 10.3, 10.3];
  const center=values.reduce((sum,n)=>sum+n,0)/values.length;
  const X = n => 37 + (n-9.9)*410;
  return <Figure kind="measurement-spread" title="Repérer la moyenne et la dispersion"
    summary="Sept mesures de longueurs réparties entre 10,1 et 10,3 centimètres, avec une moyenne de 10,2."
    controls={<div className="course-reading-controls"><button type="button" aria-pressed={visible} onClick={() => set(!visible)}>{visible ? 'Masquer la moyenne' : 'Afficher la moyenne'}</button></div>}
    caption="Les mesures vont de 10,1 à 10,3 cm. Leur moyenne vaut 10,2 cm et leur étendue 0,2 cm. L’étendue montre la dispersion : ce n’est pas, à elle seule, une incertitude sur la moyenne.">
    <path d="M35 118H295" className="course-reading-axis" />
    {[9.9,10,10.1,10.2,10.3,10.4,10.5].map(x => <g key={x}><path d={`M${X(x)} 110v8`} className="course-reading-axis"/><text x={X(x)} y="136" textAnchor="middle">{number(x,1)}</text></g>)}
    {visible && <><line x1={X(center)} x2={X(center)} y1="34" y2="118" className="course-reading-guide"/><text x={X(center)} y="24" textAnchor="middle">Moyenne</text></>}
    {values.map((n,i) => <circle key={i} cx={X(n)} cy={100-21*values.slice(0,i).filter(v=>v===n).length} r="5" className="course-reading-mark"/>)}
    <text x="299" y="167" textAnchor="end">Longueur (cm)</text>
  </Figure>;
}
