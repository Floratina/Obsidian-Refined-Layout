import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const result = await build({
  stdin: {
    contents: `export * from "./src/blank-line-navigation";
      export { EditorState, EditorSelection } from "@codemirror/state";
      export { EditorView, BlockType, ViewPlugin } from "@codemirror/view";`,
    resolveDir: fileURLToPath(new URL("../../", import.meta.url)),
    loader: "ts",
  },
  bundle: true,
  platform: "node",
  format: "esm",
  write: false,
});
const { moveAcrossBlankLines, createBlankLineNavigation, EditorState, EditorSelection, EditorView, BlockType } =
  await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);

// Geometry here is a controlled boundary, not a browser simulation. The real
// CM6/CSS fixture tests actual wrapped lines, keyboard dispatch and measurements.
function fixture({ doc = "abc\n\n\n\nxyz", line = 1, nativeLine = 5, goal = 24, classes = ["refined-layout-enabled", "rl-edit-body"] } = {}) {
  let state = EditorState.create({ doc, selection: { anchor: 0 } });
  state = state.update({ selection: EditorSelection.cursor(state.doc.line(line).from, 1, undefined, goal) }).state;
  const classList = { contains: (name) => classes.includes(name) };
  const ownerDocument = { body: { classList, querySelectorAll: () => [] }, defaultView: { getComputedStyle: () => ({ lineHeight: "2px", fontSize: "16px", visibility: "visible" }) } };
  const contentDOM = { getBoundingClientRect: () => ({ left: 10 }) };
  const elements = new Map(Array.from({ length: state.doc.lines }, (_, i) => {
    const docLine = state.doc.line(i + 1);
    const dom = {
      nodeType: 1, parentElement: contentDOM, ownerDocument, line: docLine,
      closest: (selector) => selector === ".cm-line" ? dom : null,
      matches: (selector) => selector === ":has(> br:only-child)" && docLine.length === 0,
      querySelectorAll: () => [], getClientRects: () => [{}],
    };
    return [docLine.from, dom];
  }));
  const view = {
    state, hasFocus: true, composing: false, compositionStarted: false,
    dom: { ownerDocument, closest: (s) => s === ".markdown-source-view.mod-cm6" ? {} : null, classList: { contains: () => false } },
    contentDOM, defaultLineHeight: 27,
    visibleRanges: [{ from: 0, to: state.doc.length }],
    lineBlockAt: (pos) => { const l = state.doc.lineAt(pos); return { type: BlockType.Text, from: l.from, to: l.to }; },
    domAtPos: (pos) => ({ node: elements.get(pos), offset: 0 }),
    posAtDOM: (dom) => dom.line.from,
    moveToLineBoundary: (cursor, forward) => EditorSelection.cursor(forward ? state.doc.lineAt(cursor.head).to : state.doc.lineAt(cursor.head).from),
    moveVertically: () => EditorSelection.cursor(state.doc.line(nativeLine).from, 1, undefined, goal),
    coordsAtPos: () => ({ left: 34, top: 20, bottom: 36 }),
    posAtCoords: () => null,
    dispatch(transaction) { this.transaction = transaction; this.state = this.state.update(transaction).state; },
  };
  return { view, elements, classes };
}

function embedFixture(kind, forward, className, source = "![](https://example.org/long-media-url.png)") {
  const doc = `before\n\n${source}\n\nafter`;
  const { view, elements } = fixture({ doc, line: 3, nativeLine: forward ? doc.split("\n").length : 1 });
  const { state } = view;
  const from = state.doc.line(3).from;
  const to = from + source.length;
  const blank = forward ? to + 1 : from - 1;
  const current = elements.get(from);
  const above = elements.get(from - 1);
  const below = elements.get(to + 1);
  view.contentDOM.closest = () => null;
  const widget = {
    nodeType: 1, tagName: "DIV", contentEditable: "false", parentElement: kind === "inline" ? current : view.contentDOM,
    closest: () => null, querySelector: () => null,
    matches: selector => className.split(" ").some(name => selector.split(", ").includes(`.${name}`)),
  };
  const text = { type: BlockType.Text, from, to };
  const block = kind === "range" ? { type: BlockType.WidgetRange, from, to }
    : kind === "after" ? { type: [text, { type: BlockType.WidgetAfter, from: to, to }], from, to } : text;
  const lineBlockAt = view.lineBlockAt;
  view.lineBlockAt = pos => pos >= from && pos <= to ? block : lineBlockAt(pos);
  if (kind !== "after") view.visibleRanges = [{ from: 0, to: from }, { from: to, to: state.doc.length }];
  if (kind === "inline") {
    current.childNodes = [widget];
    current.querySelectorAll = () => [widget];
  }
  const siblings = kind === "range" ? [above, widget, below]
    : kind === "after" ? [above, current, widget, below] : [above, current, below];
  siblings.forEach((element, index) => {
    element.previousElementSibling = siblings[index - 1];
    element.nextElementSibling = siblings[index + 1];
  });
  // Exercise the far edge of multiline replacements and upward movement from the image end.
  const head = kind === "range" && forward ? from : to;
  view.state = state.update({ selection: EditorSelection.cursor(head, -1, undefined, 24) }).state;
  return { view, current, widget, block, from, to, blank };
}

for (const forward of [true, false]) {
  const direction = forward ? "down" : "up";
  for (const [kind, name, source] of [
    ["inline", "image-embed"], ["after", "external-embed webview-frame"], ["after", "cm-image-reveal-gap"],
    ["range", "cm-html-embed cm-embed-block", "<div><iframe></iframe></div>"],
    ["range", "cm-html-embed cm-embed-block", "<div>\n<iframe></iframe>\n</div>"],
    ["range", "internal-embed markdown-embed", "![[note]]"], ["range", "internal-embed pdf-embed", "![[file.pdf]]"],
    ["range", "internal-embed canvas-embed", "![[board.canvas]]"],
  ]) {
    test(`${direction} from ${name} ${source?.includes("\n") ? "multiline " : ""}stops on the outer blank`, () => {
      const { view, blank } = embedFixture(kind, forward, name, source);
      assert.equal(moveAcrossBlankLines(view, forward), true);
      assert.equal(view.state.selection.main.head, blank);
      assert.equal(view.state.selection.main.goalColumn, 24);
    });
  }

  test(`${direction} leaves native stops on the embed, inside its source and on the blank intact`, () => {
    for (const [kind, name] of [["inline", "image-embed"], ["after", "webview-frame"], ["range", "cm-html-embed"]]) {
      const { view, from, to, blank } = embedFixture(kind, forward, name);
      for (const pos of [from, to, blank, ...(kind === "after" ? [from + 2] : [])]) {
        view.moveVertically = () => EditorSelection.cursor(pos);
        assert.equal(moveAcrossBlankLines(view, forward), false, `${kind} at ${pos}`);
        assert.equal(view.transaction, undefined);
      }
    }
  });

  test(`${direction} into a replacement from a blank or text belongs to the host`, () => {
    for (const [kind, name] of [["inline", "image-embed"], ["after", "webview-frame"], ["range", "cm-html-embed"]]) {
      const { view, from, to } = embedFixture(kind, forward, name);
      const anchor = forward ? from - 1 : to + 1;
      view.posAtCoords = () => from;
      view.state = view.state.update({ selection: { anchor } }).state;
      assert.equal(moveAcrossBlankLines(view, forward), false, kind);
      assert.equal(view.transaction, undefined);
    }
    const { view } = fixture({ doc: "before\n![[note]]\nafter", line: forward ? 1 : 3, nativeLine: 2 });
    const note = view.state.doc.line(2);
    const lineBlockAt = view.lineBlockAt;
    view.lineBlockAt = pos => pos === note.from ? { type: BlockType.WidgetRange, from: note.from, to: note.to } : lineBlockAt(pos);
    assert.equal(moveAcrossBlankLines(view, forward), false);
  });

  test(`${direction} does not leave an interior wrapped row or skip an intervening widget`, () => {
    const { view, from, current } = embedFixture("after", forward, "webview-frame");
    const boundary = view.moveToLineBoundary;
    view.moveToLineBoundary = () => EditorSelection.cursor(from + 2);
    assert.equal(moveAcrossBlankLines(view, forward), false);
    view.moveToLineBoundary = boundary;
    if (forward) current.nextElementSibling.nextElementSibling = null;
    else current.previousElementSibling = null;
    assert.equal(moveAcrossBlankLines(view, forward), false);
  });
}

test("only one isolated embed may leave a replaced inline line", () => {
  const { view, current, widget } = embedFixture("inline", true, "image-embed");
  for (const nodes of [undefined, [widget, { nodeType: 3, textContent: "caption" }], [widget, widget],
    [widget, { nodeType: 1, tagName: "BUTTON", closest: () => null, matches: () => false }]]) {
    current.childNodes = nodes;
    assert.equal(moveAcrossBlankLines(view, true), false);
  }
  current.childNodes = [{ nodeType: 8 }, widget, { nodeType: 3, textContent: " " }];
  assert.equal(moveAcrossBlankLines(view, true), true);
});

test("unknown controls, non-media blocks and folds retain their own navigation", () => {
  for (const name of ["cm-embed-block", "cm-foldPlaceholder", "cm-callout cm-embed-block", "cm-table-widget cm-embed-block",
    "internal-embed callout", "internal-embed mermaid", "internal-embed block-language-dataviewjs",
    "internal-embed block-language-dataview", "internal-embed dataview-container", "interactive-control"]) {
    for (const kind of ["inline", "after", "range"]) {
      assert.equal(moveAcrossBlankLines(embedFixture(kind, true, name).view, true), false, `${kind}: ${name}`);
    }
  }
});

test("partial replacements, interior cursors and extra composite blocks yield", () => {
  const { view, block, from } = embedFixture("range", true, "cm-html-embed", "<div>\n<iframe></iframe>\n</div>");
  view.state = view.state.update({ selection: { anchor: from + 1 } }).state;
  assert.equal(moveAcrossBlankLines(view, true), false);
  block.from++;
  assert.equal(moveAcrossBlankLines(view, true), false);
  const after = embedFixture("after", true, "webview-frame");
  after.block.type.push(after.block.type[1]);
  assert.equal(moveAcrossBlankLines(after.view, true), false);
});

test("the target blank must remain visible and outside atomic ranges", () => {
  const { view, blank } = embedFixture("inline", true, "image-embed");
  const ranges = view.visibleRanges;
  view.visibleRanges = [ranges[0]];
  assert.equal(moveAcrossBlankLines(view, true), false);
  view.visibleRanges = ranges;
  view.state = EditorState.create({ doc: view.state.doc, selection: view.state.selection,
    extensions: EditorView.atomicRanges.of(() => ({ between: (_from, _to, visit) => visit(blank - 1, blank + 1) })) });
  assert.equal(moveAcrossBlankLines(view, true), false);
});

for (const forward of [true, false]) {
  test(`enter the nearest blank, ${forward ? "down" : "up"}`, () => {
    const { view } = fixture({ line: forward ? 1 : 5, nativeLine: forward ? 5 : 1 });
    assert.equal(moveAcrossBlankLines(view, forward), true);
    assert.equal(view.state.doc.lineAt(view.state.selection.main.head).number, forward ? 2 : 4);
    assert.equal(view.state.selection.main.goalColumn, 24);
    assert.equal(view.transaction.scrollIntoView, true);
    assert.equal(view.transaction.userEvent, "select");
    assert.equal(view.state.doc.toString(), "abc\n\n\n\nxyz");
  });

  test(`move one blank at a time, ${forward ? "down" : "up"}`, () => {
    const { view } = fixture({ line: 3, nativeLine: forward ? 5 : 1 });
    assert.equal(moveAcrossBlankLines(view, forward), true);
    assert.equal(view.state.doc.lineAt(view.state.selection.main.head).number, forward ? 4 : 2);
  });

  test(`Shift keeps the anchor, ${forward ? "down" : "up"}`, () => {
    const { view } = fixture({ line: 3, nativeLine: forward ? 5 : 1 });
    const anchor = view.state.doc.line(forward ? 1 : 5).from;
    const head = view.state.selection.main.head;
    view.state = view.state.update({ selection: EditorSelection.range(anchor, head) }).state;
    assert.equal(moveAcrossBlankLines(view, forward, true), true);
    assert.equal(view.state.selection.main.anchor, anchor);
    assert.equal(view.state.doc.lineAt(view.state.selection.main.head).number, forward ? 4 : 2);
    assert.equal(view.transaction.userEvent, "select.extend");
  });
}

test("native movement already reaching the adjacent blank is untouched", () => {
  const { view } = fixture({ nativeLine: 2 });
  assert.equal(moveAcrossBlankLines(view, true), false);
  assert.equal(view.transaction, undefined);
});

test("do not leave a wrapped paragraph before its last screen row", () => {
  const { view } = fixture();
  view.moveToLineBoundary = () => EditorSelection.cursor(1);
  assert.equal(moveAcrossBlankLines(view, true), false);
});

for (const assoc of [0, -1, 1]) {
  test(`boundary and vertical movement use the same caret side for association ${assoc}`, () => {
    const { view } = fixture({ line: 5, nativeLine: 1 });
    const head = view.state.doc.line(5).to;
    view.state = view.state.update({ selection: EditorSelection.create([EditorSelection.cursor(head, assoc)]) }).state;
    view.moveToLineBoundary = (cursor) => {
      assert.equal(cursor.assoc, assoc || -1);
      return EditorSelection.cursor(view.state.doc.line(5).from);
    };
    view.moveVertically = (cursor) => {
      assert.equal(cursor.assoc, assoc || -1);
      return EditorSelection.cursor(0, -1, undefined, 24);
    };
    assert.equal(moveAcrossBlankLines(view, false), true);
    assert.equal(view.state.doc.lineAt(view.state.selection.main.head).number, 4);
  });
}

test("leaving a blank retains the horizontal goal in the adjoining text", () => {
  const { view } = fixture({ line: 4, nativeLine: 5 });
  view.posAtCoords = ({ x, y }) => { assert.equal(x, 34); assert.equal(y, 28); return view.state.doc.line(5).from + 2; };
  assert.equal(moveAcrossBlankLines(view, true), true);
  assert.equal(view.state.selection.main.head, view.state.doc.line(5).from + 2);
  assert.equal(view.state.selection.main.goalColumn, 24);
});

test("ordinary nonempty selections retain native collapse behavior", () => {
  const { view } = fixture();
  view.state = view.state.update({ selection: { anchor: 0, head: 2 } }).state;
  assert.equal(moveAcrossBlankLines(view, true), false);
});

test("multiple cursors are left intact", () => {
  const { view } = fixture();
  view.state = EditorState.create({ doc: view.state.doc, extensions: EditorState.allowMultipleSelections.of(true), selection: EditorSelection.create([EditorSelection.cursor(0), EditorSelection.cursor(4)]) });
  assert.equal(moveAcrossBlankLines(view, true), false);
  assert.equal(view.state.selection.ranges.length, 2);
});

for (const property of ["composing", "compositionStarted"]) {
  test(`yield during ${property}`, () => {
    const { view } = fixture();
    view[property] = true;
    assert.equal(moveAcrossBlankLines(view, true), false);
  });
}

for (const classes of [[], ["refined-layout-enabled"], ["rl-edit-body"]]) {
  test(`inactive module/root yields: ${classes.join(",") || "none"}`, () => {
    assert.equal(moveAcrossBlankLines(fixture({ classes }).view, true), false);
  });
}

for (const middle of [" ", "\t", ">", "content"]) {
  test(`not a genuinely empty line: ${JSON.stringify(middle)}`, () => {
    assert.equal(moveAcrossBlankLines(fixture({ doc: `abc\n${middle}\nxyz`, nativeLine: 3 }).view, true), false);
  });
}

test("folded or replaced line is not entered", () => {
  const { view } = fixture();
  view.lineBlockAt = () => ({ type: BlockType.WidgetRange, from: 0, to: view.state.doc.length });
  assert.equal(moveAcrossBlankLines(view, true), false);
});

test("unrendered lines are not treated as measurable text", () => {
  const { view } = fixture();
  view.visibleRanges = [{ from: 0, to: 3 }];
  assert.equal(moveAcrossBlankLines(view, true), false);
});

test("no movement into an atomic range", () => {
  const { view } = fixture();
  view.state = EditorState.create({ doc: view.state.doc, extensions: EditorView.atomicRanges.of(() => ({ between: (_from, _to, f) => f(3, 7) })) });
  assert.equal(moveAcrossBlankLines(view, true), false);
});

for (const forward of [true, false]) {
  test(`document boundary yields ${forward}`, () => {
    const { view } = fixture({ doc: "\n\n", line: forward ? 3 : 1, nativeLine: forward ? 3 : 1 });
    assert.equal(moveAcrossBlankLines(view, forward), false);
  });
}

test("all-empty document still advances logically", () => {
  const { view } = fixture({ doc: "\n\n\n", line: 1, nativeLine: 4 });
  assert.equal(moveAcrossBlankLines(view, true), true);
  assert.equal(view.state.selection.main.head, 1);
});

test("unfocused and read-only editors keep native navigation", () => {
  const { view } = fixture();
  view.hasFocus = false;
  assert.equal(moveAcrossBlankLines(view, true), false);
  view.hasFocus = true;
  view.state = EditorState.create({ doc: view.state.doc, extensions: EditorState.readOnly.of(true) });
  assert.equal(moveAcrossBlankLines(view, true), false);
});

test("normal-height and hidden empty lines are not corrected", () => {
  const { view } = fixture();
  view.dom.ownerDocument.defaultView.getComputedStyle = () => ({ lineHeight: "27px", fontSize: "16px", visibility: "visible" });
  assert.equal(moveAcrossBlankLines(view, true), false);
  view.dom.ownerDocument.defaultView.getComputedStyle = () => ({ lineHeight: "2px", fontSize: "16px", visibility: "hidden" });
  assert.equal(moveAcrossBlankLines(view, true), false);
});

test("inline content widgets and unknown DOM mapping yield to the host", () => {
  const { view, elements } = fixture();
  elements.get(0).querySelectorAll = () => [{ closest: () => null, matches: () => false, tagName: "BUTTON" }];
  assert.equal(moveAcrossBlankLines(view, true), false);
  elements.get(0).querySelectorAll = () => [];
  view.posAtDOM = () => -1;
  assert.equal(moveAcrossBlankLines(view, true), false);
});

for (const kind of ["fold", "buffer", "empty-marker"]) {
  test(`${kind} decorations do not exclude ordinary source lines`, () => {
    const { view, elements } = fixture({ line: 5, nativeLine: 1 });
    elements.get(view.state.doc.line(5).from).querySelectorAll = () => [{
      closest: () => kind === "fold" ? {} : null,
      matches: () => kind === "buffer",
      tagName: "SPAN", childNodes: [], getBoundingClientRect: () => ({ width: 0 }),
    }];
    assert.equal(moveAcrossBlankLines(view, false), true);
    assert.equal(view.state.doc.lineAt(view.state.selection.main.head).number, 4);
  });
}

test("a real inline widget remains excluded alongside harmless decorations", () => {
  const { view, elements } = fixture();
  elements.get(0).querySelectorAll = () => [
    { closest: () => ({}), matches: () => false },
    { closest: () => null, matches: () => false, tagName: "SPAN", childNodes: [], getBoundingClientRect: () => ({ width: 20 }) },
  ];
  assert.equal(moveAcrossBlankLines(view, true), false);
});

test("unavailable target coordinates do not consume the key", () => {
  const { view } = fixture({ line: 4, nativeLine: 5 });
  view.coordsAtPos = () => null;
  assert.equal(moveAcrossBlankLines(view, true), false);
});

test("Vim mode retains ownership of key handling", () => {
  const { view } = fixture();
  view.dom.classList.contains = (name) => name === "cm-vimMode";
  assert.equal(moveAcrossBlankLines(view, true), false);
});

test("lifecycle measures live editors and forgets destroyed editors", () => {
  const navigation = createBlankLineNavigation();
  const lifecycle = navigation.extension[0];
  let measurements = 0;
  const value = lifecycle.create({ requestMeasure: () => { measurements++; } });
  assert.equal(measurements, 1);
  navigation.requestMeasure();
  assert.equal(measurements, 2);
  value.destroy();
  navigation.requestMeasure();
  assert.equal(measurements, 2);
});
