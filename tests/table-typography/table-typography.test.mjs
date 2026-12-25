/* global document, Element, window */
import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright-core";

const bundle = await build({
  entryPoints: [fileURLToPath(new URL("../../src/table-typography.ts", import.meta.url))],
  bundle: true, format: "iife", globalName: "typography", target: "es2021", write: false,
});
let browser;
before(async () => {
  browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : { channel: process.env.PLAYWRIGHT_CHANNEL || "msedge" });
});
after(() => browser?.close());

async function fixture(t, html) {
  const page = await browser.newPage();
  t.after(() => page.close());
  await page.setContent(`<div class="markdown-source-view mod-cm6"><div class="cm-editor">
    <table>${html}</table></div></div><div class="markdown-preview-view markdown-rendered">
    <div class="callout"></div><blockquote></blockquote><div class="canvas-wrapper"></div></div>`);
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  await page.evaluate(async () => {
    window.createSpan = ({ cls }) => Object.assign(document.createElement("span"), { className: cls });
    window.flush = () => new Promise(resolve => setTimeout(resolve, 0));
    window.table = document.querySelector("table");
    window.settings = { edit: { modules: { tables: true } }, read: { modules: { tables: true, callouts: true, blockquotes: true } } };
    window.layout = new window.typography.TableTypography(() => window.settings);
    window.layout.start();
    await window.flush();
    window.scans = [];
    const query = Element.prototype.querySelectorAll;
    Element.prototype.querySelectorAll = function (selector) {
      if (this.matches("table, th, td") && selector !== "table") {
        window.scans.push({ root: this.id || this.tagName, selector });
      }
      return query.call(this, selector);
    };
  });
  return page;
}

test("only adjacent breaks become blank lines; detach restores the original nodes", async t => {
  const html = "a<br> <!--gap--><br><br>text<br><code><br><br></code>";
  const page = await fixture(t, `<tr><th>${html}</th></tr>`);
  const result = await page.evaluate(async () => {
    const { table, layout, flush } = window;
    const cell = table.rows[0].cells[0];
    const original = [...cell.getElementsByTagName("br")];
    const wrapped = original.map(br => br.parentElement.matches("span.rl-table-blank-line"));
    layout.detachDocument(document);
    await flush();
    return [wrapped, cell.innerHTML, table.dataset.rlTableTypography ?? null,
      original.every((br, i) => cell.getElementsByTagName("br")[i] === br)];
  });
  assert.deepEqual(result, [[false, true, true, false, false, false], html, null, true]);
});

test("disabled tables retain their owner only inside a note and release it on detach", async t => {
  const page = await fixture(t, "<tr><td>one<br><br>two</td></tr>");
  const states = await page.evaluate(async () => {
    const { table, settings, layout, flush } = window;
    const state = () => [table.dataset.rlTableContext ?? null, table.dataset.rlTableTypography ?? null,
      !!table.querySelector(".rl-table-blank-line")];
    const results = { active: state(), scopes: {} };
    settings.edit.modules.tables = settings.read.modules.tables = false;
    layout.refresh();
    results.disabled = state();
    const host = document.querySelector(".markdown-preview-view");
    const wrapper = host.appendChild(document.createElement("div"));
    wrapper.append(table);
    layout.refresh();
    results.moved = state();
    await flush();
    for (const name of ["canvas-wrapper", "canvas-node", "canvas-embed", "mermaid", "block-language-dataviewjs", "modal", "settings-modal"]) {
      wrapper.className = name;
      await flush();
      const excluded = state();
      wrapper.className = "";
      await flush();
      results.scopes[name] = [excluded, state()];
    }
    document.body.append(table);
    await flush();
    results.outside = state();
    host.append(table);
    await flush();
    results.restored = state();
    layout.detachDocument(document);
    results.detached = state();
    return results;
  });
  const read = ["read-table", null, false];
  const clean = [null, null, false];
  assert.deepEqual(states.active, ["edit-table", "edit-table", true]);
  assert.deepEqual(states.disabled, ["edit-table", null, false]);
  assert.deepEqual(states.moved, read);
  for (const [name, pair] of Object.entries(states.scopes)) assert.deepEqual(pair, [clean, read], name);
  assert.deepEqual(states.outside, clean);
  assert.deepEqual(states.restored, read);
  assert.deepEqual(states.detached, clean);
});

test("200 rows: editor typing scans nothing; blur and subsequent text changes scan one cell once", async t => {
  const page = await fixture(t, "<tr><td>other<br><br></td></tr>".repeat(199)
    + '<tr><td id="active"><div class="table-cell-wrapper"><div class="cm-editor">a</div></div></td></tr>');
  const result = await page.evaluate(async () => {
    const { table, scans, flush } = window;
    const cell = table.rows[199].cells[0];
    const wrapper = cell.firstElementChild;
    const editor = wrapper.firstElementChild;
    editor.firstChild.data += "b";
    await flush();
    editor.insertAdjacentHTML("beforeend", "<div>c<br><br></div>");
    await flush();
    const typing = scans.splice(0);
    const editorBlank = !!editor.querySelector(".rl-table-blank-line");
    wrapper.replaceChildren();
    wrapper.innerHTML = "a<br> <br>";
    await flush();
    const blur = scans.splice(0);
    const wrapped = !!wrapper.querySelector(".rl-table-blank-line > br");
    wrapper.childNodes[2].data = "text";
    await flush();
    return { typing, editorBlank, blur, wrapped, text: scans, html: wrapper.innerHTML };
  });
  assert.deepEqual(result.typing, []);
  assert.equal(result.editorBlank, false);
  assert.equal(result.wrapped, true);
  assert.equal(result.html, "a<br>text<br>");
  for (const scans of [result.blur, result.text]) {
    assert.deepEqual([...new Set(scans.map(scan => scan.root))], ["active"]);
    assert.equal(new Set(scans.map(scan => scan.selector)).size, scans.length, "repeated scan after DOM writes");
  }
});

test("moving a table changes context; nested tables and inserted rows retain independent formatting", async t => {
  const page = await fixture(t, '<tr><td><br><br><div class="cm-editor"></div></td></tr>');
  const states = await page.evaluate(async () => {
    const { table, flush, settings, layout } = window;
    const editor = table.querySelector(".cm-editor");
    editor.innerHTML = '<div class="callout"><table><tr><td><br><br></td></tr></table></div>';
    settings.edit.modules.callouts = true;
    await flush();
    const nested = editor.querySelector("table");
    const state = () => [table.dataset.rlTableTypography ?? null, !!table.rows[0].cells[0].querySelector(":scope > br + span"),
      nested.dataset.rlTableTypography ?? null, !!nested.querySelector(".rl-table-blank-line")];
    const results = [state()];
    for (const selector of [".markdown-preview-view .callout", "blockquote", ".canvas-wrapper", ".markdown-preview-view"]) {
      document.querySelector(selector).append(table);
      await flush();
      results.push(state());
    }
    settings.read.modules.callouts = false;
    layout.refresh();
    table.tBodies[0].insertAdjacentHTML("beforeend", "<tr><td><br><br></td></tr>");
    await flush();
    results.push(state(), !!table.rows[1].querySelector(".rl-table-blank-line"));
    return results;
  });
  assert.deepEqual(states, [
    ["edit-table", true, "edit-callout-table", true],
    ["read-callout-table", true, "read-callout-table", true],
    ["read-blockquote-table", true, "read-callout-table", true],
    [null, false, null, false],
    ["read-table", true, "read-callout-table", true],
    ["read-table", true, null, false], true,
  ]);
});

test("refresh skips unchanged tables and preserves pending edits alongside module toggles", async t => {
  const page = await fixture(t, '<tr><td><br><br></td></tr>');
  const result = await page.evaluate(async () => {
    const { table, settings, layout, scans, flush } = window;
    const cell = table.rows[0].cells[0];
    const state = () => [table.dataset.rlTableTypography ?? null, !!cell.querySelector(".rl-table-blank-line")];
    layout.refresh();
    const unchanged = scans.splice(0);
    settings.edit.modules.tables = false;
    layout.refresh();
    await flush();
    const disabled = state();
    scans.length = 0;
    layout.refresh();
    const stillDisabled = scans.splice(0);
    const other = document.createElement("table");
    other.innerHTML = "<tr><td><br><br></td></tr>";
    document.querySelector(".markdown-preview-view").append(other);
    await flush();
    other.rows[0].cells[0].innerHTML = "new<br><br>";
    settings.edit.modules.tables = true;
    layout.refresh();
    await flush();
    return [unchanged, disabled, stillDisabled, state(), !!other.querySelector(".rl-table-blank-line")];
  });
  assert.deepEqual(result, [[], [null, false], [], ["edit-table", true], true]);
});
