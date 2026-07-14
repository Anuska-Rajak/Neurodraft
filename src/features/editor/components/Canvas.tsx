import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { AutocompletePlugin } from './AutocompletePlugin';
import { AIAssistantOverlay } from './AIAssistantOverlay';
import type { AITone } from '../types';

interface CanvasProps {
  tone: AITone;
  onToneChange: (tone: AITone) => void;
}

export function Canvas({ tone, onToneChange }: CanvasProps) {
  return (
    <div className="editor-canvas">
      <RichTextPlugin
        contentEditable={<ContentEditable className="editor-content" aria-label="NeuroDraft document" />}
        placeholder={<div className="editor-placeholder">Start writing…</div>}
        ErrorBoundary={LexicalErrorBoundary}
      />
      <HistoryPlugin />
      <AutocompletePlugin tone={tone} />
      <AIAssistantOverlay tone={tone} onToneChange={onToneChange} />
    </div>
  );
}
