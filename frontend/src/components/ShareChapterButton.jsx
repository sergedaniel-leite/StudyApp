import React, { useEffect, useRef, useState } from 'react';
import { Link2, Share2 } from 'lucide-react';
import './ShareChapterButton.css';

const PUBLIC_ORIGIN = 'https://www.exodeclic.fr';

export function publicChapterShareUrl(chapterId, kind = 'course') {
  if (!/^\d+$/.test(String(chapterId)) || !['course', 'exercises'].includes(kind)) return '';
  const segment = kind === 'exercises' ? 'exercices' : 'cours';
  return new URL(`/decouvrir/${segment}/${chapterId}`, PUBLIC_ORIGIN).href;
}

export default function ShareChapterButton({ chapterId, kind = 'course', title }) {
  const url = publicChapterShareUrl(chapterId, kind);
  const nativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const inputRef = useRef(null);
  const timer = useRef(null);
  useEffect(() => {
    setCopied(false);
    setManual(false);
    return () => clearTimeout(timer.current);
  }, [url]);
  useEffect(() => {
    if (manual) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [manual]);

  if (!url) return null;
  const Icon = nativeShare ? Share2 : Link2;
  const resource = kind === 'exercises' ? 'les exercices' : 'le cours';
  const label = nativeShare ? 'Partager ce chapitre' : 'Copier le lien';

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setManual(false);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 3500);
    } catch {
      setManual(true);
    }
  }

  async function share() {
    if (nativeShare) {
      try {
        await navigator.share({ title: title ? `${title} | ExoDéclic` : 'ExoDéclic', url });
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }
    await copyLink();
  }

  return (
    <div className="share-chapter">
      <button type="button" className="share-chapter-button" aria-label={`${label} : ${resource}`} onClick={share}>
        <Icon size={16} aria-hidden="true" />
        {label}
      </button>
      <span className="share-chapter-status" role="status">{copied ? 'Lien copié' : ''}</span>
      {manual && (
        <label className="share-chapter-manual">
          Copie ce lien public :
          <input ref={inputRef} readOnly value={url} onFocus={(event) => event.target.select()} />
        </label>
      )}
    </div>
  );
}
