import { RangeSet, type Line, type StateField, type Text } from "@codemirror/state";
import { Decoration, type DecorationSet, type EditorView, ViewPlugin } from "@codemirror/view";
import * as Obsidian from "obsidian";
import { DATAVIEW_BLOCK_SELECTOR, dataviewScopeChanged } from "./dataview";
import { closestInNote, EDIT_VIEW, isHostedNoteEmbed, NOTE_EMBED, noteScopeChanged, READ_VIEW } from "./note-scope";
import type { RefinedLayoutSettings } from "./settings";

export const STANDALONE_IMAGE_ATTR = "data-rl-standalone-image";
export const STANDALONE_QUOTE_IMAGE_ATTR = "data-rl-standalone-quote-image";
export const STANDALONE_LIST_IMAGE_ATTR = "data-rl-standalone-list-image";
export const STANDALONE_CONTEXT_IMAGE_ATTR = "data-rl-standalone-context-image";
export const STANDALONE_TABLE_IMAGE_ATTR = "data-rl-standalone-table-image";
export const STANDALONE_LINE_IMAGE_ATTR = "data-rl-standalone-line-image";
export const STANDALONE_LINE_BREAK_ATTR = "data-rl-standalone-image-break";
const EDITOR_ATTRIBUTES = [STANDALONE_IMAGE_ATTR, STANDALONE_QUOTE_IMAGE_ATTR, STANDALONE_LIST_IMAGE_ATTR, STANDALONE_CONTEXT_IMAGE_ATTR];
export const IMAGE_LAYOUT_ATTRIBUTES = [...EDITOR_ATTRIBUTES, STANDALONE_LINE_IMAGE_ATTR, STANDALONE_TABLE_IMAGE_ATTR];
type GetSettings = () => RefinedLayoutSettings;

const IMAGE_EXTENSION = /\.(?:png|jpe?g|jfif|gif|webp|svg|bmp|avif|ico|tiff?|heic|heif)$/i;
const QUOTE = /^[ \t]*>[ \t]?/;
const LIST = /^([-*+]|\d{1,9}[.)])(?:[ \t]+|$)/;
const TABLE = "table, td, th, .cm-table-widget";
const CELL = "td, th";
const CELL_WRAPPER = ".table-cell-wrapper";
const CELL_CONTENT = `${CELL}, ${CELL_WRAPPER}`;
const LIST_CHROME = ".list-bullet, .list-collapse-indicator, input.task-list-item-checkbox, ul, ol";
const IMAGE = "img[src], .image-embed";
const EXCLUDED = `.canvas-wrapper, .canvas-node, .canvas-embed, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}, .pdf-embed, .metadata-container, .view-header, .embedded-backlinks`;
const READ_CONTENT = `${READ_VIEW} .markdown-preview-section`;
const EDIT_CALLOUT = `${EDIT_VIEW} :is(.callout, .cm-callout) .callout-content`;
const EDIT_TABLE = `${EDIT_VIEW} .cm-content, ${EDIT_CALLOUT}`;
const EDITOR_EXCLUDED = `${EXCLUDED}, ${NOTE_EMBED}`;

function wikiImage(text: string): boolean {
  let end = text.length - 2;
  for (let i = 3; i < text.length; i++) {
    if (text[i] === "\\") {
      // Markdown table cells escape the width separator.
      if (text[i + 1] === "|") end = Math.min(end, i);
      i++;
    } else if (text[i] === "|" || text[i] === "#") end = Math.min(end, i);
    else if (text.startsWith("]]", i)) {
      return i === text.length - 2 && IMAGE_EXTENSION.test(text.slice(3, end).trim());
    }
  }
  return false;
}

// Return the first position after a complete, optionally nested delimiter pair.
function afterPair(text: string, start: number, close: string): number {
  const open = text[start];
  let depth = 1;
  for (let i = start + 1; i < text.length; i++) {
    if (text[i] === "\\") i++;
    else if (text[i] === close) {
      if (--depth === 0) return i + 1;
    } else if (text[i] === open && (open === "[" || open === "(")) depth++;
    else if (open === "<" && text[i] === "<") return -1;
  }
  return -1;
}

function markdownImage(text: string): boolean {
  const labelEnd = afterPair(text, 1, "]");
  if (labelEnd < 0) return false;
  if (text[labelEnd] === "[") return afterPair(text, labelEnd, "]") === text.length;
  if (text[labelEnd] !== "(" || !text.endsWith(")")) return false;
  const body = text.slice(labelEnd + 1, -1).trim();
  if (!body) return false;
  let i = 0;
  if (body[0] === "<") {
    i = afterPair(body, 0, ">");
    if (i < 0 || !body.slice(1, i - 1).trim()) return false;
  } else {
    while (i < body.length && !/\s/.test(body[i]!)) {
      if (body[i] === "\\") i += 2;
      else if (body[i] === "(") {
        i = afterPair(body, i, ")");
        if (i < 0) return false;
      } else if (body[i] === ")" || body[i] === "<" || body[i] === ">") return false;
      else i++;
    }
  }
  if (i === body.length) return true;
  if (i > body.length || !/\s/.test(body[i]!)) return false;
  const title = body.slice(i).trimStart();
  const quote = title[0];
  return (quote === '"' || quote === "'" || quote === "(")
    && afterPair(title, 0, quote === "(" ? ")" : quote) === title.length;
}

function htmlImage(text: string): boolean {
  if (!/^<img\s/i.test(text) || !text.endsWith(">")) return false;
  // Consume whole attributes so a quoted title or data-src cannot masquerade as src.
  const attribute = /\s+([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/y;
  let src = false;
  let offset = 4;
  while (offset < text.length) {
    attribute.lastIndex = offset;
    const match = attribute.exec(text);
    if (!match) break;
    if (match[1]!.toLowerCase() === "src") {
      if (src || !(match[2] ?? match[3] ?? match[4])?.trim()) return false;
      src = true;
    }
    offset = attribute.lastIndex;
  }
  return src && /^\s*\/?>$/.test(text.slice(offset));
}

export function isStandaloneImageMarkdownLine(line: string): boolean {
  if (/^(?: {4}| {0,3}\t)|[\r\n]/.test(line)) return false;
  const text = line.trim();
  if (text[0] === "<") return htmlImage(text);
  if (!text.startsWith("![")) return false;
  if (text.startsWith("![[") && text.endsWith("]]")) return wikiImage(text);
  return markdownImage(text);
}

function ignorable(node: Node): boolean {
  return node.nodeType === 8 || (node.nodeType === 3 && !node.textContent?.trim());
}

export function isStandaloneImageParagraph(paragraph: Element): boolean {
  const list = paragraph.tagName === "LI";
  let found = false;
  let onLine = false;
  for (const node of paragraph.childNodes) {
    if (ignorable(node)) continue;
    if (node.nodeType !== 1) return false;
    const element = node as Element;
    // The table typography module wraps consecutive breaks to measure blank lines.
    if (element.tagName === "BR" || (element.classList.contains("rl-table-blank-line") && paragraph.matches(CELL_CONTENT)
      && element.childNodes.length === 1 && element.firstElementChild?.tagName === "BR")) {
      onLine = false;
      continue;
    }
    if (list && element.matches(LIST_CHROME)) continue;
    if (onLine || !element.matches(IMAGE)) return false;
    found = onLine = true;
  }
  return found;
}

// Entering a cell leaves its hidden rendered layer next to a live CM editor.
// Only the rendered layer participates in the cell's DOM content check.
function pureCellLayer(cell: Element): Element | null {
  if (!cell.querySelector(":scope > .table-cell-wrapper")) {
    return isStandaloneImageParagraph(cell) && !cell.querySelector(".cm-editor") ? cell : null;
  }
  let rendered: Element | null = null;
  for (const node of cell.childNodes) {
    if (ignorable(node)) continue;
    if (node.nodeType !== 1) return null;
    const layer = node as Element;
    if (layer.matches(".table-row-drag-handle, .table-col-drag-handle")) continue;
    if (!layer.matches(CELL_WRAPPER)) return null;
    if (layer.matches(".cm-editor") || layer.querySelector(".cm-editor")) continue;
    if (rendered) return null;
    rendered = layer;
  }
  return rendered && isStandaloneImageParagraph(rendered) ? rendered : null;
}

export function isStandaloneImageContainer(container: Element): boolean {
  if (container.matches(CELL)) return !!pureCellLayer(container);
  if (container.matches(CELL_WRAPPER)) {
    const cell = container.parentElement;
    return !!cell?.matches(CELL) && pureCellLayer(cell) === container;
  }
  return container.matches("p, li") && isStandaloneImageParagraph(container);
}

export function isInlineNoteImage(img: HTMLImageElement): boolean {
  if (img.closest(".lightbox")) return false;
  const embed = img.closest(NOTE_EMBED);
  const container = closestInNote(img, "p, li, td, th, .cm-line", embed);
  if (!container) return false;
  if (container.matches(".cm-line")) {
    // A moved editor may still have the previous host's line decorations.
    if (container.closest(TABLE)) return !container.hasAttribute(STANDALONE_CONTEXT_IMAGE_ATTR);
    return !EDITOR_ATTRIBUTES.some(name => container.hasAttribute(name));
  }
  // Nested paragraphs cannot opt one image out of a mixed cell.
  const cell = closestInNote(container, CELL, embed);
  if (cell) return !pureCellLayer(cell)?.contains(img);
  if (closestInNote(img, `[${STANDALONE_LINE_IMAGE_ATTR}]`, embed)) return false;
  return !isStandaloneImageContainer(container);
}

type LineKind = "standalone" | "quote" | "list" | "text" | "none";
interface Item { indent: number; line: number }

// Quote depth and the opening line of the list item identify a paragraph's container.
// Blank lines separate paragraphs but do not terminate a list item.
class MarkdownContext {
  depth = 0;
  items: Item[] = [];
  fence = "";

  copy(): MarkdownContext {
    const state = new MarkdownContext();
    state.depth = this.depth;
    state.fence = this.fence;
    state.items = this.items.slice();
    return state;
  }

  get item(): number { return this.items[this.items.length - 1]?.line ?? 0; }

  scan(line: string, number: number, classify: boolean): LineKind {
    let depth = 0;
    let quote;
    while ((quote = QUOTE.exec(line))) {
      depth++;
      line = line.slice(quote[0].length);
    }
    if (this.fence) {
      // Greater quote depth inside a fence is literal code, not a new quote.
      if (depth >= this.depth) {
        const close = depth === this.depth && /^\s*(`{3,}|~{3,})\s*$/.exec(line);
        if (close && close[1]!.startsWith(this.fence)) this.fence = "";
        return "none";
      }
      this.fence = "";
    }
    if (this.depth !== depth) {
      this.depth = depth;
      this.items.length = 0;
    }
    let text = line.trimStart();
    if (!text) return "none";
    let indent = 0;
    for (let i = 0; i < line.length - text.length; i++) indent += line[i] === "\t" ? 4 - indent % 4 : 1;
    while (this.items.length && indent < this.items[this.items.length - 1]!.indent) this.items.pop();
    if (/^(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/.test(text)) return "none";
    let marker;
    while ((marker = LIST.exec(text))) {
      indent += marker[1]!.length + 1;
      this.items.push({ indent, line: number });
      text = text.slice(marker[0].length).replace(/^\[[ xX]\][ \t]+/, "");
    }
    if (!this.item && indent >= 4) return "none";
    const fence = /^(`{3,}|~{3,})(.*)$/.exec(text);
    if (fence && !(fence[1]![0] === "`" && fence[2]!.includes("`"))) {
      this.fence = fence[1]!;
      return "none";
    }
    if (!classify || !text) return "none";
    if (isStandaloneImageMarkdownLine(text)) return this.item ? "list" : depth ? "quote" : "standalone";
    if (/^(?:#{1,6}(?:\s|$)|\[![^\]]+\]|={3,}\s*$)/.test(text)
      || (text.includes("|") && /(?:^\||\|\s*$|\s\|\s)/.test(text))) return "none";
    return "text";
  }
}

export function classifyImageMarkdownLine(line: string): Exclude<LineKind, "text"> {
  const kind = new MarkdownContext().scan(line, 1, true);
  return kind === "text" ? "none" : kind;
}

// Cache only the context before the viewport. Edits within it never rescan the note prefix.
class MarkdownPrefix {
  private line = 1;
  private from = 0;
  private context = new MarkdownContext();

  invalidate(from: number): void {
    if (from >= this.from) return;
    this.line = 1;
    this.from = 0;
    this.context = new MarkdownContext();
  }

  before(doc: Text, line: Line): MarkdownContext {
    this.invalidate(line.from);
    if (line.number > this.line) {
      const lines = doc.iterLines(this.line, line.number);
      while (!lines.next().done) this.context.scan(lines.value, this.line++, false);
      this.from = line.from;
    }
    return this.context.copy();
  }
}

interface EditorContext {
  connected: boolean;
  inTable: boolean;
  excluded: boolean;
  live: boolean;
  lineBreaks: boolean;
}

export function createImageLayoutExtension(getSettings?: GetSettings) {
  const host: { editorLivePreviewField?: StateField<boolean> } = Obsidian;
  const livePreviewField = host.editorLivePreviewField;
  const views = new Set<EditorView>();
  const mark = (name: string) => Decoration.line({ attributes: { [name]: "" } });
  const marks = {
    standalone: mark(STANDALONE_IMAGE_ATTR), quote: mark(STANDALONE_QUOTE_IMAGE_ATTR),
    list: mark(STANDALONE_LIST_IMAGE_ATTR), table: mark(STANDALONE_CONTEXT_IMAGE_ATTR),
  };
  function livePreview(view: EditorView): boolean {
    const field = livePreviewField ? view.state.field(livePreviewField, false) : undefined;
    if (typeof field === "boolean") return field;
    const source = view.dom.closest(".markdown-source-view");
    return !source || source.classList.contains("is-live-preview");
  }

  function context(view: EditorView, previous?: EditorContext): EditorContext {
    const connected = view.dom.isConnected;
    const inTable = !!view.dom.closest(TABLE);
    const excluded = !!view.dom.closest(EDITOR_EXCLUDED);
    const live = livePreview(view);
    const lineBreaks = getSettings?.().edit.embeds.lineBreakImagesEnabled ?? true;
    if (previous && previous.connected === connected && previous.inTable === inTable && previous.excluded === excluded
      && previous.live === live && previous.lineBreaks === lineBreaks) return previous;
    return { connected, inTable, excluded, live, lineBreaks };
  }

  function build(view: EditorView, prefix: MarkdownPrefix, scope: EditorContext): DecorationSet {
    if (!scope.connected || !scope.live || scope.excluded) return Decoration.none;
    const doc = view.state.doc;
    const ranges = [];
    if (scope.inTable) {
      // A widget may replace the entire cell, leaving no visible text ranges.
      // A caption anywhere in the cell, even offscreen, makes every photo inline.
      const lines = doc.iterLines();
      let from = 0;
      while (!lines.next().done) {
        const text = lines.value;
        if (text.trim()) {
          if (!isStandaloneImageMarkdownLine(text)) return Decoration.none;
          ranges.push(marks.table.range(from));
        }
        from += text.length + 1;
      }
      return ranges.length ? Decoration.set(ranges) : Decoration.none;
    }
    if (!view.visibleRanges.length) return Decoration.none;
    const checkNeighbors = !scope.lineBreaks;
    const first = doc.lineAt(view.visibleRanges[0]!.from).number;
    let next = checkNeighbors ? Math.max(1, first - 1) : first;
    const state = prefix.before(doc, doc.line(next));
    let previous: LineKind = "none";
    let previousFrom = 0;
    let pending: Decoration | undefined;
    let last = 0;
    for (const { from, to } of view.visibleRanges) {
      const start = Math.max(last + 1, doc.lineAt(from).number);
      const end = doc.lineAt(to).number;
      if (end < start) continue;
      last = end;
      // Advance across folded regions without decorating hidden lines.
      const skipTo = checkNeighbors ? start - 1 : start;
      if (next < skipTo) {
        const skipped = doc.iterLines(next, skipTo);
        while (!skipped.next().done) state.scan(skipped.value, next++, false);
      }
      for (; next <= end; next++) {
        const line = doc.line(next);
        const { depth, item } = state;
        const kind = state.scan(line.text, next, true);
        const same = depth === state.depth && item === state.item;
        if (pending && !(same && kind === "text")) ranges.push(pending.range(previousFrom));
        pending = undefined;
        if (next >= start && kind !== "none" && kind !== "text") {
          if (!checkNeighbors) ranges.push(marks[kind].range(line.from));
          else if (!same || previous !== "text") pending = marks[kind];
        }
        previous = kind;
        previousFrom = line.from;
      }
      // The next paragraph line may be just outside the viewport or folded.
      if (pending) {
        const after = state.copy();
        if (end === doc.lines || after.scan(doc.line(end + 1).text, end + 1, true) !== "text"
          || after.depth !== state.depth || after.item !== state.item) ranges.push(pending.range(previousFrom));
        pending = undefined;
      }
    }
    return ranges.length ? Decoration.set(ranges) : Decoration.none;
  }

  function refreshView(view: EditorView): void {
    const plugin = view.plugin(extension);
    if (plugin && context(view, plugin.scope) !== plugin.scope) view.dispatch({});
  }

  const extension = ViewPlugin.define(view => {
    const prefix = new MarkdownPrefix();
    const scope = context(view);
    views.add(view);
    // Obsidian may mount a cell editor before the document observer starts.
    // Never dispatch from the plugin constructor or its update callback.
    const win = view.dom.ownerDocument.defaultView;
    const frame = !scope.connected && win ? win.requestAnimationFrame(() => refreshView(view)) : undefined;
    return {
      scope,
      decorations: build(view, prefix, scope),
      destroy() {
        if (frame !== undefined) win?.cancelAnimationFrame(frame);
        views.delete(view);
      },
      update(update) {
        const next = context(update.view, this.scope);
        if (!update.docChanged && !update.viewportChanged && next === this.scope) return;
        this.scope = next;
        if (update.docChanged) update.changes.iterChangedRanges(from => prefix.invalidate(from));
        const decorations = build(update.view, prefix, next);
        if (this.decorations !== decorations && !RangeSet.eq([this.decorations], [decorations])) {
          this.decorations = decorations;
          update.view.requestMeasure();
        }
      },
    };
  }, { decorations: plugin => plugin.decorations });
  return {
    extension,
    refresh() {
      for (const view of views) refreshView(view);
    },
  };
}

const MARKED = `:is(p, li)[${STANDALONE_IMAGE_ATTR}]:not(.cm-line)`;
const LINE_MARKS = `[${STANDALONE_LINE_IMAGE_ATTR}], [${STANDALONE_LINE_BREAK_ATTR}]`;
const TABLE_MARKED = `[${STANDALONE_TABLE_IMAGE_ATTR}]`;
const CANDIDATES = `${MARKED}, ${TABLE_MARKED}, :is(${CELL_CONTENT}):has(> img[src], > .image-embed), :is(p, li):has(> img[src], > .image-embed, > :is(${LINE_MARKS}))`;
const SCOPE_CLASS = /(?:^|\s)(?:markdown-preview-section|is-live-preview|cm-content|callout-content|el-p|cm-table-widget|canvas-embed|mermaid|pdf-embed|metadata-container|view-header|embedded-backlinks)(?:\s|$)/;

// A block image already ends its line. Keep the preceding break and any extra
// breaks after the first one, including a trailing break with no following line.
function updateLineImages(container: Element, enabled: boolean): boolean {
  let changed = false;
  let candidate: Element | null = null;
  let mixed = false;
  const list = container.tagName === "LI";
  function toggle(element: Element, name: string, value: boolean) {
    if (element.hasAttribute(name) === value) return;
    element.toggleAttribute(name, value);
    changed = true;
  }
  for (const node of container.childNodes) {
    if (ignorable(node)) continue;
    if (node.nodeType !== 1) {
      mixed = true;
      continue;
    }
    const element = node as Element;
    if (element.tagName === "BR") {
      if (candidate) toggle(candidate, STANDALONE_LINE_IMAGE_ATTR, !mixed);
      let hide = false;
      if (candidate && !mixed) {
        let before = node.previousSibling;
        let after = node.nextSibling;
        while (before && ignorable(before)) before = before.previousSibling;
        while (after && ignorable(after)) after = after.nextSibling;
        hide = before === candidate && !!after;
      }
      toggle(element, STANDALONE_LINE_BREAK_ATTR, hide);
      candidate = null;
      mixed = false;
    } else if (enabled && element.matches(IMAGE) && !mixed && !candidate) {
      candidate = element;
    } else {
      toggle(element, STANDALONE_LINE_IMAGE_ATTR, false);
      if (!list || !element.matches(LIST_CHROME)) mixed = true;
    }
  }
  if (candidate) toggle(candidate, STANDALONE_LINE_IMAGE_ATTR, !mixed);
  return changed;
}

export class ImageLayoutClassifier {
  private readonly observers = new Map<Document, MutationObserver>();
  private readonly measureFrames = new Map<Document, number>();

  constructor(
    private readonly requestMeasure?: () => void,
    private readonly getSettings?: GetSettings,
    private readonly refreshEditors?: () => void,
  ) {}

  start(): void {
    this.attachDocument(document);
  }

  attachDocument(doc: Document): void {
    if (this.observers.has(doc)) return;
    const candidates = this.refreshEditors ? `${CANDIDATES}, .cm-editor` : CANDIDATES;
    const observer = new MutationObserver(records => {
      const containers = new Set<Element>();
      let editorsChanged = false;
      const collect = (node: Node): void => {
        if (node.nodeType !== 1) return;
        const element = node as Element;
        if (element.matches(".cm-editor")) editorsChanged = true;
        else if (element.matches(CANDIDATES)) containers.add(element);
        for (const item of element.querySelectorAll(candidates)) {
          if (item.matches(".cm-editor")) editorsChanged = true;
          else containers.add(item);
        }
      };
      for (const record of records) {
        const target = record.type === "characterData" ? record.target.parentElement : record.target as Element;
        if (!target) continue;
        if (target.matches("p, li")) containers.add(target);
        const parent = target.parentElement;
        const cell = target.closest(CELL);
        if (cell && !containers.has(cell) && !target.closest(".table-cell-wrapper .cm-editor .cm-content")) {
          containers.add(cell);
          for (const child of cell.children) {
            if (child.matches(`${CELL_WRAPPER}, ${TABLE_MARKED}`)) containers.add(child);
          }
        }
        if (record.type === "attributes") {
          if (parent?.matches("p, li")) containers.add(parent);
          if (record.attributeName === "class" && (SCOPE_CLASS.test(target.getAttribute("class") ?? "")
            || SCOPE_CLASS.test(record.oldValue ?? "") || noteScopeChanged(target, record.oldValue)
            || dataviewScopeChanged(target, record.oldValue))) collect(target);
        } else if (record.type === "childList") {
          for (const node of record.addedNodes) collect(node);
          for (const node of record.removedNodes) {
            if (node.nodeType !== 1) continue;
            const element = node as Element;
            // A removed image or break may be reused outside a paragraph.
            if (element.matches(LINE_MARKS) && !element.parentElement?.matches("p, li")) {
              element.removeAttribute(STANDALONE_LINE_IMAGE_ATTR);
              element.removeAttribute(STANDALONE_LINE_BREAK_ATTR);
            }
            collect(element);
          }
        }
      }
      if (editorsChanged) this.refreshEditors?.();
      if (containers.size) this.update(doc, containers);
    });
    observer.observe(doc.body, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeOldValue: true, attributeFilter: ["src", "class"],
    });
    this.observers.set(doc, observer);
    this.refreshEditors?.();
    this.refresh(doc);
  }

  refresh(doc?: Document): void {
    if (!doc) {
      for (const attached of this.observers.keys()) this.refresh(attached);
    } else if (this.observers.has(doc)) this.update(doc, doc.querySelectorAll(CANDIDATES));
  }

  private update(doc: Document, containers: Iterable<Element>): void {
    let measure = false;
    const settings = this.getSettings?.();
    for (const p of containers) {
      if (p.ownerDocument !== doc || p.matches(".cm-line")) continue;
      const embed = p.closest(NOTE_EMBED);
      const inCell = p.matches(`${CELL_CONTENT}, ${TABLE_MARKED}`);
      const edit = !embed && !!p.closest(inCell ? EDIT_TABLE : EDIT_CALLOUT);
      const eligible = p.isConnected && (embed ? isHostedNoteEmbed(embed) : edit || !!p.closest(READ_CONTENT))
        && !p.closest(EXCLUDED);
      if (inCell) {
        const cell = closestInNote(p, CELL, embed);
        const pure = eligible && !!cell && pureCellLayer(cell) === p;
        if (p.hasAttribute(STANDALONE_TABLE_IMAGE_ATTR) !== pure) {
          p.toggleAttribute(STANDALONE_TABLE_IMAGE_ATTR, pure);
          if (p.isConnected && (edit || embed?.closest(EDIT_VIEW))) measure = true;
        }
        continue;
      }
      const paragraph = eligible && !closestInNote(p, TABLE, embed);
      const standalone = paragraph && isStandaloneImageParagraph(p);
      const changed = p.hasAttribute(STANDALONE_IMAGE_ATTR) !== standalone;
      if (changed) p.toggleAttribute(STANDALONE_IMAGE_ATTR, standalone);
      const lines = paragraph && !standalone && (settings?.[edit ? "edit" : "read"].embeds.lineBreakImagesEnabled ?? true)
        && (!!embed || p.matches(".el-p > p, blockquote p, .callout-content p, li, li > p")) && !!p.querySelector(":scope > br");
      const lineChanged = (lines || !!p.querySelector(`:scope > :is(${LINE_MARKS})`)) && updateLineImages(p, lines);
      if ((changed || lineChanged) && p.isConnected && (edit || embed?.closest(EDIT_VIEW))) measure = true;
    }
    const win = doc.defaultView;
    if (measure && win && this.requestMeasure && !this.measureFrames.has(doc)) {
      this.measureFrames.set(doc, win.requestAnimationFrame(() => {
        this.measureFrames.delete(doc);
        this.requestMeasure?.();
      }));
    }
  }

  detachDocument(doc: Document): void {
    const observer = this.observers.get(doc);
    if (!observer) return;
    observer.disconnect();
    this.observers.delete(doc);
    const frame = this.measureFrames.get(doc);
    if (frame !== undefined) doc.defaultView?.cancelAnimationFrame(frame);
    this.measureFrames.delete(doc);
    for (const p of doc.querySelectorAll(MARKED)) p.removeAttribute(STANDALONE_IMAGE_ATTR);
    for (const layer of doc.querySelectorAll(TABLE_MARKED)) layer.removeAttribute(STANDALONE_TABLE_IMAGE_ATTR);
    for (const element of doc.querySelectorAll(LINE_MARKS)) {
      element.removeAttribute(STANDALONE_LINE_IMAGE_ATTR);
      element.removeAttribute(STANDALONE_LINE_BREAK_ATTR);
    }
  }

  stop(): void {
    for (const doc of this.observers.keys()) this.detachDocument(doc);
  }
}
