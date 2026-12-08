import React from 'react';
import katex from 'katex';
import { Lightbulb, BookOpen } from 'lucide-react';
import { parseLessonBlocks } from '../contentFormat';
import { explicitMathRegex, splitExampleText } from '../exampleMath';
import { autoMathRegex, normalizePlainExponents } from '../mathDisplay';

function latexify(expression = '') {
  const raw = normalizePlainExponents(String(expression).trim());
  // Conserver les commandes déjà écrites en LaTeX.
  if (raw.includes('\\')) return raw;
  return raw
    .replace(/×/g, '\\times ')
    .replace(/≈/g, '\\approx ')
    .replace(/≤/g, '\\le ')
    .replace(/≥/g, '\\ge ')
    .replace(/π/g, '\\pi ')
    .replace(/√\s*([A-Za-z0-9]+)/g, '\\sqrt{$1}');
}

function unwrapMathDelimiters(expression = '') {
  const raw = String(expression).trim();
  if (raw.startsWith('\\[') && raw.endsWith('\\]')) return raw.slice(2, -2).trim();
  if (raw.startsWith('\\(') && raw.endsWith('\\)')) return raw.slice(2, -2).trim();
  if (raw.startsWith('$') && raw.endsWith('$')) return raw.slice(1, -1).trim();
  return raw;
}

function renderKatex(expression, displayMode = false) {
  try {
    return katex.renderToString(latexify(unwrapMathDelimiters(expression)), {
      throwOnError: false,
      displayMode,
      strict: 'ignore',
      output: 'html',
    });
  } catch {
    return katex.renderToString('\\text{Formule indisponible}', { throwOnError: false, displayMode });
  }
}

function AutoMathText({ text }) {
  const source = String(text || '');
  const parts = [];
  let lastIndex = 0;
  for (const match of source.matchAll(autoMathRegex)) {
    if (match.index > lastIndex) parts.push(source.slice(lastIndex, match.index));
    parts.push(<span key={match.index} className="inline-math" dangerouslySetInnerHTML={{ __html: renderKatex(match[0], false) }} />);
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < source.length) parts.push(source.slice(lastIndex));
  return <>{parts}</>;
}

export function RichText({ text = '' }) {
  const chunks = String(text || '').split(explicitMathRegex);
  return chunks.map((chunk, index) => {
    if (!chunk) return null;
    if (chunk.startsWith('\\[') && chunk.endsWith('\\]')) {
      return <span key={index} className="display-math" dangerouslySetInnerHTML={{ __html: renderKatex(chunk.slice(2, -2), true) }} />;
    }
    if (chunk.startsWith('\\(') && chunk.endsWith('\\)')) {
      return <span key={index} className="inline-math" dangerouslySetInnerHTML={{ __html: renderKatex(chunk.slice(2, -2), false) }} />;
    }
    return <AutoMathText key={index} text={chunk} />;
  });
}

// Les calculs significatifs d'un exemple empruntent le même composant
// KaTeX en mode display que les formules principales du cours.
function ExampleContent({ text = '' }) {
  const pieces = splitExampleText(text);
  return <div className="lesson-example-body">
    {pieces.map((piece, index) => piece.type === 'formula'
      ? <Formula key={index} value={piece.value} />
      : <p key={index} className={/^(et|ou)$/.test(piece.value) ? 'math-joiner' : ''}><RichText text={piece.value} /></p>)}
  </div>;
}

export function Formula({ value = '', caption = null }) {
  const html = { __html: renderKatex(value, true) };
  if (caption) return <div className="formula-block">
    <div dangerouslySetInnerHTML={html} />
    <div className="formula-caption">{caption}</div>
  </div>;
  return <div className="formula-block" dangerouslySetInnerHTML={html} />;
}

function renderLessonBlock(block, index) {
  if (block.type === 'formula') return <Formula key={index} value={block.content} />;
  if (block.type === 'list') {
    return (
      <ul key={index} className="lesson-bullet-list">
        {(block.items || []).map((item, itemIndex) => <li key={itemIndex}><RichText text={item} /></li>)}
      </ul>
    );
  }
  if (block.type === 'note') {
    return (
      <aside key={index} className="lesson-note">
        <Lightbulb size={18} />
        <div><strong>À retenir</strong><p><RichText text={block.content} /></p></div>
      </aside>
    );
  }
  if (block.type === 'example') {
    return (
      <aside key={index} className="lesson-example">
        <BookOpen size={18} />
        <div className="lesson-example-copy">
          <strong>Exemple</strong>
          <ExampleContent text={block.content} />
        </div>
      </aside>
    );
  }
  return <p key={index}><RichText text={block.content} /></p>;
}

export function LessonContent({ body = '', blocks = parseLessonBlocks(body), afterFirstBlock = null }) {
  return (
    <div className="lesson-content">
      {blocks.map((block, index) => index === 0 && afterFirstBlock
        ? <React.Fragment key={index}>{renderLessonBlock(block, index)}{afterFirstBlock}</React.Fragment>
        : renderLessonBlock(block, index))}
    </div>
  );
}
