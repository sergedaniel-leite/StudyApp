import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChartNoAxesCombined, ChevronRight, FlaskConical } from 'lucide-react';
import { setPageSeo } from '../seo';
import { trackEvent } from '../analytics';
import CahierHeader from '../components/CahierHeader';
import PublicFooter from '../components/PublicFooter';
import LevelLinks from '../components/LevelLinks';

const subjects = [
  { slug: 'mathematiques', label: 'Maths', Icon: ChartNoAxesCombined, trial: '/decouvrir/exercices/27#exercice-interactif' },
  { slug: 'physique-chimie', label: 'Physique-chimie', Icon: FlaskConical, trial: '/decouvrir/exercices/39#exercices-libres' },
];

export default function PublicHome() {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setPageSeo({
      title: 'ExoDéclic — Cours et exercices corrigés du collège à la terminale',
      description: 'Cours gratuits et exercices corrigés de maths et de physique-chimie, de la 6e à la terminale. Essaie un exercice sans compte.',
      pathname: '/',
    });
  }, []);

  return (
    <div className="public-page cahier exo-home">
      <CahierHeader />
      <main className="cahier-main">
        <section className="cahier-intro parcours-hero" aria-labelledby="cahier-title">
          <p className="cahier-eyebrow">De la 6e à la terminale</p>
          <h1 id="cahier-title">Maths et physique-chimie</h1>
          <p className="cahier-lead">Cours et exercices corrigés.</p>
        </section>

        <section className="home-subjects" aria-labelledby="home-subject-label">
          <h2 id="home-subject-label">Choisis ta matière</h2>
          <div className="home-subject-grid" role="group" aria-labelledby="home-subject-label">
            {subjects.map(({ slug, label, Icon }) => (
              <button key={slug} className="home-subject-card" type="button" aria-pressed={selected?.slug === slug}
                aria-controls="home-levels" onClick={() => setSelected(subjects.find((subject) => subject.slug === slug))}>
                <Icon size={25} aria-hidden="true" />
                <span>{label}</span>
                <ChevronRight className="home-subject-chevron" size={17} aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="home-level-panel" id="home-levels" hidden={!selected}>
            {selected && <>
              <h3 aria-live="polite">Choisis ta classe <span>· {selected.label}</span></h3>
              <LevelLinks subject={selected.slug} />
            </>}
          </div>
        </section>

        <nav className="parcours-levels" aria-label="Nouveaux parcours lycée">
          <Link to="/lycee/premiere">Découvrir la première <ArrowRight size={15} aria-hidden="true" /></Link>
          <Link to="/lycee/terminale">Découvrir la terminale <ArrowRight size={15} aria-hidden="true" /></Link>
        </nav>

        <section className="home-trial" aria-labelledby="home-trial-label">
          <h2 id="home-trial-label">Tu veux juste essayer ?</h2>
          <details>
            <summary>Essayer un exercice sans compte <ChevronRight size={17} aria-hidden="true" /></summary>
            <nav aria-label="Choisir la matière de l’essai">
              {subjects.map(({ slug, label, trial }) => <Link className="cahier-text-link" key={slug} to={trial}
                onClick={() => trackEvent('cta_click', { cta_name: 'home_trial', destination: trial })}>
                {label} <ArrowRight size={16} aria-hidden="true" />
              </Link>)}
            </nav>
          </details>
        </section>

        <p className="home-account">
          <Link className="cahier-text-link" to="/inscription" onClick={() => trackEvent('cta_click', { cta_name: 'final_signup', destination: '/inscription' })}>Crée un compte pour suivre tes progrès <ArrowRight size={16} aria-hidden="true" /></Link>
        </p>
      </main>
      <PublicFooter showFeedback />
    </div>
  );
}
