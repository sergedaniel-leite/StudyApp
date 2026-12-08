import React, { useId, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Play, X } from 'lucide-react';
import './HomeDemo.css';

const videoPath = '/media/exodeclic-demo-v2.mp4';
const posterPath = '/media/exodeclic-demo-v2.webp';

export default function HomeDemo() {
  const titleId = useId();
  const summaryId = useId();
  const dialog = useRef(null);
  const trigger = useRef(null);
  const video = useRef(null);
  const [opened, setOpened] = useState(false);
  const [failed, setFailed] = useState(false);

  const open = () => {
    if (!dialog.current || dialog.current.open) return;
    dialog.current.showModal();
    // Mount the source only on click; play while the user's activation is still active.
    flushSync(() => setOpened(true));
    video.current?.play()?.catch(() => { /* Keep native controls if playback is blocked. */ });
  };

  const afterClose = () => {
    if (dialog.current?.open) return;
    video.current?.pause();
    setOpened(false);
    setFailed(false);
    trigger.current?.focus({ preventScroll: true });
  };

  return <div className="home-demo">
    <button ref={trigger} className="home-demo-open" type="button" aria-haspopup="dialog" aria-label="Voir la démo, 40 secondes" onClick={open}>
      <img src={posterPath} width="960" height="480" alt="" className="home-demo-thumb" />
      <span className="home-demo-play" aria-hidden="true"><Play size={25} fill="currentColor" /></span>
      <span className="home-demo-label">Voir la démo</span>
      <span className="home-demo-duration" aria-hidden="true">0:40</span>
    </button>
    <dialog ref={dialog} className="home-demo-dialog" aria-labelledby={titleId} aria-describedby={summaryId} onClose={afterClose}>
      <header className="home-demo-header">
        <h2 id={titleId}>Découvrir ExoDéclic</h2>
        <button type="button" className="home-demo-close" aria-label="Fermer la vidéo" onClick={() => dialog.current?.close()}>
          <X size={21} aria-hidden="true" />
        </button>
      </header>
      <p className="home-demo-summary" id={summaryId}>Choisis ta matière et ta classe, lis une fiche et consulte les exercices corrigés sans compte. Avec un compte, saisis tes réponses, suis ta progression et débloque des badges.</p>
      {opened && <>
        <video ref={video} className="home-demo-video" src={videoPath} controls playsInline preload="metadata"
          aria-label="Démonstration du site ExoDéclic" onError={() => setFailed(true)}>
          <a href={videoPath}>Ouvrir la vidéo de présentation</a>
        </video>
        {failed && <p className="home-demo-summary" role="status">La vidéo ne se charge pas. Ferme cette fenêtre et réessaie.</p>}
      </>}
    </dialog>
  </div>;
}

