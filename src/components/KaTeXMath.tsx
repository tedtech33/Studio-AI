import React, { useMemo } from 'react';
import katex from 'katex';

interface KaTeXMathProps {
  math: string;
  block?: boolean;
  className?: string;
}

/**
 * Single inline or block KaTeX math snippet renderer.
 */
export const KaTeXSnippet: React.FC<KaTeXMathProps> = ({ math, block = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math.trim(), {
        displayMode: block,
        throwOnError: false,
      });
    } catch (e) {
      console.error('KaTeX rendering error:', e);
      return `<span class="text-rose-400 font-mono">${math}</span>`;
    }
  }, [math, block]);

  return (
    <span
      className={`katex-wrapper inline-block ${block ? 'my-2 block text-center overflow-x-auto py-1 bg-slate-950/40 rounded-lg border border-slate-800/80 px-3' : ''} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface FormattedMathTextProps {
  text: string;
  className?: string;
}

/**
 * Parses markdown-like text containing $...$ (inline) and $$...$$ (display) equations
 * and renders them alongside formatted paragraphs.
 */
export const FormattedMathText: React.FC<FormattedMathTextProps> = ({ text, className = '' }) => {
  const elements = useMemo(() => {
    if (!text) return null;

    // Split text by $$...$$ and $...$
    // Regex matches $$...$$ or $...$
    const parts = text.split(/(\$\$[\s\S]+?\$\$|\$[\s\S]+?\$)/g);

    return parts.map((part, index) => {
      if (part.startsWith('$$') && part.endsWith('$$')) {
        const math = part.slice(2, -2);
        return <KaTeXSnippet key={index} math={math} block={true} />;
      } else if (part.startsWith('$') && part.endsWith('$')) {
        const math = part.slice(1, -1);
        return <KaTeXSnippet key={index} math={math} block={false} />;
      } else {
        // Plain text with line breaks
        const lines = part.split('\n');
        return (
          <React.Fragment key={index}>
            {lines.map((line, lIndex) => (
              <React.Fragment key={lIndex}>
                {line}
                {lIndex < lines.length - 1 && <br />}
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      }
    });
  }, [text]);

  return <div className={`leading-relaxed ${className}`}>{elements}</div>;
};
