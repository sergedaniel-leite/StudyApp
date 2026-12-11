import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpenText,
  CheckCircle2,
  Crown,
  Dumbbell,
  Flame,
  Medal,
  Pencil,
  Route as RouteIcon,
  Rocket,
  Sparkles,
  Star,
  Target,
  Trophy,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { getDashboardMission } from '../dashboardMission';

const badgeIcons = {
  sparkles: Sparkles,
  medal: Medal,
  trophy: Trophy,
  flame: Flame,
  target: Target,
  star: Star,
  rocket: Rocket,
  crown: Crown,
};

function Stat({ icon: Icon, label, value, sub, tone = 'violet' }) {
  return (
    <div className={`stat-card stat-${tone}`}>
      <div className="stat-icon"><Icon size={21} /></div>
      <div><span>{label}</span><strong>{value}</strong><small>{sub}</small></div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [session, setSession] = useState(null);
  const [goalBusy, setGoalBusy] = useState(false);
  const [toastBadge, setToastBadge] = useState(null);

  const load = () => api('/dashboard').then(setData);
  useEffect(() => {
    load();
    api('/daily-session').then(setSession).catch(() => setSession({ error: true }));
  }, []);

  useEffect(() => {
    if (!data?.badges) return;
    const unlockedIds = data.badges.filter((badge) => badge.unlocked).map((badge) => badge.id);
    const storageKey = 'studysprint-unlocked-badges';
    const previous = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const newlyUnlocked = data.badges.find((badge) => badge.unlocked && !previous.includes(badge.id));
    if (previous.length && newlyUnlocked) {
      setToastBadge(newlyUnlocked);
      setTimeout(() => setToastBadge(null), 4500);
    }
    localStorage.setItem(storageKey, JSON.stringify(unlockedIds));
  }, [data]);

  const badgeStats = useMemo(() => {
    if (!data?.badges) return { unlocked: 0, total: 0, percent: 0 };
    const unlocked = data.badges.filter((badge) => badge.unlocked).length;
    const total = data.badges.length;
    return { unlocked, total, percent: total ? Math.round((unlocked / total) * 100) : 0 };
  }, [data]);

  if (!data) return <div className="loader-page"><div className="loader" /></div>;

  const changeGoal = async (value) => {
    setGoalBusy(true);
    try {
      await api('/weekly-goal', { method: 'PATCH', body: JSON.stringify({ weekly_goal: value }) });
      await load();
    } finally {
      setGoalBusy(false);
    }
  };

  const mission = getDashboardMission(session, data.recommended);
  const MissionIcon = mission.status === 'exercise' ? Pencil : BookOpenText;
  const missionTone = /physique|chimie/i.test(mission.subject || '') ? 'science' : 'course';
  const masteredCount = data.chapters.filter((chapter) => chapter.total > 0 && chapter.correct === chapter.total).length;

  const featuredBadges = [...data.badges]
    .sort((a, b) => Number(b.unlocked) - Number(a.unlocked) || (b.progress / b.target) - (a.progress / a.target))
    .slice(0, 4);

  return (
    <>
      {toastBadge && (
        <div className="achievement-toast">
          <div className="achievement-toast-icon"><Sparkles size={20} /></div>
          <div><span>Nouveau badge débloqué</span><strong>{toastBadge.title}</strong></div>
        </div>
      )}

      <header className="studio-dashboard-intro">
        <p className="eyebrow">MON ESPACE</p>
        <h1>Bonjour {data.first_name}</h1>
      </header>
      <section className={`studio-resume mission-${mission.status}`} aria-labelledby="dashboard-mission-title">
        <div>
          <div className="learner-card-heading">
            <span className="learner-card-icon" data-tone={missionTone} aria-hidden="true"><MissionIcon size={21} /></span>
            <div>
              <span className="studio-resume-label">{mission.status === 'exercise' ? 'À REPRENDRE' : 'MA SÉANCE'}</span>
              {mission.subject && <span className="learner-resume-subject">{mission.subject}</span>}
            </div>
          </div>
          <h2 id="dashboard-mission-title">{mission.title}</h2>
          <p>{mission.chapter || mission.detail}</p>
          {mission.status === 'exercise' && <>
            <small>{mission.meta}</small>
            <div className="studio-resume-progress" role="progressbar" aria-label="Progression de la séance" aria-valuenow={mission.percent}>
              <span style={{ width: `${mission.percent}%` }} />
            </div>
          </>}
        </div>
        <Link className="primary studio-resume-cta" to={mission.url}>{mission.status === 'exercise' ? 'Continuer' : mission.action} <ArrowRight size={19} /></Link>
      </section>

      <section className="parcours-dashboard" aria-labelledby="parcours-dashboard-title">
        <header className="parcours-hero">
          <div className="learner-card-heading">
            <span className="learner-card-icon" data-tone="journey" aria-hidden="true"><RouteIcon size={21} /></span>
            <div>
              <p className="eyebrow">MES RÉVISIONS · {data.level}</p>
              <h2 id="parcours-dashboard-title">Mon parcours</h2>
            </div>
          </div>
          <p>{masteredCount} chapitre{masteredCount > 1 ? 's' : ''} maîtrisé{masteredCount > 1 ? 's' : ''}</p>
        </header>
        <ol className="parcours-track">
          {[...data.chapters].filter((chapter) => chapter.total > 0).sort((a, b) => {
            const priority = (chapter) => chapter.completed > 0 && chapter.correct < chapter.total ? 0
              : chapter.chapter_id === data.recommended?.chapter_id ? 1 : chapter.correct === chapter.total ? 2 : 3;
            return priority(a) - priority(b);
          }).slice(0, 5).map((chapter) => {
            const done = chapter.correct === chapter.total;
            const active = !done && chapter.completed > 0;
            const status = done ? 'Maîtrisé' : active ? 'En cours' : 'À découvrir';
            return <li key={chapter.chapter_id} className={`parcours-stop ${done ? 'is-done' : active ? 'is-current' : ''}`}>
              <span className="parcours-node" aria-hidden="true">{done ? '✓' : active ? '●' : '○'}</span>
              <Link to={`/chapitre/${chapter.chapter_id}`} className="parcours-card parcours-card-link">
                <div><h3>{chapter.title}</h3><p>{chapter.subject} · {status} · {chapter.correct}/{chapter.total} réussis</p></div>
                <ArrowRight size={19} aria-hidden="true" />
              </Link>
            </li>;
          })}
        </ol>
        {!data.chapters.some((chapter) => chapter.total > 0) && <p>Pas encore d’exercices pour ta classe.</p>}
      </section>

      <section className="studio-dashboard-links" aria-label="Mes chapitres">
        <h2>Mes chapitres</h2>
        <Link to="/cours#mathematiques">Maths <ArrowRight size={19} /></Link>
        <Link to="/cours#physique-chimie">Physique-chimie <ArrowRight size={19} /></Link>
      </section>

      <div className="stats-grid dashboard-stats">
        <Stat icon={CheckCircle2} label="Exercices maîtrisés" value={data.stats.correct} sub={`${data.stats.completed} tentés`} tone="green" />
        <Stat icon={Target} label="Taux de réussite" value={`${data.stats.success_rate}%`} sub="sur les exercices tentés" tone="violet" />
        <Stat icon={Flame} label="Série actuelle" value={`${data.stats.streak} j`} sub="jours d'entraînement" tone="orange" />
        <Stat icon={Trophy} label="Exercices disponibles" value={data.stats.available} sub={`pour le niveau ${data.level}`} tone="gold" />
      </div>

      <section className="achievement-showcase">
        <div className="achievement-showcase-head">
          <div>
            <span className="eyebrow reward-eyebrow">RÉCOMPENSES</span>
            <h2><Award size={23} /> Ta collection prend forme</h2>
            <p>{badgeStats.unlocked} badge{badgeStats.unlocked > 1 ? 's' : ''} débloqué{badgeStats.unlocked > 1 ? 's' : ''} sur {badgeStats.total}. Continue pour remplir la vitrine.</p>
          </div>
          <Link className="reward-link" to="/recompenses">Voir toutes les récompenses <ArrowRight size={16} /></Link>
        </div>

        <div className="achievement-overview">
          <div className="collection-meter" style={{ '--collection-progress': `${badgeStats.percent * 3.6}deg` }}>
            <div><strong>{badgeStats.percent}%</strong><span>collection</span></div>
          </div>

          <div className="featured-badges">
            {featuredBadges.map((badge, index) => {
              const Icon = badgeIcons[badge.icon] || Medal;
              const percent = Math.min(100, Math.round((badge.progress / badge.target) * 100));
              return (
                <Link to="/recompenses" className={`featured-badge ${badge.unlocked ? 'unlocked' : ''} badge-tone-${index + 1}`} key={badge.id}>
                  <div className="featured-badge-icon"><Icon size={23} /></div>
                  <div className="featured-badge-copy">
                    <span>{badge.unlocked ? 'Débloqué' : `${percent}%`}</span>
                    <strong>{badge.title}</strong>
                    <div className="mini-progress"><i style={{ width: `${percent}%` }} /></div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="dashboard-two-col polished-grid dashboard-weekly-settings">
        <section className="weekly-card polished-card">
          <div className="weekly-card-head">
            <div>
              <span className="eyebrow">OBJECTIF HEBDOMADAIRE</span>
              <h2>{data.weekly.completed}/{data.weekly.target} exercices</h2>
              <p>{data.weekly.correct} réussis cette semaine</p>
            </div>
            <div className="weekly-percent">{data.weekly.percent}%</div>
          </div>
          <div className="bar weekly-bar"><span style={{ width: `${data.weekly.percent}%` }} /></div>
          <div className="goal-actions">
            <span>Mon objectif :</span>
            {[10, 20, 30, 40].map((value) => (
              <button key={value} disabled={goalBusy} className={data.weekly.target === value ? 'active' : ''} onClick={() => changeGoal(value)}>{value}</button>
            ))}
          </div>
        </section>

      </div>

      <div className="quick-grid polished-quick-grid">
        <Link className="quick-card quick-course" to="/cours">
          <div className="quick-icon"><BookOpenText size={20} /></div>
          <div><strong>Réviser un cours</strong><p>Une fiche claire pour revoir une notion en quelques minutes.</p></div>
          <ArrowRight size={16} />
        </Link>
        <Link className="quick-card quick-practice" to="/exercices">
          <div className="quick-icon"><Dumbbell size={20} /></div>
          <div><strong>Choisir mes exercices</strong><p>Filtre par chapitre, difficulté ou progression.</p></div>
          <ArrowRight size={16} />
        </Link>
      </div>

      <section>
        <div className="section-head">
          <div>
            <span className="eyebrow">PAR CHAPITRE</span>
            <h2>Ta progression</h2>
            <p>La maîtrise correspond aux exercices réussis au moins une fois.</p>
          </div>
          <Link to="/exercices">Voir tous les exercices</Link>
        </div>
        <div className="progress-list progress-list-v7">
          {data.chapters.length ? data.chapters.map((chapter) => (
            <Link to={`/chapitre/${chapter.chapter_id}`} className="progress-row" key={chapter.chapter_id}>
              <div className="progress-main">
                <span className="subject-pill">{chapter.emoji} {chapter.subject}</span>
                <strong>{chapter.title}</strong>
                <small>{chapter.correct}/{chapter.total} exercices maîtrisés</small>
              </div>
              <div className="progress-side">
                <b>{chapter.percent}%</b>
                <div className="bar"><span style={{ width: `${chapter.percent}%` }} /></div>
              </div>
            </Link>
          )) : <div className="empty">Aucun chapitre disponible pour ce niveau.</div>}
        </div>
      </section>
    </>
  );
}
