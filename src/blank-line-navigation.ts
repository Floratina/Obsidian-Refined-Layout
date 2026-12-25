import { EditorSelection, Prec, type Line, type SelectionRange } from "@codemirror/state";
import { type BlockInfo, BlockType, EditorView, keymap, ViewPlugin } from "@codemirror/view";
import { DATAVIEW_BLOCK_SELECTOR } from "./dataview";
import { NOTE_EMBED } from "./note-scope";

const TABLE_EXCLUDED = `.canvas-wrapper, .canvas-node, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}, ${NOTE_EMBED}`;
const EXCLUDED = `${TABLE_EXCLUDED}, .callout, .cm-callout, .cm-table-widget`;
const EMBED_EXCLUDED = `.callout, .cm-callout, .cm-table-widget, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}`;
const HTML_EXCLUDED = `${EMBED_EXCLUDED}, input, textarea, select, [contenteditable="true"]`;
const EMBED = '.external-embed, .internal-embed, .webview-frame, .image-embed, .video-embed, .audio-embed, .cm-html-embed, iframe, video, audio, img[src][contenteditable="false"]';
const AFTER_WIDGET = `${EMBED}, .cm-image-reveal-gap`;
const BLOCKING_WIDGET = `[contenteditable="false"], .cm-widgetBuffer, ${AFTER_WIDGET}`;

function isTableCellEditor(view: EditorView): boolean {
  const table = view.dom.closest("table");
  return !!table?.getAttribute("data-rl-table-typography")?.startsWith("edit-")
    && view.dom.closest("th, td")?.closest("table") === table;
}

function harmlessDecoration(element: Element): boolean {
  if (element.closest(".cm-fold-indicator")
    || element.matches('img.cm-widgetBuffer[aria-hidden="true"]')) return true;
  return element.tagName === "SPAN" && element.childNodes.length === 0
    && !element.matches(AFTER_WIDGET) && element.getBoundingClientRect().width === 0;
}

function hasBlockingWidget(dom: HTMLElement): boolean {
  for (const widget of dom.querySelectorAll(BLOCKING_WIDGET)) {
    if (!harmlessDecoration(widget)) return true;
  }
  return false;
}

function renderedLine(view: EditorView, line: Line, excluded: string): HTMLElement | null {
  const { node } = view.domAtPos(line.from);
  const element = node.nodeType === 1 ? node as HTMLElement : node.parentElement;
  const dom = element?.closest<HTMLElement>(".cm-line");
  if (!dom || dom.parentElement !== view.contentDOM || view.posAtDOM(dom, 0) !== line.from) return null;
  if (dom.closest(excluded) || dom.getClientRects().length === 0) return null;
  return dom;
}

function textLineElement(view: EditorView, line: Line, excluded: string, block = view.lineBlockAt(line.from)): HTMLElement | null {
  if (block.type !== BlockType.Text || block.from !== line.from || block.to !== line.to) return null;
  if (!view.visibleRanges.some(({ from, to }) => from <= line.from && to >= line.to)) return null;
  const dom = renderedLine(view, line, excluded);
  return dom && !hasBlockingWidget(dom) ? dom : null;
}

function knownEmbed(element: Element, selector: string): boolean {
  // An outer note can navigate past a rendered note preview, including its
  // tasks and callouts. Nested editors and interactive HTML own their arrows.
  if (!element.matches(selector) || element.parentElement?.closest(EXCLUDED)
    || element.matches(EMBED_EXCLUDED) || element.querySelector(".cm-editor")) return false;
  return !element.matches(".cm-html-embed") || !element.querySelector(HTML_EXCLUDED);
}

function standaloneEmbed(dom: HTMLElement): boolean {
  if (!dom.childNodes) return false;
  let found = false;
  for (const node of dom.childNodes) {
    if (node.nodeType === 8 || (node.nodeType === 3 && !node.textContent?.trim())) continue;
    if (node.nodeType !== 1) return false;
    const element = node as Element;
    if (harmlessDecoration(element)) continue;
    if (found || !knownEmbed(element, EMBED)) return false;
    found = true;
  }
  return found;
}

// Long inline replacements can be absent from visibleRanges. Only the origin
// may bypass that check; the destination must be a measurable plain text line.
function isEmbedEdge(view: EditorView, block: BlockInfo, current: Line, blank: HTMLElement, forward: boolean): boolean {
  const type = block.type;
  if (type === BlockType.WidgetRange) {
    const widget = forward ? blank.previousElementSibling : blank.nextElementSibling;
    return !!widget && widget.parentElement === view.contentDOM && knownEmbed(widget, EMBED);
  }
  if (block.from !== current.from || block.to !== current.to) return false;
  const dom = renderedLine(view, current, EXCLUDED);
  if (!dom || dom.matches(".HyperMD-codeblock")) return false;
  if (type === BlockType.Text) {
    return (forward ? dom.nextElementSibling : dom.previousElementSibling) === blank && standaloneEmbed(dom);
  }
  if (!Array.isArray(type) || type.length !== 2) return false;
  const [text, after] = type;
  if (text.type !== BlockType.Text || text.from !== current.from || text.to !== current.to
    || after.type !== BlockType.WidgetAfter || after.from !== current.to || after.to !== current.to
    || hasBlockingWidget(dom)) return false;
  const widget = dom.nextElementSibling;
  return !!widget && knownEmbed(widget, AFTER_WIDGET)
    && (forward ? widget.nextElementSibling : dom.previousElementSibling) === blank;
}

const FRAME = ":is(iframe, .webview-frame)";
const MEDIA = `${FRAME}[data-rl-video-embed], video, ${FRAME}[data-rl-embed-kind="responsive-audio"], ${FRAME}[data-rl-embed-kind="fixed-audio"], audio[data-rl-audio-embed], .audio-embed[data-rl-audio-embed]`;
const GENERIC = `${FRAME}[data-rl-embed-kind="generic"]`;

function followsHeadingBlank(next: Element | null, classes: DOMTokenList): boolean {
  if (!next) return false;
  return next.matches('.cm-line:not([class*="HyperMD-header"]), .cm-callout, .cm-table-widget, .image-embed')
    || (classes.contains("rl-edit-media") && next.matches(`.video-embed, ${MEDIA}, .cm-html-embed:has(${MEDIA})`))
    || (classes.contains("rl-edit-generic-embeds") && next.matches(`${GENERIC}, .cm-html-embed:has(${GENERIC})`));
}

function compressedBlank(view: EditorView, line: Line, dom: HTMLElement, tableCell: boolean): boolean {
  if (line.length !== 0 || !dom.matches(":has(> br:only-child)")) return false;
  const classes = dom.ownerDocument.body.classList;
  const bodyRule = classes.contains("rl-edit-body");
  const codeRule = classes.contains("rl-edit-code-blocks")
    && dom.matches(".HyperMD-codeblock.HyperMD-codeblock-bg");
  const headingRule = classes.contains("rl-edit-heading-gaps")
    && dom.previousElementSibling?.matches('[class*="HyperMD-header"]')
    && followsHeadingBlank(dom.nextElementSibling, classes);
  // TableTypography marks enabled tables with their own settings context;
  // cell navigation must also work when the body module is disabled.
  if (!tableCell && !bodyRule && !codeRule && !headingRule) return false;

  const style = dom.ownerDocument.defaultView!.getComputedStyle(dom);
  return style.visibility !== "hidden"
    && Number.parseFloat(style.lineHeight) < Math.max(view.defaultLineHeight, Number.parseFloat(style.fontSize)) - 0.5;
}

function insideAtomicRange(view: EditorView, pos: number): boolean {
  let inside = false;
  for (const ranges of view.state.facet(EditorView.atomicRanges)) {
    ranges(view).between(pos, pos, (from, to) => {
      if (from < pos && to > pos) inside = true;
    });
  }
  return inside;
}

function cursorAt(head: number, original: SelectionRange, goalColumn: number | undefined): SelectionRange {
  // moveVertically treats an unspecified association as the preceding side.
  // Use the same side for wrap-boundary probes, which otherwise choose the next row.
  return EditorSelection.cursor(head, original.assoc || -1, original.bidiLevel ?? undefined, goalColumn);
}

/** Only correct a boundary involving a rendered, genuinely empty source line. */
export function moveAcrossBlankLines(view: EditorView, forward: boolean, extend = false): boolean {
  const selection = view.state.selection;
  if (!view.hasFocus || view.composing || view.compositionStarted || view.state.readOnly
    || selection.ranges.length !== 1 || (!extend && !selection.main.empty)) return false;
  const tableCell = isTableCellEditor(view);
  const excluded = tableCell ? TABLE_EXCLUDED : EXCLUDED;
  if (!view.dom.closest(".markdown-source-view.mod-cm6") || view.dom.closest(excluded)
    || view.dom.classList.contains("cm-vimMode")) return false;
  const body = view.dom.ownerDocument.body;
  if (!body.classList.contains("refined-layout-enabled")) return false;

  const start = selection.main;
  const doc = view.state.doc;
  const current = doc.lineAt(start.head);
  const block = view.lineBlockAt(start.head);
  const replaced = block.type === BlockType.WidgetRange;
  let outerLine = current;
  if (replaced) {
    if (tableCell || (start.head !== block.from && start.head !== block.to)) return false;
    const first = doc.lineAt(block.from);
    const last = doc.lineAt(block.to);
    if (block.from !== first.from || block.to !== last.to) return false;
    outerLine = forward ? last : first;
  }
  const nextNumber = outerLine.number + (forward ? 1 : -1);
  if (nextNumber < 1 || nextNumber > doc.lines) return false;
  const next = doc.line(nextNumber);
  if ((replaced || current.length !== 0) && next.length !== 0) return false;

  const nextDOM = textLineElement(view, next, excluded);
  if (!nextDOM) return false;
  const nextBlank = compressedBlank(view, next, nextDOM, tableCell);
  const currentDOM = textLineElement(view, current, excluded, block);
  const fromEmbed = !currentDOM;
  if (fromEmbed && (tableCell || !nextBlank || !isEmbedEdge(view, block, current, nextDOM, forward))) return false;
  const currentBlank = currentDOM && compressedBlank(view, current, currentDOM, tableCell);
  if (!currentBlank && !nextBlank) return false;

  // Suggestion lists belong to the host, not to the editor's vertical navigation.
  if (Array.from(body.querySelectorAll<HTMLElement>(".suggestion-container"))
    .some((element) => element.getClientRects().length > 0 && element.ownerDocument.defaultView!.getComputedStyle(element).visibility !== "hidden")) return false;

  const cursor = cursorAt(start.head, start, start.goalColumn);
  if (!currentBlank && !replaced) {
    // A document line can occupy many screen rows. Only its outward edge may
    // enter an adjacent blank, even when the native candidate overshoots it.
    const boundary = view.moveToLineBoundary(cursor, forward, true);
    if (boundary.head !== (forward ? current.to : current.from)) return false;
  }

  const native = view.moveVertically(cursor, forward);
  let target: SelectionRange;
  if (nextBlank) {
    // Obsidian may stop on the embed itself or inside its expanded source.
    if (fromEmbed) {
      const overshot = forward ? native.head > next.from : native.head < next.from;
      if (!overshot) return false;
    } else if (native.head === next.from) return false;
    target = cursorAt(next.from, native, native.goalColumn);
  } else {
    if (!currentBlank || next.length === 0) return false;
    // A compressed blank's caret can extend outside its line box. Measure the
    // adjoining text's first/last screen row rather than stepping from that caret.
    const edge = forward ? next.from : next.to;
    const coords = view.coordsAtPos(edge, forward ? 1 : -1);
    if (!coords || native.goalColumn === undefined) return false;
    const y = (coords.top + coords.bottom) / 2;
    const pos = view.posAtCoords({
      x: view.contentDOM.getBoundingClientRect().left + native.goalColumn,
      y,
    });
    if (pos === null || pos < next.from || pos > next.to) return false;
    const after = view.coordsAtPos(pos, 1);
    const assoc = after && y < after.top ? -1 : 1;
    if (pos === native.head && assoc === native.assoc) return false;
    target = EditorSelection.cursor(pos, assoc, undefined, native.goalColumn);
  }
  if (target.head === start.head || insideAtomicRange(view, target.head)) return false;

  view.dispatch({
    selection: EditorSelection.create([extend
      ? EditorSelection.range(start.anchor, target.head, target.goalColumn, target.bidiLevel ?? undefined)
      : target]),
    scrollIntoView: true,
    userEvent: extend ? "select.extend" : "select",
  });
  return true;
}

function handleTableArrow(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey
    || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
  const target = event.target as HTMLElement | null;
  if (!target || target.nodeType !== 1) return;
  const editor = target.closest<HTMLElement>(".cm-editor");
  if (!editor) return;
  const view = EditorView.findFromDOM(editor);
  if (!view || view.dom !== editor || !isTableCellEditor(view)) return;

  // Work in the cell's own document. At its first/last line, the shared
  // handler yields so Obsidian can continue navigating between cells.
  if (!moveAcrossBlankLines(view, event.key === "ArrowDown", event.shiftKey)) return;
  event.preventDefault();
  event.stopPropagation();
}

export function createBlankLineNavigation() {
  const views = new Set<EditorView>();
  const lifecycle = ViewPlugin.define((view) => {
    views.add(view);
    view.requestMeasure();
    return { destroy: () => { views.delete(view); } };
  });
  return {
    extension: [
      lifecycle,
      // Nested cell editors need not inherit the note's extensions. Capture
      // their arrows on the containing editor before the table handles them.
      ViewPlugin.define((view) => {
        view.dom.addEventListener("keydown", handleTableArrow, true);
        return { destroy: () => { view.dom.removeEventListener("keydown", handleTableArrow, true); } };
      }),
      // Host/plugin arrow keymaps can already occupy the high-precedence group.
      // Run before those handlers; unaffected keys still fall through to them.
      Prec.highest(keymap.of([
        { key: "ArrowUp", run: (view) => moveAcrossBlankLines(view, false), shift: (view) => moveAcrossBlankLines(view, false, true) },
        { key: "ArrowDown", run: (view) => moveAcrossBlankLines(view, true), shift: (view) => moveAcrossBlankLines(view, true, true) },
      ])),
    ],
    requestMeasure() {
      for (const view of views) view.requestMeasure();
    },
  };
}
