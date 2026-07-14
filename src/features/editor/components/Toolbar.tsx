import { useCallback, useEffect, useState } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { INSERT_UNORDERED_LIST_COMMAND, REMOVE_LIST_COMMAND } from '@lexical/list';
import { $isQuoteNode, $createQuoteNode } from '@lexical/rich-text';
import {
  $getSelection,
  $isRangeSelection,
  $isRootOrShadowRoot,
  FORMAT_TEXT_COMMAND,
  SELECTION_CHANGE_COMMAND,
} from 'lexical';

interface ToolbarState {
  bold: boolean;
  italic: boolean;
  quote: boolean;
  list: boolean;
}

const EMPTY_STATE: ToolbarState = { bold: false, italic: false, quote: false, list: false };

function getSelectedBlock(selection: ReturnType<typeof $getSelection>) {
  if (!$isRangeSelection(selection)) return null;
  const anchorNode = selection.anchor.getNode();
  return anchorNode.getTopLevelElementOrThrow();
}

function readToolbarState(): ToolbarState {
  const selection = $getSelection();
  if (!$isRangeSelection(selection)) return EMPTY_STATE;
  const block = getSelectedBlock(selection);
  return {
    bold: selection.hasFormat('bold'),
    italic: selection.hasFormat('italic'),
    quote: block !== null && $isQuoteNode(block),
    list: block?.getType() === 'listitem' || block?.getParent()?.getType() === 'list',
  };
}

function ToolbarButton({ active, label, onClick, children }: {
  active?: boolean;
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button className={`toolbar-button${active ? ' is-active' : ''}`} type="button" aria-label={label} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  );
}

export function Toolbar() {
  const [editor] = useLexicalComposerContext();
  const [state, setState] = useState<ToolbarState>(EMPTY_STATE);

  const syncState = useCallback(() => {
    editor.getEditorState().read(() => setState(readToolbarState()));
  }, [editor]);

  useEffect(() => {
    syncState();
    return editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      () => {
        syncState();
        return false;
      },
      1,
    );
  }, [editor, syncState]);

  const toggleQuote = () => {
    editor.update(() => {
      const selection = $getSelection();
      const block = getSelectedBlock(selection);
      if (!$isRangeSelection(selection) || block === null) return;

      if ($isQuoteNode(block)) {
        const paragraph = block.createParentElementNode();
        block.replace(paragraph);
        paragraph.selectEnd();
        return;
      }

      if (!$isRootOrShadowRoot(block.getParent())) return;
      const quote = $createQuoteNode();
      block.replace(quote);
      quote.append(block);
      quote.selectEnd();
    });
  };

  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting tools">
      <ToolbarButton active={state.bold} label="Bold" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold')}><strong>B</strong></ToolbarButton>
      <ToolbarButton active={state.italic} label="Italic" onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic')}><em>I</em></ToolbarButton>
      <span className="toolbar-divider" aria-hidden="true" />
      <ToolbarButton active={state.quote} label="Quote" onClick={toggleQuote}><span className="quote-icon">❯❯</span></ToolbarButton>
      <ToolbarButton active={state.list} label="Bullet list" onClick={() => editor.dispatchCommand(state.list ? REMOVE_LIST_COMMAND : INSERT_UNORDERED_LIST_COMMAND, undefined)}><span className="list-icon">☷</span></ToolbarButton>
      <span className="annotation-dot" aria-label="Toolbar callout">1</span>
    </div>
  );
}
