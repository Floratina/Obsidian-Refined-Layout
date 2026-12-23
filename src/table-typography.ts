import type { ModeKey, RefinedLayoutSettings } from "./settings";

const TABLE_ATTRIBUTE = "data-rl-table-typography";
const BLANK_CLASS = "rl-table-blank-line";
const EXCLUDED = ".canvas-wrapper, .canvas-node, .mermaid, .block-language-dataviewjs";
const BREAK_EXCLUDED = "pre, code, svg, math, .math, .MathJax, .markdown-embed";

function previousContent(node: Node): Node | null {
  let previous = node.previousSibling;
  while (previous && (previous.nodeType === Node.COMMENT_NODE
    || (previous.nodeType === Node.TEXT_NODE && /^[\t\r\n ]*$/.test(previous.textContent ?? "")))) {
    previous = previous.previousSibling;
  }
  return previous;
}

function followsBreak(node: Node): boolean {
  const previous = previousContent(node);
  return previous?.nodeType === Node.ELEMENT_NODE
    && (previous as Element).matches(`br, span.${BLANK_CLASS}`);
}

// A wrap replaces BR with SPAN, then appends BR. Unwrap reverses those two edits.
// Match only these records so pending edits from other plugins survive refresh().
type Writes = Map<Node, { br: Node; wrapping: boolean }>;

function ownWrite(record: MutationRecord, writes: Writes): boolean {
  if (!writes.size || record.type !== "childList") return false;
  const { addedNodes, removedNodes, target } = record;
  const child = writes.get(target);
  if (child && addedNodes.length + removedNodes.length === 1) {
    return (child.wrapping ? addedNodes : removedNodes)[0] === child.br;
  }
  if (addedNodes.length !== 1 || removedNodes.length !== 1) return false;
  const added = addedNodes[0]!;
  const removed = removedNodes[0]!;
  const wrap = writes.get(added);
  const unwrap = writes.get(removed);
  return (wrap?.wrapping === true && wrap.br === removed)
    || (unwrap?.wrapping === false && unwrap.br === added);
}

function unwrap(element: Element): void {
  element.replaceWith(...Array.from(element.childNodes));
}

/** Give rendered blank lines a measurable box without changing Markdown or CM DOM. */
export class TableTypography {
  private readonly observers = new Map<Document, { observer: MutationObserver; writes: Writes }>();

  constructor(private getSettings: () => RefinedLayoutSettings) {}

  start(): void {
    this.attachDocument(document);
  }

  attachDocument(doc: Document): void {
    if (this.observers.has(doc)) return;
    const writes: Writes = new Map();
    const observer = new MutationObserver((records) => {
      const dirty = new Map<HTMLTableElement, Set<Element> | null>();
      for (const record of records) {
        if (ownWrite(record, writes)) continue;
        // Discover new tables even inside an editor. Only the enclosing table
        // can ignore the editor's changes.
        for (const node of record.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          const element = node as Element;
          if (element.matches("table")) dirty.set(element as HTMLTableElement, null);
          if (element.childElementCount) {
            for (const nested of element.querySelectorAll("table")) dirty.set(nested, null);
          }
        }
        const target = record.type === "characterData" ? record.target.parentElement : record.target as Element;
        const table = target?.closest("table");
        if (!target || !table || dirty.get(table) === null) continue;
        const editor = target.closest(".cm-editor");
        if (editor && table.contains(editor)) continue;
        const cell = target.closest("th, td");
        if (!cell || !table.contains(cell)) {
          dirty.set(table, null);
          continue;
        }
        const cells = dirty.get(table) ?? new Set<Element>();
        cells.add(cell);
        dirty.set(table, cells);
      }
      writes.clear();
      for (const [table, cells] of dirty) {
        if (doc.body.contains(table)) this.updateTable(table, writes, cells);
      }
    });
    observer.observe(doc.body, { childList: true, subtree: true, characterData: true });
    this.observers.set(doc, { observer, writes });
    for (const table of doc.querySelectorAll("table")) this.updateTable(table, writes, null);
  }

  refresh(doc?: Document): void {
    if (!doc) {
      for (const attached of this.observers.keys()) this.refresh(attached);
      return;
    }
    const state = this.observers.get(doc);
    if (!state) return;
    for (const table of doc.querySelectorAll("table")) this.updateTable(table, state.writes);
  }

  stop(): void {
    for (const doc of this.observers.keys()) this.detachDocument(doc);
  }

  detachDocument(doc: Document): void {
    const observer = this.observers.get(doc)?.observer;
    if (!observer) return;
    observer.disconnect();
    this.observers.delete(doc);
    for (const table of doc.querySelectorAll(`table[${TABLE_ATTRIBUTE}]`)) {
      table.removeAttribute(TABLE_ATTRIBUTE);
    }
    for (const blank of doc.querySelectorAll(`span.${BLANK_CLASS}`)) unwrap(blank);
  }

  // undefined: settings refresh; null: new or restructured table; set: local edits.
  private updateTable(table: HTMLTableElement, writes: Writes, cells?: Set<Element> | null): void {
    const mode: ModeKey | null = table.closest(".markdown-source-view.mod-cm6") ? "edit"
      : table.closest(".markdown-preview-view.markdown-rendered") ? "read" : null;
    const context = table.closest(".callout, .cm-callout") ? "callout"
      : table.closest("blockquote, .el-blockquote") ? "blockquote" : null;
    const module = context === "callout" ? "callouts" : context === "blockquote" ? "blockquotes" : "tables";
    const enabled = mode !== null && !table.closest(EXCLUDED) && this.getSettings()[mode].modules[module];
    const expected = enabled ? `${mode}-${context ? `${context}-table` : "table"}` : null;
    if (table.getAttribute(TABLE_ATTRIBUTE) !== expected) {
      if (expected === null) table.removeAttribute(TABLE_ATTRIBUTE);
      else table.setAttribute(TABLE_ATTRIBUTE, expected);
    } else if (cells === undefined) {
      return;
    } else if (cells) {
      for (const cell of cells) this.updateContent(table, cell, enabled, writes);
      return;
    }
    this.updateContent(table, table, enabled, writes);
  }

  private updateContent(table: HTMLTableElement, root: Element, enabled: boolean, writes: Writes): void {
    for (const blank of root.querySelectorAll(`span.${BLANK_CLASS}`)) {
      if (blank.closest("table") !== table) continue;
      if (enabled && followsBreak(blank) && this.isRenderedContent(table, blank)) continue;
      const br = blank.firstChild;
      if (br && br === blank.lastChild && br.nodeName === "BR") writes.set(blank, { br, wrapping: false });
      unwrap(blank);
    }
    if (!enabled) return;
    for (const br of root.querySelectorAll("br")) {
      if (br.parentElement?.classList.contains(BLANK_CLASS)
        || !this.isRenderedContent(table, br) || !followsBreak(br)) continue;
      // Keep the original BR for restoring the native layout.
      // CSS's br + br selector ignores intervening text nodes, so it cannot
      // distinguish a blank line from ordinary text between two line breaks.
      const blank = br.ownerDocument.defaultView?.createSpan?.({ cls: BLANK_CLASS })
        ?? createSpan({ cls: BLANK_CLASS });
      writes.set(blank, { br, wrapping: true });
      br.replaceWith(blank);
      blank.appendChild(br);
    }
  }

  private isRenderedContent(table: HTMLTableElement, element: Element): boolean {
    if (element.closest("table") !== table || !element.closest("th, td")
      || element.closest(BREAK_EXCLUDED)) return false;
    const editor = element.closest(".cm-editor");
    // The outer note editor contains the table widget. Only the nested cell
    // editor owns its own line DOM and must remain untouched.
    return !editor || !table.contains(editor);
  }
}
