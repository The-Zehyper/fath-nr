import type { ReactNode } from 'react';

export function SplitText({ children, className = '' }: { children: string; className?: string }) {
  const chars = Array.from(children);
  return (
    <span className={`split-text ${className}`} data-split>
      <span className="split-visual">
        {chars.map((char, index) => (
          <span className="split-char" key={`${char}-${index}`}>{char === ' ' ? '\u00a0' : char}</span>
        ))}
      </span>
    </span>
  );
}

export function SectionHeading({
  index,
  eyebrow,
  children,
  note,
}: {
  index: string;
  eyebrow: string;
  children: ReactNode;
  note?: string;
}) {
  return (
    <div className="section-heading">
      <div className="section-heading-meta" data-reveal>
        <span className="section-index">{index}</span>
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <h2 className="section-title">{children}</h2>
      {note ? <p className="section-note" data-reveal>{note}</p> : null}
    </div>
  );
}
