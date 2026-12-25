import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const bundle = await build({
  stdin: {
    contents: `export { default as LayoutPlugin } from "./src/main";
      export { copyTextToClipboard, serializeSettings } from "./src/settings-export";
      export { cloneDefaultSettings } from "./src/settings";
      export { getTranslator } from "./src/i18n";
      export { notices } from "obsidian";`,
    resolveDir: fileURLToPath(new URL("../../", import.meta.url)),
    loader: "ts",
  },
  loader: { ".md": "text" },
  banner: { js: "const window = globalThis;" },
  plugins: [{
    name: "export-host",
    setup(builder) {
      builder.onResolve({ filter: /^obsidian$/ }, () => ({ path: "obsidian", namespace: "host" }));
      builder.onLoad({ filter: /.*/, namespace: "host" }, () => ({ contents: `
        export const Platform = { isMobile: false };
        export const notices = [];
        export class Notice { constructor(message) { notices.push(message); } }
        export class Plugin {}
        export class Menu {}
        export class Modal {}
        export class PluginSettingTab {}
        export class Component {}
        export class MarkdownRenderer {}
        export class Setting {}
        export class SettingGroup {}
        export function getLanguage() { return "en"; }
        export function requireApiVersion() { return true; }
        export function setIcon() {}
        export function setTooltip() {}
      ` }));
    },
  }],
  bundle: true, format: "esm", platform: "node", write: false,
});
const { LayoutPlugin, copyTextToClipboard, serializeSettings, cloneDefaultSettings, getTranslator, notices } =
  await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`);

function fixture() {
  notices.length = 0;
  const plugin = new LayoutPlugin({});
  plugin.settings = cloneDefaultSettings();
  plugin.settings.language = "zh-CN";
  plugin.settings.edit.body.lineHeight = 1.23;
  plugin.settings.read.image.maxWidthPct = 73;
  const applied = [];
  plugin.applyAndScheduleSave = scope => applied.push({ scope, settings: structuredClone(plugin.settings) });
  return { plugin, applied };
}

test("shared exports omit private image keys while explicit backups retain compact overrides and both modes", () => {
  const { plugin } = fixture();
  const { schemaVersion, language, edit, read } = plugin.settings;
  const layout = { language, schemaVersion, edit, read };
  const full = { includeImageBackgroundOverrides: true };
  assert.deepEqual(JSON.parse(plugin.getExportSettingsJson(full)), { ...layout, imageBackgroundOverrides: {} });
  plugin.settings.imageBackgroundOverrides = {
    "vault:private/photo.png": { preset: "neutral-light-gray", customColor: "#dcdfe4" },
    "url:https://example.org/a?token=private": { preset: "off", customColor: "#abcdef" },
  };
  for (const options of [undefined, { includeImageBackgroundOverrides: false }]) {
    const json = plugin.getExportSettingsJson(options);
    assert.equal(json, JSON.stringify(layout, null, 2));
    assert.equal(serializeSettings(plugin.settings, options), json);
  }
  const backup = plugin.getExportSettingsJson(full);
  assert.deepEqual(JSON.parse(backup), { ...layout, imageBackgroundOverrides: {
    "vault:private/photo.png": { preset: "neutral-light-gray" },
    "url:https://example.org/a?token=private": { preset: "off", customColor: "#abcdef" },
  } });
  assert.equal(backup, serializeSettings(plugin.settings, full));
  assert.equal(plugin.settings.imageBackgroundOverrides["vault:private/photo.png"].customColor, "#dcdfe4");
  assert.deepEqual(notices, []);
});

test("the modal window's clipboard receives the complete JSON without changing focus", async () => {
  const { plugin } = fixture();
  const text = plugin.getExportSettingsJson();
  const writes = [];
  const clipboard = { async writeText(value) { writes.push(value); } };
  const button = {};
  const doc = { defaultView: { navigator: { clipboard } }, activeElement: button };
  assert.deepEqual(await copyTextToClipboard(text, doc), { status: "copied", method: "clipboard" });
  assert.deepEqual(writes, [text]);
  assert.equal(doc.activeElement, button);
});

test("a rejected clipboard write copies the entire visible selection and restores its direction and focus", async () => {
  const text = "x".repeat(120_000);
  const clipboard = { async writeText() { throw new Error("Permission denied"); } };
  const button = { focus() { doc.activeElement = this; } };
  let copied;
  const doc = {
    defaultView: { navigator: { clipboard } },
    activeElement: button,
    execCommand(command) {
      const field = this.activeElement;
      copied = { command, field, text: field.value.slice(field.selectionStart, field.selectionEnd) };
      return true;
    },
  };
  const field = {
    ownerDocument: doc, isConnected: true, value: text,
    selectionStart: 3, selectionEnd: 12, selectionDirection: "backward",
    focus() { doc.activeElement = this; },
    select() { this.setSelectionRange(0, 99_999); },
    setSelectionRange(start, end, direction) {
      this.selectionStart = start;
      this.selectionEnd = end;
      this.selectionDirection = direction;
    },
  };
  assert.deepEqual(await copyTextToClipboard(text, doc, field), { status: "copied", method: "execCommand" });
  assert.equal(copied.command, "copy");
  assert.equal(copied.field, field);
  assert.equal(copied.text.length, text.length);
  assert.equal(copied.text, text);
  assert.deepEqual([field.selectionStart, field.selectionEnd, field.selectionDirection], [3, 12, "backward"]);
  assert.equal(doc.activeElement, button);
});

test("an empty selection direction restores the caret without passing an invalid direction", async () => {
  const field = {
    value: "settings", selectionStart: 2, selectionEnd: 2, selectionDirection: "",
    setSelectionRange(start, end, direction) {
      this.selectionStart = start;
      this.selectionEnd = end;
      this.selectionDirection = direction;
    },
  };
  const doc = { defaultView: {}, activeElement: field, execCommand: () => true };
  assert.equal((await copyTextToClipboard(field.value, doc, field)).status, "copied");
  assert.deepEqual([field.selectionStart, field.selectionEnd, field.selectionDirection], [2, 2, undefined]);
});

function temporaryFieldDocument() {
  const button = { focus() { doc.activeElement = this; } };
  const body = { child: null, appendChild(child) { this.child = child; } };
  const doc = {
    defaultView: { navigator: {} }, activeElement: button, body,
    createElement(tag) {
      return {
        tag,
        focus() { doc.activeElement = this; },
        setSelectionRange(start, end) { this.selection = this.value.slice(start, end); },
        remove() { body.child = null; },
      };
    },
  };
  return { doc, button };
}

test("without a clipboard or source, a temporary read-only textarea is selected, then removed", async () => {
  const { doc, button } = temporaryFieldDocument();
  const text = "line 1\n第二行";
  let copied;
  doc.execCommand = command => {
    const field = doc.body.child;
    copied = {
      command, tag: field.tag, className: field.className,
      focused: field === doc.activeElement, readOnly: field.readOnly, text: field.selection,
    };
    return true;
  };
  assert.deepEqual(await copyTextToClipboard(text, doc), { status: "copied", method: "execCommand" });
  assert.deepEqual(copied, {
    command: "copy", tag: "textarea", className: "rl-clipboard-fallback",
    focused: true, readOnly: true, text,
  });
  assert.equal(doc.body.child, null);
  assert.equal(doc.activeElement, button);
});

test("without a document body the fallback fails without copying an unrelated selection", async t => {
  const log = t.mock.method(console, "error", () => {});
  const doc = { defaultView: {}, body: null, execCommand: () => true };
  assert.deepEqual(await copyTextToClipboard("settings", doc), { status: "failed" });
  assert.equal(log.mock.callCount(), 0);
});

for (const outcome of ["refused", "threw"]) {
  test(`when both methods fail and the copy command ${outcome}, restore focus and clean up`, async t => {
    const { doc, button } = temporaryFieldDocument();
    const denied = new Error("Permission denied");
    const unsupported = new Error("Copy unavailable");
    const log = t.mock.method(console, "error", () => {});
    doc.defaultView.navigator.clipboard = { async writeText() { throw denied; } };
    doc.execCommand = () => {
      if (outcome === "threw") throw unsupported;
      return false;
    };
    assert.deepEqual(await copyTextToClipboard("settings", doc), { status: "failed" });
    assert.equal(doc.body.child, null);
    assert.equal(doc.activeElement, button);
    const errors = log.mock.calls.map(call => call.arguments[1]);
    assert.ok(errors.includes(denied));
    if (outcome === "threw") assert.ok(errors.includes(unsupported));
  });
}

for (const via of ["text", "file"]) {
  test(`${via} layout imports preserve local backgrounds; complete backups replace or explicitly clear them`, async () => {
    const { plugin, applied } = fixture();
    const existing = { "vault:local": { preset: "off", customColor: "#778899" } };
    plugin.settings.imageBackgroundOverrides = structuredClone(existing);
    const load = async value => {
      const json = JSON.stringify(value);
      const result = via === "text" ? plugin.importSettingsJson(json) : await plugin.importSettingsFile({ text: async () => json });
      assert.deepEqual(result, { ok: true });
    };
    let changes = 0;
    const unsubscribe = plugin.onSettingsChange(() => changes++);
    await load({ schemaVersion: 1, language: "ja" });
    assert.equal(plugin.settings.language, "ja");
    assert.deepEqual(plugin.settings.imageBackgroundOverrides, existing);
    await load({ schemaVersion: 3, imageBackgroundOverrides: { "vault:new": { preset: "custom" } } });
    assert.deepEqual(plugin.settings.imageBackgroundOverrides, { "vault:new": { preset: "custom", customColor: "#dcdfe4" } });
    unsubscribe();
    await load({ schemaVersion: 3, imageBackgroundOverrides: {} });
    assert.deepEqual(plugin.settings.imageBackgroundOverrides, {});
    assert.equal(changes, 2);
    assert.equal(applied.length, 3);
  });

  test(`${via} import applies both modes once and notifies in the imported language`, async () => {
    const { plugin, applied } = fixture();
    const imported = cloneDefaultSettings();
    imported.language = "ja";
    imported.edit.body.lineHeight = 1.75;
    imported.read.image.maxWidthPct = 64;
    const json = `\uFEFF${JSON.stringify(imported)}`;
    const result = via === "text" ? plugin.importSettingsJson(json) : await plugin.importSettingsFile({ text: async () => json });
    assert.deepEqual(result, { ok: true });
    assert.deepEqual(plugin.settings, imported);
    assert.deepEqual(applied, [{ scope: "all", settings: imported }]);
    assert.deepEqual(notices, [getTranslator("ja")("notice.imported")]);
  });
}

test("a file import superseded during reading silently discards both success and failure", async t => {
  const { plugin, applied } = fixture();
  const original = plugin.settings;
  const snapshot = structuredClone(original);
  const log = t.mock.method(console, "error", () => {});
  for (const file of [
    { text: async () => '{"schemaVersion":3,"language":"ja"}' },
    { text: async () => { throw new Error("File unavailable"); } },
  ]) {
    let current = true;
    const pending = plugin.importSettingsFile(file, () => current);
    current = false;
    assert.deepEqual(await pending, { ok: false, cancelled: true, errorMessage: "" });
    assert.equal(plugin.settings, original);
    assert.deepEqual(plugin.settings, snapshot);
    assert.deepEqual(applied, []);
    assert.deepEqual(notices, []);
    assert.equal(log.mock.callCount(), 0);
  }
});

for (const [name, code, run] of [
  ["empty input", "emptyInput", plugin => plugin.importSettingsJson(" \n")],
  ["damaged override map", "invalidImageBackgroundOverrides", plugin =>
    plugin.importSettingsJson('{"schemaVersion":3,"language":"ja","imageBackgroundOverrides":null}')],
  ["array override map", "invalidImageBackgroundOverrides", plugin =>
    plugin.importSettingsFile({ text: async () => '{"schemaVersion":3,"imageBackgroundOverrides":[]}' })],
  ["malformed text", "invalidJson", plugin => plugin.importSettingsJson("{")],
  ["malformed file", "invalidJson", plugin => plugin.importSettingsFile({ text: async () => "{" })],
  ["unreadable file", "readFailed", (plugin, cause) => plugin.importSettingsFile({ text: async () => { throw cause; } })],
]) {
  test(`${name} returns a localized error without changing, saving or announcing settings`, async t => {
    const { plugin, applied } = fixture();
    plugin.settings.imageBackgroundOverrides["vault:local"] = { preset: "off", customColor: "#778899" };
    const original = plugin.settings;
    const snapshot = structuredClone(original);
    const translate = getTranslator(original.language);
    const log = t.mock.method(console, "error", () => {});
    const cause = new Error("File unavailable");
    assert.deepEqual(await run(plugin, cause), {
      ok: false, errorMessage: translate("importModal.error", { detail: translate(`error.${code}`) }),
    });
    assert.equal(plugin.settings, original);
    assert.deepEqual(plugin.settings, snapshot);
    assert.deepEqual(applied, []);
    assert.deepEqual(notices, []);
    const logged = log.mock.calls[0].arguments[1];
    if (code === "readFailed") assert.equal(logged, cause);
    else assert.equal(logged.code, code);
  });
}
