import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

// Model only the host boundary used by definitions and control callbacks.
// Rendering, native indexing and navigation are verified in Obsidian itself.
const result = await build({
  stdin: {
    contents: `export * from "./src/settings-catalog";
      export * from "./src/settings";
      export * from "./src/settings-tab";
      export * from "./src/i18n/core";
      export { default as LayoutPlugin } from "./src/main";
      export { PluginSettingTab, Setting, Notice, Modal, setHostApiVersion } from "obsidian";`,
    resolveDir: fileURLToPath(new URL("../../", import.meta.url)),
    loader: "ts",
  },
  plugins: [{
    name: "host-boundary",
    setup(builder) {
      builder.onResolve({ filter: /^obsidian$/ }, () => ({ path: "obsidian", namespace: "host" }));
      builder.onLoad({ filter: /.*/, namespace: "host" }, () => ({ contents: `
        export class Plugin { constructor(app, manifest) { this.app = app; this.manifest = manifest; } }
        export class App {}
        export class Modal {
          contentEl = { settings: [], empty() { this.settings = []; } };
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
        function makeElement(options = {}) {
          return {
            cls: options.cls ?? "",
            text: options.text ?? "",
            attr: { ...(options.attr ?? {}) },
            children: [],
            empty() { this.children = []; this.text = ""; },
            addClass(...tokens) { this.cls = [this.cls, ...tokens].filter(Boolean).join(" "); },
            createDiv(childOptions = {}) {
              const child = makeElement(childOptions);
              this.children.push(child);
              return child;
            },
          };
        }
        export class PluginSettingTab {
          update() { this.updates = (this.updates ?? 0) + 1; this.settingItems = this.getSettingDefinitions(); }
        }
        export class Setting {
          constructor(container) { container?.settings.push(this); this.buttons = []; this.settingEl = makeElement(); }
          controlEl = { createSpan: (value) => { this.unit = value.text; this.span = { textContent: value.text }; return this.span; } };
          setName(value) { this.name = value; return this; }
          setDesc(value) { this.desc = value; return this; }
          setClass() { return this; }
          setDisabled(value) { this.disabled = value; return this; }
          addText(callback) {
            const text = { inputEl: { addClass() {} }, setValue(value) { this.value = value; return this; }, onChange(fn) { this.change = fn; return this; } };
            this.text = text; callback(text); return this;
          }
          addToggle(callback) {
            const toggle = { setValue(value) { this.value = value; return this; }, setDisabled(value) { this.disabled = value; return this; }, onChange(fn) { this.change = fn; return this; } };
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
            const picker = {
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
            const button = {
              setButtonText(value) { this.label = value; return this; },
              setTooltip(value) { this.tooltip = value; return this; },
              setWarning() { this.warning = true; return this; },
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
  translatorForLocale, RefinedLayoutSettingTab, LayoutPlugin, PluginSettingTab, Setting, Notice, Modal, setHostApiVersion,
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

test("global actions import through the clicked window and reset both views with feedback", async () => {
  const { plugin, tab } = fixture();
  const definitions = nativeFields(tab.getSettingDefinitions());
  const setting = new Setting();
  const settingsDocument = {};
  let input;
  let pickerOpened = 0;
  // A connected control in a secondary document. No main-window createEl is
  // available: the import action must create its input through this control.
  setting.controlEl.createEl = (tag) => {
    assert.equal(tag, "input");
    input = Object.assign(new EventTarget(), {
      ownerDocument: settingsDocument,
      isConnected: true,
      remove() { this.isConnected = false; },
      click() {
        assert.equal(this.ownerDocument, settingsDocument);
        assert.equal(this.isConnected, true);
        assert.equal(this.type, "file");
        assert.equal(this.accept, ".json,application/json");
        pickerOpened++;
      },
    });
    return input;
  };
  const actions = definitions.find(({ item }) => item.name === "Manage settings").item;
  actions.render(setting);
  assert.deepEqual(actions.aliases, ["Import settings", "Export settings", "Reset settings"]);
  const importButton = setting.buttons.find((button) => button.label === "Import settings");
  const resetButton = setting.buttons.find((button) => button.label === "Reset settings");
  assert.equal(resetButton.destructive, true);
  assert.equal(resetButton.cta, true);
  const before = structuredClone(plugin.settings);
  importButton.click();
  input.dispatchEvent(new Event("cancel"));
  assert.equal(input.isConnected, false);
  assert.deepEqual(plugin.settings, before, "Cancel must preserve the current settings");
  assert.equal(plugin.saved, undefined);

  importButton.click();
  const imported = cloneDefaultSettings();
  imported.language = "zh-CN";
  imported.edit.body.lineHeight = 2.3;
  imported.read.body.lineHeight = 2.7;
  imported.edit.modules.body = false;
  imported.read.modules.body = false;
  input.files = [{ text: async () => JSON.stringify(imported) }];
  input.dispatchEvent(new Event("change"));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(pickerOpened, 2, "The picker can reopen after cancellation");
  assert.equal(input.isConnected, false);
  assert.deepEqual(plugin.settings, imported);
  assert.deepEqual(plugin.saved, imported);
  assert.equal(tab.updates, 1, "Successful import refreshes the settings page");

  resetButton.click();
  const t = translatorForLocale(imported.language);
  assert.equal(Modal.current.title, t("resetAll.title"));
  assert.equal(Modal.current.description, t("resetAll.description"));
  assert.deepEqual(plugin.saved, imported, "Opening the confirmation must not reset settings");
  Modal.current.close();
  assert.deepEqual(plugin.settings, imported, "Closing the dialog must keep settings");
  resetButton.click();
  const cancel = Modal.current.contentEl.settings[0].buttons[0];
  assert.equal(cancel.label, t("actions.cancel"));
  cancel.click();
  assert.deepEqual(plugin.saved, imported, "Cancel must not persist a reset");
  assert.equal(tab.updates, 1);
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
  assert.deepEqual(plugin.saved, defaults);
  assert.equal(tab.updates, 2);
  assert.equal(Notice.messages.at(-1), translatorForLocale(imported.language)("notice.resetAll"));
});

test("catalog covers every applicable numeric setting, including all heading levels", () => {
  const defaults = cloneDefaultSettings();
  for (const mode of ["edit", "read"]) {
    const unused = mode === "edit"
      ? /^(body\.paragraphSpacingEm|(?:callout|blockquote)\.headings\.h[1-6]\.bottomPx|codeBlock\.margin(?:Top|Bottom)Em)$/
      : /^(body\.emptyLineHeightEm|headingDecoration\.firstHeading(?:PaddingTop|DecorOffset)Px|callout\.headings\.h[1-6]\.bottomEm|blockquote\.headings\.h[1-6]\.bottomPx|codeBlock\.innerSpacingEm|headingGap\.(?:callout|blockquote)\.emptyLineEm)$/;
    const expected = numericPaths(defaults[mode]).filter((path) => !unused.test(path)).sort();
    const fields = fieldsFor(mode);
    const numberFields = fields.filter((field) => !field.kind || field.kind === "number");
    assert.deepEqual(numberFields.map((field) => field.path.join(".")).sort(), expected, mode);
    const toggleFields = fields.filter((field) => field.kind === "toggle");
    assert.deepEqual(
      toggleFields.map((field) => field.path.join(".")).sort(),
      ["embeds.genericEnabled", "embeds.mediaEnabled", "imageBackground.enabled"],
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

test("two-level navigation indexes every field in the selected mode, including inactive modules", () => {
  const { plugin, tab } = fixture();
  plugin.settings.edit.modules.callouts = false;
  for (const [mode, label] of [["edit", "Editing view"], ["read", "Reading view"]]) {
    tab.mode = mode;
    const all = nativeFields(tab.getSettingDefinitions());
    assert.ok(all.every(({ pages }) => pages.length <= 1), "Only home and detail pages");
    for (const name of ["Language", "Manage settings"]) {
      assert.deepEqual(all.find(({ item }) => item.name === name).pages, [], "Global controls stay on home");
    }
    assert.ok(all.every(({ pages }) => pages.length === 0 || pages[0].startsWith(`${label} · `)), "Category titles identify the selected mode");
    const definitions = all.filter(({ item, pages }) => pages.length > 0 && item.aliases);
    assert.ok(definitions.every(({ item }) => item.aliases[0] === label));
    assert.deepEqual(definitions.map(({ item }) => item.aliases.at(-1).replaceAll(" ", ".")).sort(), fieldsFor(mode).map((f) => f.path.join(".")).sort());
    for (const { item } of definitions) {
      assert.notEqual(item.visible, false);
      assert.notEqual(item.searchable, false);
    }
  }
  tab.mode = "edit";
  const h6 = nativeFields(tab.getSettingDefinitions()).find(({ item }) => item.aliases?.at(-1) === "callout headings h6 lineHeight");
  const setting = new Setting();
  h6.item.render(setting);
  assert.equal(setting.disabled, true);
});

test("detail controls validate values and keep captured mode when the home mode changes", () => {
  const { plugin, tab } = fixture();
  for (const [mode, label, value] of [["edit", "Editing view", "0.75"], ["read", "Reading view", "-0.5"]]) {
    tab.mode = mode;
    const definitions = nativeFields(tab.getSettingDefinitions());
    tab.mode = mode === "edit" ? "read" : "edit";
    const path = ["body", "listItemStartEm"];
    const found = definitions.find(({ item }) => item.aliases?.[0] === label && item.aliases?.at(-1) === path.join(" "));
    const native = new Setting();
    found.item.render(native);
    const home = new Setting();
    tab.renderNumber(home, mode, fieldsFor(mode).find((f) => f.path.join(".") === path.join(".")));
    assert.equal(native.text.value, home.text.value);
    assert.equal(native.text.inputEl.min, home.text.inputEl.min);
    const other = structuredClone(plugin.settings[tab.mode]);
    native.text.change(value);
    assert.equal(plugin.saved[mode].body.listItemStartEm, Number(value));
    assert.deepEqual(plugin.settings[tab.mode], other);
    home.text.change("1.25");
    assert.equal(plugin.saved[mode].body.listItemStartEm, 1.25);
    native.text.change(mode === "edit" ? "-0.5" : "-100");
    native.text.change("not a number");
    assert.equal(plugin.settings[mode].body.listItemStartEm, 1.25);
  }
});

test("language refresh rebuilds translated search entries and older hosts retain the home UI", () => {
  const { plugin, tab } = fixture();
  tab.refresh();
  assert.ok(nativeFields(tab.settingItems).some(({ item }) => item.name === "Body line height"));
  const languageRoute = nativeFields(tab.settingItems).find(({ item }) => item.name === "Language").pages;
  plugin.setLanguage("zh-CN");
  tab.refresh();
  const fields = nativeFields(tab.settingItems);
  assert.ok(fields.some(({ item }) => item.name === translatorForLocale("zh-CN")("body.lineHeight")));
  assert.ok(!fields.some(({ item }) => item.name === "Body line height"));
  assert.deepEqual(fields.find(({ item }) => item.name === translatorForLocale("zh-CN")("language.name")).pages, languageRoute,
    "The native language page must stay resolvable while its labels change");
  assert.equal(tab.updates, 2);

  const update = PluginSettingTab.prototype.update;
  let rendered = 0;
  tab.renderHome = () => { rendered++; };
  try {
    delete PluginSettingTab.prototype.update;
    tab.refresh();
    tab.display();
    assert.equal(rendered, 2);
    assert.equal(tab.updates, 2);
  } finally {
    PluginSettingTab.prototype.update = update;
  }
});

test("Mermaid landscape minimum width stays active below 1.15 and shows a localized infobox while disabled on 1.15+", () => {
  const { plugin, tab } = fixture();
  try {
    setHostApiVersion("1.14.4");
    for (const mode of ["edit", "read"]) {
      tab.mode = mode;
      const all = nativeFields(tab.getSettingDefinitions());
      const mermaidItems = all.filter(({ pages }) => pages[0]?.endsWith(`· ${translatorForLocale("en")("tabs.mermaid")}`));
      assert.equal(mermaidItems.filter(({ item }) => item.searchable === false).length, 0, "No infobox below 1.15");
      const landscape = mermaidItems.find(({ item }) => item.aliases?.at(-1) === "mermaid landscapeMinWidthPx");
      const setting = new Setting();
      landscape.item.render(setting);
      assert.equal(setting.disabled, false);
      assert.notEqual(setting.text.inputEl.disabled, true);
      setting.text.change("520");
      assert.equal(plugin.settings[mode].mermaid.landscapeMinWidthPx, 520);
    }

    setHostApiVersion("1.15.0");
    for (const locale of ["zh-CN", "zh-TW", "en", "ja"]) {
      plugin.setLanguage(locale);
      const t = translatorForLocale(locale);
      for (const mode of ["edit", "read"]) {
        tab.mode = mode;
        const pageLabel = `${t(mode === "edit" ? "mode.edit" : "mode.read")} · ${t("tabs.mermaid")}`;
        const mermaidItems = nativeFields(tab.getSettingDefinitions()).filter(({ pages }) => pages[0] === pageLabel);
        const portrait = mermaidItems.find(({ item }) => item.aliases?.at(-1) === "mermaid portraitMaxWidthPct");
        const portraitSetting = new Setting();
        portrait.item.render(portraitSetting);
        assert.equal(portraitSetting.disabled, false);

        const landscape = mermaidItems.find(({ item }) => item.aliases?.at(-1) === "mermaid landscapeMinWidthPx");
        const landscapeSetting = new Setting();
        landscape.item.render(landscapeSetting);
        assert.equal(landscapeSetting.disabled, true);
        assert.equal(landscapeSetting.text.inputEl.disabled, true);
        landscapeSetting.text.change("640");
        assert.equal(plugin.settings[mode].mermaid.landscapeMinWidthPx, 520, "Disabled input must not mutate settings");

        const infoBoxes = mermaidItems.filter(({ item }) => item.searchable === false);
        assert.equal(infoBoxes.length, 1);
        const infoSetting = new Setting();
        infoBoxes[0].item.render(infoSetting);
        assert.equal(infoSetting.settingEl.children.length, 1);
        const callout = infoSetting.settingEl.children[0];
        assert.equal(callout.cls, "callout rl-settings-infobox");
        assert.equal(callout.attr["data-callout"], "info");
        assert.equal(callout.children[0].icon, "lucide-info");
        assert.equal(callout.children[1].text, t("mermaid.landscapeWidthDisabledNotice"));
      }
    }
  } finally {
    setHostApiVersion("1.14.4");
  }
});

function renderField(item) {
  const setting = new Setting();
  item.render(setting);
  return setting;
}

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
    const label = t(mode === "edit" ? "mode.edit" : "mode.read");
    const page = tab.getSettingDefinitions().at(-1).items.find(item => item.name === `${label} · Callout`);
    const group = page.items.find(item => item.heading === t("callout.appearance"));
    const aliases = group.items.map(item => item.aliases.at(-1));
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
    renderField(page.items[0]).extraButton.click();
    assert.deepEqual([current.callout.nestedMarginTopPx, current.callout.nestedMarginBottomPx], mode === "edit" ? [4, 2] : [10, 9]);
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
    const label = t(mode === "edit" ? "mode.edit" : "mode.read");
    const page = tab.getSettingDefinitions().at(-1).items.find(item => item.name === `${label} · Callout`);
    const bodyIndex = page.items.findIndex(group => group.heading === t("context.bodyGroup"));
    assert.ok(bodyIndex >= 0);
    const group = page.items[bodyIndex + 1];
    assert.equal(group.heading, t("callout.hr"));
    const keys = ["hrMarginTopEm", "hrMarginBottomEm"];
    assert.deepEqual(group.items.map(item => item.aliases.at(-1)), keys.map(key => `callout ${key}`));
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
    renderField(page.items[0]).extraButton.click();
    assert.equal(current.callout.hrMarginTopEm, 0.55);
    assert.equal(current.callout.hrMarginBottomEm, 0.6);
    assert.deepEqual(plugin.settings[otherMode], otherBefore);
  });

  test(`${mode}: Embedded content and Callout fields share sizing within their own section`, () => {
    const { plugin, tab } = fixture();
    tab.mode = mode;
    const current = plugin.settings[mode];
    const otherMode = mode === "edit" ? "read" : "edit";
    const t = translatorForLocale("en");
    const label = t(mode === "edit" ? "mode.edit" : "mode.read");
    assert.equal(t("tabs.image"), "Embedded content");
    const pages = tab.getSettingDefinitions().at(-1).items;
    const page = pages.find(item => item.name === `${label} · ${t("tabs.image")}`);
    const groups = page.items.filter(item => item.type === "group");
    assert.deepEqual(groups.map(group => group.heading), [t("image.group"), t("embeds.group"), t("imageBg.group")]);
    const [body, switches, imageBgGroup] = groups;
    const aliases = group => group.items.map(item => item.aliases.at(-1));
    assert.deepEqual(aliases(body), ["image maxWidthPct", "image radiusPx", "image marginTopPx", "image marginBottomPx"]);
    assert.deepEqual(aliases(switches), ["embeds mediaEnabled", "embeds genericEnabled"]);
    assert.deepEqual(aliases(imageBgGroup), ["imageBackground enabled", "imageBackground dark", "imageBackground light", "imageBackground corsFallback"]);

    const calloutPage = pages.find(item => item.name === `${label} · Callout`);
    const cards = calloutPage.items.filter(group => group.heading === t("callout.image"));
    assert.equal(cards.length, 1);
    const [card] = cards;
    assert.deepEqual(aliases(card), ["callout image maxWidthPct", "callout image radiusPx", "callout embedMarginTopPx", "callout embedMarginBottomPx", "callout lastEmbedEndPx"]);
    const table = calloutPage.items.find(group => group.heading === t("callout.table"));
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
    assert.deepEqual(fieldsFor(mode).filter(field => field.path.at(-1) === "lastTableEndPx").map(field => field.path),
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
    const fields = nativeFields(pages);
    const heading = alias => fields.find(({ item }) => item.aliases?.at(-1) === alias).item;
    const bodyGap = heading("headingGap body videoEm");
    const calloutGap = heading("headingGap callout videoPx");
    const quoteGap = heading("headingGap blockquote videoPx");
    const checkDisabled = (group, disabled) => {
      for (const item of group.items) assert.equal(renderField(item).disabled, disabled, item.aliases.at(-1));
    };
    for (const media of [true, false]) {
      for (const generic of [true, false]) {
        current.embeds = { mediaEnabled: media, genericEnabled: generic };
        checkDisabled(body, false);
        checkDisabled(card, false);
        assert.equal(renderField(bodyGap).disabled, !media && !generic);
        assert.equal(renderField(calloutGap).disabled, !media && !generic);
        assert.equal(renderField(quoteGap).disabled, !media);
      }
    }
    current.modules.images = false;
    checkDisabled(body, true);
    checkDisabled(imageBgGroup, true);
    checkDisabled(card, false);
    for (const item of switches.items) {
      const setting = renderField(item);
      assert.notEqual(setting.disabled, true);
      setting.toggle.change(true);
    }
    assert.deepEqual(current.embeds, { mediaEnabled: true, genericEnabled: true });
    current.modules.images = true;
    checkDisabled(imageBgGroup, false);

    // Image background preset dropdown, conditional color picker, and disable propagation.
    const darkItem = imageBgGroup.items[1];
    assert.equal(renderField(darkItem).colorPicker, undefined, "Preset neutral-light-gray hides color picker");
    renderField(darkItem).dropdown.change("custom");
    assert.equal(current.imageBackground.dark.preset, "custom");
    const customDarkField = renderField(darkItem);
    assert.equal(customDarkField.colorPicker.value, "#dcdfe4");
    customDarkField.colorPicker.change("#A1B2C3");
    assert.equal(current.imageBackground.dark.customColor, "#a1b2c3");
    assert.equal(customDarkField.span.textContent, "#a1b2c3");
    renderField(imageBgGroup.items[0]).toggle.change(false);
    assert.equal(current.imageBackground.enabled, false);
    assert.equal(renderField(imageBgGroup.items[0]).disabled, false);
    assert.equal(renderField(darkItem).disabled, true);
    current.modules.callouts = false;
    checkDisabled(card, true);
    checkDisabled(body, false);
    current.modules.callouts = true;

    const defaults = cloneDefaultSettings();
    current.image = { maxWidthPct: 63, radiusPx: 0, marginTopPx: 9, marginBottomPx: 15 };
    current.embeds.mediaEnabled = false;
    current.body.lineHeight = 2.1;
    current.callout.image = { maxWidthPct: 74, radiusPx: 12 };
    plugin.settings[otherMode].callout.embedMarginTopPx = 31;
    plugin.settings[otherMode].callout.embedMarginBottomPx = -4;
    const otherBefore = structuredClone(plugin.settings[otherMode]);
    const calloutBefore = structuredClone(current.callout);
    renderField(page.items[0]).extraButton.click();
    assert.deepEqual(current.image, defaults[mode].image);
    assert.deepEqual(current.embeds, defaults[mode].embeds);
    assert.deepEqual(current.imageBackground, defaults[mode].imageBackground);
    assert.deepEqual(current.callout, calloutBefore);
    assert.equal(current.body.lineHeight, 2.1);
    renderField(calloutPage.items[0]).extraButton.click();
    assert.deepEqual(current.callout.image, defaults[mode].callout.image);
    assert.equal(current.callout.embedMarginTopPx, 12);
    assert.equal(current.callout.embedMarginBottomPx, 12);
    assert.equal(current.callout.lastEmbedEndPx, 6);
    assert.equal(current.callout.lastTableEndPx, 6);
    assert.deepEqual(plugin.settings[otherMode], otherBefore);
  });
}
