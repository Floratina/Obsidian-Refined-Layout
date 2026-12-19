import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const result = await build({
  stdin: {
    contents: `export { default as LayoutPlugin } from "./src/main";
      export * from "./src/update-notes";
      export { Modal, Setting } from "obsidian";`,
    resolveDir: fileURLToPath(new URL("../../", import.meta.url)),
    loader: "ts",
  },
  plugins: [{
    name: "host-boundary",
    setup(builder) {
      builder.onResolve({ filter: /^obsidian$/ }, () => ({ path: "obsidian", namespace: "host" }));
      builder.onLoad({ filter: /.*/, namespace: "host" }, () => ({ contents: `
        export class Plugin {
          constructor(app) { this.app = app; this.manifest = { version: "1.0.0" }; }
          registerEditorExtension() {}
          registerEvent() {}
          addSettingTab(tab) { this.settingTab = tab; }
        }
        export class PluginSettingTab {}
        export class Notice {}
        export class Setting {
          addButton(callback) {
            this.button = {
              setButtonText(value) { this.label = value; return this; },
              onClick(fn) { this.click = fn; return this; },
            };
            callback(this.button);
            return this;
          }
        }
        export class SettingGroup {}
        export class Component {
          load() {}
          unload() {}
        }
        export class MarkdownRenderer {
          static async render(_app, markdown, el) { el.renderedMarkdown = markdown; }
        }
        export class Menu {
          static forEvent() { return new Menu(); }
          addItem() { return this; }
        }
        export class Modal {
          static opened = 0;
          open() { Modal.opened++; this.onShown(); }
          close() { this.closed = true; this.onClosed(); }
        }
        export function getLanguage() { return "en"; }
        export function requireApiVersion() { return true; }
        export function setIcon() {}
      ` }));
    },
  }],
  bundle: true,
  loader: { ".md": "text" },
  platform: "node",
  format: "esm",
  write: false,
});
const { LayoutPlugin, Modal, Setting, UpdateNotesModal, extractVersionNotes, shouldShowUpdateNotes, getUpdateNotes } =
  await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
const UPDATE_NOTES_ID = "1.0.0";

// Keep startup, setting mutators and persistence real; isolate the host and CSS effects.
async function fixture(data) {
  let ready;
  const writes = [];
  const plugin = new LayoutPlugin({
    workspace: { onLayoutReady(callback) { ready = callback; }, on() { return {}; } },
    vault: { on() { return {}; } },
  });
  plugin.loadData = async () => data;
  plugin.saveData = async (value) => { writes.push(structuredClone(value)); };
  for (const method of ["applySettings", "clearAppliedStyles", "startMermaidObserver", "stopMermaidObserver"]) {
    plugin[method] = () => {};
  }
  for (const method of ["start", "stop", "refresh"]) {
    plugin.tableTypography[method] = () => {};
    plugin.videoEmbeds[method] = () => {};
    plugin.imageBackgrounds[method] = () => {};
  }
  for (const method of ["start", "stop"]) {
    plugin.imageContextMenu[method] = () => {};
  }
  await plugin.onload();
  return { plugin, writes, ready: () => ready() };
}

test("first load displays after layout is ready; saved notes do not repeat; new notes do", async () => {
  const opened = Modal.opened;
  const first = await fixture();
  assert.equal(Modal.opened, opened);
  first.ready();
  await first.plugin.saveQueue;
  assert.equal(Modal.opened, opened + 1);
  assert.equal(first.writes[0].lastSeenUpdateNotesId, UPDATE_NOTES_ID);
  first.ready();
  assert.equal(Modal.opened, opened + 1);
  const reloaded = await fixture(first.writes[0]);
  reloaded.ready();
  assert.equal(Modal.opened, opened + 1);
  assert.equal(reloaded.writes.length, 0);
  assert.equal(shouldShowUpdateNotes(UPDATE_NOTES_ID, "next-announcement"), true);
  assert.equal(shouldShowUpdateNotes(null, UPDATE_NOTES_ID), true);
});

test("settings can reopen read update notes using the currently selected language", async () => {
  const { plugin, ready, writes } = await fixture({ lastSeenUpdateNotesId: UPDATE_NOTES_ID, language: "zh-CN" });
  const opened = Modal.opened;
  ready();
  assert.equal(Modal.opened, opened, "Read notes do not reopen automatically");
  const definition = plugin.settingTab.getSettingDefinitions()[0].items
    .find((item) => item.name === "更新日志");
  const setting = new Setting();
  definition.render(setting);
  assert.equal(setting.button.label, "查看日志");
  setting.button.click();
  assert.equal(Modal.opened, opened + 1);
  assert.equal(plugin.updateNotesModal.notes.fullLogUrl,
    "https://github.com/Floratina/Obsidian-Refined-Layout/blob/main/RELEASE_NOTES_zh-CN.md");
  setting.button.click();
  assert.equal(Modal.opened, opened + 1, "Only one update notes modal opens at a time");
  plugin.updateNotesModal.close();
  plugin.settings.language = "ja";
  setting.button.click();
  assert.equal(Modal.opened, opened + 2, "The setting remains usable after closing the modal");
  assert.equal(plugin.updateNotesModal.notes.heading, "更新内容");
  assert.equal(plugin.updateNotesModal.notes.fullLogUrl,
    "https://github.com/Floratina/Obsidian-Refined-Layout/blob/main/RELEASE_NOTES_ja.md");
  await plugin.saveQueue;
  assert.equal(writes.length, 0, "Reopening read notes does not write settings again");
  plugin.updateNotesModal.close();
});

test("update notes and full changelog links follow selected languages, host aliases and English fallback", async () => {
  const version = "1.0.2";
  const notesFor = (language, readLanguage) => getUpdateNotes(language, version, readLanguage);
  const cases = [
    { locale: "en", file: "RELEASE_NOTES.md", title: "Update Notes", heading: "What's new", close: "Got it", fullLogLabel: "View full changelog", aliases: ["en", "en-US", "fr"] },
    { locale: "zh-CN", file: "RELEASE_NOTES_zh-CN.md", title: "更新说明", heading: "更新说明", close: "知道了", fullLogLabel: "查看完整日志", aliases: ["zh", "zh-CN", "zh-Hans"] },
    { locale: "zh-TW", file: "RELEASE_NOTES_zh-TW.md", title: "更新說明", heading: "更新說明", close: "知道了", fullLogLabel: "檢視完整日誌", aliases: ["zh-TW", "zh-Hant", "zh_HK"] },
    { locale: "ja", file: "RELEASE_NOTES_ja.md", title: "更新内容", heading: "更新内容", close: "閉じる", fullLogLabel: "すべての更新履歴を見る", aliases: ["ja", "ja-JP"] },
  ];
  await Promise.all(cases.map(async ({ locale, file, title, heading, close, fullLogLabel, aliases }) => {
    const source = await readFile(new URL(`../../${file}`, import.meta.url), "utf8");
    const markdown = source.split(`## ${version}\n`)[1]?.split(/\n## /)[0]?.trim();
    assert.ok(markdown, `${file} must contain the current release`);
    const notes = notesFor(locale);
    assert.deepEqual(notes, {
      id: version, title: `Refined Layout ${version} ${title}`, heading, close, markdown, fullLogLabel,
      fullLogUrl: `https://github.com/Floratina/Obsidian-Refined-Layout/blob/main/${file}`,
    });
    // An explicit plugin preference takes priority over the host language.
    assert.deepEqual(notesFor(locale, () => locale === "en" ? "zh" : "en"), notes);
    for (const alias of aliases) {
      assert.deepEqual(notesFor("auto", () => alias), notes);
    }
  }));
  const english = notesFor("en");
  assert.deepEqual(notesFor("auto", () => { throw new Error("Unavailable"); }), english);
});

test("version extraction keeps Markdown within the exact section and excludes other releases", () => {
  const source = "# Notes\r\n## 1.1.0\r\nFuture\r\n## 1.0.0\r\n### Fix\r\n- **Fixed** navigation\r\n```md\r\n## Example\r\n```\r\n## 0.2.0\r\nOlder";
  assert.equal(extractVersionNotes(source, "1.0.0"), "### Fix\n- **Fixed** navigation\n```md\n## Example\n```");
  assert.equal(extractVersionNotes(source, "0.2.0"), "Older");
  assert.equal(extractVersionNotes(source, "1.0"), "");
  for (const locale of ["en", "zh-CN"]) {
    const notes = getUpdateNotes(locale, "1.0.0");
    assert.match(notes.markdown, /^#{3,6} /);
    assert.doesNotMatch(notes.markdown, /0\.2\.0|0\.1\.0|Native settings search|原生设置搜索/);
  }
});

test("missing or empty version notes never open a modal or record an announcement", async () => {
  assert.equal(extractVersionNotes("## 1.0.0\n\n## 0.2.0\nOlder", "1.0.0"), "");
  assert.equal(getUpdateNotes("en", "9.0.0"), null);
  const { plugin, ready, writes } = await fixture();
  plugin.manifest.version = "9.0.0";
  const opened = Modal.opened;
  ready();
  assert.equal(Modal.opened, opened);
  assert.equal(writes.length, 0);
});

test("import, reset and queued setting saves retain the marker; exports exclude it", async (t) => {
  const setHostGlobal = (key, value) => {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  };
  t.mock.method(globalThis, "setTimeout", () => 1);
  t.mock.method(globalThis, "clearTimeout", () => {});
  setHostGlobal("window", globalThis);
  const { plugin, writes, ready } = await fixture();
  ready();
  plugin.setLanguage("zh-TW");
  plugin.resetAll();
  const imported = structuredClone(plugin.settings);
  imported.edit.body.lineHeight = 2;
  imported.lastSeenUpdateNotesId = "foreign-marker";
  assert.equal(await plugin.importSettings({ text: async () => JSON.stringify(imported) }), true);
  // Flush the actual delayed-save path through unload.
  plugin.onunload();
  await plugin.saveQueue;
  assert.equal(writes.at(-1).edit.body.lineHeight, 2);
  assert.equal(writes.at(-1).lastSeenUpdateNotesId, UPDATE_NOTES_ID);
  assert.equal(plugin.settings.language, "zh-TW");
  let exported;
  t.mock.method(URL, "createObjectURL", (blob) => { exported = blob; return "blob:test"; });
  setHostGlobal("createEl", () => ({ click() {}, remove() {} }));
  setHostGlobal("document", { body: { appendChild() {} } });
  plugin.exportSettings();
  const json = JSON.parse(await exported.text());
  assert.equal("lastSeenUpdateNotesId" in json, false);
  assert.equal(json.edit.body.lineHeight, 2);
});

test("disk writes stay ordered even while the preceding save is pending", async () => {
  const { plugin, ready } = await fixture();
  const writes = [];
  let finishFirst;
  plugin.saveData = (data) => {
    writes.push(data);
    if (writes.length === 1) return new Promise((resolve) => { finishFirst = resolve; });
    return Promise.resolve();
  };
  const earlier = plugin.savePluginData();
  await Promise.resolve();
  ready();
  assert.equal(writes.length, 1);
  finishFirst();
  await earlier;
  await plugin.saveQueue;
  assert.equal(writes.length, 2);
  assert.equal(writes.at(-1).lastSeenUpdateNotesId, UPDATE_NOTES_ID);
});

test("unloading before layout readiness prevents the modal; unloading after opening closes it", async () => {
  const opened = Modal.opened;
  const early = await fixture();
  early.plugin.onunload();
  early.ready();
  assert.equal(Modal.opened, opened);
  assert.equal(early.writes.length, 0);
  const active = await fixture();
  active.ready();
  const modal = active.plugin.updateNotesModal;
  active.plugin.onunload();
  assert.equal(modal.closed, true);
  await active.plugin.saveQueue;
});

test("save failure is reported and leaves an unseen announcement eligible on restart", async (t) => {
  const errors = t.mock.method(console, "error", () => {});
  const { plugin, ready } = await fixture();
  plugin.saveData = async () => { throw new Error("Disk unavailable"); };
  ready();
  await plugin.saveQueue;
  assert.equal(errors.mock.callCount(), 1);
  const restarted = await fixture();
  const opened = Modal.opened;
  restarted.ready();
  await restarted.plugin.saveQueue;
  assert.equal(Modal.opened, opened + 1);
});

test("modal footer renders the changelog link and CTA button directly without a Setting row", async () => {
  const makeElement = (tag, options = {}) => {
    const listeners = new Map();
    const element = {
      tag,
      cls: options.cls ?? "",
      text: options.text ?? "",
      href: options.href,
      attr: options.attr ?? {},
      children: [],
      addClass(cls) { this.cls = this.cls ? `${this.cls} ${cls}` : cls; },
      setAttribute(name, value) { this.attr[name] = value; },
      addEventListener(type, fn) { listeners.set(type, fn); },
      click() { listeners.get("click")?.(); },
      empty() { this.children.length = 0; },
      createEl(childTag, childOptions) {
        const child = makeElement(childTag, childOptions);
        this.children.push(child);
        return child;
      },
      createDiv(childOptions) { return this.createEl("div", childOptions); },
      createSpan(childOptions) { return this.createEl("span", childOptions); },
    };
    return element;
  };
  const notes = getUpdateNotes("zh-CN", "1.0.2");
  let shown = false;
  let closed = false;
  const modal = new UpdateNotesModal({}, notes, () => { shown = true; }, () => { closed = true; });
  modal.modalEl = makeElement("div");
  modal.contentEl = makeElement("div");
  modal.containerEl = { isConnected: true };
  modal.setTitle = (title) => { modal.title = title; };
  await modal.onOpen();
  assert.equal(shown, true);
  const footer = modal.contentEl.children.find((child) => child.cls === "rl-update-notes-footer");
  assert.ok(footer);
  assert.deepEqual(
    footer.children.map((child) => ({ tag: child.tag, cls: child.cls, text: child.text, type: child.attr.type })),
    [
      { tag: "a", cls: "external-link rl-update-notes-link", text: "查看完整日志", type: undefined },
      { tag: "button", cls: "mod-cta", text: "知道了", type: "button" },
    ],
  );
  footer.children[1].click();
  assert.equal(closed, true);
});
