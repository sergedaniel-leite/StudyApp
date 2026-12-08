import React from 'react';
import './OpticsFigure.css';

const captions = {
  materialQuestion: ['Le faisceau arrive sur un obstacle.', 'Une source envoie un faisceau vers un obstacle. Un écran est placé derrière. La matière de l’obstacle n’est pas donnée.'],
  shadowQuestion: ['Qu’observe-t-on sur l’écran ?', 'Une lampe, un obstacle et un écran sont alignés. L’aspect de l’écran est à déterminer.'],
  shadow: ['L’obstacle opaque intercepte la lumière : une ombre se forme sur l’écran.', 'Deux rayons limites passent de part et d’autre de l’obstacle. La zone entre ces rayons, derrière l’obstacle, n’est pas éclairée.'],
  poleQuestion: ['Observe la position du poteau et de la source.', 'Une source éclaire un poteau. Les rayons sont tracés seulement du côté de la source.'],
  poleShadow: ['Le poteau bloque les rayons qui arriveraient derrière lui.', 'Les deux rayons limites passent au bord du poteau. Entre eux se trouve la zone d’ombre.'],
  shadowComparisonQuestion: ['On rapproche la source ; l’objet et l’écran restent fixes.', 'Deux figures ont le même obstacle et le même écran. Seule la position de la source change. Les ombres sur les écrans sont à déterminer.'],
  shadowComparison: ['Avec une source ponctuelle plus proche, l’ombre projetée grandit.', 'La source plus proche de l’objet donne des rayons limites plus écartés sur l’écran. La zone d’ombre s’agrandit.'],
  reflectionQuestion: ['L’angle de 37° est mesuré depuis la normale.', 'Le rayon incident fait 37 degrés avec la normale au miroir. Le rayon réfléchi n’est pas encore tracé.'],
  reflection: ['L’angle réfléchi est égal à l’angle incident : 37°.', 'Les deux rayons sont de part et d’autre de la normale et font chacun un angle de 37 degrés avec elle.'],
  refractionQuestion: ['Le rayon arrive de l’air vers l’eau. La normale est en pointillés.', 'Un rayon incident atteint la surface entre l’air et l’eau. Le trajet dans l’eau reste à déterminer.'],
  refraction: ['De l’air vers l’eau, le rayon réfracté se rapproche de la normale.', 'L’indice de l’eau est supérieur à celui de l’air. L’angle du rayon réfracté avec la normale est inférieur à l’angle du rayon incident.'],
  lensQuestion: ['Le rayon arrive parallèlement à l’axe. Quel point va-t-il traverser ?', 'Une lentille convergente et les foyers F et F prime sont dessinés. Le rayon incident est parallèle à l’axe. Son trajet après la lentille est à déterminer.'],
  lens: ['Après la lentille, le rayon passe par le foyer image F′.', 'Un rayon parallèle à l’axe à gauche de la lentille ressort à droite en passant par F prime.'],
  lensImage: ['L’image se forme là où les deux rayons se croisent.', 'Un rayon parallèle à l’axe ressort par le foyer image. Un rayon passant par le centre optique n’est pas dévié. Leur intersection donne le sommet de l’image, sous l’axe.'],
};

function Ray({ x1, y1, x2, y2, secondary = false, arrow = true }) {
  const scale = 1 / Math.hypot(x2 - x1, y2 - y1);
  const dx = (x2 - x1) * scale;
  const dy = (y2 - y1) * scale;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return <g className={secondary ? 'optics-ray optics-secondary-ray' : 'optics-ray'}>
    <line x1={x1} y1={y1} x2={x2} y2={y2} />
    {arrow && <path d={'M' + (mx - 6 * dx - 3.5 * dy) + ' ' + (my - 6 * dy + 3.5 * dx) +
      ' L' + mx + ' ' + my + ' L' + (mx - 6 * dx + 3.5 * dy) + ' ' + (my - 6 * dy - 3.5 * dx)} />}
  </g>;
}

function ShadowSetup({ xSource = 39, y = 63, half = 13, solved, label, comparison = false, pole = false }) {
  const obstacle = comparison ? 156 : 129;
  const screen = comparison ? 272 : 271;
  const halfShadow = half * (screen - xSource) / (obstacle - xSource);
  const showScreen = !pole;
  const obstacleLabel = comparison ? 'Objet' : pole ? 'Poteau' : 'Obstacle';
  return <>
    {label && <text x="16" y={y - 44}>{label}</text>}
    {solved && <polygon className="optics-cone"
      points={obstacle + ',' + (y - half) + ' ' + screen + ',' + (y - halfShadow) +
        ' ' + screen + ',' + (y + halfShadow) + ' ' + obstacle + ',' + (y + half)} />}
    {[-1, 1].map((dir) => <React.Fragment key={dir}>
      <Ray x1={xSource} y1={y} x2={obstacle} y2={y + dir * half} />
      {solved && <Ray x1={obstacle} y1={y + dir * half} x2={screen} y2={y + dir * halfShadow} arrow={false} />}
    </React.Fragment>)}
    <circle className="optics-source" cx={xSource} cy={y} r="5" />
    <rect className={solved ? 'optics-disk' : 'optics-object'} x={obstacle - 3} y={y - half} width="6" height={half * 2} />
    {showScreen && <line className="optics-line" x1={screen} y1={y - 39} x2={screen} y2={y + 39} />}
    {solved && showScreen && <line className="optics-shadowline" x1={screen} y1={y - halfShadow} x2={screen} y2={y + halfShadow} />}
    <text x={xSource} y={y + 53} textAnchor="middle">Source</text>
    <text x={obstacle} y={y + 53} textAnchor="middle">{obstacleLabel}</text>
    {showScreen && <text x={screen} y={y + 53} textAnchor="middle">Écran</text>}
    {solved && !comparison && <text x={pole ? 262 : 221} y={y + 5} textAnchor="middle">Ombre</text>}
    {!solved && showScreen && <text x="284" y={y + 5} className="optics-emphasis">?</text>}
  </>;
}

function Shadows({ kind }) {
  const comparison = kind.startsWith('shadowComparison');
  const solved = !kind.endsWith('Question');
  if (comparison) return <>
    <ShadowSetup xSource={40} y={65} half={11} label="A · Source éloignée" solved={solved} comparison />
    <line className="optics-normal" x1="16" y1="130" x2="304" y2="130" />
    <ShadowSetup xSource={105} y={183} half={11} label="B · Source rapprochée" solved={solved} comparison />
  </>;
  return <ShadowSetup solved={solved} pole={kind.startsWith('pole')} />;
}

function Interface({ kind }) {
  const reflection = kind.startsWith('reflection');
  const solved = !kind.endsWith('Question');
  const x = 151;
  const y = 81;
  const incidence = (reflection ? 37 : 38) * Math.PI / 180;
  const refracted = Math.asin(Math.sin(incidence) / 1.33);
  const xIncident = x - Math.tan(incidence) * 55;
  const xExit = x + Math.tan(reflection ? incidence : refracted) * 55;
  const arcX = Math.sin(incidence) * 25;
  const arcY = Math.cos(incidence) * 25;
  const lowerArcX = Math.sin(refracted) * 23;
  const lowerArcY = Math.cos(refracted) * 23;
  return <>
    {!reflection && <rect className="optics-water" x="14" y={y} width="292" height="65" rx="3" />}
    <line className="optics-line" x1="14" y1={y} x2="306" y2={y} />
    {reflection && [20, 34, 48, 62, 76, 90, 104, 118, 132, 146, 160, 174, 188, 202, 216, 230, 244, 258, 272, 286, 300].map((t) =>
      <line className="optics-line" key={t} x1={t} x2={t - 5} y1={y} y2={y + 6} />)}
    <line className="optics-normal" x1={x} y1="17" x2={x} y2={reflection ? y + 23 : '143'} />
    <text x={x + 5} y="18">Normale</text>
    <Ray x1={xIncident} y1={y - 55} x2={x} y2={y} />
    <path className="optics-ray" d={'M' + x + ' ' + (y - 25) + ' A25 25 0 0 0 ' + (x - arcX) + ' ' + (y - arcY)} />
    {solved && reflection && <>
      <Ray x1={x} y1={y} x2={xExit} y2={y - 55} />
      <path className="optics-ray" d={'M' + x + ' ' + (y - 25) + ' A25 25 0 0 1 ' + (x + arcX) + ' ' + (y - arcY)} />
    </>}
    {solved && !reflection && <>
      <Ray x1={x} y1={y} x2={xExit} y2={y + 55} />
      <path className="optics-ray" d={'M' + x + ' ' + (y + 23) + ' A23 23 0 0 0 ' + (x + lowerArcX) + ' ' + (y + lowerArcY)} />
    </>}
    <text x="25" y="21">Rayon incident</text>
    <text x={reflection ? 109 : 128} y="57" className="optics-emphasis">{reflection ? '37°' : 'i₁'}</text>
    {reflection ? <>
      <text x="261" y="106">Miroir</text>
      {solved && <text x="209" y="40">Rayon réfléchi</text>}
      <text x="178" y="57" className="optics-emphasis">{solved ? '37°' : '?'}</text>
    </> : <>
      <text x="220" y="63">Air · n = 1,00</text>
      <text x="26" y="110">Eau · n = 1,33</text>
      {solved ? <><text x="173" y="109" className="optics-emphasis">i₂</text><text x="193" y="142">Rayon réfracté</text></>
        : <text x="191" y="113" className="optics-emphasis">?</text>}
    </>}
  </>;
}

function Lens({ kind }) {
  const image = kind === 'lensImage';
  const solved = kind !== 'lensQuestion';
  const y = 86;
  return <>
    <line className="optics-axis" x1="19" y1={y} x2="302" y2={y} />
    <path className="optics-lens" d="M155 18 V143 M149 26 L155 18 L161 26 M149 135 L155 143 L161 135" />
    {[['F', 112], ['O', 155], ['F′', 198]].map(([label, xx]) => <g key={label}>
      <circle className="optics-disk" cx={xx} cy={y} r="2.7" />
      <text x={xx - 3} y="104">{label}</text>
    </g>)}
    <text x="207" y="77">Axe optique</text>
    <Ray x1={image ? 62 : 27} y1={42} x2={155} y2={42} />
    {solved && <Ray x1={155} y1={42} x2={235} y2={124} />}
    {!solved && <text x="221" y="50" className="optics-emphasis">?</text>}
    {image && <>
      <path className="optics-object" d="M62 86 V42 M56 49 L62 42 L68 49 M235 86 V124 M229 117 L235 124 L241 117" />
      <Ray x1={62} y1={42} x2={235} y2={124} secondary />
      <text x="49" y="105">Objet</text><text x="253" y="113">Image</text>
    </>}
  </>;
}

export default function OpticsFigure({ kind }) {
  const caption = captions[kind];
  if (!caption) return null;
  const shadow = /^(shadow|pole|material)/u.test(kind);
  const height = kind.startsWith('shadowComparison') ? 245 : shadow ? 124 : 150;
  return <figure className="exercise-visual optics-figure" data-optics-figure={kind}>
    <svg viewBox={'0 0 320 ' + height} role="img" aria-label={caption[1]}>
      {shadow ? <Shadows kind={kind} /> : kind.startsWith('lens') ? <Lens kind={kind} /> : <Interface kind={kind} />}
    </svg>
    <figcaption>{caption[0]}</figcaption>
  </figure>;
}

