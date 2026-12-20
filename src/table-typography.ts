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

function unwrap(element: Element): void {
  element.replaceWith(...Array.from(element.childNodes));
}

/** Give rendered blank lines a measurable box without changing Markdown or CM DOM. */
export class TableTypography {
  private readonly observers = new Map<Document, MutationObserver>();

  constructor(private getSettings: () => RefinedLayoutSettings) {}

  start(): void {
    this.attachDocument(document);
  }

  attachDocument(doc: Document): void {
    if (this.observers.has(doc)) return;
    const observer = new MutationObserver((records) => {
      const tables = new Set<HTMLTableElement>();
      for (const record of records) {
        const target = record.type === "characterData" ? record.target.parentElement : record.target as Element;
        const table = target?.closest("table");
        if (table) tables.add(table);
        if (record.type !== "childList") continue;
        for (const node of record.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          const element = node as Element;
          if (element.matches("table")) tables.add(element);
          for (const nested of element.querySelectorAll("table")) tables.add(nested);
        }
      }
      for (const table of tables) {
        if (table.isConnected) this.updateTable(table);
      }
    });
    observer.observe(doc.body, { childList: true, subtree: true, characterData: true });
    this.observers.set(doc, observer);
    this.refresh(doc);
  }

  refresh(doc?: Document): void {
    if (!doc) {
      for (const attached of this.observers.keys()) this.refresh(attached);
      return;
    }
    if (!this.observers.has(doc)) return;
    for (const table of doc.querySelectorAll("table")) this.updateTable(table);
  }

  stop(): void {
    for (const doc of this.observers.keys()) this.detachDocument(doc);
  }

  detachDocument(doc: Document): void {
    const observer = this.observers.get(doc);
    if (!observer) return;
    observer.disconnect();
    this.observers.delete(doc);
    for (const table of doc.querySelectorAll(`table[${TABLE_ATTRIBUTE}]`)) {
      table.removeAttribute(TABLE_ATTRIBUTE);
    }
    for (const blank of doc.querySelectorAll(`span.${BLANK_CLASS}`)) unwrap(blank);
  }

  private updateTable(table: HTMLTableElement): void {
    const mode: ModeKey | null = table.closest(".markdown-source-view.mod-cm6") ? "edit"
      : table.closest(".markdown-preview-view.markdown-rendered") ? "read" : null;
    const context = table.closest(".callout, .cm-callout") ? "callout"
      : table.closest("blockquote, .el-blockquote") ? "blockquote" : null;
    const module = context === "callout" ? "callouts" : context === "blockquote" ? "blockquotes" : "tables";
    const enabled = mode !== null && !table.closest(EXCLUDED) && this.getSettings()[mode].modules[module];
    const blanks = Array.from(table.querySelectorAll(`span.${BLANK_CLASS}`))
      .filter((blank) => blank.closest("table") === table);

    if (!enabled) {
      table.removeAttribute(TABLE_ATTRIBUTE);
      for (const blank of blanks) unwrap(blank);
      return;
    }

    table.setAttribute(TABLE_ATTRIBUTE, `${mode}-${context ? `${context}-table` : "table"}`);
    for (const blank of blanks) {
      if (!followsBreak(blank) || !this.isRenderedContent(table, blank)) unwrap(blank);
    }
    for (const br of table.querySelectorAll("br")) {
      if (br.parentElement?.classList.contains(BLANK_CLASS)
        || !this.isRenderedContent(table, br) || !followsBreak(br)) continue;
      // Keep the original BR for restoring the native layout.
      // CSS's br + br selector ignores intervening text nodes, so it cannot
      // distinguish a blank line from ordinary text between two line breaks.
      const blank = br.ownerDocument.defaultView?.createSpan?.({ cls: BLANK_CLASS })
        ?? createSpan({ cls: BLANK_CLASS });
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
