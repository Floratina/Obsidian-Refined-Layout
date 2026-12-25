/* global document, window, KeyboardEvent, requestAnimationFrame */
import { EditorState, EditorSelection, Prec } from "@codemirror/state";
import { EditorView, keymap, drawSelection, Decoration, WidgetType } from "@codemirror/view";
import { defaultKeymap } from "@codemirror/commands";
import { createBlankLineNavigation, moveAcrossBlankLines } from "../../src/blank-line-navigation.ts";

const mount = document.querySelector("#editor");
const output = document.querySelector("#results");
const navigation = createBlankLineNavigation();
let view;
const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
const settle = async () => { await frame(); await frame(); };
const equal = (actual, expected, message) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${message}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
};

async function open({ doc = "alpha alpha\n\n\n\nomega omega", enabled = true, height = "0.12em", width = 440, classes = "refined-layout-enabled rl-edit-body", extensions = [], beforeNavigation = [], anchor = 3 } = {}) {
  view?.destroy();
  document.body.className = classes;
  document.body.style.setProperty("--rl-edit-body-empty-line-height-em", height);
  mount.style.width = `${width}px`;
  view = new EditorView({
    parent: mount,
    state: EditorState.create({
      doc, selection: { anchor },
      extensions: [EditorView.lineWrapping, drawSelection(), ...beforeNavigation, ...(enabled ? navigation.extension : []), keymap.of(defaultKeymap), ...extensions],
    }),
  });
  view.focus();
  await settle();
  window.fixture.view = view;
  return view;
}
async function press(key, shiftKey = false) {
  view.contentDOM.dispatchEvent(new KeyboardEvent("keydown", { key, shiftKey, bubbles: true, cancelable: true }));
  await settle();
}
const lineNumber = () => view.state.doc.lineAt(view.state.selection.main.head).number;
async function trace(key, count) {
  const lines = [lineNumber()];
  for (let i = 0; i < count; i++) { await press(key); lines.push(lineNumber()); }
  return lines;
}
function lineClasses(doc, predicate, classes) {
  const state = EditorState.create({ doc });
  const ranges = [];
  for (let n = 1; n <= state.doc.lines; n++) {
    if (predicate(n)) ranges.push(Decoration.line({ class: classes }).range(state.doc.line(n).from));
  }
  return EditorView.decorations.of(Decoration.set(ranges));
}

class InlineControl extends WidgetType {
  constructor(kind) { super(); this.kind = kind; }
  toDOM() {
    const element = document.createElement(this.kind === "fold" ? "div" : "span");
    element.contentEditable = "false";
    if (this.kind === "fold") {
      element.className = "cm-fold-indicator";
      element.style.position = "absolute";
      element.textContent = "▸";
    } else if (this.kind === "content") {
      element.textContent = "embedded content";
    } else if (this.kind === "sized-empty") {
      element.style.display = "inline-block";
      element.style.width = "20px";
    }
    return element;
  }
}

function inlineControls(doc, kind) {
  const state = EditorState.create({ doc });
  return EditorView.decorations.of(Decoration.set([
    Decoration.widget({ widget: new InlineControl(kind), side: -1 }).range(0),
    Decoration.widget({ widget: new InlineControl(kind), side: 1 }).range(state.doc.length),
  ]));
}

class EmbedWidget extends WidgetType {
  constructor(className, child) { super(); this.className = className; this.child = child; }
  toDOM() {
    const element = document.createElement("div");
    element.className = this.className;
    if (element.classList.contains("webview-frame")) element.dataset.rlVideoEmbed = "";
    else element.style.height = "105px";
    if (element.classList.contains("image-embed")) {
      const image = element.appendChild(document.createElement("img"));
      image.width = 240;
      image.height = 105;
      image.alt = "photo";
    }
    if (this.child) element.appendChild(this.child());
    return element;
  }
}

async function openEmbed(kind, { enabled = true, height = "0.12em", headingHeight = "0.3em", child } = {}) {
  const image = kind === "image";
  const video = kind === "video";
  const note = kind === "note";
  const prefix = image ? "# Heading\n\n" : "before\n\n";
  const source = image ? "![photo](https://example.org/long-image-name.png)" : video ? "![](https://youtu.be/12345678901)"
    : note ? "![[note]]" : "<div>\n<iframe></iframe>\n</div>";
  const doc = `${prefix}${source}\n\nordinary text\nlast`;
  const from = prefix.length, to = from + source.length;
  const widget = new EmbedWidget(image ? "image-embed" : video ? "external-embed webview-frame"
    : note ? "internal-embed markdown-embed" : "cm-html-embed cm-embed-block", child);
  const embed = Decoration.set([video ? Decoration.widget({ widget, block: true, side: 1 }).range(to)
    : Decoration.replace({ widget, block: !image }).range(from, to)]);
  const extensions = [EditorView.decorations.of(embed), EditorView.editorAttributes.of({
    style: `--rl-edit-image-margin-top-px: 5px; --rl-edit-image-margin-bottom-px: 10px; --rl-edit-image-max-width-pct: 75%; --rl-edit-heading-gap-body-empty-line-em: ${headingHeight}`,
  })];
  if (!video) extensions.push(EditorView.atomicRanges.of(() => embed));
  if (image) extensions.push(EditorView.decorations.of(Decoration.set([
    Decoration.line({ class: "HyperMD-header HyperMD-header-1" }).range(0),
    Decoration.line({ attributes: { "data-rl-standalone-image": "", style: "padding-top: 5px; padding-bottom: 10px" } }).range(from),
  ])));
  await open({ doc, enabled, height, anchor: to, extensions,
    classes: "refined-layout-enabled rl-edit-body rl-edit-images rl-edit-media rl-edit-heading-gaps" });
  view.dispatch({ selection: EditorSelection.create([EditorSelection.cursor(to, -1, undefined, 72)]) });
  return { from, to };
}

async function run() {
  document.querySelector("#run").disabled = true;
  const results = [];
  output.textContent = "Running…";
  const check = async (name, fn) => {
    try { await fn(); results.push({ name, pass: true }); }
    catch (error) { results.push({ name, pass: false, error: error.message }); }
    output.textContent = results.map((r) => `${r.pass ? "PASS" : "FAIL"}: ${r.name}${r.error ? ` — ${r.error}` : ""}`).join("\n");
  };

  await check("native baseline recorded", async () => {
    await open({ enabled: false });
    window.fixture.nativeTrace = await trace("ArrowDown", 4);
  });
  for (const height of ["0.45em", "0.12em", "0px"]) {
    await check(`every blank reachable downward (${height})`, async () => {
      await open({ height });
      equal(await trace("ArrowDown", 4), [1, 2, 3, 4, 5], "line sequence");
      equal(view.state.selection.main.head - view.state.doc.line(5).from, 3, "horizontal goal");
      equal(view.state.doc.toString(), "alpha alpha\n\n\n\nomega omega", "unchanged document");
    });
    await check(`every blank reachable upward (${height})`, async () => {
      await open({ height });
      view.dispatch({ selection: { anchor: view.state.doc.line(5).from + 3 } });
      equal(await trace("ArrowUp", 4), [5, 4, 3, 2, 1], "line sequence");
      equal(view.state.selection.main.head, 3, "horizontal goal");
    });
  }
  for (const forward of [true, false]) {
    await check(`host high-priority arrows do not bypass blank navigation (${forward ? "down" : "up"})`, async () => {
      await open({ beforeNavigation: [Prec.high(keymap.of(defaultKeymap))] });
      if (!forward) view.dispatch({ selection: { anchor: view.state.doc.line(5).from + 3 } });
      equal(await trace(forward ? "ArrowDown" : "ArrowUp", 4), forward ? [1, 2, 3, 4, 5] : [5, 4, 3, 2, 1], "line sequence with host keymap");
    });
  }
  await check("Shift navigation precedes host high-priority arrows", async () => {
    await open({ beforeNavigation: [Prec.high(keymap.of(defaultKeymap))] });
    for (let n = 2; n <= 5; n++) {
      await press("ArrowDown", true);
      equal(lineNumber(), n, "selection head with host keymap");
      equal(view.state.selection.main.anchor, 3, "selection anchor");
    }
  });
  await check("a host suggestion handler still receives arrows", async () => {
    let handled = 0;
    await open({ beforeNavigation: [Prec.high(keymap.of([{ key: "ArrowDown", run: () => { handled++; return true; } }]))] });
    const menu = document.body.appendChild(document.createElement("div"));
    menu.className = "suggestion-container";
    menu.textContent = "Host suggestion";
    try {
      await press("ArrowDown");
      equal(handled, 1, "suggestion handler called");
      equal(lineNumber(), 1, "editor cursor unchanged");
    } finally { menu.remove(); }
  });
  for (const assoc of [0, -1, 1]) {
    await check(`upward wrap-boundary navigation respects caret association ${assoc}`, async () => {
      const doc = `alpha\n\n${"abcdefghij".repeat(20)}\n\nomega`;
      await open({ doc, width: 220 });
      const text = view.state.doc.line(3);
      const wrap = view.moveToLineBoundary(EditorSelection.cursor(text.from, 1), true, true).head;
      if (wrap === text.to) throw new Error("fixture did not wrap");
      view.dispatch({ selection: EditorSelection.create([EditorSelection.cursor(wrap, assoc)]) });
      await press("ArrowUp");
      equal(lineNumber(), assoc === 1 ? 3 : 2, "first screen row versus second screen row");
    });
  }
  await check("unspecified association does not skip the last wrapped text row downward", async () => {
    const doc = `alpha\n\n${"abcdefghij".repeat(20)}\n\nomega`;
    await open({ doc, width: 220 });
    const text = view.state.doc.line(3);
    let lastWrap = text.from;
    for (let i = 0; i < 50; i++) {
      const boundary = view.moveToLineBoundary(EditorSelection.cursor(lastWrap, 1), true, true).head;
      if (boundary === text.to) break;
      if (boundary <= lastWrap) throw new Error("cannot locate last wrap boundary");
      lastWrap = boundary;
    }
    view.dispatch({ selection: EditorSelection.create([EditorSelection.cursor(lastWrap, 0)]) });
    await press("ArrowDown");
    equal(lineNumber(), 3, "last text screen row must precede the blank");
  });
  for (const kind of ["fold", "empty-marker"]) {
    for (const blankCount of [1, 3]) {
      for (const forward of [true, false]) {
        await check(`${kind} controls preserve ${blankCount} blanks (${forward ? "down" : "up"}), at start/middle/end`, async () => {
          const doc = `alpha alpha${"\n".repeat(blankCount + 1)}omega omega`;
          for (const offset of [0, 3, 11]) {
            await open({ doc, extensions: [inlineControls(doc, kind)], beforeNavigation: [Prec.high(keymap.of(defaultKeymap))] });
            const n = forward ? 1 : view.state.doc.lines;
            view.dispatch({ selection: EditorSelection.create([EditorSelection.cursor(view.state.doc.line(n).from + offset, -1)]) });
            const expected = Array.from({ length: blankCount + 2 }, (_, i) => forward ? i + 1 : blankCount + 2 - i);
            equal(await trace(forward ? "ArrowDown" : "ArrowUp", blankCount + 1), expected, `offset ${offset}`);
          }
        });
      }
    }
  }
  await check("decorated text still preserves Shift selection anchors", async () => {
    const doc = "alpha alpha\n\n\nomega omega";
    await open({ doc, extensions: [inlineControls(doc, "empty-marker")] });
    const anchor = view.state.doc.length;
    view.dispatch({ selection: { anchor } });
    for (const n of [3, 2, 1]) {
      await press("ArrowUp", true);
      equal(lineNumber(), n, "upward selection head");
      equal(view.state.selection.main.anchor, anchor, "original anchor");
    }
  });
  for (const kind of ["content", "sized-empty"]) {
    await check(`actual ${kind} widgets still defer to the host`, async () => {
      const doc = "alpha alpha\n\nomega omega";
      await open({ doc, extensions: [inlineControls(doc, kind)] });
      equal(moveAcrossBlankLines(view, true), false, "unsafe inline widget stays excluded");
    });
  }
  for (const height of ["0.53em", "0.45em", "0.12em"]) {
    await check(`long image replacement stops on the next blank (${height})`, async () => {
      const { from, to } = await openEmbed("image", { height });
      equal(view.visibleRanges.some(range => range.from <= from && range.to >= to), false, "source hidden by replacement");
      equal(await trace("ArrowDown", 2), [3, 4, 5], "image, blank, text");
      equal(view.state.selection.main.goalColumn, 72, "horizontal goal through the blank");
    });
  }
  await check("native upward overshoot from image end is corrected without losing the Shift anchor", async () => {
    const headingHeight = "0.12em";
    await openEmbed("image", { enabled: false, headingHeight });
    equal(await trace("ArrowUp", 1), [3, 1], "native baseline skips the heading blank");
    const { from, to } = await openEmbed("image", { headingHeight });
    const start = view.state.selection;
    equal(await trace("ArrowUp", 1), [3, 2], "corrected upward movement");
    view.dispatch({ selection: start });
    await press("ArrowUp", true);
    const selection = view.state.selection.main;
    equal([selection.anchor, selection.head, selection.goalColumn], [to, from - 1, 72], "extend from image end to blank");
  });
  await check("image end moves up through a 4.8px heading blank", async () => {
    const { from } = await openEmbed("image");
    const height = view.lineBlockAt(from - 1).height;
    equal(Math.round(height * 10), 48, "measured 0.3em blank in tenths of a pixel");
    equal(await trace("ArrowUp", 2), [3, 2, 1], "image, heading blank, heading");
  });
  await check("direct video padding stays in the CM6 height map through the following paragraph", async () => {
    const { to } = await openEmbed("video");
    const widget = view.contentDOM.querySelector(":scope > .webview-frame[data-rl-video-embed]");
    const style = window.getComputedStyle(widget);
    equal([style.boxSizing, style.paddingTop, style.paddingBottom, style.marginTop, style.marginBottom],
      ["content-box", "5px", "10px", "0px", "0px"], "measured widget spacing");
    const blank = widget.nextElementSibling;
    for (const [element, pos] of [[blank, to + 1], [blank.nextElementSibling, to + 2]]) {
      const drift = element.getBoundingClientRect().top - view.documentTop - view.lineBlockAt(pos).top;
      if (Math.abs(drift) > 1) throw new Error(`CM6 height map off by ${drift}px at ${pos}`);
    }
    equal(await trace("ArrowDown", 3), [3, 4, 5, 6], "video, blank, first and second text rows");
  });
  for (const forward of [true, false]) {
    await check(`multiline HTML reaches its outer blank (${forward ? "down" : "up"})`, async () => {
      const { from, to } = await openEmbed("html");
      const anchor = forward ? from : to;
      view.dispatch({ selection: { anchor } });
      await press(forward ? "ArrowDown" : "ArrowUp");
      equal(view.state.selection.main.head, forward ? to + 1 : from - 1, "outer blank");
      equal(moveAcrossBlankLines(view, !forward), false, "host owns entry into the replacement");
      await press(forward ? "ArrowUp" : "ArrowDown");
      const head = view.state.selection.main.head;
      if (head > from && head < to) throw new Error("entered hidden HTML source");
    });
  }
  await check("outer note navigates past a rendered note with callouts and task checkboxes", async () => {
    const { to } = await openEmbed("note", { child: () => {
      const callout = document.createElement("div");
      callout.className = "callout";
      callout.appendChild(document.createElement("input")).type = "checkbox";
      return callout;
    } });
    equal(moveAcrossBlankLines(view, true), true, "outer note owns navigation");
    equal(view.state.selection.main.head, to + 1, "blank below the preview");
  });
  await check("nested editors and interactive HTML keep their arrow keys", async () => {
    for (const [kind, tag, className] of [["note", "div", "cm-editor"], ["html", "input"], ["html", "textarea"],
      ["html", "select"], ["html", "div", "callout"], ["html", "div", "cm-callout"], ["html", "div", "cm-table-widget"],
      ["html", "div", "mermaid"], ["html", "div", "block-language-dataviewjs"], ["html", "div", "block-language-dataview"],
      ["html", "table", "dataview"], ["html", "ul", "dataview"], ["html", "div"]]) {
      const { to } = await openEmbed(kind, { child: () => {
        const element = document.createElement(tag);
        if (className) element.className = className;
        else if (tag === "div") element.contentEditable = "true";
        return element;
      } });
      equal(moveAcrossBlankLines(view, true), false, `defer to ${className ?? tag}`);
      equal(view.state.selection.main.head, to, "unchanged outer selection");
    }
  });
  await check("single blank between text lines", async () => {
    await open({ doc: "alpha\n\nomega" });
    equal(await trace("ArrowDown", 2), [1, 2, 3], "line sequence");
  });
  await check("first and last empty lines", async () => {
    await open({ doc: "\n\nalpha\n\n", anchor: 0 });
    equal(await trace("ArrowDown", 5), [1, 2, 3, 4, 5, 5], "downward boundaries");
    equal(await trace("ArrowUp", 5), [5, 4, 3, 2, 1, 1], "upward boundaries");
  });
  await check("entirely empty document lines", async () => {
    await open({ doc: "\n\n\n", anchor: 0 });
    equal(await trace("ArrowDown", 3), [1, 2, 3, 4], "empty document");
  });
  await check("Shift keeps its anchor through blank lines", async () => {
    await open();
    for (let n = 2; n <= 5; n++) {
      await press("ArrowDown", true);
      equal(lineNumber(), n, "selection head");
      equal(view.state.selection.main.anchor, 3, "selection anchor");
    }
    for (let n = 4; n >= 1; n--) {
      await press("ArrowUp", true);
      equal(lineNumber(), n, "reversed selection head");
      equal(view.state.selection.main.anchor, 3, "selection anchor");
    }
  });
  await check("ordinary selection collapse remains native", async () => {
    await open();
    view.dispatch({ selection: { anchor: 3, head: view.state.doc.line(4).from } });
    await press("ArrowUp");
    equal(view.state.selection.main.head, 3, "collapsed position");
    equal(view.state.selection.main.empty, true, "collapsed range");
  });
  for (const width of [440, 220]) {
    await check(`wrapped paragraphs retain screen-row navigation (${width}px)`, async () => {
      const doc = `${"alpha beta gamma delta ".repeat(8)}\n\n\n${"omega beta gamma delta ".repeat(8)}`;
      await open({ doc, width });
      const firstLine = view.state.doc.line(1);
      let steps = 0;
      while (lineNumber() === 1 && steps < 50) {
        const before = view.coordsAtPos(view.state.selection.main.head);
        await press("ArrowDown");
        steps++;
        if (lineNumber() === 1) {
          const after = view.coordsAtPos(view.state.selection.main.head);
          if (after.top <= before.top) throw new Error("did not move to next screen row");
        }
      }
      if (steps < 2) throw new Error("skipped paragraph wraps");
      equal(lineNumber(), 2, "first blank after wrapping");
      await press("ArrowDown"); equal(lineNumber(), 3, "second blank");
      await press("ArrowDown"); equal(lineNumber(), 4, "next paragraph");
      const startRect = view.coordsAtPos(view.state.doc.line(4).from, 1);
      const actualRect = view.coordsAtPos(view.state.selection.main.head, view.state.selection.main.assoc || 1);
      equal(Math.round(actualRect.top), Math.round(startRect.top), "enter first screen row");
      await press("ArrowUp"); equal(lineNumber(), 3, "back into blank");
      await press("ArrowUp"); equal(lineNumber(), 2, "back into preceding blank");
      await press("ArrowUp"); equal(lineNumber(), 1, "return to previous paragraph");
      const lastRect = view.coordsAtPos(firstLine.to, -1);
      const returnRect = view.coordsAtPos(view.state.selection.main.head, view.state.selection.main.assoc || -1);
      equal(Math.round(returnRect.top), Math.round(lastRect.top), "enter last screen row");
    });
  }
  for (const forward of [true, false]) {
    await check(`far-right goal retains the correct wrapped row (${forward ? "down" : "up"})`, async () => {
      const doc = `${"abcdefghij".repeat(24)}\n\n\n${"klmnopqrst".repeat(24)}`;
      await open({ doc, width: 220 });
      const blank = view.state.doc.line(forward ? 3 : 2);
      view.dispatch({ selection: EditorSelection.create([EditorSelection.cursor(blank.from, 1, undefined, 500)]) });
      await press(forward ? "ArrowDown" : "ArrowUp");
      const text = view.state.doc.line(forward ? 4 : 1);
      equal(lineNumber(), text.number, "adjoining text line");
      const edge = view.coordsAtPos(forward ? text.from : text.to, forward ? 1 : -1);
      const caret = view.coordsAtPos(view.state.selection.main.head, view.state.selection.main.assoc || -1);
      equal(Math.round(caret.top), Math.round(edge.top), "wrapped screen row");
      equal(view.state.selection.main.goalColumn, 500, "original horizontal goal");
    });
  }
  await check("excluded host contexts do not intercept navigation", async () => {
    for (const className of ["canvas-node", "mermaid", "block-language-dataviewjs", "block-language-dataview",
      "dataview-container", "dataview-error-box", "markdown-embed", "markdown-embed-content", "callout", "cm-callout", "cm-table-widget"]) {
      await open();
      mount.classList.add(className);
      try { equal(moveAcrossBlankLines(view, true), false, `excluded ${className}`); }
      finally { mount.classList.remove(className); }
    }
  });
  await check("heading-specific blank height with body module disabled", async () => {
    const doc = "# Heading\n\nparagraph";
    await open({ doc, classes: "refined-layout-enabled rl-edit-heading-gaps", extensions: [lineClasses(doc, (n) => n === 1, "HyperMD-header HyperMD-header-1")] });
    equal(await trace("ArrowDown", 2), [1, 2, 3], "heading blank");
  });
  await check("code-block blank height with body module disabled", async () => {
    const doc = "code first\n\n\ncode last";
    await open({ doc, classes: "refined-layout-enabled rl-edit-code-blocks", extensions: [lineClasses(doc, () => true, "HyperMD-codeblock HyperMD-codeblock-bg")] });
    equal(await trace("ArrowDown", 3), [1, 2, 3, 4], "code blanks");
  });
  await check("changed CSS is remeasured without recreating the editor", async () => {
    await open({ height: "1.7em" });
    document.body.style.setProperty("--rl-edit-body-empty-line-height-em", "0.12em");
    navigation.requestMeasure();
    await settle();
    equal(await trace("ArrowDown", 4), [1, 2, 3, 4, 5], "remeasured blank heights");
  });
  for (const classes of ["", "refined-layout-enabled", "refined-layout-enabled rl-edit-body"]) {
    await check(`normal-height/inactive styles leave native behavior (${classes || "no classes"})`, async () => {
      const options = { classes, height: "1.7em" };
      await open({ ...options, enabled: false });
      const baseline = await trace("ArrowDown", 5);
      await open(options);
      equal(await trace("ArrowDown", 5), baseline, "native comparison");
    });
  }
  await check("spaces, tabs, and quote markers are not treated as empty", async () => {
    for (const middle of ["  ", "\t", ">", "> quote"]) {
      await open({ doc: `alpha\n${middle}\nomega` });
      equal(moveAcrossBlankLines(view, true), false, `native fallback for ${JSON.stringify(middle)}`);
    }
  });
  await check("replacement decorations remain inaccessible", async () => {
    const doc = "alpha\n\n\n\nomega";
    const replaced = Decoration.set([Decoration.replace({ block: true }).range(5, 9)]);
    await open({ doc, extensions: [EditorView.decorations.of(replaced), EditorView.atomicRanges.of(() => replaced)] });
    equal(moveAcrossBlankLines(view, true), false, "no explicit navigation into replaced content");
    await press("ArrowDown");
    if (view.state.selection.main.head > 5 && view.state.selection.main.head < 9) throw new Error("entered folded content");
  });
  await check("multi-cursor selection is not collapsed by the extension", async () => {
    await open({ extensions: [EditorState.allowMultipleSelections.of(true)] });
    view.dispatch({ selection: EditorSelection.create([EditorSelection.cursor(3), EditorSelection.cursor(view.state.doc.line(3).from)]) });
    equal(moveAcrossBlankLines(view, true), false, "native multi-cursor fallback");
    equal(view.state.selection.ranges.length, 2, "preserved cursors");
  });
  await check("host suggestion menu takes precedence", async () => {
    await open();
    const menu = document.body.appendChild(document.createElement("div"));
    menu.className = "suggestion-container";
    menu.textContent = "Host suggestion";
    try { equal(moveAcrossBlankLines(view, true), false, "suggestion owns navigation"); }
    finally { menu.remove(); }
  });
  await check("scrolling across a long document of compressed blanks", async () => {
    const doc = `${"alpha\n\n\n".repeat(80)}omega`;
    await open({ doc, anchor: 0 });
    for (let n = 2; n <= 100; n++) {
      await press("ArrowDown");
      equal(lineNumber(), n, "sequential scroll navigation");
    }
    if (view.scrollDOM.scrollTop === 0) throw new Error("fixture did not exercise scrolling");
  });
  window.fixture.results = results;
  output.textContent += `\n\n${results.filter((r) => r.pass).length}/${results.length} passed.\nNative compressed-line trace: ${window.fixture.nativeTrace.join(" → ")}`;
  document.querySelector("#run").disabled = false;
  return results;
}

window.fixture = { open, press, trace, run, navigation, moveAcrossBlankLines };
document.querySelector("#run").addEventListener("click", run);
document.querySelector("#example").addEventListener("click", () => open({ doc: "Use the up/down arrows here.\n\n\n\nEach blank should be reachable.\n\nA long paragraph: " + "alpha beta gamma delta ".repeat(12) }));
await run();
