import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const bundle = await build({
  stdin: {
    contents: `export * from "./src/settings";
      export * from "./src/image-background";
      export { resolveImageBackgroundStatusKey } from "./src/image-background-modal";
      export { ImageContextMenu } from "./src/image-context-menu";
      export { default as LayoutPlugin } from "./src/main";`,
    resolveDir: fileURLToPath(new URL("../../", import.meta.url)),
    loader: "ts",
  },
  loader: { ".md": "text" },
  banner: { js: "const window = globalThis;" },
  plugins: [{
    name: "image-host",
    setup(builder) {
      builder.onResolve({ filter: /^obsidian$/ }, () => ({ path: "obsidian", namespace: "host" }));
      builder.onLoad({ filter: /.*/, namespace: "host" }, () => ({ contents: `
        export const Platform = { isMobile: false };
        export class Plugin {
          constructor(app) { this.app = app; }
          registerEditorExtension() {}
          registerEvent() {}
          addSettingTab() {}
        }
        export class Menu { static forEvent(event) { return event.menu; } }
        export class Modal {}
        export class PluginSettingTab {}
        export class Component {}
        export class MarkdownRenderer {}
        export class Notice {}
        export class Setting {}
        export class SettingGroup {}
        export function getLanguage() { return "en"; }
        export function requireApiVersion() { return true; }
        export function setIcon() {}
      ` }));
    },
  }],
  bundle: true, format: "esm", platform: "node", target: "es2021", write: false,
});
const {
  analyzeRgbaPixels, resolveEffectiveImageBackground, resolveSlotColor, isOpaqueOnlyImageUrl,
  parseImageHashHint, isImageHashHintActive, normalizeExternalImageUrl, hashDataUri, normalizeHexColor,
  DEFAULT_SETTINGS, mergeSettings, parseSettingsJson,
  matchVaultPathFromResourceUrl, resolveLightboxMode, resolveImageBackgroundStatusKey,
  cacheKeyForImageUrl, ImageBackgroundController, ImageContextMenu, LayoutPlugin,
} = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);

test("Lightbox resolves encoded and raw Windows vault URLs without changing the relative filename", () => {
  const root = "app://Vault/D:/文件/Obsidian Vault/Floratina";
  const path = "附件/My Photo.PNG";
  const src = `app://vault/d:/文件/Obsidian Vault/Floratina/${path}`;
  assert.equal(matchVaultPathFromResourceUrl(`${encodeURI(src)}?t=123#no-bg`, root), path);
  assert.equal(matchVaultPathFromResourceUrl(`${encodeURI(src)}?t=123#center#invert`, root), path);
  assert.equal(matchVaultPathFromResourceUrl(src, `${encodeURI(root)}/?t=1#root`), path);
  assert.equal(matchVaultPathFromResourceUrl("d:\\文件\\Obsidian Vault\\Floratina\\附件\\My Photo.PNG", "D:/文件/Obsidian Vault/Floratina/"), path);
  assert.equal(matchVaultPathFromResourceUrl(`${root}-copy/${path}`, root), null);
  assert.equal(matchVaultPathFromResourceUrl(`${root}/`, root), null);
  assert.equal(matchVaultPathFromResourceUrl(`${root}/%E0%A4%A.png`, root), "%E0%A4%A.png");
});

test("Lightbox honors explicit view mode and falls back to read only when it alone has images enabled", () => {
  const config = structuredClone(DEFAULT_SETTINGS);
  for (const edit of [true, false]) {
    for (const read of [true, false]) {
      config.edit.modules.images = edit;
      config.read.modules.images = read;
      assert.equal(resolveLightboxMode("preview", config), "read");
      assert.equal(resolveLightboxMode("source", config), "edit");
      for (const mode of ["unknown", "", null, undefined]) {
        assert.equal(resolveLightboxMode(mode, config), !edit && read ? "read" : "edit");
      }
    }
  }
});

const black = [0, 0, 0, 255];
const white = [255, 255, 255, 255];
const clear = [0, 0, 0, 0];
const gray = [128, 128, 128, 255];
const pixels = (...values) => analyzeRgbaPixels(new Uint8ClampedArray(values.flat()), values.length, 1);
const dark = pixels(clear, black);
const light = pixels(clear, white);

test("opaque, almost opaque and invisible images need no backdrop", () => {
  for (const result of [pixels(black), pixels(white), pixels(clear), pixels(...Array(99).fill(black), [0, 0, 0, 244])]) {
    assert.equal(result.isTransparent, false);
    assert.equal(result.needsDarkBackdrop, false);
    assert.equal(result.needsLightBackdrop, false);
  }
  for (const [width, height] of [[0, 1], [1, -1], [2, 1]]) {
    assert.deepEqual(analyzeRgbaPixels(new Uint8ClampedArray(black), width, height), {
      transparentRatio: 0, isTransparent: false, darkRatio: 0, veryDarkRatio: 0, lightRatio: 0,
      veryLightRatio: 0, needsDarkBackdrop: false, needsLightBackdrop: false,
    });
  }
});

test("visible foreground selects the theme even when black text occupies only 2%", () => {
  assert.deepEqual([dark.isTransparent, dark.needsDarkBackdrop, dark.needsLightBackdrop], [true, true, false]);
  assert.deepEqual([light.isTransparent, light.needsDarkBackdrop, light.needsLightBackdrop], [true, false, true]);
  const mixed = pixels(clear, clear, black, [255, 255, 0, 255], ...Array(48).fill(white));
  assert.equal(mixed.needsDarkBackdrop, true);
  assert.equal(mixed.needsLightBackdrop, true);
  assert.equal(mixed.veryDarkRatio, 0.02);
  assert.equal(pixels(clear, ...Array(49).fill(black)).isTransparent, true);
  assert.equal(pixels([0, 0, 0, 245], white).isTransparent, false);
  assert.equal(pixels([0, 0, 0, 23], white).darkRatio, 0);
  assert.equal(pixels([0, 0, 0, 24], gray).darkRatio, (24 / 255) / (1 + 24 / 255));
});

const custom = { preset: "custom", customColor: "#123abc" };
const off = { preset: "off", customColor: "#abcdef" };
const settings = { ...DEFAULT_SETTINGS.edit.imageBackground, light: custom };
const none = { state: "none", color: null };
const backgroundDefaults = {
  theme: "dark", moduleEnabled: true, settings, override: null, hashHint: null,
  analysisStatus: "analyzed", analysis: dark,
};
const resolve = patch => resolveEffectiveImageBackground({ ...backgroundDefaults, ...patch });

function modalStatus(patch) {
  const params = { ...backgroundDefaults, ...patch };
  const effective = resolveEffectiveImageBackground(params);
  return resolveImageBackgroundStatusKey({ ...params, effective }, params.moduleEnabled, params.settings);
}

test("modal status prioritizes the module, per-image overrides and active tags over automatic settings", () => {
  const invert = { hashHint: parseImageHashHint("#invert") };
  const disabled = { ...settings, enabled: false };
  const blocked = { ...invert, analysisStatus: "cors-blocked", analysis: null };
  assert.equal(modalStatus({ moduleEnabled: false }), "imageBg.statusDisabled");
  assert.equal(modalStatus({ ...blocked, moduleEnabled: false, override: custom }), "imageBg.statusDisabled");
  for (const override of [custom, off]) {
    assert.equal(modalStatus({ ...blocked, override, settings: disabled }), "imageBg.statusOverride");
  }
  assert.equal(modalStatus(blocked), "imageBg.statusInvert");
  assert.equal(modalStatus({ ...invert, settings: disabled }), "imageBg.statusInvert");
  assert.equal(modalStatus({ ...invert, settings: { ...settings, dark: off } }), "imageBg.statusInvert");
  assert.equal(modalStatus({ ...invert, analysisStatus: "pending", analysis: null }), "imageBg.statusInvert");
  for (const tag of ["#no-bg", "#light-bg", "#invert#no-bg", "#light-bg#invert"]) {
    assert.equal(modalStatus({ hashHint: parseImageHashHint(tag), settings: disabled }), "imageBg.statusHashHint", tag);
  }
});

test("modal status follows the current theme and resumes automatic detection for light-mode inversion", () => {
  const image = { hashHint: parseImageHashHint("drawing.png#invert"), analysis: light };
  assert.deepEqual(["dark", "light", "dark"].map(theme => modalStatus({ ...image, theme })), [
    "imageBg.statusInvert", "imageBg.statusAutoDetected", "imageBg.statusInvert",
  ]);
  const pending = { analysisStatus: "pending", analysis: null };
  for (const source of [{}, { ...image, theme: "light" }]) {
    assert.equal(modalStatus(source), "imageBg.statusAutoDetected");
    assert.equal(modalStatus({ ...source, analysis: pixels(black) }), "imageBg.statusAutoNone");
    assert.equal(modalStatus({ ...source, ...pending }), "imageBg.statusPending");
    assert.equal(modalStatus({ ...source, ...pending, settings: { ...settings, enabled: false } }), "imageBg.statusDisabled");
    const theme = source.theme ?? "dark";
    assert.equal(modalStatus({ ...source, settings: { ...settings, [theme]: off } }), "imageBg.statusDisabled");
  }
});

test("modal status distinguishes applied, disabled and skipped CORS backgrounds", () => {
  for (const source of [{}, { theme: "light", hashHint: parseImageHashHint("#invert") }]) {
    const blocked = { ...source, analysisStatus: "cors-blocked", analysis: null };
    for (const ext of ["png", "JPEG", "bmp"]) {
      const rawSrc = `https://example.org/photo.${ext}?size=2${source.hashHint ? "#invert" : ""}`;
      const params = { ...blocked, rawSrc };
      assert.equal(modalStatus(params), ext === "png" ? "imageBg.statusCors" : "imageBg.statusCorsOpaque", rawSrc);
      assert.equal(modalStatus({ ...params, settings: { ...settings, corsFallback: off } }), "imageBg.statusCorsOff", rawSrc);
      assert.equal(modalStatus({ ...params, settings: { ...settings, enabled: false } }), "imageBg.statusDisabled", rawSrc);
    }
  }
});

test("automatic detection uses only the matching theme and completed analysis", () => {
  assert.deepEqual(resolve({}), { state: "detected", color: "#dcdfe4" });
  assert.deepEqual(resolve({ theme: "light", analysis: light }), { state: "detected", color: "#123abc" });
  assert.deepEqual(resolve({ theme: "light" }), none);
  assert.deepEqual(resolve({ analysis: light }), none);
  assert.deepEqual(resolve({ analysisStatus: "pending" }), none);
  assert.deepEqual(resolve({ analysis: null }), none);
});

test("module switch precedes override, link hint and automatic detection in that order", () => {
  const disabled = { ...settings, enabled: false };
  const explicit = { state: "override", color: "#123abc" };
  const hint = parseImageHashHint("a.png#light-bg");
  assert.deepEqual(resolve({ settings: disabled }), none);
  assert.deepEqual(resolve({ settings: disabled, override: custom }), explicit);
  assert.deepEqual(resolve({ override: off }), none);
  assert.deepEqual(resolve({ override: off, hashHint: hint }), none);
  assert.deepEqual(resolve({ override: custom, hashHint: "off" }), explicit);
  assert.deepEqual(resolve({ hashHint: parseImageHashHint("#no-bg") }), none);
  assert.deepEqual(resolve({ settings: disabled, hashHint: hint }), { state: "override", color: "#dcdfe4" });
  assert.deepEqual(resolve({ moduleEnabled: false, override: custom, hashHint: hint }), none);
  assert.deepEqual(resolve({ hashHint: "invert-dark", override: custom }), explicit);
  assert.deepEqual(resolve({ moduleEnabled: false, hashHint: "invert-dark", override: custom }), none);
});

test("blocked pixels use the fallback only for potentially transparent formats and enabled slots", () => {
  const blocked = (rawSrc, patch) => resolve({ analysisStatus: "cors-blocked", rawSrc, settings: { ...settings, ...patch } });
  for (const ext of ["jpg", "JPEG", "jfif", "bmp"]) {
    assert.equal(isOpaqueOnlyImageUrl(`folder/a.${ext}#x`), true);
    assert.deepEqual(blocked(`https://example.org/a.${ext}?size=2#x`), none);
  }
  for (const path of ["a.png", "a.svg", "image?file=a.jpg", "a.webp#x.bmp"]) {
    const src = `https://example.org/${path}`;
    assert.equal(isOpaqueOnlyImageUrl(src), false);
    assert.deepEqual(blocked(src), { state: "cors", color: "#dcdfe4" });
    assert.deepEqual(blocked(src, { corsFallback: custom }), { state: "cors", color: "#123abc" });
    assert.deepEqual(blocked(src, { corsFallback: off }), none);
    assert.deepEqual(blocked(src, { dark: off }), none);
  }
});

test("colors, link hints and external identities normalize without losing query parameters", () => {
  assert.equal(normalizeHexColor("#aBc", ""), "#aabbcc");
  assert.equal(normalizeHexColor("#A1B2C3", ""), "#a1b2c3");
  for (const invalid of ["abc", "#abcd", "#GGG", "#11223344", null]) assert.equal(normalizeHexColor(invalid, "fallback"), "fallback");
  assert.equal(resolveSlotColor(off), null);
  assert.equal(resolveSlotColor({ ...custom, customColor: "bad" }), "#dcdfe4");
  assert.equal(parseImageHashHint("a#NO-BG"), "off");
  assert.equal(parseImageHashHint("a#Light-Bg"), "neutral-light-gray");
  for (const suffix of ["#INVERT", "#Invert", "#center#invert", "#invert#center"]) {
    assert.equal(parseImageHashHint(`a.png${suffix}`), "invert-dark");
  }
  for (const suffix of ["#inverted", "#center#no-bg-2", "#light-bg-extra", "%23invert"]) {
    assert.equal(parseImageHashHint(`a.png${suffix}`), null);
  }
  assert.equal(parseImageHashHint("#invert#no-bg"), "off");
  assert.equal(parseImageHashHint("#invert#light-bg"), "neutral-light-gray");
  assert.equal(parseImageHashHint("#light-bg#invert"), "neutral-light-gray");
  assert.equal(parseImageHashHint("#no-bg#light-bg"), "neutral-light-gray");
  assert.equal(parseImageHashHint("#light-bg#no-bg"), "off");
  for (const src of [null, undefined, "no-bg", "a#other"]) assert.equal(parseImageHashHint(src), null);
  assert.equal(normalizeExternalImageUrl("https://EXAMPLE.org/a?q=1#no-bg"), "url:https://example.org/a?q=1");
  assert.equal(normalizeExternalImageUrl("http://example.org/a"), "url:http://example.org/a");
  for (const src of ["app://a", "data:image/png,abc", "https://", "a.png"]) assert.equal(normalizeExternalImageUrl(src), null);
  const uri = "data:image/png;base64,AAAA";
  assert.match(hashDataUri(uri), new RegExp(`^data:${uri.length}:[0-9a-f]{16}$`));
  assert.equal(hashDataUri(uri), hashDataUri(uri));
  assert.notEqual(hashDataUri(uri), hashDataUri(uri.replace("AAAA", "AAAB")));
});

test("default and custom mode settings and overrides round-trip through load and import", () => {
  const saved = structuredClone(DEFAULT_SETTINGS);
  saved.edit.imageBackground = { enabled: false, dark: custom, light: off, corsFallback: custom };
  saved.read.imageBackground = { enabled: true, dark: off, light: custom, corsFallback: off };
  saved.imageBackgroundOverrides = { "vault:图.png": custom, "url:https://example.org/image": off };
  assert.deepEqual(mergeSettings(saved), saved);
  assert.deepEqual(parseSettingsJson(JSON.stringify(saved)), saved);
});

test("invalid fields fall back independently and malformed overrides are dropped", () => {
  const saved = parseSettingsJson(JSON.stringify({
    schemaVersion: 3, edit: { imageBackground: { enabled: 0, dark: { preset: "bad", customColor: "#ABC" }, light: null } },
    imageBackgroundOverrides: { "": custom, " ": off, bad: null, unknown: { preset: "bad" }, good: { preset: "custom", customColor: "invalid" } },
  }));
  assert.deepEqual(saved.edit.imageBackground, { ...DEFAULT_SETTINGS.edit.imageBackground, dark: { preset: "neutral-light-gray", customColor: "#aabbcc" } });
  assert.deepEqual(saved.imageBackgroundOverrides, { good: { preset: "custom", customColor: "#dcdfe4" } });
});

test("older configurations inherit independent edit and read defaults", () => {
  for (const schemaVersion of [1, 2, 3]) {
    const saved = parseSettingsJson(JSON.stringify({ schemaVersion, edit: {}, read: {} }));
    assert.equal(saved.schemaVersion, 3);
    assert.deepEqual(saved.imageBackgroundOverrides, {});
    for (const mode of ["edit", "read"]) assert.deepEqual(saved[mode].imageBackground, DEFAULT_SETTINGS[mode].imageBackground);
    saved.edit.imageBackground.dark.preset = "off";
    assert.equal(saved.read.imageBackground.dark.preset, "neutral-light-gray");
  }
});

function imageFixture() {
  const config = structuredClone(DEFAULT_SETTINGS);
  const images = [];
  const doc = {
    querySelectorAll: selector => selector === "img" ? images.filter(img => img.isConnected) : [],
    body: { classList: { contains: name => name === "theme-dark" } },
    canvases: 0,
    defaultView: {
      createEl(tag) {
        if (tag !== "canvas") throw new Error(`Unexpected element ${tag}`);
        doc.canvases++;
        return { getContext: () => ({
          drawImage() {},
          getImageData: () => ({ data: new Uint8ClampedArray([...clear, ...black]) }),
        }) };
      },
    },
  };
  const app = { workspace: { getLeavesOfType: () => [] } };
  const controller = new ImageBackgroundController(app, () => config);
  function image(src, mode = "read") {
    const attrs = new Map([["src", src]]);
    const styles = new Map();
    const img = {
      nodeType: 1, tagName: "IMG", ownerDocument: doc, src, currentSrc: src, isConnected: true,
      complete: true, naturalWidth: 2, naturalHeight: 1,
      getAttribute: key => attrs.get(key) ?? null,
      setAttribute: (key, value) => attrs.set(key, value),
      removeAttribute: key => attrs.delete(key),
      style: {
        getPropertyValue: key => styles.get(key) ?? "",
        setProperty: (key, value) => styles.set(key, value),
        removeProperty: key => styles.delete(key),
      },
      matches: () => false,
      closest(selector) {
        if (selector === "img") return this;
        if (selector === ".lightbox" || selector === ".lightbox .media-wrapper") return mode === "lightbox" ? this : null;
        if (selector === ".markdown-source-view.mod-cm6") return mode === "edit" ? this : null;
        if (selector.includes(".cm-content")) return mode !== "lightbox" ? this : null;
        return null;
      },
    };
    images.push(img);
    return img;
  }
  return { app, config, controller, doc, image };
}

test("Lightbox keeps query-specific overrides separate and distinguishes conflicting fragment hints", () => {
  const { controller, config, image } = imageFixture();
  const a = "https://example.org/file?id=1";
  const b = "https://example.org/file?id=2";
  assert.notEqual(cacheKeyForImageUrl(a), cacheKeyForImageUrl(b));
  assert.equal(cacheKeyForImageUrl(`${a}#no-bg`), cacheKeyForImageUrl(a));
  assert.equal(cacheKeyForImageUrl(`${a}#center#invert`), `url:${a}`);
  assert.notEqual(cacheKeyForImageUrl("http://example.org/?a"), cacheKeyForImageUrl("http://example.org/?b"));
  for (const local of ["app://vault/a.png", "folder/a.png"]) {
    assert.equal(cacheKeyForImageUrl(`${local}?v=1#light-bg`), local);
    assert.equal(cacheKeyForImageUrl(`${local}#no-bg`), local);
  }
  config.imageBackgroundOverrides[`url:${a}`] = custom;
  controller.update(image(a));
  controller.update(image(`${b}#no-bg`));
  const inspect = src => controller.inspectImage(image(src, "lightbox"));
  assert.deepEqual(inspect(a).effective, { state: "override", color: custom.customColor });
  assert.equal(inspect(b).override, null);
  assert.equal(inspect(b).hashHint, "off");
  assert.deepEqual(inspect(b).effective, none);
  controller.update(image(`${b}#light-bg`));
  assert.deepEqual(inspect(`${b}#no-bg`).effective, none);
  assert.deepEqual(inspect(`${b}#light-bg`).effective, { state: "override", color: "#dcdfe4" });
  assert.equal(inspect(b).hashHint, null, "A missing fragment must not inherit the last conflicting hint");
});

test("fragmentless Lightbox inherits only surviving note hints immediately after removal", () => {
  const { controller, image } = imageFixture();
  const src = "https://example.org/image.png";
  const first = image(`${src}#no-bg`);
  const second = image(`${src}#light-bg`);
  controller.update(first);
  controller.update(second);
  const inspect = () => controller.inspectImage(image(src, "lightbox"));
  assert.equal(inspect().hashHint, null);
  first.isConnected = false;
  assert.equal(inspect().hashHint, "neutral-light-gray");
  second.isConnected = false;
  assert.equal(inspect().hashHint, null);
  first.isConnected = true;
  assert.equal(inspect().hashHint, "off");
});

test("native inversion skips automatic backdrops only in dark mode and follows unambiguous vault references", () => {
  const { app, config, controller, doc, image } = imageFixture();
  const src = "app://vault/Drawing.png";
  app.workspace.getActiveFile = () => null;
  app.metadataCache = { getFirstLinkpathDest: path => ({ path, name: path }) };
  app.vault = { adapter: { getResourcePath: () => "app://vault/" }, getFileByPath: path => ({ path, name: path }) };
  const note = image(src);
  const closest = note.closest;
  note.closest = selector => selector.startsWith(".internal-embed")
    ? { getAttribute: () => "Drawing.png#center#Invert" } : closest.call(note, selector);
  const box = image(src, "lightbox");
  controller.update(note);
  controller.update(box);
  assert.equal(doc.canvases, 0);
  assert.equal(note.getAttribute("data-rl-img-bg"), null);
  assert.equal(box.getAttribute("data-rl-img-bg"), null);
  assert.equal(controller.inspectImage(note).key, "vault:Drawing.png");
  assert.equal(controller.inspectImage(box).hashHint, "invert-dark");
  for (const suffix of ["", "#light-bg"]) {
    const other = image(src + suffix);
    assert.equal(controller.inspectImage(box).hashHint, null);
    assert.equal(controller.inspectImage(image(`${src}#invert`, "lightbox")).hashHint, "invert-dark");
    other.isConnected = false;
  }

  const hashHint = parseImageHashHint("a.png#invert");
  assert.equal(isImageHashHintActive(hashHint, "dark"), true);
  assert.equal(isImageHashHintActive(hashHint, "light"), false);
  assert.deepEqual(resolve({ hashHint }), none);
  assert.deepEqual(resolve({ hashHint, analysisStatus: "cors-blocked" }), none);
  assert.deepEqual(resolve({ hashHint, theme: "light", analysis: light }), { state: "detected", color: custom.customColor });
  assert.deepEqual(resolve({ hashHint, theme: "light", analysisStatus: "cors-blocked" }), { state: "cors", color: "#dcdfe4" });
  config.read.imageBackground.light = custom;
  doc.body.classList.contains = () => false;
  const external = image("https://example.org/a.png#invert#center");
  doc.defaultView.createEl = () => ({ getContext: () => null });
  controller.update(external);
  assert.equal(external.getAttribute("data-rl-img-bg"), "cors");
  doc.body.classList.contains = name => name === "theme-dark";
  controller.update(external);
  assert.equal(external.getAttribute("data-rl-img-bg"), null);
  assert.equal(external.style.getPropertyValue("--rl-img-bg-color"), "");
});

test("automatic updates only read pixels when needed; inspection always analyzes a loaded image", () => {
  const src = "https://example.org/photo.png";
  for (const [name, configure, suffix = "", state = null] of [
    ["module off", s => { s.read.modules.images = false; }],
    ["detection off", s => { s.read.imageBackground.enabled = false; }],
    ["theme off", s => { s.read.imageBackground.dark = off; }],
    ["override", s => { s.imageBackgroundOverrides[`url:${src}`] = custom; }, "", "override"],
    ["off hint", null, "#no-bg"], ["light hint", null, "#light-bg", "override"],
  ]) {
    const { config, controller, doc, image } = imageFixture();
    configure?.(config);
    const img = image(src + suffix);
    controller.update(img);
    assert.equal(doc.canvases, 0, name);
    assert.equal(img.getAttribute("data-rl-img-bg"), state, name);
    const info = controller.inspectImage(img);
    assert.equal(doc.canvases, 1, name);
    assert.equal(info.analysisStatus, "analyzed", name);
    assert.equal(info.analysis.needsDarkBackdrop, true, name);
  }
  const { controller, image, doc } = imageFixture();
  const img = image(src);
  controller.update(img);
  assert.equal(doc.canvases, 1);
  assert.equal(img.getAttribute("data-rl-img-bg"), "detected");
});

test("image menu follows the clicked view's module independently of the other view", () => {
  const { app, config, image, controller } = imageFixture();
  const menu = new ImageContextMenu(app, { settings: config, isEligibleNoteImage: img => controller.isEligibleNoteImage(img) });
  const listeners = new Map();
  const doc = { addEventListener: (name, fn) => listeners.set(name, fn), removeEventListener: name => listeners.delete(name) };
  menu.attachDocument(doc);
  for (const mode of ["edit", "read"]) {
    for (const enabled of [false, true]) {
      config[mode].modules.images = enabled;
      config[mode === "edit" ? "read" : "edit"].modules.images = !enabled;
      const items = [];
      const event = { target: image("https://example.org/photo.png", mode), menu: { addItem(callback) {
        const item = { setSection() { return this; }, setTitle() { return this; }, setIcon() { return this; },
          onClick(fn) { this.click = fn; return this; } };
        callback(item);
        items.push(item);
      } } };
      listeners.get("contextmenu")(event);
      listeners.get("contextmenu")(event);
      assert.equal(items.length, enabled ? 1 : 0, mode);
      if (enabled) assert.equal(typeof items[0].click, "function");
    }
  }
  menu.stop();
  assert.equal(listeners.has("contextmenu"), false);
});

test("vault rename and delete migrate exact and nested overrides without touching similar folders or URLs", async () => {
  const handlers = new Map();
  const plugin = new LayoutPlugin({
    workspace: { on() {} },
    vault: { on(name, handler) { handlers.set(name, handler); } },
  });
  const untouched = { "vault:ABC/a.png": custom, "url:https://example.org/A/a.png": off };
  plugin.loadData = async () => ({ schemaVersion: 3, imageBackgroundOverrides: {
    ...untouched, "vault:A": off, "vault:A/a.png": custom, "vault:A/sub/b.png": off,
  } });
  const writes = [];
  plugin.saveData = async data => { writes.push(data); };
  let refreshes = 0;
  plugin.imageBackgrounds.refresh = () => { refreshes++; };
  await plugin.onload();
  try {
    handlers.get("rename")({ path: "B" }, "A");
    assert.deepEqual(plugin.settings.imageBackgroundOverrides, {
      ...untouched, "vault:B": off, "vault:B/a.png": custom, "vault:B/sub/b.png": off,
    });
    assert.equal(refreshes, 1);
    handlers.get("delete")({ path: "B" });
    assert.deepEqual(plugin.settings.imageBackgroundOverrides, untouched);
    assert.equal(refreshes, 2);
    handlers.get("rename")({ path: "C" }, "A");
    handlers.get("delete")({ path: "B" });
    assert.equal(refreshes, 2);
  } finally {
    plugin.onunload();
    await plugin.saveQueue;
  }
  assert.deepEqual(writes.map(data => data.imageBackgroundOverrides), [untouched]);
});
