import { DATAVIEW_BLOCK_SELECTOR, dataviewScopeChanged } from "./dataview";
import { closestInNote, NOTE_EMBED, noteMode, noteScopeChanged } from "./note-scope";
import type { RefinedLayoutSettings } from "./settings";

const CONTEXT_ATTRIBUTE = "data-rl-table-context";
const TABLE_ATTRIBUTE = "data-rl-table-typography";
const BLANK_CLASS = "rl-table-blank-line";
const EXCLUDED = `.canvas-wrapper, .canvas-node, .canvas-embed, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}`;
const BREAK_EXCLUDED = `pre, code, svg, math, .math, .MathJax, ${DATAVIEW_BLOCK_SELECTOR}`;

function updateAttribute(table: HTMLTableElement, name: string, value: string | null): boolean {
  if (table.getAttribute(name) === value) return false;
  if (value === null) table.removeAttribute(name);
  else table.setAttribute(name, value);
  return true;
}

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
      const collect = (element: Element) => {
        if (element.matches("table")) dirty.set(element as HTMLTableElement, null);
        if (element.childElementCount) {
          for (const nested of element.querySelectorAll("table")) dirty.set(nested, null);
          // A cell's rendered content can become an embed and move out of the
          // cell in the same batch. Its former table can no longer unwrap it.
          if (element.matches(NOTE_EMBED) && !element.closest("table")) {
            for (const blank of element.querySelectorAll(`span.${BLANK_CLASS}:not(table *)`)) unwrap(blank);
          }
        }
      };
      for (const record of records) {
        if (ownWrite(record, writes)) continue;
        if (record.type === "attributes") {
          const root = record.target as Element;
          if (!noteScopeChanged(root, record.oldValue) && !dataviewScopeChanged(root, record.oldValue)) continue;
          collect(root);
        }
        // Discover new tables even inside an editor. Only the enclosing table
        // can ignore the editor's changes.
        for (const node of record.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) collect(node as Element);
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
    observer.observe(doc.body, {
      childList: true, subtree: true, characterData: true, attributeFilter: ["class"], attributeOldValue: true,
    });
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
    for (const table of doc.querySelectorAll(`table[${CONTEXT_ATTRIBUTE}], table[${TABLE_ATTRIBUTE}]`)) {
      table.removeAttribute(CONTEXT_ATTRIBUTE);
      table.removeAttribute(TABLE_ATTRIBUTE);
    }
    for (const blank of doc.querySelectorAll(`span.${BLANK_CLASS}`)) unwrap(blank);
  }

  // undefined: settings refresh; null: new or restructured table; set: local edits.
  private updateTable(table: HTMLTableElement, writes: Writes, cells?: Set<Element> | null): void {
    const embed = table.closest(NOTE_EMBED);
    const mode = table.closest(EXCLUDED) ? null : noteMode(table, embed);
    let owner: string | null = null;
    let enabled = false;
    if (mode !== null) {
      const context = closestInNote(table, ".callout, .cm-callout", embed) ? "callout"
        : closestInNote(table, "blockquote, .el-blockquote", embed) ? "blockquote" : null;
      const module = context === "callout" ? "callouts" : context === "blockquote" ? "blockquotes" : "tables";
      owner = `${mode}-${context ? `${context}-table` : "table"}`;
      enabled = this.getSettings()[mode].modules[module];
    }
    // Images and outer container rules need the owner even when typography is off.
    const contextChanged = updateAttribute(table, CONTEXT_ATTRIBUTE, owner);
    const typographyChanged = updateAttribute(table, TABLE_ATTRIBUTE, enabled ? owner : null);
    if (contextChanged || typographyChanged || cells === null) {
      this.updateContent(table, table, enabled, writes);
    } else if (cells) {
      for (const cell of cells) this.updateContent(table, cell, enabled, writes);
    }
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
    const embed = element.closest(NOTE_EMBED);
    if (embed && table.contains(embed)) return false;
    const editor = element.closest(".cm-editor");
    // The outer note editor contains the table widget. Only the nested cell
    // editor owns its own line DOM and must remain untouched.
    return !editor || !table.contains(editor);
  }
}
