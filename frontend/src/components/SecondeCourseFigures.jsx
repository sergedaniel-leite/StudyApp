import React, { useId, useState } from 'react';
import './CourseReadingGraphs.css';
import './LyceeCourseVisuals.css';

const number = (n, digits = 2) => n.toLocaleString('fr-FR', { maximumFractionDigits: digits });

function Figure({ title, summary, children, controls, caption, kind }) {
  const titleId = useId();
  return <figure className="course-reading-figure lycee-course-visual" data-course-visual={kind}>
    <strong>{title}</strong>
    <svg viewBox="0 0 320 177" role="img" aria-labelledby={titleId}>
      <title id={titleId}>{summary}</title>
      {children}
    </svg>
    {controls}
    <figcaption aria-live="polite">{caption}</figcaption>
  </figure>;
}

const dilutionSteps = [
  'On prélève 20 mL de solution mère à 15 g/L. Ce prélèvement contient 0,30 g de soluté.',
  'On transfère tout le prélèvement dans une fiole jaugée de 100 mL. Il y a toujours 0,30 g de soluté, avant même d’ajouter de l’eau.',
  'On complète avec de l’eau jusqu’au trait (bas du ménisque), puis on homogénéise. Les 0,30 g occupent maintenant 0,100 L de solution : 3,0 g/L.',
];

export function DilutionSeconde() {
  const [step, setStep] = useState(0);
  const primary = 'var(--subject-pc-ink, currentColor)';
  return <Figure kind="dilution-2nde" title="Diluer : même masse de soluté, plus de volume"
    summary="Trois étapes de dilution : prélever vingt millilitres, transférer, compléter jusqu’au repère de la fiole de cent millilitres."
    controls={<div role="group" aria-label="Étapes de la dilution" className="course-reading-controls">
      {['1. Prélever','2. Transférer','3. Compléter'].map((label, index) =>
        <button type="button" key={label} aria-pressed={step === index} onClick={() => setStep(index)}>{label}</button>)}
    </div>}
    caption={dilutionSteps[step]}>
    {step === 0 ? <>
      <path d="M66 70v71q0 11 11 11h61q11 0 11-11V70" className="course-reading-axis" fill="none"/>
      <path d="M67 103h81v37q0 11-11 11H78q-11 0-11-11z" fill={primary} opacity=".26"/>
      <path d="M111 20v47c0 3-5 7-5 15s5 12 5 15v20l2 7 2-7V97c0-3 5-7 5-15s-5-12-5-15V20z" fill="none" stroke="currentColor"/>
      <path d="M111 60v7c0 3-5 7-5 15s5 12 5 15v20l2 7 2-7V97c0-3 5-7 5-15s-5-12-5-15v-7z" fill={primary} opacity=".43"/>
      <path d="M105 60h18m2 0h64" className="course-reading-guide"/>
      <text x="192" y="64">Pipette 20 mL</text>
      <text x="106" y="170" textAnchor="middle">Solution mère</text>
    </> : <>
      {step === 1
        ? <path d="M100 121q26 6 52 0l9 23q4 13-9 13H99q-13 0-9-13z" fill={primary} opacity=".30"/>
        : <path d="M118 54q8 6 16 0v34q0 5 6 17l21 39q4 13-9 13H99q-13 0-9-13l21-39q7-12 7-17z" fill={primary} opacity=".22"/>}
      <path d="M115 29h23m-20 1v57q0 6-7 18l-21 39q-4 13 9 13h53q13 0 9-13l-21-39q-6-12-6-18V30" className="course-reading-axis" fill="none"/>
      <path d="M113 57h27m4 0h43" className="course-reading-guide"/>
      <text x="190" y="61">Trait 100 mL</text>
      {step === 1 && <>
        <path d="M179 11l-23 23m18-27-23 23m0 0-5 9 10-5" stroke="currentColor" fill="none"/>
        <circle cx="142" cy="45" r="2" fill={primary}/>
      </>}
      <text x="126" y="173" textAnchor="middle">Fiole jaugée</text>
    </>}
    <text x="310" y="113" textAnchor="end">Soluté : 0,30 g</text>
  </Figure>;
}

export function ResistorSeconde() {
  const [current, set] = useState(30);
  const volts = 80 * current / 1000;
  const X = n => 37 + (n / 60) * 247;
  const Y = n => 132 - (n / 5) * 105;
  return <Figure kind="ohm-2nde" title="Caractéristique d’un conducteur ohmique"
    summary="Graphique de la tension en fonction du courant. Pour 30 milliampères on lit 2,4 volts ; la droite traduit une résistance constante de 80 ohms."
    controls={<label className="lycee-visual-slider">
      <span>Courant : <strong>{current} mA</strong></span>
      <input type="range" min="0" max="60" step="5" value={current} aria-valuetext={current+' milliampères'} onChange={event => set(Number(event.target.value))}/>
    </label>}
    caption={<>{current} mA = {number(current / 1000, 3)} A. Pour la résistance de 80 Ω, on lit <strong>{number(volts)} V</strong>. Doubler l’intensité double la tension, tant que le conducteur reste ohmique.</>}>
    <path d="M37 24V132H297" className="course-reading-axis"/>
    {[0,1,2,3,4,5].map(u => <g key={u}><line x1="37" y1={Y(u)} x2="284" y2={Y(u)} className="course-reading-grid"/><text x="29" y={Y(u)+4} textAnchor="end">{u}</text></g>)}
    {[0,15,30,45,60].map(i => <text key={i} x={X(i)} y="151" textAnchor="middle">{i}</text>)}
    <text x="40" y="17">Tension (V)</text><text x="297" y="172" textAnchor="end">Courant (mA)</text>
    <path d={`M${X(0)} ${Y(0)}L${X(60)} ${Y(4.8)}`} className="course-reading-curve"/>
    <path d={`M37 ${Y(volts)}H${X(current)}V132`} className="course-reading-guide"/>
    <circle cx={X(current)} cy={Y(volts)} r="4" className="course-reading-mark"/>
  </Figure>;
}
