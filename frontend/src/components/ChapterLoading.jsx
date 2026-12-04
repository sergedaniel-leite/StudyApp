import React from 'react';

export default function ChapterLoading() {
  return <div className="chapter-loading" role="status">
    <p>Chargement des chapitres…</p>
    <div aria-hidden="true">
      {[0, 1, 2].map(n => <div className="chapter-loading-row" key={n}>
        <span className="chapter-loading-index" />
        <span className="chapter-loading-copy"><span /><span /></span>
      </div>)}
    </div>
  </div>;
}
