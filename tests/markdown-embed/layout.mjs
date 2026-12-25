/* global document, window, getComputedStyle */
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { moduleUrl } from "../plugin-bundle.mjs";

const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"><rect width="10" height="10"/></svg>';
const image = `<img src="data:image/svg+xml,${encodeURIComponent(svg)}">`;
const table = `<table><thead><tr><th>Title</th><th>Photo</th></tr></thead>
  <tbody><tr><td>First<br><br>Last</td><td>${image}</td></tr></tbody></table>`;
const paragraph = '<div class="el-p"><p class="text">Paragraph</p></div>';
const card = `<div class="callout drop-shadow"><div class="callout-title">Title</div>
  <div class="callout-content"><p>Inside</p>${table}</div></div>`;
const content = `<div class="el-h3"><h3>Heading</h3></div><div class="el-table">${table}</div>${paragraph}
  <div class="el-ul"><ul><li>Item</li></ul></div>${card}
  <div class="el-blockquote"><blockquote><p>Quote</p></blockquote></div>
  <pre class="language-text"><code class="language-text">Code</code></pre>
  <div class="mermaid"><svg viewBox="0 0 100 400"></svg></div>
  <div class="el-p"><p class="photo">${image}</p></div>`;
const media = `<div class="el-p"><p><span class="video-embed"><video controls></video></span></p></div>
  <div class="el-audio"><audio controls></audio></div>
  <div class="el-iframe"><iframe src="https://open.spotify.com/embed/track/Nested1"></iframe></div>
  <div class="el-iframe"><iframe src="https://example.org/card"></iframe></div>`;

function embed(html, preview = true) {
  if (!preview) return `<div class="markdown-embed-content">${html}</div>`;
  return `<div class="internal-embed markdown-embed"><div class="markdown-embed-content">
    <div class="markdown-preview-view markdown-rendered"><div class="markdown-preview-section">${html}</div></div>
  </div></div>`;
}

function view(mode) {
  const edit = mode === "edit";
  const innerTables = `<div class="el-table">${table}</div>${card}`;
  const tables = embed(`${innerTables}<div class="el-blockquote"><blockquote>${table}</blockquote></div>`);
  return `<div class="${edit ? "markdown-source-view mod-cm6 is-live-preview" : "markdown-preview-view markdown-rendered"}">
    <div class="${edit ? "cm-content" : "markdown-preview-section"}">
      <section id="${mode}-preview" class="normal">${embed(content + media)}</section>
      <section id="${mode}-direct" class="normal">${embed(content + media, false)}</section>
      <table><tbody><tr><td>First row</td></tr>
        <tr><td><div class="table-cell-wrapper" id="${mode}-cell">${embed(paragraph + innerTables)}</div></td></tr>
      </tbody></table>
      <div class="callout drop-shadow"><div id="${mode}-card" class="callout-content">${tables}</div></div>
      <div class="el-blockquote"><blockquote id="${mode}-quote">${tables}</blockquote></div>
      ${embed(`<div class="protected block-language-dataview">${content}</div>
        <div class="protected block-language-dataviewjs">${content}</div>`)}
    </div></div>`;
}

export async function checkMarkdownEmbedLayout(page) {
  await page.route("https://**/*", route => route.fulfill({ contentType: "text/html", body: "" }));
  await page.setContent(`<!doctype html><style>
    body { font: 16px/19px sans-serif; --font-text-size: 16px; --background-modifier-border: black; }
    table, h3, pre, code { font: inherit; }
  </style><body class="theme-dark">${view("edit")}${view("read")}
    <div class="modal protected"><div class="markdown-preview-view markdown-rendered">${embed(content)}</div></div>
    <div class="settings-modal protected"><div class="markdown-source-view mod-cm6"><div class="cm-content">${embed(content, false)}</div></div></div>
  </body>`);
  await page.addStyleTag({ path: fileURLToPath(new URL("../../styles.css", import.meta.url)) });
  const result = await page.evaluate(async url => {
    const { LayoutPlugin } = await import(url);
    window.createEl = tag => document.createElement(tag);
    window.createSpan = ({ cls }) => Object.assign(document.createElement("span"), { className: cls });
    await Promise.all([...document.images].map(img => img.decode()));
    const plugin = new LayoutPlugin({});
    const { edit, read } = plugin.settings;
    Object.assign(edit.table, { fontSizePx: 19, cellPaddingPx: 0.6, radiusPx: 3, outerBorderPx: 1 });
    Object.assign(read.table, { fontSizePx: 15, lineHeight: 1.5, emptyLineHeightEm: 0.4,
      cellPaddingPx: 6, radiusPx: 11, outerBorderPx: 2, innerBorderPx: 1 });
    Object.assign(read.callout.table, { fontSizePx: 14, lineHeight: 2, emptyLineHeightEm: 0.5,
      cellPaddingPx: 9, radiusPx: 7, outerBorderPx: 3, innerBorderPx: 1 });
    read.blockquote.table.cellPaddingPx = 12;
    read.headings.h3.lineHeight = 1.75;
    read.headingGap.body.tableEm = 0.5;
    read.body.lineHeight = 2;
    read.callout.radiusPx = 13;
    read.callout.paragraphLineHeight = 1.625;
    read.blockquote.paragraphLineHeight = 1.375;
    read.codeBlock.lineHeight = 1.25;
    read.mermaid.portraitMaxWidthPct = 63;
    edit.mermaid.portraitAspectRatio = 0.2;
    Object.assign(read.image, { radiusPx: 9, maxWidthPct: 61 });
    read.callout.image.radiusPx = 13;
    read.blockquote.image.radiusPx = 17;
    read.imageBackground.dark = { preset: "custom", customColor: "#123456" };
    edit.embeds.genericEnabled = read.embeds.genericEnabled = true;

    function tableStyle(table) {
      const style = getComputedStyle(table);
      const blank = table.querySelector(".rl-table-blank-line");
      const cell = tag => {
        const css = getComputedStyle(table.querySelector(tag));
        return [css.fontSize, css.lineHeight, css.padding];
      };
      return { heading: cell("th"), body: cell("td"), border: style.borderTop, radius: style.borderRadius,
        headerBorders: Array.from(table.tHead.rows[0].cells, th => getComputedStyle(th).borderBottomWidth),
        cellPhoto: getComputedStyle(table.querySelector("td img")).borderRadius,
        gap: blank ? getComputedStyle(blank).height : null };
    }
    function noteStyle(root) {
      const style = selector => getComputedStyle(root.querySelector(selector));
      const photo = style(".photo img");
      return {
        table: tableStyle(root.querySelector(".el-table table")), calloutTable: tableStyle(root.querySelector(".callout table")),
        heading: style("h3").lineHeight, headingGap: style(".el-table").marginTop,
        text: style(".text").lineHeight, item: style("li").lineHeight,
        callout: [style(".callout").borderRadius, style(".callout-content p").lineHeight],
        quote: style("blockquote p").lineHeight, code: style("code").lineHeight, chart: style(".mermaid svg").maxWidth,
        photo: [photo.display, photo.maxWidth, photo.borderRadius, photo.padding, photo.backgroundColor],
        marked: !!root.querySelector("[data-rl-table-typography], .rl-mermaid-portrait, [data-rl-img-bg]"),
      };
    }
    const snapshot = () => {
      for (const animation of document.getAnimations()) animation.finish();
      return {
        notes: Object.fromEntries([...document.querySelectorAll(".normal")].map(root => [root.id, noteStyle(root)])),
        protected: [...document.querySelectorAll(".protected")].map(root => ({ ...noteStyle(root),
          classified: !!root.querySelector("[data-rl-table-context], [data-rl-standalone-image], [data-rl-standalone-table-image]") })),
        media: [...document.querySelectorAll(".video-embed, video, audio, iframe")].map(el => {
          const css = getComputedStyle(el);
          return [css.display, css.width, css.maxWidth, css.borderRadius, css.padding, css.margin,
            el.matches("[data-rl-video-embed], [data-rl-audio-embed], [data-rl-embed-kind]")];
        }),
      };
    };
    const nestedBodyTables = () => Object.fromEntries(["edit-card", "edit-quote", "read-card", "read-quote"].map(id => {
      const table = document.getElementById(id).querySelector(".el-table table");
      return [id, { ...tableStyle(table), context: table.dataset.rlTableContext ?? null,
        typography: table.dataset.rlTableTypography ?? null }];
    }));
    const nativeTables = nestedBodyTables();
    const before = snapshot();
    plugin.attachDocument(document);
    const both = snapshot();
    const nested = {};
    for (const mode of ["edit", "read"]) {
      const cell = document.getElementById(`${mode}-cell`);
      const text = getComputedStyle(cell.querySelector(".text"));
      nested[`${mode}-cell`] = [text.fontSize, text.lineHeight, ...Array.from(cell.querySelectorAll("table"), tableStyle)];
      for (const context of ["card", "quote"]) {
        const id = `${mode}-${context}`;
        nested[id] = Array.from(document.getElementById(id).querySelectorAll("table"), tableStyle);
      }
    }
    Object.assign(read.modules, { tables: false, images: true, callouts: true, blockquotes: true });
    plugin.applySettings(false);
    const tablesOff = nestedBodyTables();
    read.modules.tables = true;
    const enable = (mode, value) => {
      for (const key of Object.keys(mode.modules)) mode.modules[key] = value;
    };
    enable(edit, false);
    plugin.applySettings(true);
    const readingOnly = snapshot();
    enable(edit, true);
    enable(read, false);
    plugin.applySettings(true);
    const editingOnly = snapshot();
    plugin.onunload();
    const residual = !!document.querySelector("[data-rl-table-context], [data-rl-table-typography]");
    return { before, both, readingOnly, editingOnly, nested, nativeTables, tablesOff, residual };
  }, moduleUrl);

  const bodyCell = ["15px", "22.5px", "6px"];
  const cardCell = ["14px", "28px", "9px"];
  const body = { heading: bodyCell, body: bodyCell, border: "2px solid rgb(0, 0, 0)", radius: "11px", gap: "6px",
    headerBorders: ["1px", "1px"], cellPhoto: "9px" };
  const callout = { heading: cardCell, body: cardCell, border: "3px solid rgb(0, 0, 0)", radius: "7px", gap: "7px",
    headerBorders: ["1px", "1px"], cellPhoto: "13px" };
  const expected = { table: body, calloutTable: callout, heading: "28px", headingGap: "8px", text: "32px", item: "32px",
    callout: ["13px", "26px"], quote: "22px", code: "20px", chart: "63%", marked: true,
    photo: ["block", "61%", "9px", "6px", "rgb(18, 52, 86)"] };
  for (const mode of ["edit", "read"]) {
    for (const shape of ["preview", "direct"]) {
      const id = `${mode}-${shape}`;
      assert.deepEqual(result.both.notes[id], expected, `${id}: both modes enabled`);
      assert.deepEqual(result.readingOnly.notes[id], expected, `${id}: editing modules disabled`);
    }
    assert.deepEqual(result.nested[`${mode}-cell`], ["16px", "32px", body, callout], `${mode}: outer table last row`);
    for (const context of ["card", "quote"]) {
      const id = `${mode}-${context}`;
      const [plain, card, quote] = result.nested[id];
      assert.deepEqual(result.tablesOff[id], { ...result.nativeTables[id], context: "read-table", cellPhoto: "9px" },
        `${id}: disabling body tables must restore native cells while retaining body image styling`);
      assert.deepEqual(plain, body, `${mode}: body table inside ${context}`);
      assert.deepEqual(card, callout, `${mode}: callout table inside ${context}`);
      assert.deepEqual([quote.heading[2], quote.body[2], quote.cellPhoto], ["12px", "12px", "17px"],
        `${mode}: quote table inside ${context}`);
    }
  }
  for (const state of ["both", "readingOnly"]) {
    assert.deepEqual(result[state].protected, result.before.protected, `${state}: modal or Dataview changed`);
    assert.deepEqual(result[state].media, result.before.media, `${state}: native player or iframe changed`);
  }
  assert.deepEqual(result.editingOnly, result.before, "editing settings leaked into an embedded note");
  assert.equal(result.residual, false, "table attributes left after plugin unload");
}
