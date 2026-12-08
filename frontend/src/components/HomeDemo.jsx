import React, { useId, useRef, useState } from 'react';
import { CirclePlay, X } from 'lucide-react';
import './HomeDemo.css';

const videoPath = '/media/exodeclic-demo.mp4';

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
    setOpened(true);
  };

  const afterClose = () => {
    if (dialog.current?.open) return;
    video.current?.pause();
    setOpened(false);
    setFailed(false);
    trigger.current?.focus({ preventScroll: true });
  };

  return <div className="home-demo">
    <button ref={trigger} className="home-demo-open" type="button" aria-haspopup="dialog" onClick={open}>
      <CirclePlay size={19} aria-hidden="true" />
      Voir le site en 30 secondes
    </button>
    <dialog ref={dialog} className="home-demo-dialog" aria-labelledby={titleId} aria-describedby={summaryId} onClose={afterClose}>
      <header className="home-demo-header">
        <h2 id={titleId}>ExoDéclic en 30 secondes</h2>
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

