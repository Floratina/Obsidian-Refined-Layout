import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const result = await build({
  stdin: {
    contents: `export { default as LayoutPlugin } from "./src/main";
      export * from "./src/update-notes";
      export { Modal, Setting, SettingGroup } from "obsidian";`,
    resolveDir: fileURLToPath(new URL("../../", import.meta.url)),
    loader: "ts",
  },
  plugins: [{
    name: "host-boundary",
    setup(builder) {
      builder.onResolve({ filter: /^obsidian$/ }, () => ({ path: "obsidian", namespace: "host" }));
      builder.onLoad({ filter: /.*/, namespace: "host" }, () => ({ contents: `
        function makeMockNode(tag = "DIV", cls = "", ownerDocument = null) {
          const set = new Set(cls.split(/\\s+/).filter(Boolean));
          const attrs = {};
          const el = {
            tagName: tag.toUpperCase(),
            className: cls,
            textContent: "",
            isConnected: true,
            parentElement: null,
            children: [],
            ownerDocument,
            doc: ownerDocument,
            attributes: attrs,
            classList: {
              add(...tokens) { for (const t of tokens) if (t) set.add(t); },
              remove(...tokens) { for (const t of tokens) set.delete(t); },
              toggle(token, force) {
                if (force === undefined) { if (set.has(token)) set.delete(token); else set.add(token); }
                else if (force) set.add(token);
                else set.delete(token);
              },
              contains(token) { return set.has(token); },
            },
            addClass(...tokens) { this.classList.add(...tokens); },
            setAttribute(name, value) { attrs[name] = String(value); },
            getAttribute(name) { return attrs[name] ?? null; },
            appendChild(child) {
              child.parentElement = this;
              this.children.push(child);
              return child;
            },
            empty() { this.children = []; },
            createEl(childTag, opts = {}) {
              const child = makeMockNode(childTag, opts.cls ?? "", this.ownerDocument);
              if (opts.text !== undefined) child.textContent = String(opts.text);
              if (opts.attr) {
                for (const [k, v] of Object.entries(opts.attr)) child.setAttribute(k, v);
              }
              return this.appendChild(child);
            },
            createSvg(childTag, opts = {}) { return this.createEl(childTag, opts); },
            createDiv(opts = {}) { return this.createEl("div", opts); },
            createSpan(opts = {}) { return this.createEl("span", opts); },
            closest(selector) {
              const target = selector.startsWith(".") ? selector.slice(1) : selector;
              let cursor = this;
              while (cursor) {
                if (cursor.classList.contains(target)) return cursor;
                cursor = cursor.parentElement;
              }
              return null;
            },
          };
          return el;
        }
        function createMockDocument() {
          const doc = {
            defaultView: globalThis,
            createDocumentFragment() {
              const fragment = makeMockNode("#fragment", "", doc);
              fragment.isFragment = true;
              return fragment;
            },
            createElement(tag) { return makeMockNode(tag, "", doc); },
            createElementNS(_ns, tag) { return makeMockNode(tag, "", doc); },
          };
          return doc;
        }
        export class Plugin {
          constructor(app) { this.app = app; this.manifest = { version: "1.0.0" }; }
          registerEditorExtension() {}
          registerEvent() {}
          addSettingTab(tab) { this.settingTab = tab; }
        }
        export class PluginSettingTab {
          constructor() { this.containerEl = makeMockNode("div", "", createMockDocument()); }
          hide() {}
          update() {}
        }
        export class Notice {}
        export class Setting {
          constructor(container) {
            const doc = container?.ownerDocument ?? createMockDocument();
            this.settingEl = container
              ? container.createDiv({ cls: "setting-item" })
              : makeMockNode("div", "setting-item", doc);
            this.nameEl = this.settingEl.createDiv({ cls: "setting-item-name" });
            this.controlEl = this.settingEl.createDiv({ cls: "setting-item-control" });
          }
          setName(value) {
            this.name = value;
            this.nameEl.empty();
            this.nameEl.textContent = String(value);
            return this;
          }
          setDesc(value) { this.desc = value; return this; }
          setClass() { return this; }
          setHeading() { return this; }
          addDropdown(callback) {
            const dropdown = {
              selectEl: makeMockNode("select", "", this.settingEl.ownerDocument),
              addOptions() { return this; },
              setValue() { return this; },
              onChange() { return this; },
            };
            callback(dropdown);
            return this;
          }
          addExtraButton(callback) {
            const button = {
              setIcon() { return this; },
              setTooltip() { return this; },
              onClick() { return this; },
            };
            callback(button);
            return this;
          }
          addButton(callback) {
            this.button = {
              setButtonText(value) { this.label = value; return this; },
              setTooltip() { return this; },
              setDestructive() { return this; },
              setCta() { return this; },
              setWarning() { return this; },
              onClick(fn) { this.click = fn; return this; },
            };
            callback(this.button);
            return this;
          }
        }
        export class SettingGroup {
          constructor(container) {
            const doc = container?.ownerDocument ?? createMockDocument();
            this.groupEl = container
              ? container.createDiv({ cls: "setting-group" })
              : makeMockNode("div", "setting-group", doc);
            this.listEl = this.groupEl.createDiv({ cls: "setting-items" });
          }
          setHeading() { return this; }
          addClass(...classes) { this.groupEl.addClass(...classes); return this; }
          addSetting(callback) {
            const setting = new Setting(this.listEl);
            callback(setting);
            return this;
          }
        }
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
const {
  LayoutPlugin,
  Modal,
  Setting,
  SettingGroup,
  UpdateNotesModal,
  extractVersionNotes,
  shouldShowUpdateNotes,
  resolveUpdateNotesNoticeState,
  getUpdateNotes,
} = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);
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
  return { plugin, writes, ready: () => ready?.() };
}

function findUpdateNotesDefinition(plugin) {
  const homeGroup = plugin.settingTab.getSettingDefinitions()[0];
  const item = homeGroup.items.find((entry) =>
    entry.name === "Changelog" || entry.name === "更新日志" || entry.name === "更新日誌" || entry.name === "更新履歴");
  assert.ok(item, "Expected update notes setting definition in home group");
  return { homeGroup, item };
}

function renderUpdateNotesRow(plugin) {
  const { homeGroup, item } = findUpdateNotesDefinition(plugin);
  const group = new SettingGroup();
  const setting = new Setting(group.listEl);
  const cleanup = item.render(setting, group);
  return { homeGroup, item, group, setting, cleanup };
}

function readHighlightedTitle(nameEl) {
  const wrapper = nameEl.children[0];
  assert.ok(wrapper, "Expected title wrapper appended directly to setting.nameEl");
  assert.equal(wrapper.className, "rl-update-notes-title");
  assert.equal(wrapper.children.length, 2, "Expected only icon and label without badge");
  const iconWrap = wrapper.children[0];
  const svg = iconWrap.children[0];
  const path = svg.children[0];
  const label = wrapper.children[1];
  return {
    iconClass: iconWrap.className,
    iconAriaHidden: iconWrap.getAttribute("aria-hidden"),
    svgTag: svg.tagName,
    svgViewBox: svg.getAttribute("viewBox"),
    hasPath: Boolean(path?.getAttribute("d")),
    labelClass: label.className,
    labelText: label.textContent,
  };
}

test("never auto-opens modal; fresh install shows welcome badge row until manually opened", async () => {
  const opened = Modal.opened;
  const first = await fixture();
  first.ready();
  first.plugin.settingTab.display();
  findUpdateNotesDefinition(first.plugin);
  await Promise.resolve();
  assert.equal(Modal.opened, opened, "Nothing should auto-open the update notes modal");
  assert.equal(first.plugin.getUpdateNotesNoticeState(), "install");
  assert.equal(resolveUpdateNotesNoticeState(false, undefined, "1.0.0"), "install");
  assert.equal(resolveUpdateNotesNoticeState(true, undefined, "1.0.0"), "updated");
  assert.equal(resolveUpdateNotesNoticeState(true, "1.0.0", "1.0.0"), "none");
  assert.equal(resolveUpdateNotesNoticeState(false, undefined, null), "none");

  const { setting, cleanup } = renderUpdateNotesRow(first.plugin);
  assert.equal(Modal.opened, opened, "Rendering the settings row must not auto-open the modal");
  assert.equal(setting.settingEl.classList.contains("rl-update-notes-row-highlight"), true);
  assert.deepEqual(readHighlightedTitle(setting.nameEl), {
    iconClass: "rl-update-notes-verified-icon",
    iconAriaHidden: "true",
    svgTag: "SVG",
    svgViewBox: "0 0 24 24",
    hasPath: true,
    labelClass: "rl-update-notes-title-text",
    labelText: "Welcome to Refined Layout!",
  });
  assert.equal(setting.desc, "See improvements and fixes in the current version.");
  assert.equal(first.writes.length, 0);

  setting.button.click();
  await first.plugin.saveQueue;
  assert.equal(Modal.opened, opened + 1);
  assert.equal(first.writes[0].lastSeenUpdateNotesId, UPDATE_NOTES_ID);
  assert.equal(first.plugin.getUpdateNotesNoticeState(), "none");
  assert.equal(setting.name, "Changelog");
  assert.equal(setting.nameEl.children.length, 0);
  assert.equal(setting.desc, "See improvements and fixes in the current version.");
  assert.equal(setting.settingEl.classList.contains("rl-update-notes-row-highlight"), false);
  cleanup?.();
  first.plugin.updateNotesModal.close();

  const reloaded = await fixture(first.writes[0]);
  assert.equal(reloaded.plugin.getUpdateNotesNoticeState(), "none");
  const nextRow = renderUpdateNotesRow(reloaded.plugin);
  assert.equal(nextRow.setting.name, "Changelog");
  assert.equal(nextRow.setting.settingEl.classList.contains("rl-update-notes-row-highlight"), false);
  assert.equal(reloaded.writes.length, 0);
  nextRow.cleanup?.();
});

test("updated user sees zh-CN verified update badge row and clears immediately after opening changelog", async () => {
  const opened = Modal.opened;
  const updated = await fixture({ lastSeenUpdateNotesId: "1.0.0", language: "zh-CN" });
  updated.plugin.manifest.version = "1.0.2";
  updated.ready();
  await Promise.resolve();
  assert.equal(Modal.opened, opened, "Updated plugin must not auto-open modal");
  assert.equal(updated.plugin.getUpdateNotesNoticeState(), "updated");

  const { setting, cleanup } = renderUpdateNotesRow(updated.plugin);
  assert.equal(setting.settingEl.classList.contains("rl-update-notes-row-highlight"), true);
  assert.deepEqual(readHighlightedTitle(setting.nameEl), {
    iconClass: "rl-update-notes-verified-icon",
    iconAriaHidden: "true",
    svgTag: "SVG",
    svgViewBox: "0 0 24 24",
    hasPath: true,
    labelClass: "rl-update-notes-title-text",
    labelText: "您已更新 Refined Layout！",
  });
  assert.equal(setting.desc, "请查看当前版本的改进与修复。");

  setting.button.click();
  await updated.plugin.saveQueue;
  assert.equal(Modal.opened, opened + 1);
  assert.equal(updated.writes[0].lastSeenUpdateNotesId, "1.0.2");
  assert.equal(setting.name, "更新日志");
  assert.equal(setting.nameEl.children.length, 0);
  assert.equal(setting.desc, "查看当前版本的改进与修复。");
  assert.equal(setting.settingEl.classList.contains("rl-update-notes-row-highlight"), false);
  cleanup?.();
  updated.plugin.updateNotesModal.close();

  // Existing data without lastSeenUpdateNotesId also counts as an update (e.g. from older version).
  const legacyUpgrade = await fixture({ language: "zh-CN" });
  assert.equal(legacyUpgrade.plugin.getUpdateNotesNoticeState(), "updated");
  // Empty object, null, and malformed array data do not misclassify as an update.
  assert.equal((await fixture(null)).plugin.getUpdateNotesNoticeState(), "install");
  assert.equal((await fixture({})).plugin.getUpdateNotesNoticeState(), "install");
  assert.equal((await fixture([1])).plugin.getUpdateNotesNoticeState(), "install");
  assert.equal(shouldShowUpdateNotes(UPDATE_NOTES_ID, "next-announcement"), true);
  assert.equal(shouldShowUpdateNotes(null, UPDATE_NOTES_ID), true);
});

test("cleanup unsubscribes row listener cleanly, already-read rows skip subscription, and multiple mounted rows sync together", async () => {
  const { plugin } = await fixture();
  const rowA = renderUpdateNotesRow(plugin);
  const rowB = renderUpdateNotesRow(plugin);
  rowB.cleanup?.();
  plugin.showUpdateNotes();
  await plugin.saveQueue;
  assert.equal(rowA.setting.name, "Changelog", "Active row resets immediately");
  assert.equal(rowB.setting.nameEl.children.length, 1, "Cleaned-up row must not be updated after unsubscribe");
  rowA.cleanup?.();
  plugin.updateNotesModal.close();

  const readFixture = await fixture({ lastSeenUpdateNotesId: UPDATE_NOTES_ID });
  const readRow = renderUpdateNotesRow(readFixture.plugin);
  assert.equal(readRow.cleanup, undefined, "Already-read row should not register a listener");

  const multi = await fixture();
  const m1 = renderUpdateNotesRow(multi.plugin);
  const m2 = renderUpdateNotesRow(multi.plugin);
  multi.plugin.showUpdateNotes();
  await multi.plugin.saveQueue;
  assert.equal(m1.setting.name, "Changelog");
  assert.equal(m2.setting.name, "Changelog");
  multi.plugin.updateNotesModal.close();
});

test("settings can reopen read update notes using the currently selected language", async () => {
  const { plugin, ready, writes } = await fixture({ lastSeenUpdateNotesId: UPDATE_NOTES_ID, language: "zh-CN" });
  const opened = Modal.opened;
  ready();
  const { setting, cleanup } = renderUpdateNotesRow(plugin);
  assert.equal(Modal.opened, opened, "Already read notes do not open automatically");
  assert.equal(setting.name, "更新日志");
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
  cleanup?.();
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

test("missing or empty version notes never highlight, open a modal, or record an announcement", async () => {
  assert.equal(extractVersionNotes("## 1.0.0\n\n## 0.2.0\nOlder", "1.0.0"), "");
  assert.equal(getUpdateNotes("en", "9.0.0"), null);
  const { plugin, writes } = await fixture();
  plugin.manifest.version = "9.0.0";
  const opened = Modal.opened;
  assert.equal(plugin.getUpdateNotesNoticeState(), "none");
  const { setting, cleanup } = renderUpdateNotesRow(plugin);
  assert.equal(setting.name, "Changelog");
  assert.equal(setting.settingEl.classList.contains("rl-update-notes-row-highlight"), false);
  assert.equal(Modal.opened, opened);
  assert.equal(writes.length, 0);
  cleanup?.();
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
  const { plugin, writes } = await fixture();
  plugin.showUpdateNotes();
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
  const { plugin } = await fixture();
  const writes = [];
  let finishFirst;
  plugin.saveData = (data) => {
    writes.push(data);
    if (writes.length === 1) return new Promise((resolve) => { finishFirst = resolve; });
    return Promise.resolve();
  };
  const earlier = plugin.savePluginData();
  await Promise.resolve();
  plugin.showUpdateNotes();
  assert.equal(writes.length, 1);
  finishFirst();
  await earlier;
  await plugin.saveQueue;
  assert.equal(writes.length, 2);
  assert.equal(writes.at(-1).lastSeenUpdateNotesId, UPDATE_NOTES_ID);
});

test("unloading after opening closes the modal and clears listeners", async () => {
  const active = await fixture();
  const { setting } = renderUpdateNotesRow(active.plugin);
  setting.button.click();
  const modal = active.plugin.updateNotesModal;
  active.plugin.onunload();
  assert.equal(modal.closed, true);
  await active.plugin.saveQueue;
});

test("save failure is reported and leaves an unseen announcement eligible on restart", async (t) => {
  const errors = t.mock.method(console, "error", () => {});
  const { plugin } = await fixture();
  plugin.saveData = async () => { throw new Error("Disk unavailable"); };
  plugin.showUpdateNotes();
  await plugin.saveQueue;
  assert.equal(errors.mock.callCount(), 1);
  const restarted = await fixture();
  assert.equal(restarted.plugin.getUpdateNotesNoticeState(), "install");
  const { setting } = renderUpdateNotesRow(restarted.plugin);
  setting.button.click();
  await restarted.plugin.saveQueue;
  assert.equal(restarted.plugin.getUpdateNotesNoticeState(), "none");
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
