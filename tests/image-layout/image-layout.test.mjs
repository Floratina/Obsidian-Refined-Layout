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
      export { EditorView } from "@codemirror/view";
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
  browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : { channel: process.env.PLAYWRIGHT_CHANNEL || (process.platform === "win32" ? "msedge" : "chrome") });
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
    "context-standalone": [
      "> ![[a.png]]", ">> ![a](url)", "> - [x] ![[a.png]]", "* ![[a.png]]", "+ ![[a.png]]",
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
        Number(el.hasAttribute("data-rl-standalone-image")) + 2 * Number(el.hasAttribute("data-rl-standalone-context-image")));
      const initial = rows();
      parent.classList.toggle("is-live-preview");
      view.dispatch({ selection: { anchor: 1 } });
      const changed = rows();
      view.destroy();
      return [initial, changed];
    }
    const image = "![[diagram.png\\|200]]";
    return [classify("", image), classify("is-live-preview cm-table-widget", image),
      classify("is-live-preview canvas-node", image), classify("is-live-preview", [
        "```md", image, "```", "~~~~", "~~~", image, "~~~~", image, `    - ${image}`, `\t- ${image}`,
        `    ${image}`, `\t${image}`, `> ${image}`, "![a](a) ![b](b)",
      ].join("\n"))[0]];
  });
  assert.deepEqual(result, [[[0], [1]], [[2], [0]], [[0], [0]], [0, 0, 0, 0, 0, 0, 0, 1, 2, 2, 0, 0, 2, 0]]);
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
