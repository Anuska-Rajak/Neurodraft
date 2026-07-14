import { useEffect, useRef, useState } from 'react';
import { AI_TONES, type AITone } from '../types';

interface AIAssistantOverlayProps {
  tone: AITone;
  onToneChange: (tone: AITone) => void;
}

export function AIAssistantOverlay({ tone, onToneChange }: AIAssistantOverlayProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsidePointer = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsidePointer);
    return () => document.removeEventListener('pointerdown', closeOnOutsidePointer);
  }, []);

  return (
    <div className="tone-control" ref={containerRef}>
      {open && (
        <div className="tone-menu" role="menu" aria-label="AI writing tone">
          {AI_TONES.map((option) => (
            <button
              className={option === tone ? 'is-selected' : ''}
              key={option}
              type="button"
              role="menuitemradio"
              aria-checked={option === tone}
              onClick={() => { onToneChange(option); setOpen(false); }}
            >
              {option}
            </button>
          ))}
        </div>
      )}
      <button className="tone-trigger" type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span className="sparkle" aria-hidden="true">✦</span>
        <span>{tone}</span>
        <span className={`chevron${open ? ' open' : ''}`} aria-hidden="true">⌃</span>
      </button>
      <span className="tone-callout" aria-label="Tone callout">3</span>
    </div>
  );
}
