import React, { useState, useEffect, useRef } from 'react';

type ToneType = 'Standard' | 'Professional' | 'Casual' | 'Academic' | 'Creative';

export function Editor() {
  const [currentTone, setCurrentTone] = useState<ToneType>('Standard');
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  
  // Real layout text state parameters[cite: 10, 11]
  const [userText, setUserText] = useState<string>(
    "The hardest part of building an AI writing tool isn’t generating good suggestions — it’s delivering them without breaking the writer’s flow. NeuroDraft solves this by streaming the model’s continuation directly into the document as"
  );
  
  // Format toggles
  const [isBold, setIsBold] = useState<boolean>(false);
  const [isItalic, setIsItalic] = useState<boolean>(false);
  const [isQuote, setIsQuote] = useState<boolean>(false);

  // The AI suggestion ghost string matching mockup specs[cite: 10, 11]
  const ghostText = " non‑destructive ghost text the writer can type straight through, accept with a single Tab, or simply ignore.";

  const toneMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (toneMenuRef.current && !toneMenuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <>
      {/* ---- Toolbar Section ---- */}
      <div 
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '11px 16px',
          borderBottom: '1px solid #e9e9e7',
          background: 'rgba(255,255,255,0.95)',
          borderTopLeftRadius: '14px',
          borderTopRightRadius: '14px',
          position: 'sticky',
          top: 0,
          zIndex: 10,
          userSelect: 'none'
        }}
      >
        <div 
          onClick={() => setIsBold(!isBold)}
          style={{ ...tbBtnStyle, background: isBold ? '#f1f5f9' : 'transparent', color: '#1e293b' }} 
          title="Bold"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={isBold ? 3 : 2} style={{width:'17px', height:'17px'}}><path d="M6 4h8a4 4 0 0 1 0 8H6z"/><path d="M6 12h9a4 4 0 0 1 0 8H6z"/></svg>
        </div>

        <div 
          onClick={() => setIsItalic(!isItalic)}
          style={{ ...tbBtnStyle, background: isItalic ? '#f1f5f9' : 'transparent', color: '#1e293b' }} 
          title="Italic"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={isItalic ? 3 : 2} style={{width:'17px', height:'17px'}}><line x1="19" y1="4" x2="10" y2="4"/><line x1="14" y1="20" x2="5" y2="20"/><line x1="15" y1="4" x2="9" y2="20"/></svg>
        </div>

        <div style={{width:'1px', height:'22px', background:'#e2e8f0', margin:'0 4px'}} />

        <div 
          onClick={() => setIsQuote(!isQuote)}
          style={{ ...tbBtnStyle, background: isQuote ? '#f1f5f9' : 'transparent', color: '#1e293b' }} 
          title="Quote"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:'17px', height:'17px'}}><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2-2-2H4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2-2-2h-4c-1.25 0-2 .75-2 2v6c0 1.25.75 2 2 2h.75c0 2.25.25 4-3.75 4v2z"/></svg>
        </div>

        <span style={markerStyle}>1</span>
      </div>

      {/* ---- Interactive Dual-Layer Responsive Canvas ---- */}
      <div 
        style={{
          flex: 1,
          position: 'relative',
          background: isQuote ? '#f8fafc' : '#ffffff',
          borderLeft: isQuote ? '4px solid #2383e2' : 'none',
          borderBottomLeftRadius: '14px',
          borderBottomRightRadius: '14px',
          padding: '44px 48px 64px',
          minHeight: '380px'
        }}
      >
        {/* BACKGROUND DISPLAY LAYER: Shows formatted copy + ghost text tracking beautifully */}
        <div
          style={{
            width: 'calc(100% - 96px)',
            fontFamily: "'Merriweather', Georgia, serif",
            fontSize: '1.15rem',
            lineHeight: '1.85',
            color: '#37352f',
            textAlign: 'left',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            pointerEvents: 'none',
            fontWeight: isBold ? 'bold' : 'normal',
            fontStyle: isItalic ? 'italic' : 'normal',
            position: 'absolute',
            top: '44px',
            left: '48px',
            zIndex: 1
          }}
        >
          {/* User typed text block representation */}
          <span>{userText}</span>
          
          {/* Custom pulsing blue text insertion caret block layout */}
          <span className="custom-caret" />
          
          {/* AI Ghost Text Completion String Layer[cite: 10, 11] */}
          <span style={{ color: '#9b9a97', opacity: 0.65 }}>
            {ghostText}
            <span style={{ ...markerStyle, position: 'relative', display: 'inline-flex', marginLeft: '6px', transform: 'translateY(-2px)' }}>2</span>
          </span>
        </div>

        {/* FOREGROUND INPUT LAYER: Completely transparent textarea capturing all clicks and keystrokes perfectly */}
        <textarea
          value={userText}
          onChange={(e) => setUserText(e.target.value)}
          style={{
            width: '100%',
            minHeight: '300px',
            border: 'none',
            outline: 'none',
            resize: 'none',
            background: 'transparent',
            fontFamily: "'Merriweather', Georgia, serif",
            fontSize: '1.15rem',
            lineHeight: '1.85',
            color: 'transparent', /* Hides overlapping native characters */
            caretColor: 'transparent', /* Uses our custom blue blinking caret */
            padding: 0,
            margin: 0,
            position: 'relative',
            zIndex: 2,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word'
          }}
          spellCheck={false}
        />

        {/* ---- Floating Assistant Overlay Menu ---- */}
        <div ref={toneMenuRef} style={{position:'absolute', bottom:'16px', right:'16px', display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'10px', zIndex: 100}}>
          {menuOpen && (
            <div 
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                boxShadow: '0 10px 28px rgba(15,23,42,0.15)',
                width: '160px',
                overflow: 'hidden',
                userSelect: 'none'
              }}
            >
              {(['Standard', 'Professional', 'Casual', 'Academic', 'Creative'] as const).map((tone) => (
                <div
                  key={tone}
                  onClick={() => {
                    setCurrentTone(tone);
                    setMenuOpen(false);
                  }}
                  style={{
                    padding: '10px 16px',
                    fontSize: '.86rem',
                    cursor: 'pointer',
                    color: currentTone === tone ? '#3b82f6' : '#1e293b',
                    fontWeight: currentTone === tone ? 600 : 400,
                    background: currentTone === tone ? 'rgba(59,130,246,0.08)' : 'transparent',
                    textAlign: 'left'
                  }}
                >
                  {tone}
                </div>
              ))}
            </div>
          )}

          <div 
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              background: 'rgba(255,255,255,0.96)',
              border: '1px solid #e2e8f0',
              borderRadius: '999px',
              padding: '8px 16px',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
              fontSize: '.875rem',
              fontWeight: 500,
              color: '#1e293b',
              cursor: 'pointer',
              userSelect: 'none'
            }}
          >
            <svg style={{width:'15px', height:'15px', color:'#3b82f6'}} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/></svg>
            <span>{currentTone}</span>
            <svg style={{width:'14px', height:'14px', color:'#94a3b8'}} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>
            <span style={{...markerStyle, top:'-9px', right:'-9px', transform:'none'}}>3</span>
          </div>
        </div>
      </div>

      {/* ---- Legend Box Section ---- */}
      <div 
        style={{
          marginTop: '24px',
          padding: '20px',
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          fontSize: '.875rem',
          color: '#334155',
          textAlign: 'left',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
          userSelect: 'none'
        }}
      >
        <div style={legendItemStyle}><span style={numStyle}>1</span><span><strong>Toolbar</strong> — Formats toggle standard CSS attributes on the clean input stream layout dynamically.</span></div>
        <div style={legendItemStyle}><span style={numStyle}>2</span><span><strong>Ghost Suggestions</strong> — Sits behind the active transparent layer so you can write, clear out text, and click anywhere error-free[cite: 10, 11].</span></div>
        <div style={legendItemStyle}><span style={numStyle}>3</span><span><strong>AI Assistant overlay</strong> — Floating drop-down selection menu hooks perfectly onto text generation contexts[cite: 10, 11].</span></div>
      </div>
    </>
  );
}

const tbBtnStyle: React.CSSProperties = {
  width: '34px',
  height: '34px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '7px',
  cursor: 'pointer',
  transition: 'background 0.2s ease'
};

const markerStyle: React.CSSProperties = {
  width: '18px',
  height: '18px',
  borderRadius: '50%',
  background: '#111827',
  color: '#ffffff',
  fontSize: '.66rem',
  fontWeight: 700,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 0 0 3px rgba(255,255,255,0.9)'
};

const legendItemStyle: React.CSSProperties = {
  display: 'flex',
  gap: '10px',
  padding: '6px 0',
  alignItems: 'flex-start'
};

const numStyle: React.CSSProperties = {
  flex: '0 0 auto',
  width: '18px',
  height: '18px',
  borderRadius: '50%',
  background: '#111827',
  color: '#ffffff',
  fontSize: '.68rem',
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: '2px'
};

export default Editor;