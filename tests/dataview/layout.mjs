/* global document, window, getComputedStyle */
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { moduleUrl } from "../plugin-bundle.mjs";

const table = `<table style="border: 3px dashed navy; border-radius: 13px; margin: 7px">
  <tr><td style="padding: 2px; border: 4px dotted teal; border-radius: 9px; line-height: 23px">A<br><br>B</td></tr></table>`;
const script = `<p class="cm-line" style="line-height: 20px; margin: 11px">Text</p>
  <div class="el-h2"><h2 class="HyperMD-header-2" style="line-height: 24px; margin: 6px; padding: 5px">Heading</h2></div>
  <div class="callout drop-shadow is-collapsible is-collapsed" style="padding: 3px; margin: 9px; border-radius: 2px">
    <div class="callout-title" style="line-height: 18px; padding: 5px">Title</div>
    <div class="callout-content"><p style="margin: 8px; line-height: 22px">Body</p></div>
  </div>
  <div class="el-blockquote"><blockquote><p class="cm-line HyperMD-quote" style="line-height: 19px; margin: 5px">Quote</p></blockquote></div>
  <pre class="language-text cm-line HyperMD-codeblock HyperMD-codeblock-bg" style="line-height: 18px; margin: 7px"><code class="language-text" style="line-height: 17px">Code</code></pre>
  <div class="mermaid" style="width: 137px"><svg viewBox="0 0 100 500" style="width: 123px; height: 615px; min-width: 0; max-width: none"></svg></div>`;
const views = `<div class="dataview dataview-container"><p style="line-height: 26px; margin: 5px">Tasks</p></div>
  ${table.replace("<table ", '<table class="dataview table-view-table" ')}
  <div class="el-ul"><ul class="dataview list-view-ul" style="margin: 13px"><li>One</li><li style="margin: 4px; line-height: 25px">Two</li></ul></div>
  <div class="dataview dataview-error-box"><p style="line-height: 29px; margin: 4px">Error</p></div>`;
const blocks = `<div class="block-language-dataviewjs">${table}${script}</div>
  <div class="block-language-dataview">${table}${views}</div>`;
const inline = `Before <span class="dataview dataview-inline-query">1</span> and <span class="dataview dataview-inline">2</span>`;

function note(mode) {
  const edit = mode === "edit";
  return `<div id="${mode}" class="${edit ? "markdown-source-view mod-cm6" : "markdown-preview-view markdown-rendered"}">
    <div class="${edit ? "cm-content" : "markdown-preview-section"}">
      <p class="cm-line ordinary">${inline}</p><table class="ordinary-table"><tr><td>Control</td></tr></table>
      <div class="probe cm-preview-code-block markdown-rendered">${blocks}</div>
      <div class="cm-callout markdown-rendered"><div class="callout drop-shadow"><div class="callout-content">
        <p class="ordinary-card">Control</p><div class="probe">${blocks}${views}</div>
      </div></div></div>
      <div class="el-blockquote"><blockquote class="probe">${blocks}</blockquote></div>
      <table><tr><td class="probe">${blocks}</td></tr></table>
      <div class="probe block-language-my-query">${table}${script}</div>
      <div class="el-h2">Heading</div><div class="el-pre probe" style="margin-top: 21px"><div class="block-language-dataview">${table}</div></div>
      <div class="el-h2">Heading</div><div class="el-pre ordinary-code" style="margin-top: 21px"><pre>Code</pre></div>
    </div></div>`;
}

export async function checkDataviewLayout(page) {
  await page.setContent(`<body style="font-size: 16px; --background-modifier-border: black">${note("edit")}${note("read")}</body>`);
  await page.addStyleTag({ path: fileURLToPath(new URL("../../styles.css", import.meta.url)) });
  const result = await page.evaluate(async url => {
    const { LayoutPlugin } = await import(url);
    window.createSpan = ({ cls }) => Object.assign(document.createElement("span"), { className: cls });
    window.DataviewAPI = { settings: { dataviewJsKeyword: "my-query" } };
    const plugin = new LayoutPlugin({});
    // Distinct control values expose both missing styles and cross-mode overrides.
    plugin.settings.edit.table.cellPaddingPx = 0.6;
    plugin.settings.read.table.cellPaddingPx = 6;
    plugin.settings.edit.body.lineHeight = 1.5;
    plugin.settings.read.body.lineHeight = 2;
    plugin.settings.edit.callout.paragraphLineHeight = 1.25;
    plugin.settings.read.callout.paragraphLineHeight = 1.75;
    plugin.settings.read.headingGap.body.codeEm = 0.5;
    // Capture longhands before activation, including all four sides of shorthand borders and padding.
    const probes = [...document.querySelectorAll(".probe[style], .probe [style]")].map(element => {
      const computed = getComputedStyle(element);
      const values = [...element.style].map(key => [key, computed.getPropertyValue(key)]);
      return { element, values };
    });
    plugin.attachDocument(document);
    await new Promise(resolve => setTimeout(resolve, 0));
    const changes = [];
    for (const { element, values } of probes) {
      const computed = getComputedStyle(element);
      for (const [key, before] of values) {
        const after = computed.getPropertyValue(key);
        if (before !== after) {
          const scope = element.closest(".probe");
          changes.push(`${scope.closest("[id]").id} ${scope.parentElement.className} ${scope.className} ${element.tagName} ${key}: ${before} → ${after}`);
        }
      }
    }
    const modes = ["edit", "read"].map(id => {
      const root = document.getElementById(id);
      const style = selector => getComputedStyle(root.querySelector(selector));
      return {
        padding: style(".ordinary-table td").paddingTop,
        protectedPadding: style(".cm-preview-code-block .block-language-dataviewjs td").paddingTop,
        lineHeights: [...root.querySelectorAll(".ordinary, .ordinary span, .ordinary-card")].map(el => getComputedStyle(el).lineHeight),
        codeGap: style(".ordinary-code").marginTop, dataviewGap: style(".el-pre.probe").marginTop,
        custom: !!root.querySelector(".block-language-my-query.rl-dataview-block"),
        marked: !!root.querySelector(".probe [data-rl-table-typography], .probe .rl-table-blank-line, .probe .rl-mermaid-portrait"),
      };
    });
    plugin.onunload();
    return { changes, modes, residual: !!document.querySelector(".rl-dataview-block") };
  }, moduleUrl);
  assert.deepEqual(result.changes, []);
  const isolated = { protectedPadding: "2px", dataviewGap: "21px", custom: true, marked: false };
  assert.deepEqual(result.modes, [
    { ...isolated, padding: "0.6px", lineHeights: ["24px", "24px", "24px", "20px"], codeGap: "21px" },
    { ...isolated, padding: "6px", lineHeights: ["32px", "32px", "32px", "28px"], codeGap: "8px" },
  ]);
  assert.equal(result.residual, false, "custom keyword marker left after unload");
}
