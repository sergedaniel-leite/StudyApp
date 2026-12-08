import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { setPageSeo } from '../seo';
import { trackEvent } from '../analytics';
import { collegeLevels, lyceeLevels, levelLabel, levelPath } from '../schoolLevels';
import CahierHeader from '../components/CahierHeader';
import PublicFooter from '../components/PublicFooter';
import HomeDemo from '../components/HomeDemo';
import SubjectGlyph from '../components/SubjectGlyph';
import '../publicHomeSubjects.css';

const subjects = [
  { slug: 'mathematiques', label: 'Maths' },
  { slug: 'physique-chimie', label: 'Physique-chimie' },
];
const gradeGroups = [
  { name: 'Collège', grades: collegeLevels },
  { name: 'Lycée', grades: lyceeLevels },
];
const shortLevels = { '2nde': '2de', '1re': '1re' };

export default function PublicHome() {
  const [subject, setSubject] = useState(subjects[0]);
  const subjectSearch = `?matiere=${encodeURIComponent(subject.slug)}`;

  useEffect(() => {
    setPageSeo({
      title: 'ExoDéclic — Cours et exercices corrigés du collège à la terminale',
      description: 'Cours gratuits et exercices corrigés de maths et de physique-chimie, de la 6e à la terminale. Essaie un exercice sans compte.',
      pathname: '/',
    });
  }, []);

  return <div className="public-page cahier exo-home-subjects">
    <CahierHeader />
    <main className="cahier-main">
      <section className="home-subjects-first-intro" aria-labelledby="home-subjects-title">
        <p className="cahier-eyebrow">Révisions gratuites</p>
        <h1 id="home-subjects-title">Que veux-tu réviser&nbsp;?</h1>
        <p className="cahier-lead">Fiches de cours et exercices corrigés.<br />Du collège au lycée.</p>
      </section>

      <HomeDemo />

      <div className="home-subjects-first-choices" role="group" aria-label="Choisir une matière">
        {subjects.map((item) => <button key={item.slug} type="button" className="home-subjects-first-choice"
          data-subject={item.slug} aria-pressed={subject.slug === item.slug} onClick={() => setSubject(item)}>
          <span className="home-subjects-first-icon"><SubjectGlyph subject={item.slug} /></span>
          <span>{item.label}</span>
        </button>)}
      </div>

      <section className="home-subjects-first-grades" data-subject={subject.slug} aria-labelledby="home-subjects-grade-title">
        <h2 id="home-subjects-grade-title">Choisis ta classe</h2>
        {gradeGroups.map(({ name, grades }) => <nav key={name} className="home-subjects-first-grade-group"
          aria-label={`Classes du ${name.toLowerCase()}`}>
          <h3>{name}</h3>
          <div className={`home-subjects-first-grade-links${name === 'Lycée' ? ' is-high-school' : ''}`}>
            {grades.map((grade) => <Link key={grade} to={`${levelPath(grade)}${subjectSearch}`}
              aria-label={`${subject.label} : ${levelLabel(grade)}`}>
              {shortLevels[grade] ?? levelLabel(grade)}
            </Link>)}
          </div>
        </nav>)}
      </section>

      <p className="home-subjects-first-guest">Tu peux commencer sans compte.</p>
      <p className="home-subjects-first-account">
        <Link className="cahier-text-link" to="/inscription"
          onClick={() => trackEvent('cta_click', { cta_name: 'final_signup', destination: '/inscription' })}>
          Avec un compte : progression et badges <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </p>
    </main>
    <PublicFooter showFeedback />
  </div>;
}
