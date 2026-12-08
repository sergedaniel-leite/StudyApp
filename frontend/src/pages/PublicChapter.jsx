import CourseSubjectMark from '../components/CourseSubjectMark';
import { courseSubjectAccent } from '../courseSubjectAccent';
import ShareChapterButton from '../components/ShareChapterButton';
import { levelPath, levelLabel } from '../schoolLevels';
import { setPageSeo } from '../seo';
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpenCheck, Dumbbell } from 'lucide-react';
import { api } from '../api';
import CahierHeader from '../components/CahierHeader';
import PublicFooter from '../components/PublicFooter';
import { trackEvent } from '../analytics';
import { getChapterIllustration } from '../chapterIllustrations';
import ElectricityFigure from '../components/ElectricityFigure';
import { electricityCourseFigure } from '../electricityVisuals';
import { LessonContent } from '../components/RichContent';

export default function PublicChapter() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => {
    api(`/public/chapters/${id}`).then((chapter) => {
      setData(chapter);
      setPageSeo({
        title: `${chapter.title} — ${chapter.subject.name} ${levelLabel(chapter.level)} | ExoDéclic`,
        description: `${chapter.title} en ${levelLabel(chapter.level)} : ${chapter.summary} Cours gratuit de ${chapter.subject.name} sur ExoDéclic.`.slice(0, 225),
        pathname: `/decouvrir/cours/${id}`,
      });
    });
  }, [id]);

  if (!data) return <div className="screen-center"><div className="loader" /></div>;

  const subjectAccent = courseSubjectAccent(data);
  const illustration = getChapterIllustration({ subjectSlug: data.subject.slug, title: data.title, level: data.level });

  return (
    <div className="public-page cahier">
      <CahierHeader />
      <main className="public-content public-chapter cahier-main">
        <Link className="back" to={levelPath(data.level)}><ArrowLeft size={17} /> Tous les chapitres de {levelLabel(data.level)}</Link>
        <header className="chapter-hero parcours-hero" data-course-subject={subjectAccent || undefined}>
          <div className={`chapter-hero-split ${illustration ? 'with-visual' : ''}`}>
            <div>
              <CourseSubjectMark chapter={data} accent={subjectAccent} />
              <div className="share-chapter-heading">
                <h1>{data.title}</h1>
                <ShareChapterButton chapterId={data.id} title={data.title} />
              </div>
              <p>{data.summary}</p>
            </div>
            {illustration && (
              <div className="chapter-hero-visual">
                <img src={illustration} alt={`Illustration du chapitre ${data.title}`} />
              </div>
            )}
          </div>
          <nav className="parcours-chapter-steps" aria-label="Étapes du chapitre">
            <a href="#le-cours"><span>1</span><strong>Comprendre</strong><small>Lire le cours</small></a>
            {data.exercise_count > 0 && <Link to={`/decouvrir/exercices/${data.id}`}><span>2</span><strong>S’entraîner</strong><small>Exercices corrigés</small></Link>}
          </nav>
        </header>
        <section id="le-cours" className="public-lessons">
          <div className="section-head"><div><h2><BookOpenCheck size={21} /> Le cours</h2><p>Les notions essentielles à connaître.</p></div></div>
          <div className="lesson-list" data-course-subject={subjectAccent || undefined}>{data.lessons.map((lesson) => <article className="lesson-card" key={lesson.id}><div className="lesson-tag">Fiche cours</div><h3>{lesson.title}</h3><LessonContent body={lesson.body} afterFirstBlock={<ElectricityFigure kind={electricityCourseFigure(data, lesson.title)} />} /></article>)}</div>
        </section>
        {data.exercise_count > 0 && (
          <section className="cahier-account">
            <Dumbbell size={24} aria-hidden="true" />
            <h2>À toi de jouer</h2>
            <p>Essaie les exercices corrigés de ce chapitre, sans créer de compte.</p>
            <div className="cahier-actions">
              <Link className="cahier-button" to={`/decouvrir/exercices/${data.id}`}
                onClick={() => trackEvent('cta_click', { cta_name: 'chapter_public_exercises', destination: `/decouvrir/exercices/${data.id}`, chapter_id: data.id })}>
                Faire les exercices corrigés <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link className="cahier-text-link" to="/inscription">Garder ma progression</Link>
            </div>
          </section>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
