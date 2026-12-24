import { RangeSet, type Line, type StateField, type Text } from "@codemirror/state";
import { Decoration, type DecorationSet, type EditorView, ViewPlugin } from "@codemirror/view";
import * as Obsidian from "obsidian";

export const STANDALONE_IMAGE_ATTR = "data-rl-standalone-image";
export const STANDALONE_CONTEXT_IMAGE_ATTR = "data-rl-standalone-context-image";

const IMAGE_EXTENSION = /\.(?:png|jpe?g|jfif|gif|webp|svg|bmp|avif|ico|tiff?|heic|heif)$/i;
const CONTEXT_PREFIX = /^[ \t]*(?:>[ \t]?|(?:[-*+]|\d{1,9}[.)])[ \t]+(?:\[[ xX]\][ \t]+)?)/;
const EXCLUDED = ".canvas-wrapper, .canvas-node, .canvas-embed, .mermaid, .block-language-dataviewjs, .block-language-dataview, .pdf-embed, .metadata-container, .view-header, .embedded-backlinks";
const READ_CONTENT = ".markdown-preview-view.markdown-rendered .markdown-preview-section";
const EDIT_CALLOUT = ".markdown-source-view.mod-cm6 :is(.callout, .cm-callout) .callout-content";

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

export function classifyImageMarkdownLine(line: string): "standalone" | "context-standalone" | "none" {
  let rest = line;
  let prefix;
  while ((prefix = CONTEXT_PREFIX.exec(rest))) rest = rest.slice(prefix[0].length);
  if (!isStandaloneImageMarkdownLine(rest)) return "none";
  return rest === line ? "standalone" : "context-standalone";
}

export function isStandaloneImageParagraph(paragraph: Element): boolean {
  const list = paragraph.tagName === "LI";
  let found = false;
  let onLine = false;
  for (const node of paragraph.childNodes) {
    if (node.nodeType === 8 || (node.nodeType === 3 && !node.textContent?.trim())) continue;
    if (node.nodeType !== 1) return false;
    const element = node as Element;
    if (element.tagName === "BR") {
      onLine = false;
      continue;
    }
    if (list && element.matches(".list-bullet, .list-collapse-indicator, input.task-list-item-checkbox, ul, ol")) continue;
    if (onLine || !element.matches("img[src], .image-embed")) return false;
    found = onLine = true;
  }
  return found;
}

export function isStandaloneImageContainer(container: Element): boolean {
  return container.matches("p, li, td, th") && isStandaloneImageParagraph(container);
}

export function isInlineNoteImage(img: HTMLImageElement): boolean {
  if (img.closest(".lightbox")) return false;
  const container = img.closest("p, li, td, th, .cm-line");
  if (!container) return false;
  if (!container.matches(".cm-line")) return !isStandaloneImageContainer(container);
  return !container.hasAttribute(STANDALONE_IMAGE_ATTR) && !container.hasAttribute(STANDALONE_CONTEXT_IMAGE_ATTR);
}

function nextFence(line: string, fence: string): string {
  const match = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
  if (!match) return fence;
  const marker = match[1]!;
  const tail = match[2]!;
  if (fence) return marker.startsWith(fence) && !tail.trim() ? "" : fence;
  return marker[0] === "`" && tail.includes("`") ? "" : marker;
}

// Cache the fence state before the viewport. Typing within it does not rescan the note prefix.
class FencePrefix {
  private line = 1;
  private from = 0;
  private fence = "";

  invalidate(from: number): void {
    if (from >= this.from) return;
    this.line = 1;
    this.from = 0;
    this.fence = "";
  }

  before(doc: Text, line: Line): string {
    this.invalidate(line.from);
    if (line.number > this.line) {
      const lines = doc.iterLines(this.line, line.number);
      while (!lines.next().done) this.fence = nextFence(lines.value, this.fence);
      this.line = line.number;
      this.from = line.from;
    }
    return this.fence;
  }
}

export function createImageLayoutExtension() {
  const host: { editorLivePreviewField?: StateField<boolean> } = Obsidian;
  const livePreviewField = host.editorLivePreviewField;
  const standalone = Decoration.line({ attributes: { [STANDALONE_IMAGE_ATTR]: "" } });
  const context = Decoration.line({ attributes: { [STANDALONE_CONTEXT_IMAGE_ATTR]: "" } });
  function livePreview(view: EditorView): boolean {
    const field = livePreviewField ? view.state.field(livePreviewField, false) : undefined;
    if (typeof field === "boolean") return field;
    const source = view.dom.closest(".markdown-source-view");
    return !source || source.classList.contains("is-live-preview");
  }

  function build(view: EditorView, prefix: FencePrefix, live: boolean): DecorationSet {
    if (!live || view.dom.closest(EXCLUDED) || !view.visibleRanges.length) return Decoration.none;
    const table = !!view.dom.closest(".cm-table-widget");
    const doc = view.state.doc;
    const ranges = [];
    const first = doc.lineAt(view.visibleRanges[0]!.from);
    let next = first.number;
    let fence = prefix.before(doc, first);
    for (const { from, to } of view.visibleRanges) {
      const start = doc.lineAt(from).number;
      const end = doc.lineAt(to).number;
      // Collapsed ranges can contain the opening or closing fence.
      if (start > next) {
        const skipped = doc.iterLines(next, start);
        while (!skipped.next().done) fence = nextFence(skipped.value, fence);
        next = start;
      }
      for (; next <= end; next++) {
        const line = doc.line(next);
        fence = nextFence(line.text, fence);
        if (fence || !/^[ \t]*[!<>*+\d-]/.test(line.text)) continue;
        const kind = classifyImageMarkdownLine(line.text);
        if (kind !== "none") ranges.push((table || kind === "context-standalone" ? context : standalone).range(line.from));
      }
    }
    return ranges.length ? Decoration.set(ranges) : Decoration.none;
  }

  return ViewPlugin.define(view => {
    const prefix = new FencePrefix();
    let live = livePreview(view);
    return {
      decorations: build(view, prefix, live),
      update(update) {
        const active = livePreview(update.view);
        if (!update.docChanged && !update.viewportChanged && active === live) return;
        live = active;
        if (update.docChanged) update.changes.iterChangedRanges(from => prefix.invalidate(from));
        const decorations = build(update.view, prefix, live);
        if (this.decorations !== decorations && !RangeSet.eq([this.decorations], [decorations])) {
          this.decorations = decorations;
          update.view.requestMeasure();
        }
      },
    };
  }, { decorations: plugin => plugin.decorations });
}

const MARKED = `p[${STANDALONE_IMAGE_ATTR}]:not(.cm-line)`;
const CANDIDATES = `${MARKED}, p:has(> img[src], > .image-embed)`;
const SCOPE_CLASS = /(?:^|\s)(?:markdown-preview-view|markdown-rendered|markdown-preview-section|markdown-source-view|mod-cm6|cm-callout|callout|callout-content|canvas-wrapper|canvas-node|canvas-embed|mermaid|block-language-dataviewjs|block-language-dataview|pdf-embed|metadata-container|view-header|embedded-backlinks)(?:\s|$)/;

export class ImageLayoutClassifier {
  private readonly observers = new Map<Document, MutationObserver>();
  private readonly measureFrames = new Map<Document, number>();

  constructor(private readonly requestMeasure?: () => void) {}

  start(): void {
    this.attachDocument(document);
  }

  attachDocument(doc: Document): void {
    if (this.observers.has(doc)) return;
    const observer = new MutationObserver(records => {
      const paragraphs = new Set<Element>();
      const collect = (node: Node): void => {
        if (node.nodeType !== 1) return;
        const element = node as Element;
        if (element.matches(CANDIDATES)) paragraphs.add(element);
        for (const p of element.querySelectorAll(CANDIDATES)) paragraphs.add(p);
      };
      for (const record of records) {
        const target = record.type === "characterData" ? record.target.parentElement : record.target as Element;
        if (!target) continue;
        if (target.tagName === "P") paragraphs.add(target);
        if (record.type === "attributes") {
          const parent = target.parentElement;
          if (parent?.tagName === "P") paragraphs.add(parent);
          if (record.attributeName === "class" && (SCOPE_CLASS.test(target.getAttribute("class") ?? "")
            || SCOPE_CLASS.test(record.oldValue ?? ""))) collect(target);
        } else if (record.type === "childList") {
          for (const node of record.addedNodes) collect(node);
          for (const node of record.removedNodes) collect(node);
        }
      }
      if (paragraphs.size) this.update(doc, paragraphs);
    });
    observer.observe(doc.body, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeOldValue: true, attributeFilter: ["src", "class"],
    });
    this.observers.set(doc, observer);
    this.refresh(doc);
  }

  refresh(doc?: Document): void {
    if (!doc) {
      for (const attached of this.observers.keys()) this.refresh(attached);
    } else if (this.observers.has(doc)) this.update(doc, doc.querySelectorAll(CANDIDATES));
  }

  private update(doc: Document, paragraphs: Iterable<Element>): void {
    let measure = false;
    for (const p of paragraphs) {
      if (p.ownerDocument !== doc || p.matches(".cm-line")) continue;
      const edit = p.closest(EDIT_CALLOUT);
      const standalone = p.isConnected && !!(edit || p.closest(READ_CONTENT))
        && !p.closest(EXCLUDED) && isStandaloneImageParagraph(p);
      if (p.hasAttribute(STANDALONE_IMAGE_ATTR) === standalone) continue;
      p.toggleAttribute(STANDALONE_IMAGE_ATTR, standalone);
      if (edit && p.isConnected) measure = true;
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
  }

  stop(): void {
    for (const doc of this.observers.keys()) this.detachDocument(doc);
  }
}
