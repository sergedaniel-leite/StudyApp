import React, { useState } from 'react';
import './CourseReadingGraphs.css';

function Figure({ title, choices, selected, onChange, label, caption, height = 152, children }) {
  return <figure className="course-reading-figure" data-course-visual="college-science">
    <strong>{title}</strong>
    <svg viewBox={`0 0 310 ${height}`} role="img" aria-label={label}>{children}</svg>
    {choices && <div role="group" aria-label={title} className="course-reading-controls">
      {choices.map((choice, i) => <button key={choice} type="button" aria-pressed={i === selected}
        onClick={() => onChange(i)}>{choice}</button>)}
    </div>}
    <figcaption aria-live="polite">{caption}</figcaption>
  </figure>;
}

const axis = 'course-reading-axis';
const trace = 'course-reading-curve';
const guide = 'course-reading-guide course-reading-measure';
const mark = 'course-reading-mark';
const accent = 'var(--reading-accent)';
const cupFill = 'var(--reading-accent)';

function Mixtures() {
  const [mix, setMix] = useState(0);
  const kinds = ['Eau + sucre', 'Eau + huile', 'Eau + sable'];
  const captions = [
    'Le sucre est dissous : on ne distingue qu’une phase liquide. Le sucre est toujours présent.',
    'Après repos, on voit deux couches : l’huile est au-dessus de l’eau. Le mélange est hétérogène.',
    'Les grains restent visibles et se déposent au fond. Le sable ne se dissout pas dans l’eau.',
  ];
  return <Figure title="Observer trois mélanges après agitation et repos" choices={kinds} selected={mix} onChange={setMix}
    label={`${kinds[mix]}. ${captions[mix]}`} caption={captions[mix]} height={138}>
    <rect x="98" y="46" width="92" height="72" fill={cupFill} opacity=".22" />
    {mix === 1 && <>
      <rect x="98" y="43" width="92" height="26" fill={cupFill} opacity=".45" />
      <line x1="98" y1="69" x2="190" y2="69" className={axis} />
      <text x="202" y="60">Huile</text><text x="202" y="99">Eau</text>
    </>}
    {mix === 2 && Array.from({length: 12}, (_, i) =>
      <circle key={i} cx={110 + (i % 6) * 13} cy={105 + (i > 5 ? 7 : 0)} r="2.7" fill="currentColor"/>)}
    <path d="M97 22v97h94V22" className={axis} />
    {mix === 0 && <text x="202" y="78">Solution</text>}
    {mix === 2 && <text x="202" y="114">Sable</text>}
  </Figure>;
}

function Meniscus() {
  const [solid, setSolid] = useState(0);
  const change = solid ? 18 : 0;
  return <Figure title="Mesurer un volume par déplacement d’eau" choices={['Eau seule', 'Objet immergé']}
    selected={solid} onChange={setSolid} height={180}
    label={solid ? 'Niveau final 53 mL avec un objet immergé' : 'Niveau initial de l’eau 35 mL'}
    caption={solid ? 'Le niveau passe de 35 mL à 53 mL. L’objet occupe 53 − 35 = 18 mL, soit 18 cm³.'
      : 'Lis en te plaçant à hauteur des yeux, au bas du ménisque : 35 mL.'}>
    <rect x="119" y={114-change} width="63" height={40+change} fill={cupFill} opacity=".23"/>
    {solid === 1 && <ellipse cx="149" cy="140" rx="18" ry="10" fill={accent} fillOpacity=".42" stroke="currentColor" />}
    <path d="M118 24v132h65V24m-71 140h77" className={axis}/>
    {[20,40,60,80,100].map(v=><g key={v}><path d={`M164 ${149-v}h18`} className={axis}/><text x="191" y={154-v}>{v}</text></g>)}
    <text x="191" y="36">mL</text>
    <path d={`M119 ${111-change}q31 6 63 0M75 ${114-change}h64`} className={guide}/>
    <text x="70" y={118-change} textAnchor="end">{35+change} mL</text>
  </Figure>;
}

function Separation() {
  const [mode, setMode] = useState(0);
  return <Figure title="Séparer l’eau, le sable et le sel"
    choices={['1. Filtrer', '2. Évaporer']} selected={mode} onChange={setMode} height={162}
    label={mode ? 'L’eau s’évapore du filtrat et des cristaux de sel restent' : 'Le filtre retient le sable. L’eau salée passe.'}
    caption={mode ? 'L’eau du filtrat s’évapore. Le sel dissous reste dans la coupelle : le filtre ne l’avait pas retenu.'
      : 'Le filtre retient le sable. L’eau passe avec le sel dissous : ce liquide s’appelle le filtrat.'}>
    {mode === 0 ? <>
      <path d="M96 23h106l-45 63v16h-16V86ZM119 116v34h74v-34" className={axis}/>
      <path d="M111 42h77l-39 41Z" fill={cupFill} fillOpacity=".20" stroke={accent}/>
      {[126, 135, 145, 153, 165].map((x,i) => <circle key={x} cx={x} cy={47+i%2*4} r="3" fill="currentColor"/>)}
      <circle cx="149" cy="112" r="3" className={mark}/>
      <rect x="120" y="135" width="72" height="14" fill={cupFill} opacity=".27"/>
      <text x="23" y="43">Sable</text><path d="M68 39h48" className={guide}/>
      <text x="203" y="145">Eau salée</text>
    </> : <>
      <path d="M74 107q15 42 79 42t79-42" className={trace}/>
      <path d="M122 95q-12-18 0-33t0-31M152 95q-12-18 0-33t0-31M182 95q-12-18 0-33t0-31" className={guide}/>
      <text x="195" y="38">Vapeur d’eau</text>
      <path d="M117 129l6-8 7 8-7 5ZM144 135l7-9 7 9-7 5ZM172 129l6-8 7 8-7 5Z" fill={accent} stroke="none"/>
      <text x="16" y="131">Cristaux</text>
    </>}
  </Figure>;
}

function Signal() {
  const [choice, setChoice] = useState(0);
  const cycles = choice === 1 ? 4 : 2;
  const amplitude = choice === 2 ? 40 : 20;
  const wave = Array.from({length: 97}, (_, i) =>
    `${38+2.6*i},${68-amplitude*Math.sin(2*Math.PI*cycles*i/96)}`).join(' ');
  return <Figure title="Ne pas confondre son aigu et son fort" choices={['Départ', 'Plus aigu', 'Plus fort']} selected={choice}
    onChange={setChoice} height={148} label={`Signal : ${cycles} oscillations en 10 ms, amplitude ${choice===2?'plus grande':'de référence'}`}
    caption={['Deux oscillations dans la même fenêtre de 10 ms.', 'Quatre oscillations en 10 ms : la fréquence augmente, pas l’amplitude.', 'Toujours deux oscillations en 10 ms. Seule l’amplitude augmente.'][choice]}>
    <path d="M38 14v106h251m-6-4 6 4-6 4M38 68h249" className={axis}/>
    <polyline points={wave} className={trace}/>
    <text x="40" y="138">0</text><text x="287" y="138" textAnchor="end">temps (10 ms)</text>
  </Figure>;
}

const current = [120, 200];
function CircuitLaw({ voltage = false }) {
  const [setting, set] = useState(0);
  const values = voltage ? [3, 6] : current;
  const unit = voltage ? 'V' : 'mA';
  const display = `${values[setting]} ${unit}`;
  return <Figure title={voltage ? 'Même tension aux bornes des branches' : 'Mesurer l’intensité à deux endroits de la boucle'}
    choices={values.map(v=>`${v} ${unit}`)} selected={setting} onChange={set} height={183}
    label={voltage ? `Deux lampes en dérivation sur un générateur de ${display}` : `Deux ampèremètres dans une seule boucle lisent ${display}`}
    caption={voltage ? `Chaque lampe est reliée aux deux mêmes nœuds que le générateur. Chacune a donc ${display} à ses bornes.`
      : `Les deux ampèremètres lisent ${display}. La lampe reçoit de l’énergie, mais le courant ne diminue pas après elle.`}>
    {voltage ? <>
      <path d="M72 31v113h164V31h-63m-36 0H72m0 54h147m-147 47h147" className={axis}/>
      <path d="M143 31h30m-25-10v20m15-16v12M219 85h17m-17 47h17" className={axis}/>
      {[85,132].map(y=><g key={y}><circle cx="153" cy={y} r="11" className={mark}/>
        <path d={`m146 ${y-7} 14 14m-14 0 14-14`} className={axis}/><text x="250" y={y+4}>{display}</text></g>)}
      <text x="153" y="17" textAnchor="middle">{display}</text>
      {[85,132].flatMap(y=>[72,236].map(x=><circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="currentColor"/>))}
    </> : <>
      <path d="M70 45H135M175 45h63v100h-63m-40 0H70V45" className={axis}/>
      <path d="M135 145h16m12 0h12m-24-11v22m12-17v12" className={axis}/>
      <circle cx="155" cy="45" r="18" className={mark}/>
      <path d="m144 34 22 22m-22 0 22-22" className={axis}/>
      {[70,238].map(x=><g key={x}><circle cx={x} cy="91" r="15" className={mark}/>
        <text x={x} y="96" textAnchor="middle">A</text><text x={x} y="120" textAnchor="middle">{display}</text></g>)}
    </>}
  </Figure>;
}

function Weight() {
  const [moon, setMoon] = useState(0);
  const n = moon ? '32' : '196';
  const length = moon ? 24 : 78;
  return <Figure title="Même masse, poids différent" choices={['Sur Terre', 'Sur la Lune']} selected={moon} onChange={setMoon}
    height={174} label={`Objet de 20 kg, poids de ${n} newtons ${moon?'sur la Lune':'sur la Terre'}`}
    caption={`La masse reste 20 kg. Le poids vaut P = m × g = 20 × ${moon?'1,6':'9,8'} = ${n} N. La flèche indique la direction du poids ; sa longueur est illustrative.`}>
    <rect x="109" y="18" width="92" height="58" rx="7" stroke="currentColor" fill={cupFill} fillOpacity=".13"/>
    <text x="155" y="41" textAnchor="middle">20 kg</text>
    <circle cx="155" cy="54" r="3.5" fill="currentColor"/>
    <path d={`M155 54v${length}m-6-8 6 8 6-8`} className={trace}/>
    <text x="166" y={57+length}>{n} N</text>
    <text x="155" y="163" textAnchor="middle">{moon?'Lune : g ≈ 1,6 N/kg':'Terre : g ≈ 9,8 N/kg'}</text>
  </Figure>;
}

const visuals = [
  ['6e','Mélanges homogènes et hétérogènes','Comprendre : Mélanges homogènes et hétérogènes',Mixtures],
  ['6e','Masse et volume','Unités',Meniscus],
  ['5e','Séparer les mélanges','Comprendre : Séparer les mélanges',Separation],
  ['5e','Sons et vibrations','Fréquence',Signal],
  ['4e','Tension et intensité électrique','Intensité en série',CircuitLaw],
  ['4e','Tension et intensité électrique','Tension en dérivation',()=> <CircuitLaw voltage/>],
  ['3e','Forces, poids et gravitation','Poids',Weight],
];

export default function CollegeScienceFigures({ chapter, lessonTitle }) {
  if (chapter?.subject?.slug !== 'physique-chimie') return null;
  const match=visuals.find(([level,title,lesson]) => chapter.level === level && chapter.title === title && lessonTitle === lesson);
  if (!match) return null;
  const Visual=match[3];
  return <Visual />;
}
