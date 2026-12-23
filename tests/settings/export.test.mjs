import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const bundle = await build({
  stdin: {
    contents: `export { default as LayoutPlugin } from "./src/main";
      export { exportSettingsFile } from "./src/settings-export";
      export { getTranslator } from "./src/i18n";
      export { Platform, notices } from "obsidian";`,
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
      ` }));
    },
  }],
  bundle: true, format: "esm", platform: "node", write: false,
});
const { LayoutPlugin, exportSettingsFile, getTranslator, Platform, notices } =
  await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`);

const translate = getTranslator("en");
const filename = "refined-layout-settings.json";
const settings = { language: "en", edit: { body: { lineHeight: 1.23 } }, read: { image: { maxWidthPct: 73 } } };
const json = JSON.stringify(settings, null, 2);

function fixture(mobile = true) {
  Platform.isMobile = mobile;
  notices.length = 0;
  const writes = [];
  const vault = {
    getAbstractFileByPath: () => null,
    create: async (path, data) => { writes.push({ path, data }); },
  };
  const shares = [];
  const navigator = {
    canShare: () => true,
    share: async payload => { shares.push(payload); },
  };
  const win = { navigator, File, Blob };
  const doc = { defaultView: win };
  const run = () => LayoutPlugin.prototype.exportSettings.call({ settings, app: { vault } }, doc);
  return { run, doc, win, vault, writes, shares, navigator };
}

test("desktop downloads the settings JSON and keeps its URL alive until delayed cleanup", async () => {
  const { run, doc, win, writes, shares } = fixture(false);
  let blob, clicked, removed, cleanup, delay;
  const revoked = [];
  win.URL = {
    createObjectURL(value) { blob = value; return "blob:settings"; },
    revokeObjectURL(url) { revoked.push(url); },
  };
  win.setTimeout = (callback, ms) => { cleanup = callback; delay = ms; };
  doc.body = {
    createEl(tag) {
      return {
        parentElement: this,
        click() { clicked = [tag, this.download, this.href]; },
        remove() { removed = true; },
      };
    },
  };
  await run();
  assert.deepEqual(clicked, ["a", filename, "blob:settings"]);
  assert.equal(removed, true);
  assert.equal(blob.type, "application/json");
  assert.equal(await blob.text(), json);
  assert.deepEqual(revoked, []);
  assert.ok(delay >= 1000);
  cleanup();
  assert.deepEqual(revoked, ["blob:settings"]);
  assert.deepEqual(notices, [translate("notice.exported")]);
  assert.deepEqual(writes, []);
  assert.deepEqual(shares, []);
});

for (const failure of ["Blob", "createObjectURL"]) {
  test(`desktop ${failure} failure logs the cause and only reports failure`, async t => {
    const { run, win } = fixture(false);
    const log = t.mock.method(console, "error", () => {});
    const error = new Error(failure);
    function fail() { throw error; }
    if (failure === "Blob") win.Blob = fail;
    else win.URL = { createObjectURL: fail };
    await run();
    assert.equal(log.mock.calls[0].arguments[1], error);
    assert.deepEqual(notices, [translate("notice.exportFailed")]);
  });
}

test("mobile shares the checked JSON file and waits for completion before reporting success", async () => {
  const { run, navigator, writes } = fixture();
  let checked, payload, finish;
  navigator.canShare = ({ files }) => { checked = files; return true; };
  navigator.share = data => new Promise(resolve => { payload = data; finish = resolve; });
  const pending = run();
  assert.deepEqual(notices, []);
  assert.deepEqual(payload, { files: checked, title: filename });
  assert.equal(checked.length, 1);
  const [file] = checked;
  assert.ok(file instanceof File);
  assert.equal(file.name, filename);
  assert.equal(file.type, "application/json");
  assert.equal(await file.text(), json);
  finish();
  await pending;
  assert.deepEqual(notices, [translate("notice.exported")]);
  assert.deepEqual(writes, []);
});

test("cancelling the share sheet neither writes nor notifies", async () => {
  const { run, navigator, writes } = fixture();
  navigator.share = async () => { throw new DOMException("Cancelled", "AbortError"); };
  await run();
  assert.deepEqual(writes, []);
  assert.deepEqual(notices, []);
});

for (const [reason, configure] of [
  ["missing File", win => { delete win.File; }],
  ["missing share", win => { delete win.navigator.share; }],
  ["missing canShare", win => { delete win.navigator.canShare; }],
  ["unsupported MIME", win => { win.navigator.canShare = () => false; }],
  ["throwing canShare", win => { win.navigator.canShare = () => { throw new TypeError(); }; }],
  ["blocked share", win => { win.navigator.share = async () => { throw new DOMException("Blocked", "NotAllowedError"); }; }],
]) {
  test(`mobile saves to the vault on ${reason}`, async () => {
    const { run, win, writes, shares } = fixture();
    configure(win);
    await run();
    assert.deepEqual(shares, []);
    assert.deepEqual(writes, [{ path: filename, data: json }]);
    assert.deepEqual(notices, [translate("notice.exportedToVault", { path: filename })]);
  });
}

test("vault export skips both indexed and unindexed files and reports the exact new path", async () => {
  const { run, navigator, vault, writes } = fixture();
  delete navigator.share;
  vault.getAbstractFileByPath = path => path === filename ? { path } : null;
  vault.adapter = { exists: async path => path === "refined-layout-settings-2.json" };
  const path = "refined-layout-settings-3.json";
  await run();
  assert.deepEqual(writes, [{ path, data: json }]);
  assert.deepEqual(notices, [translate("notice.exportedToVault", { path })]);
});

test("vault rejection returns failed and never reports a successful export", async t => {
  const { run, navigator, vault, doc } = fixture();
  delete navigator.share;
  const error = new Error("Read-only vault");
  vault.create = async () => { throw error; };
  const log = t.mock.method(console, "error", () => {});
  assert.deepEqual(await exportSettingsFile(settings, vault, true, doc), { status: "failed" });
  assert.equal(log.mock.calls[0].arguments[1], error);
  await run();
  assert.deepEqual(notices, [translate("notice.exportFailed")]);
});
