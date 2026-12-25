/* global document, window, requestAnimationFrame */
import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright-core";

const root = fileURLToPath(new URL("../../", import.meta.url));
const bundle = await build({
  stdin: {
    contents: `export * from "./src/image-layout";
      export { Decoration, EditorView } from "@codemirror/view";
      export { editorLivePreviewField, mode } from "obsidian";`,
    resolveDir: root,
  },
  plugins: [{
    name: "editor-host",
    setup(builder) {
      builder.onResolve({ filter: /^obsidian$/ }, () => ({ path: "obsidian", namespace: "host" }));
      builder.onLoad({ filter: /.*/, namespace: "host" }, () => ({ resolveDir: root, contents: `
        import { StateEffect, StateField } from "@codemirror/state";
        export const mode = StateEffect.define();
        export const editorLivePreviewField = StateField.define({
          create: () => true,
          update: (value, tr) => tr.effects.find(effect => effect.is(mode))?.value ?? value,
        });` }));
    },
  }],
  bundle: true, format: "iife", globalName: "layout", target: "es2021", write: false,
});

let browser;
before(async () => {
  browser = await chromium.launch({
    timeout: 30_000,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : { channel: process.env.PLAYWRIGHT_CHANNEL || (process.platform === "win32" ? "msedge" : "chrome") }),
  });
});
after(() => browser?.close());

async function fixture(t, html = "") {
  const page = await browser.newPage();
  t.after(() => page.close());
  await page.setContent(html);
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  return page;
}

test("only complete image expressions qualify; table width escapes and Markdown delimiters survive", async t => {
  const page = await fixture(t);
  const cases = {
    standalone: [
      ..."png jpg jpeg jfif gif webp svg bmp avif ico tif tiff heic heif".split(" ").map(ext => `![[a.${ext}]]`),
      "   ![[folder/My diagram.PNG|200]]  ", "![[diagram.png\\|200]]", "![[a.svg#light-bg|24]]",
      "![图标|24](https://example.org/icon?id=1)", "![a [b] c](File:Foo_(bar).png)",
      '![a\\]b](<my file.png> "A title")', "![](file\\(1\\).png 'title')", "![](url (title))",
      "![alt][ref]", "![alt][]", '<img alt="a > b" src="path.jpg" />', "<IMG SRC='photo'>", "<img src=a.png>",
    ],
    quote: ["> ![[a.png]]", ">> ![a](url)"],
    list: [
      "> - [x] ![[a.png]]", "* ![[a.png]]", "+ ![[a.png]]",
      "1. ![[a.png]]", "2) [ ] ![[a.png]]", "    - ![[a.png]]", "\t- ![[a.png]]",
    ],
    none: [
      "", "![[ ]]", "![[|24]]", ..."md pdf canvas base mp3 wav ogg m4a flac mp4 webm mov mkv xyz".split(" ").map(ext => `![[a.${ext}]]`),
      "![[Note]]", "![[Note|a.png]]", "![[a.png]] ![[b.png]]", "![[a.png]]text.png]]", "![a](1.png)![b](2.png)",
      "文字 ![[a.png]]", "![alt](a) caption", "[![alt](img)](link)", "**![[a.png]]**", "`![[a.png]]`",
      "    ![[a.png]]", "\t![[a.png]]", "- caption ![[a.png]]", "> ![[a.png]] ![[b.png]]",
      "![]()", "![](<>)", "![broken](a(b)", "![alt](a junk)", "![a][ref] more", "![[a.png]]\n![[b.png]]",
      '<img alt="src=x">', '<img data-src="x">', '<img src="">', "<img src=a><img src=b>", "text<img src=x>",
    ],
  };
  for (const [kind, lines] of Object.entries(cases)) {
    const actual = await page.evaluate(lines => lines.map(line => [window.layout.isStandaloneImageMarkdownLine(line),
      window.layout.classifyImageMarkdownLine(line)]), lines);
    lines.forEach((line, i) => assert.deepEqual(actual[i], [kind === "standalone", kind], JSON.stringify(line)));
  }
});

test("visual lines accept one image each; tight items ignore controls and nested lists only", async t => {
  const page = await fixture(t);
  const cases = [
    ["p", " <img src=a><!--note--><br> <span class=image-embed><img src=b><span>actions</span></span>", true],
    ["p", "<img src=a> <img src=b>", false], ["p", "<img src=a><br>caption", false],
    ["p", "<a><img src=a></a>", false], ["p", "<strong>label</strong><img src=a>", false],
    ["p", "<code></code><img src=a>", false], ["p", "<span></span><img src=a>", false], ["p", "<br>", false],
    ["li", "<span class=list-bullet></span><span class=list-collapse-indicator></span><input class=task-list-item-checkbox><img src=a><ul><li>child</li></ul>", true],
    ["li", "<img src=a><ol><li><img src=b></li></ol>", true], ["li", "text<img src=a><ul></ul>", false],
    ["li", "<ul><li><img src=a></li></ul>", false], ["p", "<img src=a><ol></ol>", false],
    ["td", "<img src=a><br><img src=b>", true], ["td", "<img src=a>text", false], ["th", "<img src=a>", true],
  ];
  const result = await page.evaluate(cases => cases.map(([tag, html]) => {
    const container = document.createElement(tag);
    container.innerHTML = html;
    return window.layout.isStandaloneImageContainer(container);
  }), cases);
  cases.forEach(([tag, html, expected], i) => assert.equal(result[i], expected, `${tag}: ${html}`));
});

test("inline detection reads the nearest container immediately, including loose lists and cell editors", async t => {
  const page = await fixture(t, `
    <ul><li>outer<p><img id="loose" src=a></p></li></ul>
    <div class="cm-line"><div class="callout-content"><p><img src=b></p></div></div>
    <table class="cm-table-widget"><tr><td>caption<img id="cell" src=c></td>
      <td>outer<div class="cm-line" data-rl-standalone-context-image><img src=d></div></td></tr></table>
    <div class="cm-content"><div class="cm-line" data-rl-standalone-image><img src=e></div>
      <div class="cm-line"><img id="inline" src=f></div><div class="image-embed"><img src=g></div>
      <img src=h contenteditable=false></div>
    <div class="callout-content"><span class="image-embed"><img src=i></span></div>
    <div class="lightbox"><p>text<img src=j></p></div>`);
  const result = await page.evaluate(() => {
    const inline = () => [...document.images].filter(window.layout.isInlineNoteImage).map(img => img.id);
    const before = inline();
    document.querySelector("#loose").before("text");
    document.querySelector("#cell").previousSibling.remove();
    return [before, inline()];
  });
  assert.deepEqual(result, [["cell", "inline"], ["loose", "inline"]]);
});

test("only the rendered layer of an all-image cell qualifies, regardless of the line-break switch", async t => {
  const page = await fixture(t, `<div class="markdown-preview-view markdown-rendered"><div class="markdown-preview-section">
    <blockquote><table><tr><th id="header"><img src=a></th>
      <td id="photo"><span class="internal-embed media-embed image-embed is-loaded" src="photo.png"><img src="app://photo.png"></span></td>
      <td id="stack"><img src=b> <!-- gap --> <br><img src=c><br><span class="rl-table-blank-line"><br></span><img src=c></td><td>caption<img src=d></td>
      <td>title<br><img src=e><br>end</td><td><img src=f> <img src=g></td>
      <td>caption<p><img src=h></p><ul><li>item<br><img src=i><br>end</li></ul></td>
      <td><iframe></iframe><img src=j></td></tr></table></blockquote>
    <div class="canvas-node"><table><tr><td><img src=k></td></tr></table></div></div></div>
    <div class="markdown-source-view mod-cm6"><div class="cm-content"><table class="cm-table-widget"><tr>
      <th><div class="table-cell-wrapper" id="online"><img src=l></div></th>
      <td><div class="table-cell-wrapper" id="local"><span class="internal-embed media-embed image-embed is-loaded"><img src=m></span></div></td>
      <td><div class="table-cell-wrapper">text<br><img src=n></div></td>
      <td><div class="table-cell-wrapper"><img src=o><img src=p></div></td>
      <td><div class="table-cell-wrapper"><div class="cm-editor"><img src=q></div></div></td>
    </tr></table></div><div class="cm-callout"><div class="callout-content"><table><tr><td id="card"><img src=r></td></tr></table></div></div></div>`);
  const result = await page.evaluate(() => {
    const { ImageLayoutClassifier, isStandaloneImageContainer, isInlineNoteImage } = window.layout;
    const settings = { edit: { embeds: { lineBreakImagesEnabled: true } }, read: { embeds: { lineBreakImagesEnabled: true } } };
    const classifier = new ImageLayoutClassifier(undefined, () => settings);
    const markers = () => [...document.querySelectorAll("[data-rl-standalone-table-image]")].map(el => el.id);
    classifier.start();
    const before = markers();
    settings.read.embeds.lineBreakImagesEnabled = settings.edit.embeds.lineBreakImagesEnabled = false;
    classifier.refresh();
    const after = markers();
    const inline = [...document.querySelectorAll("table:not(.canvas-node table) img")].filter(isInlineNoteImage).map(el => el.getAttribute("src"));
    const layers = [...document.querySelectorAll(".table-cell-wrapper")].map(el => [isStandaloneImageContainer(el), isStandaloneImageContainer(el.parentElement)]);
    const leaked = document.querySelector("table :is([data-rl-standalone-image], [data-rl-standalone-line-image], [data-rl-standalone-image-break])");
    classifier.detachDocument(document);
    const detached = markers();
    classifier.start();
    const restored = markers();
    classifier.stop();
    return { before, after, inline, layers, leaked: !!leaked, detached, restored, stopped: markers() };
  });
  const pure = ["header", "photo", "stack", "online", "local", "card"];
  assert.deepEqual(result, { before: pure, after: pure, restored: pure, detached: [], stopped: [], leaked: false,
    inline: ["d", "e", "f", "g", "h", "i", "j", "n", "o", "p", "q"],
    layers: [[true, true], [true, true], [false, false], [false, false], [false, false]] });
});

test("cell markers follow edits, layer changes and late image loading without marking the active editor", async t => {
  const page = await fixture(t, `<div class="markdown-source-view mod-cm6"><div class="cm-content"><table><tr>
    <td id="cell"><div id="rendered" class="table-cell-wrapper"><img src=a></div></td><th id="direct"><img src=b></th>
    </tr></table></div></div>`);
  const result = await page.evaluate(async () => {
    const { ImageLayoutClassifier, isStandaloneImageContainer, isInlineNoteImage } = window.layout;
    const classifier = new ImageLayoutClassifier();
    classifier.start();
    const cell = document.getElementById("cell"), rendered = document.getElementById("rendered"), direct = document.getElementById("direct");
    const img = rendered.firstElementChild;
    const snapshots = [];
    const record = async () => {
      await Promise.resolve();
      snapshots.push([[...document.querySelectorAll("[data-rl-standalone-table-image]")].map(el => el.id),
        isStandaloneImageContainer(cell), isInlineNoteImage(img)]);
    };
    const text = document.createTextNode("text");
    rendered.prepend(text, document.createElement("br"));
    direct.append("caption");
    await record();
    text.data = " ";
    direct.lastChild.remove();
    await record();
    text.data = "heading";
    await record();
    text.remove();
    rendered.style.display = "none";
    const active = cell.appendChild(document.createElement("div"));
    active.className = "table-cell-wrapper";
    active.dataset.ignoreSwipe = "true";
    active.innerHTML = '<div class="cm-editor"><div class="cm-line">text<img src=c></div></div>';
    await record();
    const editor = [isStandaloneImageContainer(active), isInlineNoteImage(active.querySelector("img"))];
    active.remove();
    rendered.style.display = "";
    img.removeAttribute("src");
    await record();
    img.src = "next";
    await record();
    rendered.classList.remove("table-cell-wrapper");
    await record();
    rendered.classList.add("table-cell-wrapper");
    await record();
    classifier.stop();
    return { snapshots, editor };
  });
  const pure = [["rendered", "direct"], true, false], mixed = [["direct"], false, true];
  assert.deepEqual(result.editor, [false, true]);
  assert.deepEqual(result.snapshots, [[[], false, true], pure, mixed, pure, mixed, pure, mixed, pure]);
});

test("row and column hover handles preserve pure photos beside rendered and active cell layers", async t => {
  const page = await fixture(t, `<div class="markdown-source-view mod-cm6"><div class="cm-content"><table><tr>
    <td><div class="table-cell-wrapper"><img src=a></div></td>
    <th><div class="table-cell-wrapper" style="display:none"><img src=b></div>
      <div class="table-cell-wrapper" data-ignore-swipe="true"><div class="cm-editor"></div></div></th>
  </tr></table></div></div>`);
  const states = await page.evaluate(async () => {
    const { ImageLayoutClassifier, isStandaloneImageContainer, isInlineNoteImage } = window.layout;
    const classifier = new ImageLayoutClassifier();
    classifier.start();
    const cells = [...document.querySelectorAll("td, th")];
    const states = [];
    for (const name of ["table-row-drag-handle", "table-col-drag-handle", "other", null]) {
      for (const cell of cells) {
        cell.querySelector(":scope > div:has(svg)")?.remove();
        if (name) cell.insertAdjacentHTML("beforeend", `<div class="${name}" data-ignore-swipe="true"><svg></svg></div>`);
      }
      await Promise.resolve();
      states.push(cells.map(cell => [cell.firstElementChild.hasAttribute("data-rl-standalone-table-image"),
        isStandaloneImageContainer(cell), isInlineNoteImage(cell.querySelector("img"))]));
    }
    classifier.stop();
    return states;
  });
  const pure = [true, true, false], mixed = [false, false, true];
  assert.deepEqual(states, [[pure, pure], [pure, pure], [mixed, mixed], [pure, pure]]);
});

test("CM6 table cells classify the entire document including captions outside the viewport", async t => {
  const page = await fixture(t, `<style>.cm-editor{height:100px}</style><div class="markdown-source-view mod-cm6 is-live-preview">
    <table class="cm-table-widget"><tr><td><div class="table-cell-wrapper" style="display:none"><img src=a></div>
    <div class="table-cell-wrapper" data-ignore-swipe="true"></div></td></tr></table></div>`);
  const result = await page.evaluate(() => {
    const { EditorView, createImageLayoutExtension, isInlineNoteImage } = window.layout;
    const settings = { edit: { embeds: { lineBreakImagesEnabled: true } } };
    const extension = createImageLayoutExtension(() => settings);
    const photo = "![[local.png\\|250]]", other = "![online](https://example.org/image.jpg)";
    const view = new EditorView({ parent: document.querySelector("[data-ignore-swipe]"), doc: photo, extensions: [extension.extension] });
    const states = [];
    function replace(doc) {
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: doc } });
      const lines = [...view.contentDOM.querySelectorAll(".cm-line")];
      const marked = lines.filter(el => el.hasAttribute("data-rl-standalone-context-image")).map(el => el.textContent);
      const row = lines.find(el => el.textContent.includes("local.png")).cloneNode(false);
      states.push([marked, isInlineNoteImage(row.appendChild(document.createElement("img")))]);
    }
    for (const enabled of [true, false]) {
      settings.edit.embeds.lineBreakImagesEnabled = enabled;
      extension.refresh();
      replace(`${photo}\n \n${other}`);
      replace(`text\n${photo}`);
      replace(`${photo}\n\n${other}\ncaption`);
      replace(`${photo} ${other}`);
      replace(`${photo}\n- ${other}`);
      replace(`${photo}\n${"\n".repeat(500)}offscreen caption`);
      replace(photo);
    }
    view.destroy();
    return { states, photo, other };
  });
  const mixed = [[], true];
  const sequence = [[[result.photo, result.other], false], mixed, mixed, mixed, mixed, mixed, [[result.photo], false]];
  assert.deepEqual(result.states, [...sequence, ...sequence]);
});

test("detached CM6 views classify on insertion and follow moves between table, Canvas and body without edits", async t => {
  const page = await fixture(t, `<div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content">
    <table><tr><td></td><td></td></tr></table><div class="canvas-node"></div><div id="body"></div>
  </div></div>`);
  const runs = await page.evaluate(async () => {
    const { EditorView, createImageLayoutExtension, ImageLayoutClassifier, isInlineNoteImage } = window.layout;
    const results = [];
    for (const enabled of [true, false]) {
      const settings = { edit: { embeds: { lineBreakImagesEnabled: enabled } } };
      const plugin = createImageLayoutExtension(() => settings);
      const layout = new ImageLayoutClassifier(undefined, () => settings, plugin.refresh);
      layout.start();
      const image = "![ink](https://example.org/ink.png#invert)";
      const editors = [image, `${image}\ncaption`, image].map(doc => {
        const layer = document.createElement("div");
        layer.className = "table-cell-wrapper";
        layer.innerHTML = '<div class="cm-s-obsidian mod-cm6 node-insert-event is-live-preview"></div>';
        const view = new EditorView({ parent: layer.firstElementChild, doc, extensions: [plugin.extension] });
        return { layer, view };
      });
      const markers = () => editors.map(({ view }) => view.contentDOM.querySelector(".cm-line").getAttributeNames()
        .filter(name => name.startsWith("data-rl-standalone-")));
      const snapshots = [markers()];
      // Let the one-shot frame elapse first: the later insertion must work without a CM transaction from the host.
      await new Promise(resolve => requestAnimationFrame(resolve));
      const [pure, mixed, excluded] = editors;
      const [first, second] = document.querySelectorAll("td");
      const canvas = document.querySelector(".canvas-node"), body = document.querySelector("#body");
      first.append(pure.layer);
      second.append(mixed.layer);
      canvas.append(excluded.layer);
      await Promise.resolve();
      snapshots.push(markers());
      body.append(pure.layer, mixed.layer);
      plugin.refresh();
      snapshots.push(markers());
      first.append(pure.layer);
      // Even before observers run, stale body/list/quote decorations cannot opt a cell into a backdrop.
      const line = pure.view.contentDOM.querySelector(".cm-line").cloneNode(false);
      first.append(line);
      const img = line.appendChild(document.createElement("img"));
      const stale = ["image", "list-image", "quote-image", "context-image"].map(name => {
        const attr = `data-rl-standalone-${name}`;
        line.setAttribute(attr, "");
        const inline = isInlineNoteImage(img);
        line.removeAttribute(attr);
        return inline;
      });
      line.remove();
      pure.view.dispatch({ selection: { anchor: 1 } });
      mixed.layer.remove();
      canvas.classList.remove("canvas-node");
      await Promise.resolve();
      snapshots.push(markers());
      canvas.classList.add("canvas-node");
      second.append(mixed.layer);
      settings.edit.embeds.lineBreakImagesEnabled = !enabled;
      plugin.refresh();
      snapshots.push(markers());
      layout.stop();
      for (const { view, layer } of editors) { view.destroy(); layer.remove(); }
      results.push({ snapshots, stale });
    }
    return results;
  });
  const body = ["data-rl-standalone-image"], cell = ["data-rl-standalone-context-image"];
  for (const [index, { snapshots, stale }] of runs.entries()) {
    assert.deepEqual(snapshots, [[[], [], []], [cell, [], []], [body, index === 0 ? body : [], []], [cell, [], body], [cell, [], []]]);
    assert.deepEqual(stale, [true, true, true, false]);
  }
});

test("a cell mounted before the classifier starts is classified on the first frame", async t => {
  const page = await fixture(t, '<table><tr><td></td></tr></table>');
  const result = await page.evaluate(async () => {
    const { EditorView, createImageLayoutExtension } = window.layout;
    const plugin = createImageLayoutExtension();
    const parent = document.createElement("div");
    const view = new EditorView({ parent, doc: "![[photo.png]]", extensions: [plugin.extension] });
    const cell = document.querySelector("td");
    cell.append(parent);
    await new Promise(resolve => requestAnimationFrame(resolve));
    const marked = !!cell.querySelector(".cm-line[data-rl-standalone-context-image]");
    view.destroy();
    return marked;
  });
  assert.equal(result, true);
});

test("CM6 preserves independent rows on cursor movement, reacts to edits and honors explicit mode changes", async t => {
  const page = await fixture(t, '<div class="markdown-source-view is-live-preview"></div>');
  const states = await page.evaluate(() => {
    const { EditorView, createImageLayoutExtension, editorLivePreviewField, mode } = window.layout;
    const view = new EditorView({ parent: document.querySelector("div"), doc: "![[a.png]]\n![[b.png]]",
      extensions: [editorLivePreviewField, createImageLayoutExtension()] });
    const rows = () => [...view.contentDOM.children].map(el => el.hasAttribute("data-rl-standalone-image"));
    const states = [rows()];
    for (const change of [
      { selection: { anchor: 3 } }, { changes: { from: 0, insert: "text " } }, { changes: { from: 0, to: 5 } },
      { effects: mode.of(false) }, { effects: mode.of(true) }, { changes: { from: 10, to: 11, insert: " " } },
    ]) {
      view.dispatch(change);
      states.push(rows());
    }
    view.destroy();
    return states;
  });
  assert.deepEqual(states, [[true, true], [true, true], [false, true], [true, true], [false, false], [true, true], [false]]);
});

test("CM6 without the host field falls back to the source class; code, excluded views and tables stay isolated", async t => {
  const page = await fixture(t);
  const result = await page.evaluate(() => {
    const { EditorView, createImageLayoutExtension } = window.layout;
    function classify(classes, doc) {
      const parent = document.body.appendChild(document.createElement("div"));
      parent.className = `markdown-source-view ${classes}`;
      const view = new EditorView({ parent, doc, extensions: [createImageLayoutExtension()] });
      const rows = () => [...view.contentDOM.querySelectorAll(".cm-line")].map(el =>
        Number(el.hasAttribute("data-rl-standalone-image")) + 2 * Number(el.hasAttribute("data-rl-standalone-context-image"))
        + 4 * Number(el.hasAttribute("data-rl-standalone-list-image")) + 8 * Number(el.hasAttribute("data-rl-standalone-quote-image")));
      const initial = rows();
      parent.classList.toggle("is-live-preview");
      view.dispatch({ selection: { anchor: 1 } });
      const changed = rows();
      view.destroy();
      return [initial, changed];
    }
    const image = "![[diagram.png\\|200]]";
    return [classify("", image), classify("is-live-preview cm-table-widget", image),
      classify("is-live-preview canvas-node", image), classify("is-live-preview markdown-embed", image),
      classify("is-live-preview markdown-embed-content cm-table-widget", image), classify("is-live-preview", [
        "```md", image, "```", "~~~~", "~~~", image, "~~~~", image, `    - ${image}`, `\t- ${image}`,
        `    ${image}`, `\t${image}`, `> ${image}`, "![a](a) ![b](b)",
      ].join("\n"))[0]];
  });
  assert.deepEqual(result, [[[0], [1]], [[2], [0]], [[0], [0]], [[0], [0]], [[0], [0]], [0, 0, 0, 0, 0, 0, 0, 1, 4, 4, 0, 0, 8, 0]]);
});

test("a tab-indented photo after a list paragraph stays left-aligned without promoting indented code", async t => {
  const page = await fixture(t, '<div class="markdown-source-view is-live-preview"></div>');
  const rows = await page.evaluate(() => {
    const { EditorView, createImageLayoutExtension } = window.layout;
    const view = new EditorView({ parent: document.querySelector("div"),
      doc: "- item\n\n\t![photo|340](photo.jpg)\n\nbody\n\n\t![code](photo.jpg)",
      extensions: [createImageLayoutExtension().extension] });
    const markers = Array.from(view.contentDOM.children, (line, i) => [i + 1,
      line.hasAttribute("data-rl-standalone-list-image"), line.hasAttribute("data-rl-standalone-image")]);
    view.destroy();
    return markers.filter(([, list, body]) => list || body);
  });
  assert.deepEqual(rows, [[3, true, false]]);
});

test("refresh updates every open view and respects paragraph, quote, list and table boundaries", async t => {
  const page = await fixture(t);
  const cases = [
    ["caption\n@", "body", null], ["@\ncaption", "body", null], ["caption\n\n@", "body", "body"],
    ["> text\n> @", "quote", null], ["> @\n> text", "quote", null], ["> text\n>\n> @", "quote", "quote"],
    ["> text\n>> @", "quote", "quote"], ["> [!note] Title\n> @", "quote", "quote"],
    ["- text\n  @", "list", null], ["- text\n\t@", "list", null], ["- text\n\n  @", "list", "list"],
    ["- text\n\n    @", "list", "list"], ["- text\n\n\t@", "list", "list"], ["- @\n  text", "list", null],
    ["- text\n- @\n- next", "list", "list"], ["> - [x] @", "list", "list"], ["1. @", "list", "list"],
    ["- outer\n  - inner\n\n    @", "list", "list"], ["- item\n\nbody\n\n    @", null, null],
    ["> ~~~\n> @\n> ~~~", null, null], ["- item\n  ```md\n  @\n  ```", null, null],
    ["@", "context", "context"],
    ...["# Title", "---", "***", "___", "| a | b |", "```\n```", "![other](a.jpg)"].map(s => [`${s}\n@`, "body", "body"]),
  ];
  const result = await page.evaluate(cases => {
    const { EditorView, createImageLayoutExtension, isInlineNoteImage } = window.layout;
    const settings = { edit: { embeds: { lineBreakImagesEnabled: true } } };
    const plugin = createImageLayoutExtension(() => settings);
    const views = cases.map(([source, kind]) => {
      const parent = document.body.appendChild(document.createElement("div"));
      parent.className = "markdown-source-view is-live-preview" + (kind === "context" ? " cm-table-widget" : "");
      return new EditorView({ parent, doc: source.replace("@", "![[photo.jpg|340]]"), extensions: [plugin.extension] });
    });
    const row = view => [...view.contentDOM.children].find(el => el.textContent.includes("photo.jpg"));
    const snapshot = () => views.map(view => row(view).getAttributeNames().filter(name => name.startsWith("data-rl-standalone-")));
    const states = [snapshot()];
    for (const value of [false, true]) {
      settings.edit.embeds.lineBreakImagesEnabled = value;
      plugin.refresh();
      states.push(snapshot());
    }
    const cell = row(views[cases.findIndex(([, kind]) => kind === "context")]).cloneNode(false);
    const inline = isInlineNoteImage(cell.appendChild(document.createElement("img")));
    views.forEach(view => view.destroy());
    return { states, inline };
  }, cases);
  assert.equal(result.inline, false);
  const attr = kind => kind ? [`data-rl-standalone-${kind === "body" ? "" : kind + "-"}image`] : [];
  cases.forEach(([source, on, off], i) => assert.deepEqual(result.states.map(rows => rows[i]),
    [attr(on), attr(off), attr(on)], source));
});

test("folded source retains fence and list context; the next offscreen line can veto a photo", async t => {
  const page = await fixture(t, '<style>.cm-editor {height:120px}</style><div class="markdown-source-view is-live-preview"></div>');
  const folded = await page.evaluate(() => {
    const { Decoration, EditorView, createImageLayoutExtension } = window.layout;
    const doc = "start\n\n```md\nhidden\n![[code.jpg]]\n```\n\n- item\n\n\t![[list.jpg]]";
    const ranges = [Decoration.replace({ block: true }).range(doc.indexOf("\n") + 1, doc.indexOf("hidden") + 6),
      Decoration.replace({ block: true }).range(doc.indexOf("```\n\n-") + 4, doc.indexOf("item") + 4)];
    const view = new EditorView({ parent: document.querySelector("div"), doc,
      extensions: [EditorView.decorations.of(Decoration.set(ranges)), createImageLayoutExtension().extension] });
    const result = [...view.contentDOM.querySelectorAll(".cm-line")].filter(el => el.textContent.includes("jpg"))
      .map(el => [el.textContent.trim(), el.hasAttribute("data-rl-standalone-image"), el.hasAttribute("data-rl-standalone-list-image")]);
    view.destroy();
    return result;
  });
  assert.deepEqual(folded, [["![[code.jpg]]", false, false], ["![[list.jpg]]", false, true]]);
  const edge = await page.evaluate(async () => {
    const { EditorView, createImageLayoutExtension } = window.layout;
    const settings = { edit: { embeds: { lineBreakImagesEnabled: false } } };
    const view = new EditorView({ parent: document.querySelector("div"), doc: Array(500).fill("![[edge.jpg]]").join("\n"),
      extensions: [createImageLayoutExtension(() => settings).extension] });
    await new Promise(resolve => requestAnimationFrame(resolve));
    const end = view.visibleRanges.at(-1).to;
    const last = view.state.doc.lineAt(end);
    const next = view.state.doc.line(last.number + 1);
    const marked = () => view.contentDOM.querySelectorAll(".cm-line")[last.number - 1].hasAttribute("data-rl-standalone-image");
    const result = [next.from > end, marked()];
    view.dispatch({ changes: { from: next.from, to: next.to, insert: "plain caption" } });
    result.push(marked());
    view.dispatch({ changes: { from: next.from, to: view.state.doc.line(next.number).to, insert: "![[edge.jpg]]" } });
    result.push(marked());
    view.destroy();
    return result;
  });
  assert.deepEqual(edge, [true, true, false, true]);
});

test("visual-line photos honor mode switches and only consume the first redundant following break", async t => {
  const page = await fixture(t, `<div class="markdown-preview-view markdown-rendered"><div class="markdown-preview-section">
    <div class="el-p"><p>title<br id="before"><img id="bare" src=a> <!-- gap --> <br id="after">end</p>
    <p>strict <img src=b></p><p>mixed<br><img src=c> caption<br><img src=d><img src=e></p></div>
    <blockquote><p>title<br><span class="image-embed" id="wrapped"><img src=f></span><br id="one"><br id="two">end</p></blockquote>
    <div class="callout"><div class="callout-content"><p>title<br><img id="read-card" src=g><br id="tail"></p></div></div>
    <ul><li><i class="list-bullet"></i>text<br><img id="tight" src=h><ul><li id="nested"><img src=i></li></ul></li>
    <li><p>text<br><img id="loose" src=j></p></li><li id="pure"><input class="task-list-item-checkbox"><img src=k></li></ul>
    <table><tr><td><p><img src=l></p></td><th><p>text<br><img src=m><br>end</p></th><td><img src=n></td></tr></table>
    <div class="cm-table-widget"><p>text<br><img src=o></p></div>
    </div></div>
    <div class="markdown-source-view mod-cm6"><div class="cm-callout"><div class="callout-content">
    <p>title<br><img id="edit-card" src=p><br id="edit-break">end</p></div></div></div>`);
  const result = await page.evaluate(async () => {
    const { ImageLayoutClassifier, isInlineNoteImage } = window.layout;
    const settings = { edit: { embeds: { lineBreakImagesEnabled: true } }, read: { embeds: { lineBreakImagesEnabled: true } } };
    const classifier = new ImageLayoutClassifier(undefined, () => settings);
    classifier.start();
    const ids = selector => [...document.querySelectorAll(selector)].map(el => el.id);
    const state = () => [ids("[data-rl-standalone-line-image]"), ids("[data-rl-standalone-image-break]")];
    const pure = ids("[data-rl-standalone-image]");
    const states = [state()];
    const bare = document.getElementById("bare");
    const wrapped = document.querySelector("#wrapped img");
    const inline = [isInlineNoteImage(bare), isInlineNoteImage(wrapped)];
    const caption = bare.ownerDocument.createTextNode("caption");
    bare.after(caption);
    await Promise.resolve();
    states.push(state());
    caption.remove();
    await Promise.resolve();
    states.push(state());
    settings.read.embeds.lineBreakImagesEnabled = false;
    classifier.refresh();
    states.push(state());
    inline.push(isInlineNoteImage(bare), isInlineNoteImage(wrapped));
    settings.edit.embeds.lineBreakImagesEnabled = false;
    classifier.refresh();
    states.push(state());
    settings.read.embeds.lineBreakImagesEnabled = settings.edit.embeds.lineBreakImagesEnabled = true;
    classifier.refresh();
    states.push(state());
    const all = () => ids("[data-rl-standalone-image], [data-rl-standalone-line-image], [data-rl-standalone-image-break]");
    classifier.detachDocument(document);
    const detached = all();
    classifier.start();
    states.push(state());
    classifier.stop();
    return { pure, states, inline, detached, stopped: all() };
  });
  const all = [["bare", "wrapped", "read-card", "tight", "loose", "edit-card"], ["after", "one", "edit-break"]];
  assert.deepEqual(result.states, [all, [all[0].slice(1), all[1].slice(1)], all, [["edit-card"], ["edit-break"]], [[], []], all, all]);
  assert.deepEqual(result.inline, [false, false, true, true]);
  assert.deepEqual(result.pure, ["nested", "pure"]);
  assert.deepEqual(result.detached, []);
  assert.deepEqual(result.stopped, []);
});

test("rendered paragraphs follow text, source, wrapper and SVG scope mutations without touching CM lines", async t => {
  const page = await fixture(t, `<div class="markdown-preview-view markdown-rendered"><div class="markdown-preview-section">
    <blockquote><p id="photo"><img src=a></p></blockquote><p id="other">text<img src=b></p>
    <svg><foreignObject><p id="vector"><img src=c></p></foreignObject></svg>
    <div class="block-language-dataviewjs"><p id="excluded"><img src=d></p></div>
    <p class="cm-line" id="editor" data-rl-standalone-image>source</p>
    </div></div><p id="outside"><img src=e></p>`);
  const states = await page.evaluate(async () => {
    const classifier = new window.layout.ImageLayoutClassifier();
    classifier.start();
    const photo = document.querySelector("#photo");
    const svg = document.querySelector("svg");
    const text = photo.insertBefore(document.createTextNode(" "), photo.firstChild);
    const marked = () => [...document.querySelectorAll("[data-rl-standalone-image]")].map(el => el.id);
    const states = [marked()];
    for (const mutate of [
      () => { text.data = "caption"; }, () => { text.data = ""; },
      () => svg.setAttribute("class", "mermaid"), () => svg.removeAttribute("class"),
      () => photo.lastChild.removeAttribute("src"), () => photo.lastChild.setAttribute("src", "x"),
      () => { photo.innerHTML = "<span></span>"; }, () => { photo.firstChild.className = "image-embed"; },
      () => photo.remove(), () => classifier.stop(),
    ]) {
      mutate();
      await Promise.resolve();
      states.push(marked());
    }
    return [states, photo.hasAttribute("data-rl-standalone-image")];
  });
  const all = ["photo", "vector", "editor"];
  const withoutPhoto = ["vector", "editor"];
  assert.deepEqual(states, [[all, withoutPhoto, all, ["photo", "editor"], all, withoutPhoto, all,
    withoutPhoto, all, withoutPhoto, ["editor"]], false]);
});

test("Callout updates coalesce measurements; detaching a popout cancels only its own work", async t => {
  const page = await fixture(t, "<iframe></iframe>");
  const result = await page.evaluate(async () => {
    const other = document.querySelector("iframe").contentDocument;
    let measures = 0;
    const classifier = new window.layout.ImageLayoutClassifier(() => measures++);
    const count = doc => doc.querySelectorAll("[data-rl-standalone-image]").length;
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    for (const doc of [document, other]) {
      classifier.attachDocument(doc);
      doc.body.insertAdjacentHTML("beforeend", `<div class="markdown-source-view mod-cm6"><div class="cm-callout">
        <div class="callout-content"><p><img src=a></p><div class="callout"><div class="callout-content">
        <p><span class="image-embed"></span></p></div></div></div></div></div>`);
    }
    await Promise.resolve();
    const initial = [count(document), count(other)];
    classifier.detachDocument(other);
    await frame();
    const detached = [count(document), count(other), measures];
    document.querySelector("p").prepend("caption");
    await Promise.resolve();
    const edited = count(document);
    classifier.stop();
    await frame();
    return [initial, detached, edited, count(document), measures];
  });
  assert.deepEqual(result, [[2, 2], [2, 0, 1], 1, 0, 1]);
});
