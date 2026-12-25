import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

// Model only the host boundary used by definitions, page controller, and control callbacks.
// Rendering, native indexing and navigation are verified in Obsidian itself.
const result = await build({
  stdin: {
    contents: `export * from "./src/settings-catalog";
      export * from "./src/settings";
      export * from "./src/settings-tab";
      export * from "./src/settings-tabs-ui";
      export * from "./src/i18n/core";
      export { default as LayoutPlugin } from "./src/main";
      export { PluginSettingTab, Setting, SettingGroup, Notice, Modal, setHostApiVersion, createMockDocument } from "obsidian";`,
    resolveDir: fileURLToPath(new URL("../../", import.meta.url)),
    loader: "ts",
  },
  plugins: [{
    name: "host-boundary",
    setup(builder) {
      builder.onResolve({ filter: /^obsidian$/ }, () => ({ path: "obsidian", namespace: "host" }));
      builder.onLoad({ filter: /.*/, namespace: "host" }, () => ({ contents: `
        export const Platform = { isMobile: false };
        export class Plugin { constructor(app, manifest) { this.app = app; this.manifest = manifest; } }
        export class App {}
        export class Modal {
          constructor() {
            const doc = createMockDocument();
            this.modalEl = makeElement({ tagName: "DIV", cls: "modal" }, doc);
            this.contentEl = this.modalEl.createDiv({ cls: "modal-content" });
            doc.body.appendChild(this.modalEl);
          }
          setTitle(value) { this.title = value; return this; }
          setContent(value) { this.description = value; return this; }
          open() { Modal.current = this; this.onOpen(); }
          close() { this.closed = true; this.onClose(); }
        }
        export class Component {}
        export class MarkdownRenderer {}
        export class Menu {
          static forEvent() { return new Menu(); }
          addItem() { return this; }
        }
        export class Notice {
          static messages = [];
          constructor(message) { Notice.messages.push(message); }
        }
        export function getLanguage() { return "en"; }
        let hostApiVersion = "1.14.4";
        export function setHostApiVersion(version) { hostApiVersion = version; }
        function compareSemver(left, right) {
          const a = left.split(".").map(Number);
          const b = right.split(".").map(Number);
          for (let index = 0; index < 3; index++) {
            if ((a[index] ?? 0) !== (b[index] ?? 0)) return (a[index] ?? 0) - (b[index] ?? 0);
          }
          return 0;
        }
        export function requireApiVersion(version) {
          if (version === "1.13.0") {
            return typeof PluginSettingTab.prototype.update === "function" && compareSemver(hostApiVersion, "1.13.0") >= 0;
          }
          if (version === "1.15.0") {
            return compareSemver(hostApiVersion, "1.15.0") >= 0;
          }
          throw new Error("Unexpected API boundary: " + version);
        }
        export function setIcon(element, iconId) { element.icon = iconId; }
        export function setTooltip(element, tooltip) { element.tooltip = tooltip; }
        function makeClassList(el) {
          const set = new Set();
          const sync = () => { el._cls = [...set].join(" "); };
          return {
            add(...tokens) { for (const t of tokens) if (t) set.add(t); sync(); },
            remove(...tokens) { for (const t of tokens) set.delete(t); sync(); },
            toggle(token, force) {
              if (force === undefined) {
                if (set.has(token)) set.delete(token); else set.add(token);
              } else if (force) set.add(token);
              else set.delete(token);
              sync();
            },
            contains(token) { return set.has(token); },
            _reset(cls) { set.clear(); for (const t of (cls || "").split(/\\s+/).filter(Boolean)) set.add(t); sync(); },
          };
        }
        export function createMockDocument() {
          const listeners = new Map();
          const copied = [];
          const doc = {
            copied,
            listenerCount(type) { return listeners.get(type)?.size ?? 0; },
            defaultView: {
              focused: null,
              navigator: {
                clipboard: {
                  async writeText(text) { copied.push(text); },
                },
              },
              setTimeout: globalThis.setTimeout.bind(globalThis),
              clearTimeout: globalThis.clearTimeout.bind(globalThis),
            },
            addEventListener(type, fn) {
              if (!listeners.has(type)) listeners.set(type, new Set());
              listeners.get(type).add(fn);
            },
            removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
            createElement(tag) { return makeElement({ tagName: tag.toUpperCase() }, doc); },
          };
          doc.body = makeElement({ tagName: "BODY" }, doc);
          return doc;
        }
        const defaultDoc = createMockDocument();
        function makeElement(options = {}, doc = defaultDoc) {
          const listeners = new Map();
          const el = {
            tagName: options.tagName ?? "DIV",
            _cls: "",
            get cls() { return this._cls; },
            set cls(v) { this.classList._reset(v); },
            get className() { return this._cls; },
            set className(v) { this.classList._reset(v); },
            text: options.text ?? "",
            textContent: options.text ?? "",
            attr: { ...(options.attr ?? {}) },
            style: {},
            hidden: false,
            tabIndex: 0,
            id: "",
            children: [],
            parentElement: null,
            ownerDocument: doc,
            doc,
            scrollLeft: 0,
            scrollTop: 0,
            scrollWidth: 0,
            clientWidth: 0,
            settings: [],
            get isConnected() { return this.parentElement !== null || this === this.ownerDocument?.body; },
            get lastElementChild() { return this.children.at(-1) ?? null; },
            setAttribute(k, v) {
              this.attr[k] = String(v);
              if (k === "id") this.id = String(v);
            },
            getAttribute(k) { return this.attr[k] ?? null; },
            removeAttribute(k) { delete this.attr[k]; },
            empty() { this.children = []; this.text = ""; this.textContent = ""; this.settings = []; },
            addClass(...tokens) { this.classList.add(...tokens); },
            appendChild(child) {
              if (child.parentElement && child.parentElement !== this) {
                child.parentElement.children = child.parentElement.children.filter((c) => c !== child);
              }
              child.parentElement = this;
              if (!this.children.includes(child)) this.children.push(child);
              return child;
            },
            remove() {
              if (this.parentElement) {
                this.parentElement.children = this.parentElement.children.filter((c) => c !== this);
                this.parentElement = null;
              }
            },
            createEl(tag, childOptions = {}) {
              const child = makeElement({ ...childOptions, tagName: tag.toUpperCase() }, this.ownerDocument);
              this.appendChild(child);
              return child;
            },
            createDiv(childOptions = {}) { return this.createEl("div", childOptions); },
            createSpan(childOptions = {}) {
              const child = this.createEl("span", childOptions);
              this.span = child;
              return child;
            },
            addEventListener(type, fn) {
              if (!listeners.has(type)) listeners.set(type, new Set());
              listeners.get(type).add(fn);
            },
            removeEventListener(type, fn) { listeners.get(type)?.delete(fn); },
            dispatchEvent(event) {
              event.target = event.target ?? this;
              event.preventDefault = event.preventDefault ?? (() => {});
              for (const fn of [...(listeners.get(event.type) ?? [])]) fn(event);
              if (event.bubbles && this.parentElement) this.parentElement.dispatchEvent(event);
            },
            click() {
              this.dispatchEvent({ type: "click", bubbles: true });
            },
            focus() { this.ownerDocument.defaultView.focused = this; },
            select() { this.selected = true; },
            setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end; },
            closest(selector) {
              const cls = selector.startsWith(".") ? selector.slice(1) : selector;
              let cursor = this;
              while (cursor) {
                if (cursor.classList.contains(cls)) return cursor;
                cursor = cursor.parentElement;
              }
              return null;
            },
            querySelectorAll(selector) {
              const cls = selector.startsWith(".") ? selector.slice(1) : null;
              const matches = [];
              const walk = (node) => {
                for (const child of node.children) {
                  if (cls ? child.classList.contains(cls) : child.tagName.toLowerCase() === selector.toLowerCase()) {
                    matches.push(child);
                  }
                  walk(child);
                }
              };
              walk(this);
              return matches;
            },
            querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; },
          };
          el.classList = makeClassList(el);
          if (options.cls) el.classList._reset(options.cls);
          return el;
        }
        export class PluginSettingTab {
          constructor() {
            this.containerEl = makeElement({ tagName: "DIV" }, createMockDocument());
          }
          hide() {}
          update() { this.updates = (this.updates ?? 0) + 1; this.settingItems = this.getSettingDefinitions(); }
        }
        export class SettingGroup {
          constructor(containerEl) {
            this.groupEl = containerEl.createDiv({ cls: "setting-group" });
            this.listEl = this.groupEl.createDiv({ cls: "setting-items" });
          }
          setHeading(text) {
            this.heading = text;
            const headingEl = this.groupEl.querySelector(".setting-item-heading")
              ?? this.groupEl.createDiv({ cls: "setting-item setting-item-heading" });
            let nameEl = headingEl.querySelector(".setting-item-name");
            if (!nameEl) {
              nameEl = headingEl.createDiv({ cls: "setting-item-name" });
            }
            nameEl.empty();
            nameEl.textContent = text;
            this.headingNameEl = nameEl;
            return this;
          }
          addClass(...classes) { this.groupEl.addClass(...classes); return this; }
          addSetting(cb) {
            const setting = new Setting(this.listEl);
            cb(setting);
            return this;
          }
        }
        export class Setting {
          constructor(container) {
            container?.settings?.push(this);
            this.buttons = [];
            this.settingEl = container && typeof container.createDiv === "function"
              ? container.createDiv({ cls: "setting-item" })
              : makeElement({ cls: "setting-item" });
            this.settingEl._setting = this;
            this.infoEl = this.settingEl.createDiv({ cls: "setting-item-info" });
            this.nameEl = this.infoEl.createDiv({ cls: "setting-item-name" });
            this.descEl = this.infoEl.createDiv({ cls: "setting-item-description" });
            this.controlEl = this.settingEl.createDiv({ cls: "setting-item-control" });
            const origCreateSpan = this.controlEl.createSpan.bind(this.controlEl);
            this.controlEl.createSpan = (value = {}) => {
              this.unit = value.text;
              this.span = origCreateSpan(value);
              return this.span;
            };
          }
          setName(value) { this.name = value; this.nameEl.empty(); this.nameEl.textContent = value; return this; }
          setDesc(value) { this.desc = value; this.descEl.empty(); this.descEl.textContent = value; return this; }
          setClass() { return this; }
          setHeading() { return this; }
          setDisabled(value) { this.disabled = value; return this; }
          addText(callback) {
            const text = {
              inputEl: this.controlEl.createEl("input"),
              setValue(value) { this.inputEl.value = this.value = value; return this; },
              onChange(fn) {
                this.change = value => { this.inputEl.value = value; fn(value); };
                return this;
              },
            };
            this.text = text; callback(text); return this;
          }
          addToggle(callback) {
            const toggle = {
              setValue(value) { this.value = value; return this; },
              setDisabled(value) { this.disabled = value; return this; },
              onChange(fn) { this.change = fn; return this; },
            };
            this.toggle = toggle; callback(toggle); return this;
          }
          addDropdown(callback) {
            const dropdown = {
              selectEl: { addClass() {}, setAttribute() {} },
              options: {},
              addOptions(opts) { Object.assign(this.options, opts); return this; },
              setValue(value) { this.value = value; return this; },
              setDisabled(value) { this.disabled = value; return this; },
              onChange(fn) { this.change = fn; return this; },
            };
            this.dropdown = dropdown; callback(dropdown); return this;
          }
          addColorPicker(callback) {
            const el = this.controlEl.createEl("input", { cls: "rl-color-input" });
            const picker = {
              el,
              setValue(value) { this.value = value; return this; },
              setDisabled(value) { this.disabled = value; return this; },
              onChange(fn) { this.change = fn; return this; },
            };
            this.colorPicker = picker; callback(picker); return this;
          }
          addExtraButton(callback) {
            const button = {
              setIcon(value) { this.icon = value; return this; },
              setTooltip(value) { this.tooltip = value; return this; },
              onClick(fn) { this.click = fn; return this; },
            };
            this.extraButton = button; callback?.(button); return this;
          }
          addButton(callback) {
            const buttonEl = makeElement({ tagName: "BUTTON" }, this.controlEl.ownerDocument);
            const button = {
              buttonEl,
              setButtonText(value) { this.label = value; return this; },
              setTooltip(value) { this.tooltip = value; return this; },
              setWarning() { this.warning = true; buttonEl.addClass("mod-warning"); return this; },
              setDestructive() { this.destructive = true; return this; },
              setCta() { this.cta = true; return this; },
              onClick(fn) { this.click = fn; return this; },
            };
            this.button = button; this.buttons.push(button); callback(button); return this;
          }
        }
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
  SettingsCatalog, getSettingsTabs, cloneDefaultSettings, HEADING_LEVELS,
  translatorForLocale, RefinedLayoutSettingTab, LayoutPlugin, PluginSettingTab, Setting, SettingGroup,
  Notice, Modal, setHostApiVersion, createMockDocument, createSegmentedControl, createTabsControl,
} = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);

function numericPaths(value, prefix = []) {
  return Object.entries(value).flatMap(([key, child]) => {
    const path = [...prefix, key];
    return typeof child === "number" ? [path.join(".")]
      : child && typeof child === "object" ? numericPaths(child, path) : [];
  });
}

function fieldsFor(mode, locale = "en") {
  const t = translatorForLocale(locale);
  return getSettingsTabs(t).flatMap((tab) => new SettingsCatalog(t, mode).build(tab))
    .flatMap((group) => "fields" in group ? group.fields : Object.values(group.levels).flat());
}

function nativeFields(items, pages = []) {
  return items.flatMap((item) => item.items
    ? nativeFields(item.items, item.type === "page" ? [...pages, item.name] : pages)
    : [{ item, pages }]);
}

function fixture() {
  const plugin = new LayoutPlugin({}, { id: "refined-layout" });
  plugin.settings.language = "en";
  // Keep the real setting mutators, but replace DOM application and disk persistence.
  plugin.applyAndScheduleSave = () => { plugin.saved = structuredClone(plugin.settings); };
  const tab = new RefinedLayoutSettingTab({}, plugin);
  return { plugin, tab };
}

function renderField(item) {
  const setting = new Setting();
  item.render(setting);
  return setting;
}

function renderDeclarativePage(pageDef) {
  const doc = createMockDocument();
  const host = doc.createElement("div");
  const cleanups = [];
  const groups = [];
  const settingsByAlias = new Map();
  let moduleSetting = null;

  for (const groupDef of pageDef.items) {
    const group = new SettingGroup(host);
    if (groupDef.heading) group.setHeading(groupDef.heading);
    if (groupDef.cls) group.addClass(...groupDef.cls.split(/\s+/).filter(Boolean));
    groups.push({ def: groupDef, group });
    for (const item of groupDef.items ?? []) {
      group.addSetting((setting) => {
        const cleanup = item.render?.(setting, group);
        if (typeof cleanup === "function") cleanups.push(cleanup);
        if (groupDef.cls?.includes("rl-settings-module-group")) {
          moduleSetting = setting;
        }
        const pathAlias = item.aliases?.at(-1);
        if (pathAlias) {
          const modeAlias = item.aliases[0];
          settingsByAlias.set(`${modeAlias}::${pathAlias}`, setting);
        }
      });
    }
  }

  const modeGroup = groups.find(({ def }) => def.cls?.includes("rl-settings-mode-group"))?.group;
  const subTabsGroup = groups.find(({ def }) => def.cls?.includes("rl-settings-subtabs-group"))?.group;
  const modeButtons = modeGroup.groupEl.querySelectorAll(".rl-segmented__item");
  const subTabRow = subTabsGroup.groupEl.querySelector(".rl-settings-subtabs-row");
  const headingTabRow = subTabsGroup.groupEl.querySelector(".rl-settings-heading-tabs-row");
  const visiblePanels = () => groups
    .filter(({ def }) => def.cls?.includes("rl-settings-panel") && !def.cls?.includes("rl-settings-infobox-group"))
    .filter(({ group }) => !group.groupEl.hidden);

  return {
    host,
    groups,
    moduleSetting,
    settingsByAlias,
    modeButtons,
    subTabsGroupEl: subTabsGroup.groupEl,
    subTabShell: subTabRow?.querySelector(".rl-tabs__shell"),
    subTabButtons: () => subTabRow?.querySelectorAll(".rl-tabs__trigger") ?? [],
    headingTabShell: headingTabRow?.querySelector(".rl-tabs__shell"),
    headingTabButtons: () => headingTabRow?.querySelectorAll(".rl-tabs__trigger") ?? [],
    visiblePanels,
    cleanupAll: () => { for (const fn of cleanups) fn(); },
  };
}

function getCategoryPages(tab) {
  return tab.getSettingDefinitions().at(-1).items;
}

function getModeLabel(mode, locale = "en") {
  return translatorForLocale(locale)(mode === "edit" ? "mode.edit" : "mode.read");
}

function getModuleRow(page) {
  return page.items.find((group) => group.cls?.includes("rl-settings-module-group")).items[0];
}

function getModeGroups(page, mode) {
  return page.items.filter(
    (item) => item.type === "group" && item.cls?.includes(`rl-settings-panel-${mode}`),
  );
}

test("home exposes global settings and 10 unified category entries without home mode switch", () => {
  const { tab } = fixture();
  const definitions = tab.getSettingDefinitions();
  assert.equal(definitions.length, 2, "Home has only global group and category entries group");
  const all = nativeFields(definitions);
  for (const name of ["Language", "Manage settings", "Manage transparent image backgrounds", "Changelog"]) {
    assert.deepEqual(all.find(({ item }) => item.name === name).pages, [], `${name} stays on home`);
  }
  const pages = getCategoryPages(tab);
  assert.equal(pages.length, 10);
  const t = translatorForLocale("en");
  assert.deepEqual(pages.map((p) => p.name), getSettingsTabs(t).map((tabDef) => tabDef.label));
  for (const page of pages) {
    assert.ok(!page.name.startsWith("Editing view · ") && !page.name.startsWith("Reading view · "));
  }
});

test("global actions export via modal, import via paste or JSON file, and reset both views with feedback", async ctx => {
  const { plugin, tab } = fixture();
  const definitions = nativeFields(tab.getSettingDefinitions());
  const setting = new Setting();
  const actions = definitions.find(({ item }) => item.name === "Manage settings").item;
  actions.render(setting);
  assert.deepEqual(actions.aliases, ["Import settings", "Export settings", "Reset settings"]);
  const importButton = setting.buttons.find((button) => button.label === "Import settings");
  const exportButton = setting.buttons.find((button) => button.label === "Export settings");
  const resetButton = setting.buttons.find((button) => button.label === "Reset settings");
  assert.equal(resetButton.destructive, true);
  assert.equal(resetButton.cta, true);

  // 1. Export modal defaults to layout-only JSON, toggles full backup cleanly, and copies the active JSON.
  plugin.settings.imageBackgroundOverrides["vault:private/diagram.png"] = { preset: "neutral-light-gray", customColor: "#dcdfe4" };
  plugin.settings.imageBackgroundOverrides["url:https://example.org/secret.png?token=abc"] = { preset: "custom", customColor: "#112233" };
  exportButton.click();
  const exportModal = Modal.current;
  assert.equal(exportModal.title, "Export settings");
  const exportTextarea = exportModal.contentEl.querySelector("textarea");
  assert.equal(exportTextarea.readOnly, true);
  const includeToggleSetting = exportModal.contentEl.settings[0];
  const exportFooter = exportModal.contentEl.settings[1];
  assert.equal(includeToggleSetting.toggle.value, false);
  const { language, schemaVersion, edit, read } = plugin.settings;
  assert.deepEqual(JSON.parse(exportTextarea.value), { language, schemaVersion, edit, read });
  assert.equal("imageBackgroundOverrides" in JSON.parse(exportTextarea.value), false);
  const copyButton = exportFooter.buttons[1];
  assert.equal(copyButton.label, "Copy to clipboard");
  assert.equal(copyButton.cta, true);
  copyButton.click();
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(exportModal.modalEl.ownerDocument.copied, [exportTextarea.value]);
  assert.equal(copyButton.label, "Copied");
  assert.equal(Notice.messages.at(-1), translatorForLocale("en")("notice.copied"));

  // Toggling full backup includes compacted per-image overrides and resets copy feedback.
  includeToggleSetting.toggle.change(true);
  assert.equal(copyButton.label, "Copy to clipboard");
  const fullExport = JSON.parse(exportTextarea.value);
  assert.deepEqual(fullExport.imageBackgroundOverrides, {
    "vault:private/diagram.png": { preset: "neutral-light-gray" },
    "url:https://example.org/secret.png?token=abc": { preset: "custom", customColor: "#112233" },
  });
  copyButton.click();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(exportModal.modalEl.ownerDocument.copied.at(-1), exportTextarea.value);
  exportFooter.buttons[0].click();
  assert.equal(exportModal.closed, true);
  plugin.settings.imageBackgroundOverrides = {};

  // 2. Import modal validates inline on paste and preserves settings on error.
  const before = structuredClone(plugin.settings);
  importButton.click();
  const importModal = Modal.current;
  assert.equal(importModal.title, "Import settings");
  const importTextarea = importModal.contentEl.querySelector("textarea");
  const errorEl = importModal.contentEl.querySelector(".rl-settings-transfer-error");
  const confirmImport = importModal.contentEl.settings[0].buttons[1];
  assert.equal(errorEl.hidden, true);
  const log = ctx.mock.method(console, "error", () => {});
  confirmImport.click();
  assert.equal(errorEl.hidden, false);
  assert.equal(errorEl.textContent, "Import failed: No settings JSON was provided.");
  assert.notEqual(importModal.closed, true);
  assert.deepEqual(plugin.settings, before);
  importTextarea.value = "{bad";
  importTextarea.dispatchEvent({ type: "input" });
  assert.equal(errorEl.hidden, true);
  confirmImport.click();
  assert.equal(errorEl.hidden, false);
  assert.equal(errorEl.textContent, "Import failed: The input is not valid JSON.");
  assert.deepEqual(plugin.settings, before);
  assert.deepEqual(log.mock.calls.map(call => call.arguments[1]?.code), ["emptyInput", "invalidJson"]);
  log.mock.restore();

  // Paste valid JSON and import.
  const pasted = cloneDefaultSettings();
  pasted.edit.body.lineHeight = 2.15;
  importTextarea.value = JSON.stringify(pasted, null, 2);
  importTextarea.dispatchEvent({ type: "input" });
  confirmImport.click();
  assert.equal(importModal.closed, true);
  assert.deepEqual(plugin.settings, pasted);
  assert.deepEqual(plugin.saved, pasted);
  assert.equal(tab.updates, 1, "Successful paste import refreshes the settings page");

  // 3. Import modal secondary "Import from JSON file" button supports cancel and valid JSON file import.
  importButton.click();
  const fileModal = Modal.current;
  const origCreateEl = fileModal.contentEl.createEl.bind(fileModal.contentEl);
  let input;
  let pickerOpened = 0;
  fileModal.contentEl.createEl = (tag, opts) => {
    if (tag !== "input") return origCreateEl(tag, opts);
    input = Object.assign(new EventTarget(), {
      ownerDocument: fileModal.modalEl.ownerDocument,
      isConnected: true,
      remove() { this.isConnected = false; },
      click() {
        assert.equal(this.ownerDocument, fileModal.modalEl.ownerDocument);
        assert.equal(this.isConnected, true);
        assert.equal(this.type, "file");
        assert.equal(this.accept, ".json,application/json");
        pickerOpened++;
      },
    });
    return input;
  };
  const fileButton = fileModal.contentEl.querySelector(".rl-settings-transfer-file-btn");
  fileButton.click();
  input.dispatchEvent(new Event("cancel"));
  assert.equal(input.isConnected, false);
  assert.deepEqual(plugin.settings, pasted, "Cancel must preserve the current settings");
  assert.notEqual(fileModal.closed, true);

  fileButton.click();
  const imported = cloneDefaultSettings();
  imported.language = "zh-CN";
  imported.imageBackgroundOverrides = { "vault:图.png": { preset: "custom", customColor: "#123456" } };
  imported.edit.body.lineHeight = 2.3;
  imported.read.body.lineHeight = 2.7;
  imported.edit.modules.body = false;
  imported.read.modules.body = false;
  input.files = [{ text: async () => JSON.stringify(imported) }];
  input.dispatchEvent(new Event("change"));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(pickerOpened, 2, "The picker can reopen after cancellation");
  assert.equal(input.isConnected, false);
  assert.equal(fileModal.closed, true);
  assert.deepEqual(plugin.settings, imported);
  assert.deepEqual(plugin.saved, imported);
  assert.equal(tab.updates, 2, "Successful file import refreshes the settings page");

  resetButton.click();
  const t = translatorForLocale(imported.language);
  assert.equal(Modal.current.title, t("resetAll.title"));
  assert.equal(Modal.current.description, t("resetAll.description"));
  assert.match(Modal.current.description, /清空.*单图.*背景/);
  assert.deepEqual(plugin.saved, imported, "Opening the confirmation must not reset settings");
  Modal.current.close();
  assert.deepEqual(plugin.settings, imported, "Closing the dialog must keep settings");
  resetButton.click();
  const cancel = Modal.current.contentEl.settings[0].buttons[0];
  assert.equal(cancel.label, t("actions.cancel"));
  cancel.click();
  assert.deepEqual(plugin.saved, imported, "Cancel must not persist a reset");
  assert.equal(tab.updates, 2);
  resetButton.click();
  const confirm = Modal.current.contentEl.settings[0].buttons[1];
  assert.equal(confirm.label, t("actions.resetAll"));
  assert.equal(confirm.destructive, true);
  assert.equal(confirm.cta, true);
  confirm.click();
  assert.equal(Modal.current.closed, true);
  const defaults = cloneDefaultSettings();
  defaults.language = imported.language;
  assert.deepEqual(plugin.settings, defaults, "Reset restores both views and retains the language");
  assert.deepEqual(plugin.saved.imageBackgroundOverrides, {});
  assert.equal(plugin.saved.language, "zh-CN");
  assert.deepEqual(plugin.saved, defaults);
  assert.equal(tab.updates, 3);
  assert.equal(Notice.messages.at(-1), translatorForLocale(imported.language)("notice.resetAll"));
});

test("catalog covers every applicable numeric setting, including all heading levels", () => {
  const defaults = cloneDefaultSettings();
  for (const mode of ["edit", "read"]) {
    const unused = mode === "edit"
      ? /^(body\.paragraphSpacingEm|(?:callout|blockquote)\.headings\.h[1-6]\.bottomPx|codeBlock\.margin(?:Top|Bottom)Em)$/
      : /^(body\.emptyLineHeightEm|headingDecoration\.firstHeading(?:PaddingTop|DecorOffset)Px|callout\.headings\.h[1-6]\.bottomEm|blockquote\.headings\.h[1-6]\.bottomPx|codeBlock\.innerSpacingEm|headingGap\.(?:body|callout|blockquote)\.emptyLineEm)$/;
    const expected = numericPaths(defaults[mode]).filter((path) => !unused.test(path)).sort();
    const fields = fieldsFor(mode);
    const numberFields = fields.filter((field) => !field.kind || field.kind === "number");
    assert.deepEqual(numberFields.map((field) => field.path.join(".")).sort(), expected, mode);
    const toggleFields = fields.filter((field) => field.kind === "toggle");
    assert.deepEqual(
      toggleFields.map((field) => field.path.join(".")).sort(),
      ["callout.stripContentIndent", "embeds.genericEnabled", "embeds.lineBreakImagesEnabled", "embeds.mediaEnabled", "imageBackground.enabled", "imageBackground.inlineEnabled"],
      mode,
    );
    const imageBgSlotFields = fields.filter((field) => field.kind === "imageBackgroundSlot");
    assert.deepEqual(
      imageBgSlotFields.map((field) => field.path.join(".")).sort(),
      ["imageBackground.corsFallback", "imageBackground.dark", "imageBackground.light"],
      mode,
    );
    for (const context of ["headings", "callout.headings", "blockquote.headings"]) {
      for (const level of HEADING_LEVELS) assert.ok(expected.includes(`${context}.${level}.lineHeight`));
    }
    assert.equal(numberFields.find((f) => f.path.join(".") === "body.emptyLineHeightEm")?.options.unit, mode === "edit" ? "em" : undefined);
    const bottom = numberFields.find((f) => f.path.join(".").startsWith("callout.headings.h6.bottom"));
    assert.equal(bottom.options.unit, mode === "edit" ? "em" : "px");
  }
});

test("single definitions pass indexes both modes with distinguishable labels and standalone search rendering", () => {
  const { plugin, tab } = fixture();
  plugin.settings.edit.modules.callouts = false;
  const all = nativeFields(tab.getSettingDefinitions());
  assert.ok(all.every(({ pages }) => pages.length <= 1), "Only home and detail pages");

  for (const mode of ["edit", "read"]) {
    const label = getModeLabel(mode);
    const definitions = all.filter(({ item, pages }) => pages.length > 0 && item.aliases?.[0] === label);
    assert.deepEqual(
      definitions.map(({ item }) => item.aliases.at(-1).replaceAll(" ", ".")).sort(),
      fieldsFor(mode).map((f) => f.path.join(".")).sort(),
    );
    for (const { item } of definitions) {
      assert.notEqual(item.visible, false);
      assert.notEqual(item.searchable, false);
      assert.ok(item.name.endsWith(`(${label})`), `Search name distinguishes mode: ${item.name}`);
    }
  }

  // Standalone rendering (as in search results) retains mode label and validates/saves directly to its mode.
  const h6Edit = all.find(({ item }) => item.aliases?.[0] === "Editing view" && item.aliases?.at(-1) === "callout headings h6 lineHeight");
  const settingEdit = renderField(h6Edit.item);
  assert.equal(settingEdit.disabled, true);
  assert.equal(settingEdit.name, "H6 line height (Editing view)");

  const listEdit = all.find(({ item }) => item.aliases?.[0] === "Editing view" && item.aliases?.at(-1) === "body listItemStartEm");
  const listRead = all.find(({ item }) => item.aliases?.[0] === "Reading view" && item.aliases?.at(-1) === "body listItemStartEm");
  const nativeEdit = renderField(listEdit.item);
  const nativeRead = renderField(listRead.item);
  assert.equal(nativeEdit.name, "Space above list items (Editing view)");
  assert.equal(nativeRead.name, "Space above list items (Reading view)");
  const readBefore = structuredClone(plugin.settings.read);
  nativeEdit.text.change("0.75");
  assert.equal(plugin.saved.edit.body.listItemStartEm, 0.75);
  assert.deepEqual(plugin.settings.read, readBefore);
  nativeEdit.text.change("-0.5");
  nativeEdit.text.change("not a number");
  assert.equal(plugin.settings.edit.body.listItemStartEm, 0.75);
  nativeRead.text.change("-0.5");
  assert.equal(plugin.saved.read.body.listItemStartEm, -0.5);
});

test("in-page navigation shares mode across categories, remembers groups, falls back safely, and hides single-group subtabs", () => {
  const { plugin, tab } = fixture();
  const pages = getCategoryPages(tab);
  const headingsPageDef = pages.find((p) => p.id === "headings");
  const calloutPageDef = pages.find((p) => p.id === "callout");
  const mermaidPageDef = pages.find((p) => p.id === "mermaid");

  // 1. Headings page: defaults to edit + firstLine; switch to read -> falls back to headings & hides subtabs (keeping H1-H6); switch back to edit -> restores firstLine.
  const headingsView = renderDeclarativePage(headingsPageDef);
  assert.equal(headingsView.subTabShell.hidden, false);
  assert.equal(headingsView.headingTabShell.hidden, true);
  assert.equal(headingsView.visiblePanels().length, 1);
  assert.equal(headingsView.visiblePanels()[0].group.heading, "First document line");
  assert.equal(headingsView.moduleSetting.nameEl.querySelector(".rl-badge")?.textContent, "Editing view");
  assert.ok(!headingsView.moduleSetting.desc.includes("·"), "Module description no longer contains middle dot");
  // In-page field uses concise name without mode suffix.
  assert.equal(headingsView.settingsByAlias.get("Editing view::headingDecoration firstHeadingPaddingTopPx").name, "First-line heading top adjustment");

  // Click "Reading view" mode button
  headingsView.modeButtons[1].click();
  assert.equal(headingsView.moduleSetting.nameEl.querySelector(".rl-badge")?.textContent, "Reading view");
  assert.ok(!headingsView.moduleSetting.desc.includes("·"));
  assert.equal(headingsView.subTabShell.hidden, true, "Reading view has only 1 heading group so subtabs hide");
  assert.equal(headingsView.headingTabShell.hidden, false, "H1-H6 selector stays visible");
  assert.equal(headingsView.subTabsGroupEl.hidden, false);
  assert.equal(headingsView.visiblePanels().length, 1);
  assert.equal(headingsView.visiblePanels()[0].group.heading, "Heading typography & spacing");
  assert.equal(headingsView.visiblePanels()[0].group.headingNameEl.querySelector(".rl-badge")?.textContent, "H1");

  // Select H3 in reading view
  headingsView.headingTabButtons()[2].click();
  assert.equal(headingsView.visiblePanels()[0].group.heading, "Heading typography & spacing");
  assert.equal(headingsView.visiblePanels()[0].group.headingNameEl.querySelector(".rl-badge")?.textContent, "H3");

  // Switch back to Editing view -> restores "firstLine"!
  headingsView.modeButtons[0].click();
  assert.equal(headingsView.moduleSetting.nameEl.querySelector(".rl-badge")?.textContent, "Editing view");
  assert.equal(headingsView.subTabShell.hidden, false);
  assert.equal(headingsView.visiblePanels()[0].group.heading, "First document line");

  // Switch to Reading view again so Callout inherits Reading view.
  headingsView.modeButtons[1].click();
  headingsView.cleanupAll();

  // 2. Callout page inherits Reading view, displays 10 sub-tabs, and switches cleanly without rebuilding.
  const calloutView = renderDeclarativePage(calloutPageDef);
  assert.equal(calloutView.modeButtons[1].getAttribute("aria-checked"), "true");
  assert.equal(calloutView.moduleSetting.nameEl.querySelector(".rl-badge")?.textContent, "Reading view");
  assert.equal(calloutView.subTabButtons().length, 10);
  assert.equal(calloutView.visiblePanels()[0].group.heading, "Card appearance & margins");
  // Switch sub-tab to Callout Headings (last tab)
  const headingsTabButton = calloutView.subTabButtons().find(btn => btn.querySelector(".rl-label")?.textContent === "H1–H6");
  assert.ok(headingsTabButton, "Callout Headings sub-tab should exist");
  headingsTabButton.click();
  assert.equal(calloutView.headingTabShell.hidden, false);
  assert.equal(calloutView.visiblePanels()[0].group.heading, "Headings inside Callout (H1–H6)");
  assert.equal(calloutView.visiblePanels()[0].group.headingNameEl.querySelector(".rl-badge")?.textContent, "H1");
  calloutView.headingTabButtons()[5].click();
  assert.equal(calloutView.visiblePanels()[0].group.heading, "Headings inside Callout (H1–H6)");
  assert.equal(calloutView.visiblePanels()[0].group.headingNameEl.querySelector(".rl-badge")?.textContent, "H6");
  // Edit H6 bottom px in reading view without affecting edit view.
  const editBefore = structuredClone(plugin.settings.edit);
  calloutView.settingsByAlias.get("Reading view::callout headings h6 bottomPx").text.change("11");
  assert.equal(plugin.settings.read.callout.headings.h6.bottomPx, 11);
  assert.deepEqual(plugin.settings.edit, editBefore);
  assert.equal(tab.updates, undefined, "Mode, sub-tab, and heading switches never call update()");
  calloutView.cleanupAll();

  // 3. Single-group non-heading category (Mermaid) hides subTabsGroup entirely.
  const mermaidView = renderDeclarativePage(mermaidPageDef);
  assert.equal(mermaidView.subTabsGroupEl.hidden, true);
  assert.equal(mermaidView.visiblePanels().length, 1);
  mermaidView.cleanupAll();
});

test("in-place module toggle updates mounted controls' disabled state and allows saving after re-enabling", () => {
  const { plugin, tab } = fixture();
  const bodyPage = getCategoryPages(tab).find((p) => p.id === "body");
  const view = renderDeclarativePage(bodyPage);
  const lineHeightSetting = view.settingsByAlias.get("Editing view::body lineHeight");

  assert.equal(lineHeightSetting.disabled, false);
  assert.equal(lineHeightSetting.text.inputEl.disabled, false);

  // Disable body module in-place via the module row toggle.
  view.moduleSetting.toggle.change(false);
  assert.equal(plugin.settings.edit.modules.body, false);
  assert.equal(lineHeightSetting.disabled, true);
  assert.equal(lineHeightSetting.text.inputEl.disabled, true);
  lineHeightSetting.text.change("2.4");
  assert.notEqual(plugin.settings.edit.body.lineHeight, 2.4, "Disabled mounted control blocks writes");

  // Re-enable body module in-place and confirm the SAME mounted control can now write.
  view.moduleSetting.toggle.change(true);
  assert.equal(plugin.settings.edit.modules.body, true);
  assert.equal(lineHeightSetting.disabled, false);
  assert.equal(lineHeightSetting.text.inputEl.disabled, false);
  lineHeightSetting.text.change("2.4");
  assert.equal(plugin.settings.edit.body.lineHeight, 2.4, "Re-enabled mounted control saves new value");
  assert.equal(tab.updates, undefined, "In-place module toggle does not rebuild the page");
  view.cleanupAll();
});

test("Callout indent toggles stay in sync across search, mode changes, module switches and section resets", () => {
  const { plugin, tab } = fixture();
  const t = translatorForLocale("en");
  const page = getCategoryPages(tab).find(p => p.id === "callout");
  const view = renderDeclarativePage(page);
  const [edit, read] = ["edit", "read"].map(mode => {
    const group = getModeGroups(page, mode).find(item => item.heading === t("callout.padding"));
    const index = group.items.findIndex(item => item.aliases.at(-1) === "callout stripContentIndent");
    assert.equal(group.items[index - 1]?.aliases.at(-1), "callout paddingRightPx");
    const search = renderField(group.items[index]);
    const label = getModeLabel(mode);
    assert.equal(search.name, `${t("callout.stripContentIndent")} (${label})`);
    const field = view.settingsByAlias.get(`${label}::callout stripContentIndent`);
    return { field, search };
  });

  edit.search.toggle.change(true);
  assert.equal(edit.field.toggle.value, true);
  assert.equal(plugin.saved.edit.callout.stripContentIndent, true);
  assert.equal(plugin.saved.read.callout.stripContentIndent, false);
  view.moduleSetting.toggle.change(false);
  assert.equal(edit.field.disabled, true);
  assert.equal(edit.field.toggle.disabled, true);
  assert.equal(edit.search.toggle.disabled, true);
  edit.field.toggle.change(false);
  assert.equal(plugin.settings.edit.callout.stripContentIndent, true, "Disabled controls cannot overwrite the preference");

  view.modeButtons[1].click();
  assert.equal(read.field.toggle.disabled, false);
  assert.equal(read.field.toggle.value, false);
  read.field.toggle.change(true);
  assert.equal(read.search.toggle.value, true);
  view.modeButtons[0].click();
  assert.equal(edit.field.toggle.disabled, true);
  assert.equal(edit.field.toggle.value, true);
  view.moduleSetting.toggle.change(true);
  assert.equal(edit.field.toggle.disabled, false);
  assert.equal(edit.search.toggle.disabled, false);
  view.moduleSetting.extraButton.click();
  assert.equal(edit.field.toggle.value, false);
  assert.equal(edit.search.toggle.value, false);
  assert.equal(plugin.saved.edit.callout.stripContentIndent, false);
  assert.equal(plugin.saved.read.callout.stripContentIndent, true);
  assert.equal(read.field.toggle.value, true);
  view.cleanupAll();
});

test("Callout indent classes follow each mode and are removed from the body on reset", () => {
  const { plugin } = fixture();
  const doc = createMockDocument();
  const variables = new Map();
  doc.body.style = { setProperty: variables.set.bind(variables), removeProperty: variables.delete.bind(variables) };
  plugin.applyAndScheduleSave = () => plugin.applyStyles(doc, plugin.currentStyles());
  const classes = doc.body.classList;
  plugin.setCalloutStripContentIndent("edit", true);
  assert.equal(classes.contains("rl-edit-callout-strip-indent"), true);
  assert.equal(classes.contains("rl-read-callout-strip-indent"), false);
  plugin.setCalloutStripContentIndent("read", true);
  plugin.resetSection("edit", "callout", "callouts");
  assert.equal(classes.contains("rl-edit-callout-strip-indent"), false);
  assert.equal(classes.contains("rl-read-callout-strip-indent"), true);
  plugin.setCalloutStripContentIndent("edit", true);
  plugin.resetAll();
  for (const mode of ["edit", "read"]) {
    assert.equal(plugin.getCalloutStripContentIndent(mode), false);
    assert.equal(classes.contains(`rl-${mode}-callout-strip-indent`), false);
  }
});

test("language refresh rebuilds translated search entries, preserves navigation state, and legacy hosts run cleanups", () => {
  const { plugin, tab } = fixture();
  tab.mode = "read";
  tab.activeGroupByTab.callout = "table";
  tab.refresh();
  assert.ok(nativeFields(tab.settingItems).some(({ item }) => item.name.startsWith("Body line height")));
  const languageRoute = nativeFields(tab.settingItems).find(({ item }) => item.name === "Language").pages;
  plugin.setLanguage("zh-CN");
  tab.refresh();
  const fields = nativeFields(tab.settingItems);
  assert.ok(fields.some(({ item }) => item.name.startsWith(translatorForLocale("zh-CN")("body.lineHeight"))));
  assert.ok(!fields.some(({ item }) => item.name.startsWith("Body line height")));
  assert.deepEqual(fields.find(({ item }) => item.name === translatorForLocale("zh-CN")("language.name")).pages, languageRoute,
    "The native language page must stay resolvable while its labels change");
  assert.equal(tab.mode, "read");
  assert.equal(tab.activeGroupByTab.callout, "table");
  assert.equal(tab.updates, 2);

  // Legacy (< 1.13.0) rendering: navigates into a page by stable ID, uses SettingGroup, and runs cleanups on back/hide.
  const update = PluginSettingTab.prototype.update;
  try {
    delete PluginSettingTab.prototype.update;
    tab.display();
    const pageButtons = tab.containerEl
      .querySelectorAll(".setting-item")
      .map((el) => el._setting?.extraButton)
      .filter(Boolean);
    assert.equal(pageButtons.length, 10);
    // Open Callout (index 3)
    pageButtons[3].click();
    assert.equal(tab.legacyPageId, "callout");
    assert.ok(tab.legacyCleanups.length > 0, "Legacy subpage collects render cleanups");
    const countBeforeBack = tab.legacyCleanups.length;
    let cleaned = 0;
    tab.legacyCleanups.push(() => { cleaned++; });
    // Click back button (first setting on detail page)
    tab.containerEl.querySelectorAll(".setting-item")[0]._setting.extraButton.click();
    assert.equal(tab.legacyPageId, null);
    assert.equal(cleaned, 1, "Navigating back invokes collected cleanups");
    assert.ok(tab.legacyCleanups.length < countBeforeBack);
    tab.hide();
    assert.equal(tab.legacyCleanups.length, 0);
  } finally {
    PluginSettingTab.prototype.update = update;
  }
});

test("only the six designated groups provide contextual help above their headings", () => {
  const { tab } = fixture();
  const t = translatorForLocale("en");
  const pages = getCategoryPages(tab);
  const expected = [
    ["body.list", t("list.groupDesc")],
    ["headingDecoration.appearance", t("decoration.groupDesc")],
    ["callout.mermaid", t("mermaid.groupDesc")],
    ["image.embeds", t("embeds.groupDesc")],
    ["image.imageBackground", t("imageBg.groupDesc")],
    ["mermaid.mermaid", t("mermaid.groupDesc")],
  ];
  for (const mode of ["edit", "read"]) {
    const catalog = new SettingsCatalog(t, mode);
    const help = getSettingsTabs(t).flatMap(tabDef => catalog.build(tabDef)
      .filter(group => group.infoBoxes !== undefined || group.footerInfoBoxes !== undefined)
      .map(group => [`${tabDef.id}.${group.id}`, { infoBoxes: group.infoBoxes, footerInfoBoxes: group.footerInfoBoxes }]));
    assert.deepEqual(help, expected.map(([id, message]) => [id, { infoBoxes: [message], footerInfoBoxes: undefined }]), mode);

    for (const [id, message] of expected) {
      const [tabId, groupId] = id.split(".");
      const page = pages.find(p => p.id === tabId);
      const groups = getModeGroups(page, mode);
      const groupTitle = catalog.build(getSettingsTabs(t).find(def => def.id === tabId))
        .find(group => group.id === groupId).title;
      const fieldIdx = groups.findIndex(group => group.heading === groupTitle);
      assert.ok(fieldIdx > 0, `${mode}.${id} should follow its top infobox`);
      const topGroup = groups[fieldIdx - 1];
      assert.ok(topGroup.cls?.includes("rl-settings-infobox-top"), `${mode}.${id} top class`);
      const boxes = renderField(topGroup.items[0]).settingEl.children;
      assert.deepEqual(boxes.map(box => box.children[1].text), [message], `${mode}.${id}`);
    }
  }
});

test("empty, whitespace and out-of-range inputs leave a zero-capable field unchanged and revert on blur", () => {
  const { plugin, tab } = fixture();
  const page = getCategoryPages(tab).find(p => p.id === "image");
  const { item } = nativeFields(getModeGroups(page, "edit")).find(({ item }) => item.aliases?.at(-1) === "image radiusPx");
  const { text } = renderField(item);
  text.change("17.5");
  assert.equal(plugin.saved.edit.image.radiusPx, 17.5);
  for (const raw of ["", " \t ", "-1", "129"]) {
    const before = plugin.saved;
    text.change(raw);
    assert.equal(plugin.settings.edit.image.radiusPx, 17.5);
    assert.equal(plugin.saved, before, `Unexpected save: ${JSON.stringify(raw)}`);
    text.inputEl.dispatchEvent({ type: "blur" });
    assert.equal(text.inputEl.value, "17.5");
  }
  text.change("0");
  assert.equal(plugin.saved.edit.image.radiusPx, 0);
});

test("rendered numeric controls distinguish CM6 padding from signed margins and offsets", () => {
  const { tab } = fixture();
  const pages = getCategoryPages(tab);
  for (const mode of ["edit", "read"]) {
    const fields = new Map(pages.flatMap(page => nativeFields(getModeGroups(page, mode)))
      .filter(({ item }) => item.aliases).map(({ item }) => [item.aliases.at(-1), item]));
    const check = (path, min) => {
      const item = fields.get(path.replaceAll(".", " "));
      assert.ok(item, `${mode}.${path}`);
      assert.equal(renderField(item).text.inputEl.min, String(min), `${mode}.${path}`);
    };
    check("headingDecoration.leftPx", -64);
    check("headingDecoration.marginRightPx", -64);
    check("callout.paragraphSpacingEm", -5);
    check("callout.mermaid.marginTopPx", -64);
    check("callout.mermaid.marginBottomPx", -64);
    check("callout.mermaid.lastEndPx", -64);
    check("blockquote.paragraphSpacingEm", mode === "edit" ? 0 : -5);
    if (mode === "read") check("body.paragraphSpacingEm", -5);
    for (const edge of ["Top", "Bottom"]) {
      check(`image.margin${edge}Px`, mode === "edit" ? 0 : -64);
      check(`callout.table.spacing${edge}Px`, -64);
      check(`blockquote.table.spacing${edge}Px`, -64);
      check(`table.spacing${edge}Px`, mode === "edit" ? 0 : -64);
    }
    for (const key of ["paragraph", "list", "quote", "code", "table", "image", "video", "callout"]) {
      check(`headingGap.callout.${key}Px`, -64);
    }
    for (const context of ["body", "blockquote"]) {
      for (const layer of ["ItemStart", "ItemEnd", "BlockStart", "BlockEnd"]) {
        check(`${context}.list${layer}Em`, mode === "edit" ? 0 : -5);
      }
    }
    for (const level of HEADING_LEVELS) {
      for (const edge of ["topEm", "bottomEm"]) {
        check(`headings.${level}.${edge}`, mode === "edit" ? 0 : -5);
        check(`blockquote.headings.${level}.${edge}`, mode === "edit" ? 0 : -5);
      }
    }
    for (const key of ["paragraph", "list", "quote", "code", "image", "video"]) {
      check(`headingGap.body.${key}Em`, mode === "edit" ? 0 : -5);
      if (key !== "image" && key !== "video") check(`headingGap.blockquote.${key}Px`, mode === "edit" ? 0 : -64);
    }
    if (mode === "edit") {
      for (const context of ["body", "callout", "blockquote"]) check(`headingGap.${context}.emptyLineEm`, 0);
    } else check("codeBlock.marginTopEm", -5);
  }
});

test("list tabs target the fields panel, not its help panel", () => {
  const { tab } = fixture();
  const view = renderDeclarativePage(getCategoryPages(tab).find(page => page.id === "body"));
  try {
    const list = view.subTabButtons()[1];
    list.click();
    const fields = view.visiblePanels()[0].group.groupEl;
    const help = view.groups.find(({ def, group }) => def.cls?.includes("rl-settings-infobox-group") && !group.groupEl.hidden);
    assert.ok(fields.id && help.group.groupEl.id);
    assert.notEqual(help.group.groupEl.id, fields.id);
    assert.equal(list.getAttribute("aria-controls"), fields.id);
  } finally {
    view.cleanupAll();
  }
});

test("fields sharing a panel retain one registration until its last field unmounts", () => {
  const { tab } = fixture();
  const page = getCategoryPages(tab).find(p => p.id === "body");
  const def = getModeGroups(page, "edit").find(group => group.heading && group.items.length >= 2);
  const host = createMockDocument().createElement("div");
  const group = new SettingGroup(host).addClass(...def.cls.split(/\s+/));
  const [first, second] = def.items.slice(0, 2).map(item => item.render(new Setting(group.listEl), group));
  const controller = tab.controllersByHost.get(host);
  assert.equal(controller.panels.size, 1);
  assert.ok(controller.panels.has(group.groupEl));
  first();
  assert.ok(controller.panels.has(group.groupEl));
  assert.equal(tab.controllersByHost.get(host), controller);
  second();
  assert.equal(controller.panels.size, 0);
  assert.equal(tab.controllersByHost.has(host), false);
});

test("segmented controls and tabs share focus listeners until the last control is destroyed", () => {
  const doc = createMockDocument();
  const options = { container: doc.createElement("div"), ariaLabel: "Mode", value: "edit",
    items: [{ value: "edit", label: "Edit" }, { value: "read", label: "Read" }], onChange() {} };
  const counts = () => ["keydown", "pointerdown", "mousedown"].map(type => doc.listenerCount(type));
  const segmented = createSegmentedControl(options);
  const tabs = createTabsControl({ ...options, variant: "line", size: "sm" });
  assert.deepEqual(counts(), [1, 1, 1]);
  segmented.destroy();
  assert.deepEqual(counts(), [1, 1, 1]);
  tabs.destroy();
  assert.deepEqual(counts(), [0, 0, 0]);
  const next = createSegmentedControl(options);
  assert.deepEqual(counts(), [1, 1, 1]);
  next.destroy();
  assert.deepEqual(counts(), [0, 0, 0]);
});

function assertMermaidHelp(modeGroups, topMessages, bottomMessages = [], targetHeading = undefined) {
  const fieldIdx = targetHeading === undefined
    ? modeGroups.findIndex(group => group.heading && !group.cls?.includes("rl-settings-infobox-group"))
    : modeGroups.findIndex(group => group.heading === targetHeading);
  assert.ok(fieldIdx >= 0, "Expected Mermaid field group");

  const checkBoxes = (group, messages, slot) => {
    assert.ok(group?.cls?.includes(`rl-settings-infobox-${slot}`), `Expected ${slot} infobox class`);
    const boxes = renderField(group.items[0]).settingEl.children;
    assert.deepEqual(boxes.map(box => box.children[1].text), messages);
    for (const box of boxes) {
      assert.equal(box.attr["data-callout"], "info");
      assert.equal(box.children[0].icon, "lucide-info");
    }
  };

  if (targetHeading === undefined) {
    const infoGroups = modeGroups.filter(group => group.cls?.includes("rl-settings-infobox-group"));
    const expectedCount = (topMessages.length ? 1 : 0) + (bottomMessages.length ? 1 : 0);
    assert.equal(infoGroups.length, expectedCount);
  }

  if (topMessages.length) {
    const topGroup = modeGroups[fieldIdx - 1];
    assert.ok(topGroup?.cls?.includes("rl-settings-infobox-group"), "Top infobox must precede Mermaid fields");
    checkBoxes(topGroup, topMessages, "top");
  }
  if (bottomMessages.length) {
    const bottomGroup = modeGroups[fieldIdx + 1];
    assert.ok(bottomGroup?.cls?.includes("rl-settings-infobox-group"), "Disabled notice must follow Mermaid fields");
    checkBoxes(bottomGroup, bottomMessages, "bottom");
  } else {
    assert.ok(!modeGroups[fieldIdx + 1]?.cls?.includes("rl-settings-infobox-bottom"), "Unexpected bottom infobox");
  }
}

test("Mermaid explains sizing above the card and places the 1.15+ disabled-width notice below it", () => {
  const { plugin, tab } = fixture();
  try {
    setHostApiVersion("1.14.4");
    for (const mode of ["edit", "read"]) {
      const page = getCategoryPages(tab).find((p) => p.id === "mermaid");
      const modeGroups = getModeGroups(page, mode);
      assertMermaidHelp(modeGroups, [translatorForLocale("en")("mermaid.groupDesc")]);
      const mermaidItems = nativeFields(modeGroups);
      const landscape = mermaidItems.find(({ item }) => item.aliases?.at(-1) === "mermaid landscapeMinWidthPx");
      const setting = renderField(landscape.item);
      assert.equal(setting.disabled, false);
      assert.notEqual(setting.text.inputEl.disabled, true);
      setting.text.change("520");
      assert.equal(plugin.settings[mode].mermaid.landscapeMinWidthPx, 520);

      const calloutPage = getCategoryPages(tab).find((p) => p.id === "callout");
      const calloutGroups = getModeGroups(calloutPage, mode);
      const calloutTitle = translatorForLocale("en")("callout.mermaid");
      assertMermaidHelp(calloutGroups, [translatorForLocale("en")("mermaid.groupDesc")], [], calloutTitle);
      const calloutLandscape = nativeFields(calloutGroups).find(({ item }) => item.aliases?.at(-1) === "callout mermaid landscapeMinWidthPx");
      const calloutSetting = renderField(calloutLandscape.item);
      assert.equal(calloutSetting.disabled, false);
      assert.notEqual(calloutSetting.text.inputEl.disabled, true);
      calloutSetting.text.change("610");
      assert.equal(plugin.settings[mode].callout.mermaid.landscapeMinWidthPx, 610);
      assert.equal(plugin.settings[mode].mermaid.landscapeMinWidthPx, 520);
    }

    setHostApiVersion("1.15.0");
    for (const locale of ["zh-CN", "zh-TW", "en", "ja"]) {
      plugin.setLanguage(locale);
      const t = translatorForLocale(locale);
      const page = getCategoryPages(tab).find((p) => p.id === "mermaid");
      const calloutPage = getCategoryPages(tab).find((p) => p.id === "callout");
      for (const mode of ["edit", "read"]) {
        const modeGroups = getModeGroups(page, mode, locale);
        const mermaidItems = nativeFields(modeGroups);
        const portrait = mermaidItems.find(({ item }) => item.aliases?.at(-1) === "mermaid portraitMaxWidthPct");
        assert.equal(renderField(portrait.item).disabled, false);

        const landscape = mermaidItems.find(({ item }) => item.aliases?.at(-1) === "mermaid landscapeMinWidthPx");
        const landscapeSetting = renderField(landscape.item);
        assert.equal(landscapeSetting.disabled, true);
        assert.equal(landscapeSetting.text.inputEl.disabled, true);
        landscapeSetting.text.change("640");
        assert.equal(plugin.settings[mode].mermaid.landscapeMinWidthPx, 520, "Disabled input must not mutate settings");

        assertMermaidHelp(modeGroups, [t("mermaid.groupDesc")], [t("mermaid.landscapeWidthDisabledNotice")]);

        const calloutGroups = getModeGroups(calloutPage, mode, locale);
        const calloutItems = nativeFields(calloutGroups);
        for (const alias of [
          "callout mermaid portraitMaxWidthPct",
          "callout mermaid portraitAspectRatio",
          "callout mermaid marginTopPx",
          "callout mermaid marginBottomPx",
          "callout mermaid lastEndPx",
        ]) {
          const item = calloutItems.find(({ item: candidate }) => candidate.aliases?.at(-1) === alias);
          assert.ok(item, `${locale}.${mode}.${alias}`);
          assert.equal(renderField(item.item).disabled, false);
        }
        const calloutLandscape = calloutItems.find(({ item }) => item.aliases?.at(-1) === "callout mermaid landscapeMinWidthPx");
        const calloutLandscapeSetting = renderField(calloutLandscape.item);
        assert.equal(calloutLandscapeSetting.disabled, true);
        assert.equal(calloutLandscapeSetting.text.inputEl.disabled, true);
        calloutLandscapeSetting.text.change("720");
        assert.equal(plugin.settings[mode].callout.mermaid.landscapeMinWidthPx, 610, "Disabled Callout input must not mutate settings");
        assertMermaidHelp(calloutGroups, [t("mermaid.groupDesc")], [t("mermaid.landscapeWidthDisabledNotice")], t("callout.mermaid"));
      }
    }

    const mermaidView = renderDeclarativePage(getCategoryPages(tab).find(p => p.id === "mermaid"));
    try {
      const visible = mermaidView.groups
        .filter(({ def, group }) => def.cls?.includes("rl-settings-panel") && !group.groupEl.hidden)
        .map(({ group }) => group.groupEl);
      assert.equal(visible.length, 3);
      const ids = visible.map(el => el.id);
      assert.equal(new Set(ids).size, 3, "Top infobox, fields, and bottom infobox must have distinct DOM IDs");
      assert.ok(ids[0].endsWith("-info-top"));
      assert.ok(!ids[1].includes("-info-"));
      assert.ok(ids[2].endsWith("-info-bottom"));
      const controller = mermaidView.groups.map(({ group }) => tab.controllersByHost.get(group.groupEl.parentElement)).find(Boolean);
      assert.equal(controller.findPanelId("edit", "mermaid"), ids[1]);
    } finally {
      mermaidView.cleanupAll();
    }

    tab.activeGroupByTab.callout = "mermaid";
    const calloutView = renderDeclarativePage(getCategoryPages(tab).find(p => p.id === "callout"));
    try {
      const visible = calloutView.groups
        .filter(({ def, group }) => def.cls?.includes("rl-settings-panel") && !group.groupEl.hidden)
        .map(({ group }) => group.groupEl);
      assert.equal(visible.length, 3);
      const ids = visible.map(el => el.id);
      assert.equal(new Set(ids).size, 3, "Callout Mermaid infoboxes and fields must have distinct DOM IDs");
      assert.ok(ids[0].endsWith("-info-top"));
      assert.ok(!ids[1].includes("-info-"));
      assert.ok(ids[2].endsWith("-info-bottom"));
    } finally {
      calloutView.cleanupAll();
    }
  } finally {
    setHostApiVersion("1.14.4");
  }
});

for (const mode of ["edit", "read"]) {
  test(`${mode}: nested Callout margins are independent and reset with appearance`, () => {
    const { plugin, tab } = fixture();
    tab.mode = mode;
    const current = plugin.settings[mode];
    const otherMode = mode === "edit" ? "read" : "edit";
    const other = plugin.settings[otherMode].callout;
    other.nestedMarginTopPx = 31;
    other.nestedMarginBottomPx = -7;
    const otherBefore = structuredClone(plugin.settings[otherMode]);
    const t = translatorForLocale("en");
    const page = getCategoryPages(tab).find((p) => p.id === "callout");
    const group = getModeGroups(page, mode).find((item) => item.heading === t("callout.appearance"));
    const aliases = group.items.map((item) => item.aliases.at(-1));
    const bottom = aliases.indexOf("callout marginBottomPx");
    assert.ok(bottom >= 0);
    assert.deepEqual(aliases.slice(bottom + 1, bottom + 3), ["callout nestedMarginTopPx", "callout nestedMarginBottomPx"]);
    const items = group.items.slice(bottom + 1, bottom + 3);
    const outer = [current.callout.marginTopPx, current.callout.marginBottomPx];
    const keys = ["nestedMarginTopPx", "nestedMarginBottomPx"];
    for (const [index, item] of items.entries()) {
      const field = renderField(item);
      assert.equal(field.disabled, false);
      const { min, max, step } = field.text.inputEl;
      assert.deepEqual({ unit: field.unit, min, max, step }, { unit: "px", min: "-64", max: "256", step: "0.5" });
      const sibling = keys[1 - index];
      const unchanged = current.callout[sibling];
      for (const value of [0, 13.5, -3]) {
        field.text.change(String(value));
        assert.equal(current.callout[keys[index]], value);
        assert.equal(current.callout[sibling], unchanged);
        assert.deepEqual([current.callout.marginTopPx, current.callout.marginBottomPx], outer);
      }
    }
    current.modules.callouts = false;
    for (const item of items) assert.equal(renderField(item).disabled, true);
    current.modules.callouts = true;
    renderField(getModuleRow(page)).extraButton.click();
    assert.deepEqual([current.callout.nestedMarginTopPx, current.callout.nestedMarginBottomPx], mode === "edit" ? [4, 4] : [10, 9]);
    assert.deepEqual(plugin.settings[otherMode], otherBefore);
  });

  test(`${mode}: Callout horizontal rule margins are independent and reset with the section`, () => {
    const { plugin, tab } = fixture();
    tab.mode = mode;
    const current = plugin.settings[mode];
    const otherMode = mode === "edit" ? "read" : "edit";
    const other = plugin.settings[otherMode];
    other.callout.hrMarginTopEm = 3;
    other.callout.hrMarginBottomEm = 4;
    const otherBefore = structuredClone(other);
    const t = translatorForLocale("en");
    const page = getCategoryPages(tab).find((p) => p.id === "callout");
    const modeGroups = getModeGroups(page, mode);
    const bodyIndex = modeGroups.findIndex((group) => group.heading === t("context.bodyGroup"));
    assert.ok(bodyIndex >= 0);
    const group = modeGroups[bodyIndex + 1];
    assert.equal(group.heading, t("callout.hr"));
    const keys = ["hrMarginTopEm", "hrMarginBottomEm"];
    assert.deepEqual(group.items.map((item) => item.aliases.at(-1)), keys.map((key) => `callout ${key}`));
    for (const [index, item] of group.items.entries()) {
      const field = renderField(item);
      assert.equal(field.disabled, false);
      const { min, max, step } = field.text.inputEl;
      assert.deepEqual({ unit: field.unit, min, max, step }, { unit: "em", min: "-5", max: "10", step: "0.01" });
      const sibling = keys[1 - index];
      const unchanged = current.callout[sibling];
      for (const value of [0, 1.25, -0.2]) {
        field.text.change(String(value));
        assert.equal(current.callout[keys[index]], value);
        assert.equal(current.callout[sibling], unchanged);
      }
    }
    current.modules.callouts = false;
    for (const item of group.items) assert.equal(renderField(item).disabled, true);
    current.modules.callouts = true;
    renderField(getModuleRow(page)).extraButton.click();
    assert.equal(current.callout.hrMarginTopEm, 0.55);
    assert.equal(current.callout.hrMarginBottomEm, mode === "edit" ? 0.6 : 0.5);
    assert.deepEqual(plugin.settings[otherMode], otherBefore);
  });

  test(`${mode}: Embedded content and Callout fields share sizing within their own section`, () => {
    const { plugin, tab } = fixture();
    tab.mode = mode;
    const current = plugin.settings[mode];
    const otherMode = mode === "edit" ? "read" : "edit";
    const t = translatorForLocale("en");
    assert.equal(t("tabs.image"), "Embedded content");
    const pages = getCategoryPages(tab);
    const page = pages.find((p) => p.id === "image");
    const groups = getModeGroups(page, mode).filter(group => !group.cls.includes("rl-settings-infobox-group"));
    assert.deepEqual(groups.map((group) => group.heading), [t("image.group"), t("embeds.group"), t("imageBg.group")]);
    const [body, switches, imageBgGroup] = groups;
    const aliases = (group) => group.items.map((item) => item.aliases.at(-1));
    assert.deepEqual(aliases(body), ["image maxWidthPct", "image radiusPx", "image marginTopPx", "image marginBottomPx"]);
    assert.deepEqual(aliases(switches), ["embeds mediaEnabled", "embeds genericEnabled", "embeds lineBreakImagesEnabled"]);
    assert.deepEqual(aliases(imageBgGroup), ["imageBackground enabled", "imageBackground inlineEnabled", "imageBackground dark", "imageBackground light", "imageBackground corsFallback"]);

    const quotePage = pages.find((p) => p.id === "blockquote");
    const quoteGroups = getModeGroups(quotePage, mode);
    const quoteEmbeds = quoteGroups.filter((group) => group.heading === t("blockquote.image"));
    assert.equal(quoteEmbeds.length, 1);
    const [quoteCard] = quoteEmbeds;
    assert.deepEqual(aliases(quoteCard), ["blockquote image maxWidthPct", "blockquote image radiusPx", "blockquote embedMarginTopPx", "blockquote embedMarginBottomPx"]);
    for (const [index, key, sibling] of [[2, "embedMarginTopPx", "embedMarginBottomPx"], [3, "embedMarginBottomPx", "embedMarginTopPx"]]) {
      const field = renderField(quoteCard.items[index]);
      const { min, max, step } = field.text.inputEl;
      assert.deepEqual({ unit: field.unit, min, max, step }, { unit: "px", min: mode === "edit" ? "0" : "-64", max: "256", step: "0.5" });
      const unchanged = current.blockquote[sibling];
      for (const value of mode === "edit" ? [0, 12.5] : [-4, 0, 12.5]) {
        field.text.change(String(value));
        assert.equal(current.blockquote[key], value);
        assert.equal(current.blockquote[sibling], unchanged);
      }
    }

    const calloutPage = pages.find((p) => p.id === "callout");
    const calloutGroups = getModeGroups(calloutPage, mode);
    const cards = calloutGroups.filter((group) => group.heading === t("callout.image"));
    assert.equal(cards.length, 1);
    const [card] = cards;
    assert.deepEqual(aliases(card), ["callout image maxWidthPct", "callout image radiusPx", "callout embedMarginTopPx", "callout embedMarginBottomPx", "callout lastEmbedEndPx"]);
    const table = calloutGroups.find((group) => group.heading === t("callout.table"));
    const bottom = aliases(table).indexOf("callout table spacingBottomPx");
    assert.ok(bottom >= 0);
    assert.equal(aliases(table)[bottom + 1], "callout lastTableEndPx");
    for (const item of [card.items[4], table.items[bottom + 1]]) {
      const field = renderField(item);
      assert.equal(field.unit, "px");
      assert.equal(field.text.inputEl.min, "-64");
      field.text.change("-3");
    }
    assert.equal(current.callout.lastEmbedEndPx, -3);
    assert.equal(current.callout.lastTableEndPx, -3);
    assert.deepEqual(fieldsFor(mode).filter((field) => field.path.at(-1) === "lastTableEndPx").map((field) => field.path),
      [["callout", "lastTableEndPx"]]);
    assert.equal("lastTableEndPx" in current.table, false);
    assert.equal("lastTableEndPx" in current.blockquote.table, false);
    for (const [index, key, sibling] of [[2, "embedMarginTopPx", "embedMarginBottomPx"], [3, "embedMarginBottomPx", "embedMarginTopPx"]]) {
      const field = renderField(card.items[index]);
      const { min, max, step } = field.text.inputEl;
      assert.deepEqual({ unit: field.unit, min, max, step }, { unit: "px", min: "-64", max: "256", step: "0.5" });
      const unchanged = current.callout[sibling];
      for (const value of [-3, 0, 25.5]) {
        field.text.change(String(value));
        assert.equal(current.callout[key], value);
        assert.equal(current.callout[sibling], unchanged);
      }
    }

    const gapPage = pages.find((p) => p.id === "headingGap");
    const fields = nativeFields(getModeGroups(gapPage, mode));
    const heading = (alias) => fields.find(({ item }) => item.aliases?.at(-1) === alias).item;
    const bodyGap = heading("headingGap body videoEm");
    const calloutGap = heading("headingGap callout videoPx");
    const quoteGap = heading("headingGap blockquote videoPx");
    const checkDisabled = (group, disabled) => {
      for (const item of group.items) assert.equal(renderField(item).disabled, disabled, item.aliases.at(-1));
    };
    for (const media of [true, false]) {
      for (const generic of [true, false]) {
        current.embeds = { mediaEnabled: media, genericEnabled: generic, lineBreakImagesEnabled: true };
        checkDisabled(body, false);
        checkDisabled(card, false);
        checkDisabled(quoteCard, false);
        assert.equal(renderField(bodyGap).disabled, !media && !generic);
        assert.equal(renderField(calloutGap).disabled, !media && !generic);
        assert.equal(renderField(quoteGap).disabled, !media && !generic);
      }
    }
    current.modules.images = false;
    checkDisabled(body, true);
    checkDisabled(imageBgGroup, true);
    checkDisabled(card, false);
    checkDisabled(quoteCard, false);
    for (const item of switches.items) {
      const setting = renderField(item);
      assert.notEqual(setting.disabled, true);
      setting.toggle.change(true);
    }
    assert.deepEqual(current.embeds, { mediaEnabled: true, genericEnabled: true, lineBreakImagesEnabled: true });
    renderField(switches.items[2]).toggle.change(false);
    assert.equal(current.embeds.lineBreakImagesEnabled, false);
    assert.equal(plugin.settings[otherMode].embeds.lineBreakImagesEnabled, true);
    renderField(switches.items[2]).toggle.change(true);
    current.modules.images = true;
    checkDisabled(imageBgGroup, false);

    // Image background inline toggle defaults to false, updates current mode only, and disables when master is off.
    const inlineItem = imageBgGroup.items[1];
    const inlineSetting = renderField(inlineItem);
    assert.equal(inlineSetting.toggle.value, false);
    assert.equal(inlineSetting.disabled, false);
    inlineSetting.toggle.change(true);
    assert.equal(current.imageBackground.inlineEnabled, true);
    assert.equal(plugin.settings[otherMode].imageBackground.inlineEnabled, false);

    // Image background preset dropdown switches in-place without calling update().
    const darkItem = imageBgGroup.items[2];
    const darkSetting = renderField(darkItem);
    assert.equal(darkSetting.colorPicker, undefined, "Preset neutral-light-gray hides color picker");
    darkSetting.dropdown.change("custom");
    assert.equal(current.imageBackground.dark.preset, "custom");
    assert.equal(tab.updates, undefined, "Preset change updates row in-place");
    assert.equal(darkSetting.colorPicker.value, "#dcdfe4");
    darkSetting.colorPicker.change("#A1B2C3");
    assert.equal(current.imageBackground.dark.customColor, "#a1b2c3");
    assert.equal(darkSetting.span.textContent, "#a1b2c3");
    darkSetting.dropdown.change("off");
    assert.equal(darkSetting.span.hidden, true);
    assert.equal(darkSetting.colorPicker.el.hidden, true);

    renderField(imageBgGroup.items[0]).toggle.change(false);
    assert.equal(current.imageBackground.enabled, false);
    assert.equal(renderField(imageBgGroup.items[0]).disabled, false);
    assert.equal(renderField(inlineItem).disabled, true);
    assert.equal(renderField(darkItem).disabled, true);
    current.modules.callouts = false;
    checkDisabled(card, true);
    checkDisabled(body, false);
    current.modules.callouts = true;
    current.modules.blockquotes = false;
    checkDisabled(quoteCard, true);
    checkDisabled(body, false);
    current.modules.blockquotes = true;

    const defaults = cloneDefaultSettings();
    current.image = { maxWidthPct: 63, radiusPx: 0, marginTopPx: 9, marginBottomPx: 15 };
    current.embeds.mediaEnabled = false;
    current.embeds.lineBreakImagesEnabled = false;
    current.body.lineHeight = 2.1;
    current.callout.image = { maxWidthPct: 74, radiusPx: 12 };
    current.callout.mermaid = { portraitMaxWidthPct: 70, portraitAspectRatio: 1.2, landscapeMinWidthPx: 600, marginTopPx: 20, marginBottomPx: 18, lastEndPx: 2 };
    current.blockquote.image = { maxWidthPct: 72, radiusPx: 14 };
    current.blockquote.embedMarginTopPx = 11;
    current.blockquote.embedMarginBottomPx = 13;
    plugin.settings[otherMode].callout.embedMarginTopPx = 31;
    plugin.settings[otherMode].callout.embedMarginBottomPx = -4;
    const otherBefore = structuredClone(plugin.settings[otherMode]);
    const calloutBefore = structuredClone(current.callout);
    const quoteBefore = structuredClone(current.blockquote);
    renderField(getModuleRow(page)).extraButton.click();
    assert.deepEqual(current.image, defaults[mode].image);
    assert.deepEqual(current.embeds, defaults[mode].embeds);
    assert.deepEqual(current.imageBackground, defaults[mode].imageBackground);
    assert.deepEqual(current.callout, calloutBefore);
    assert.deepEqual(current.blockquote, quoteBefore);
    assert.equal(current.body.lineHeight, 2.1);
    renderField(getModuleRow(calloutPage)).extraButton.click();
    assert.deepEqual(current.callout.image, defaults[mode].callout.image);
    assert.deepEqual(current.callout.mermaid, defaults[mode].callout.mermaid);
    assert.equal(current.callout.embedMarginTopPx, defaults[mode].callout.embedMarginTopPx);
    assert.equal(current.callout.embedMarginBottomPx, defaults[mode].callout.embedMarginBottomPx);
    assert.equal(current.callout.lastEmbedEndPx, defaults[mode].callout.lastEmbedEndPx);
    assert.equal(current.callout.lastTableEndPx, defaults[mode].callout.lastTableEndPx);
    renderField(getModuleRow(quotePage)).extraButton.click();
    assert.deepEqual(current.blockquote.image, defaults[mode].blockquote.image);
    assert.equal(current.blockquote.embedMarginTopPx, defaults[mode].blockquote.embedMarginTopPx);
    assert.equal(current.blockquote.embedMarginBottomPx, defaults[mode].blockquote.embedMarginBottomPx);
    assert.deepEqual(plugin.settings[otherMode], otherBefore);
  });
}

test("per-image background manager modal displays stats, filters, checks missing vault files, cleans safely, and paginates", () => {
  Notice.messages.length = 0;
  const vaultFiles = new Set(["assets/existing.png"]);
  const app = {
    vault: {
      getFileByPath: (path) => (vaultFiles.has(path) ? { path } : null),
    },
  };
  const plugin = new LayoutPlugin(app, { id: "refined-layout" });
  plugin.settings.language = "en";
  plugin.applyAndScheduleSave = () => { plugin.saved = structuredClone(plugin.settings); };
  plugin.settings.imageBackgroundOverrides = {
    "vault:assets/existing.png": { preset: "neutral-light-gray", customColor: "#dcdfe4" },
    "vault:assets/missing-1.png": { preset: "custom", customColor: "#112233" },
    "vault:assets/missing-2.png": { preset: "off", customColor: "#dcdfe4" },
    "url:https://example.org/chart.svg": { preset: "custom", customColor: "#445566" },
    "data:64:0123456789abcdef": { preset: "neutral-light-gray", customColor: "#dcdfe4" },
    "vault-link:unresolved.png": { preset: "off", customColor: "#dcdfe4" },
  };
  const tab = new RefinedLayoutSettingTab(app, plugin);

  // Home row shows aligned description and opens the manager modal.
  const all = nativeFields(tab.getSettingDefinitions());
  const homeItem = all.find(({ item }) => item.name === "Manage transparent image backgrounds").item;
  const homeSetting = new Setting();
  homeItem.render(homeSetting);
  assert.match(homeSetting.desc, /Follow automatic detection/);

  // Embedded content -> Transparent image background also exposes the contextual shortcut cleanly.
  const imagePage = getCategoryPages(tab).find((p) => p.id === "image");
  const shortcutGroups = imagePage.items.filter((group) => group.cls?.includes("rl-settings-overrides-shortcut"));
  assert.equal(shortcutGroups.length, 2, "Shortcut appears under both edit and read Transparent image background tabs");
  const shortcutSetting = new Setting();
  shortcutGroups[0].items[0].render(shortcutSetting);
  assert.equal(shortcutSetting.desc, homeSetting.desc);

  // Open the manager modal.
  homeSetting.buttons[0].click();
  const modal = Modal.current;
  assert.equal(modal.title, "Manage transparent image backgrounds");
  assert.equal(modal.contentEl.querySelector(".rl-image-overrides-summary-total").textContent, "6 saved");
  assert.equal(modal.contentEl.querySelectorAll(".rl-image-overrides-row").length, 6);
  const checkBtn = modal.contentEl.querySelector(".rl-image-overrides-check-btn");
  assert.equal(checkBtn.tooltip, "Check whether recorded local image files still exist in this vault (does not check external web images).");

  // Filter via Nemophila Tabs (with count badges) and test source-scoped clear.
  const tabByLabel = (label) => modal.contentEl.querySelectorAll(".rl-tabs__trigger")
    .find((btn) => btn.querySelector(".rl-label")?.textContent === label);
  const urlTab = tabByLabel("External URL");
  assert.equal(urlTab.querySelector(".rl-tabs__badge").textContent, "1");
  urlTab.click();
  assert.equal(modal.contentEl.querySelectorAll(".rl-image-overrides-row").length, 1);
  assert.equal(modal.contentEl.querySelector(".rl-image-overrides-label").textContent, "https://example.org/chart.svg");

  const clearUrlBtn = modal.contentEl.querySelector(".rl-image-overrides-clear-source-btn");
  assert.match(clearUrlBtn.textContent, /^Clear External URL/);
  clearUrlBtn.click();
  const confirmUrlModal = Modal.current;
  confirmUrlModal.contentEl.settings[0].buttons[1].click();
  assert.equal(plugin.getImageBackgroundOverridesStats().bySource.url, 0);
  assert.equal(plugin.getImageBackgroundOverridesStats().total, 5);
  assert.equal(modal.contentEl.querySelector(".rl-image-overrides-summary-total").textContent, "5 saved");

  // Run offline missing vault file check -> finds 2 missing files and switches to Missing tab with danger badge.
  modal.contentEl.querySelector(".rl-image-overrides-check-btn").click();
  assert.equal(tabByLabel("Missing").querySelector(".rl-tabs__badge").textContent, "2");
  assert.equal(modal.contentEl.querySelectorAll(".rl-image-overrides-row").length, 2);
  assert.equal(modal.contentEl.querySelectorAll(".rl-image-overrides-badge-missing").length, 2);

  // Simulate one file finishing sync right before clicking clean -> skippedExisting preserves it!
  vaultFiles.add("assets/missing-2.png");
  modal.contentEl.querySelector(".rl-image-overrides-clean-btn").click();
  assert.equal("vault:assets/missing-1.png" in plugin.settings.imageBackgroundOverrides, false);
  assert.equal("vault:assets/missing-2.png" in plugin.settings.imageBackgroundOverrides, true);
  assert.match(Notice.messages.at(-1), /Removed 1 missing record\(s\); kept 1 file\(s\)/);
  assert.equal(modal.contentEl.querySelector(".rl-image-overrides-banner").classList.contains("is-ok"), true);

  // If a new vault record arrives via external sync after an all-ok check, clear the stale banner.
  plugin.settings.imageBackgroundOverrides["vault:assets/synced-missing.png"] = { preset: "custom", customColor: "#abcdef" };
  plugin.notifySettingsChange();
  assert.equal(modal.contentEl.querySelector(".rl-image-overrides-banner"), null, "New vault key invalidates stale check banner");
  plugin.removeImageBackgroundOverrides(["vault:assets/synced-missing.png"]);

  // Single-row remove button deletes one item and keeps layout settings intact.
  plugin.settings.edit.body.lineHeight = 1.91;
  const firstRemove = modal.contentEl.querySelector(".rl-image-overrides-remove-btn");
  firstRemove.click();
  assert.equal(plugin.getImageBackgroundOverridesStats().total, 3);
  assert.equal(plugin.settings.edit.body.lineHeight, 1.91);

  // Clear all snapshots keys at confirmation time so a record synced during confirmation is preserved.
  const clearAllBtn = modal.contentEl.querySelector(".rl-image-overrides-clear-all-btn");
  clearAllBtn.click();
  const confirmAllModal = Modal.current;
  plugin.settings.imageBackgroundOverrides["url:https://synced.example.org/new.png"] = { preset: "custom", customColor: "#654321" };
  confirmAllModal.contentEl.settings[0].buttons[1].click();
  assert.equal(plugin.getImageBackgroundOverridesStats().total, 1, "Record synced during clear confirmation survives");
  assert.equal("url:https://synced.example.org/new.png" in plugin.settings.imageBackgroundOverrides, true);
  plugin.clearImageBackgroundOverrides();
  assert.equal(plugin.getImageBackgroundOverridesStats().total, 0);
  assert.equal(plugin.settings.edit.body.lineHeight, 1.91);
  assert.equal(modal.contentEl.querySelector(".rl-image-overrides-banner"), null, "Empty vault state clears stale check banner");
  assert.equal(modal.contentEl.querySelector(".rl-image-overrides-check-btn").disabled, true);
  assert.match(modal.contentEl.querySelector(".rl-image-overrides-empty").textContent, /No custom per-image backgrounds saved yet/);

  // Pagination renders PAGE_SIZE rows first, preserves scrollTop on Show more, and resets scrollTop on tab change.
  for (let i = 0; i < 95; i++) {
    plugin.settings.imageBackgroundOverrides[`vault:batch/img-${String(i).padStart(3, "0")}.png`] = {
      preset: "neutral-light-gray", customColor: "#dcdfe4",
    };
  }
  plugin.notifySettingsChange();
  assert.equal(modal.contentEl.querySelectorAll(".rl-image-overrides-row").length, 80);
  modal.contentEl.querySelector(".rl-image-overrides-list").scrollTop = 240;
  const moreBtn = modal.contentEl.querySelector(".rl-image-overrides-more-btn");
  assert.match(moreBtn.textContent, /15 remaining/);
  moreBtn.click();
  assert.equal(modal.contentEl.querySelectorAll(".rl-image-overrides-row").length, 95);
  assert.equal(modal.contentEl.querySelector(".rl-image-overrides-list").scrollTop, 240, "Show more preserves scroll position");
  assert.equal(modal.contentEl.querySelector(".rl-image-overrides-more-btn"), null);
  tabByLabel("Vault").click();
  assert.equal(modal.contentEl.querySelector(".rl-image-overrides-list").scrollTop, 0, "Filter change resets scroll position");

  modal.close();
});

test("open category page controls stay synchronized when external settings reload", async () => {
  const plugin = new LayoutPlugin({}, { id: "refined-layout" });
  plugin.settings.language = "en";
  plugin.applyAndScheduleSave = () => {};
  const external = cloneDefaultSettings();
  external.language = "en";
  external.edit.body.lineHeight = 2.05;
  external.edit.modules.body = false;
  plugin.loadData = async () => external;
  const tab = new RefinedLayoutSettingTab({}, plugin);
  const bodyPage = getCategoryPages(tab).find((p) => p.id === "body");
  const view = renderDeclarativePage(bodyPage);
  const lineHeightSetting = view.settingsByAlias.get("Editing view::body lineHeight");
  assert.equal(lineHeightSetting.text.value, String(cloneDefaultSettings().edit.body.lineHeight));
  assert.equal(view.moduleSetting.toggle.value, true);

  await plugin.onExternalSettingsChange();
  assert.equal(lineHeightSetting.text.value, "2.05");
  assert.equal(view.moduleSetting.toggle.value, false);
  assert.equal(lineHeightSetting.disabled, true);
  view.cleanupAll();
});
