import type { EditorConfig, LexicalNode, SerializedTextNode } from 'lexical';
import { TextNode } from 'lexical';

export type SerializedGhostTextNode = SerializedTextNode & {
  type: 'ghost-text';
  version: 1;
};

/**
 * A first-class Lexical text entity for AI suggestions. Keeping this separate
 * from regular TextNode instances is what prevents unaccepted AI text from
 * being silently merged into the writer's document content.
 */
export class GhostTextNode extends TextNode {
  static getType(): string {
    return 'ghost-text';
  }

  static clone(node: GhostTextNode): GhostTextNode {
    return new GhostTextNode(node.__text, node.__key);
  }

  static importJSON(serializedNode: SerializedGhostTextNode): GhostTextNode {
    return $createGhostTextNode(serializedNode.text);
  }

  createDOM(config: EditorConfig): HTMLElement {
    const dom = super.createDOM(config);
    dom.classList.add('ghost-text');
    dom.setAttribute('aria-hidden', 'true');
    return dom;
  }

  updateDOM(prevNode: GhostTextNode, dom: HTMLElement, config: EditorConfig): boolean {
    const didUpdate = super.updateDOM(prevNode as this, dom, config);
    dom.classList.add('ghost-text');
    return didUpdate;
  }

  exportJSON(): SerializedGhostTextNode {
    return {
      ...super.exportJSON(),
      type: 'ghost-text',
      version: 1,
    };
  }

  isTextEntity(): true {
    return true;
  }

  canInsertTextBefore(): false {
    return false;
  }

  canInsertTextAfter(): false {
    return false;
  }

  isSimpleText(): false {
    return false;
  }
}

export function $createGhostTextNode(text: string): GhostTextNode {
  return new GhostTextNode(text).setMode('token');
}

export function $isGhostTextNode(node: LexicalNode | null | undefined): node is GhostTextNode {
  return node instanceof GhostTextNode;
}
