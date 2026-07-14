import { useCallback, useEffect, useRef } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import {
  $getRoot,
  $getSelection,
  $isRangeSelection,
  $createTextNode,
  $isElementNode,
  type LexicalNode,
} from 'lexical';
import type { AITone } from '../types';
import { $createGhostTextNode, $isGhostTextNode, type GhostTextNode } from '../utils/GhostTextNode';

const AUTOCOMPLETE_TAG = 'neurodraft-autocomplete';
const IDLE_DELAY_MS = 300;

const toneContinuations: Record<AITone, string> = {
  Standard: ' non-destructive ghost text the writer can type straight through, accept with a single Tab, or simply ignore.',
  Professional: ' a focused, non-destructive completion that preserves the writer’s original intent and momentum.',
  Casual: ' a little helpful nudge that stays out of the way until you want it.',
  Academic: ' an unobtrusive continuation that supports coherent, precise expression without interrupting the drafting process.',
  Creative: ' a quiet thread of possibility, waiting at the edge of the sentence for the writer to follow.',
};

function $findGhostNode(node: LexicalNode): GhostTextNode | null {
  if ($isGhostTextNode(node)) return node;
  if (!$isElementNode(node)) return null;
  for (const child of node.getChildren()) {
    const ghost = $findGhostNode(child);
    if (ghost) return ghost;
  }
  return null;
}

function $getPrimaryGhostNode(): GhostTextNode | null {
  return $findGhostNode($getRoot());
}

function $removeGhostNode(): void {
  $getPrimaryGhostNode()?.remove();
}

interface AutocompletePluginProps {
  tone: AITone;
}

export function AutocompletePlugin({ tone }: AutocompletePluginProps) {
  const [editor] = useLexicalComposerContext();
  const idleTimer = useRef<number | null>(null);
  const streamTimer = useRef<number | null>(null);
  const toneRef = useRef(tone);

  useEffect(() => { toneRef.current = tone; }, [tone]);

  const stopTimers = useCallback(() => {
    if (idleTimer.current !== null) window.clearTimeout(idleTimer.current);
    if (streamTimer.current !== null) window.clearInterval(streamTimer.current);
    idleTimer.current = null;
    streamTimer.current = null;
  }, []);

  const clearGhost = useCallback(() => {
    stopTimers();
    editor.update(() => $removeGhostNode(), { tag: AUTOCOMPLETE_TAG });
  }, [editor, stopTimers]);

  const beginStream = useCallback(() => {
    const completion = toneContinuations[toneRef.current];
    let cursor = 0;
    editor.update(() => $removeGhostNode(), { tag: AUTOCOMPLETE_TAG });

    streamTimer.current = window.setInterval(() => {
      const token = completion.slice(cursor, cursor + 3);
      cursor += token.length;
      editor.update(() => {
        const selection = $getSelection();
        if (!$isRangeSelection(selection)) return;
        const existingGhost = $getPrimaryGhostNode();
        if (existingGhost) {
          existingGhost.setTextContent(existingGhost.getTextContent() + token);
        } else if (token) {
          selection.insertNodes([$createGhostTextNode(token)]);
        }
      }, { tag: AUTOCOMPLETE_TAG });

      if (cursor >= completion.length) {
        if (streamTimer.current !== null) window.clearInterval(streamTimer.current);
        streamTimer.current = null;
      }
    }, 42);
  }, [editor]);

  const scheduleStream = useCallback(() => {
    stopTimers();
    idleTimer.current = window.setTimeout(() => {
      idleTimer.current = null;
      editor.getEditorState().read(() => {
        const selection = $getSelection();
        if (!$isRangeSelection(selection) || !$getRoot().getTextContent().trim()) return;
        window.setTimeout(beginStream, 0);
      });
    }, IDLE_DELAY_MS);
  }, [beginStream, editor, stopTimers]);

  useEffect(() => {
    let previousSelection = '';
    return editor.registerUpdateListener(({ editorState, tags, dirtyElements, dirtyLeaves }) => {
      if (tags.has(AUTOCOMPLETE_TAG)) return;
      editorState.read(() => {
        const selection = $getSelection();
        const selectionKey = $isRangeSelection(selection)
          ? `${selection.anchor.key}:${selection.anchor.offset}-${selection.focus.key}:${selection.focus.offset}`
          : 'none';
        const selectionMoved = previousSelection !== '' && previousSelection !== selectionKey;
        previousSelection = selectionKey;
        const hasDocumentChange = dirtyElements.size > 0 || dirtyLeaves.size > 0;

        if (selectionMoved && !hasDocumentChange) {
          window.setTimeout(clearGhost, 0);
          return;
        }
        if (hasDocumentChange) scheduleStream();
      });
    });
  }, [clearGhost, editor, scheduleStream]);

  useEffect(() => {
    const unregisterRoot = editor.registerRootListener((rootElement) => {
      if (!rootElement) return undefined;
      const handleKeyDown = (event: KeyboardEvent) => {
        const navigationKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
        if (event.key === 'Tab') {
          event.preventDefault();
          stopTimers();
          editor.update(() => {
            const ghost = $getPrimaryGhostNode();
            if (!ghost) return;
            const acceptedText = $createTextNode(ghost.getTextContent());
            ghost.replace(acceptedText);
            acceptedText.selectEnd();
          }, { tag: AUTOCOMPLETE_TAG });
          return;
        }

        if (event.key === 'Escape' || event.key === 'Enter' || event.key === 'Backspace' || event.key === 'Delete' || navigationKeys.includes(event.key)) {
          clearGhost();
          return;
        }

        if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) return;

        editor.getEditorState().read(() => {
          const ghost = $getPrimaryGhostNode();
          if (!ghost) return;
          const ghostText = ghost.getTextContent();
          if (ghostText.startsWith(event.key)) {
            event.preventDefault();
            editor.update(() => {
              const selection = $getSelection();
              const activeGhost = $getPrimaryGhostNode();
              if (!$isRangeSelection(selection) || !activeGhost) return;
              selection.insertText(event.key);
              const remaining = activeGhost.getTextContent().slice(1);
              if (remaining) activeGhost.setTextContent(remaining);
              else activeGhost.remove();
            }, { tag: AUTOCOMPLETE_TAG });
          } else {
            clearGhost();
          }
        });
      };
      rootElement.addEventListener('keydown', handleKeyDown);
      return () => rootElement.removeEventListener('keydown', handleKeyDown);
    });
    return () => unregisterRoot();
  }, [clearGhost, editor, stopTimers]);

  useEffect(() => {
    scheduleStream();
    return stopTimers;
  }, [scheduleStream, stopTimers]);

  return null;
}
