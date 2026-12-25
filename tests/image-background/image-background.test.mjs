/* global document, window */
import assert from "node:assert/strict";
import test, { after } from "node:test";
import { setImmediate as flush } from "node:timers/promises";
import { chromium } from "playwright-core";
import { moduleUrl } from "../plugin-bundle.mjs";
import { checkDataviewLayout } from "../dataview/layout.mjs";
import { checkMarkdownEmbedLayout } from "../markdown-embed/layout.mjs";

const {
  analyzeRgbaPixels, resolveEffectiveImageBackground, resolveSlotColor, isOpaqueOnlyImageUrl,
  parseImageHashHint, hasEffectiveInvertFilter, isImageHashHintActive, normalizeExternalImageUrl, hashDataUri, normalizeHexColor,
  DEFAULT_SETTINGS, mergeSettings, parseSettingsJson,
  TFile, TFolder, classifyImageOverrideSource, formatImageOverrideLabel, estimateImageBackgroundOverridesBytes,
  getImageBackgroundOverridesStats, listImageBackgroundOverrides, findMissingVaultOverrides,
  matchVaultPathFromResourceUrl, resolveLightboxMode, resolveImageBackgroundStatusKey,
  cacheKeyForImageUrl, ImageBackgroundController, ImageBackgroundOverrideModal, ImageContextMenu, LayoutPlugin,
} = await import(moduleUrl);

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

test("effective inversion counts independent CSS functions above the threshold by parity", () => {
  for (const value of [
    "invert(1) hue-rotate(180deg)", "invert(100%)", "invert(90%)", "invert(0.85)", "invert(+1)",
    "invert()", "InVeRt(  )", "INVERT( 50% )", "invert(.5)", "invert(5e-1)", "hue-rotate(180deg)invert(1)",
    "invert(1) invert(1) invert(1)", "invert(0.2) invert(0.7)", "my-invert(1) invert(1)",
  ]) assert.equal(hasEffectiveInvertFilter(value), true, value);
  for (const value of [
    undefined, null, "", "none", "hue-rotate(180deg)", "invert(0)", "invert(0%)", "invert(0.2)",
    "invert(49.99%)", "invert(-1)", "invert(-90%)", "invert(bad)", "invert(1px)", "invert(1 1)",
    "invert(1", "my-invert(1)", "reinvert(1)", "invert(1) invert(1)", "invert(1)invert(1)",
  ]) assert.equal(hasEffectiveInvertFilter(value), false, String(value));
});

test("background and modal skip detection and CORS fallback only for effective dark inversion", () => {
  const hashHint = parseImageHashHint("a.png#invert");
  for (const theme of ["dark", "light"]) {
    for (const invertEffective of [true, false, undefined]) {
      const active = theme === "dark" && invertEffective === true;
      const params = { theme, hashHint, analysis: theme === "dark" ? dark : light };
      if (invertEffective !== undefined) params.invertEffective = invertEffective;
      const label = `${theme}, invertEffective=${invertEffective}`;
      assert.equal(isImageHashHintActive(hashHint, theme, invertEffective), active, label);
      assert.equal(isImageHashHintActive(null, theme, invertEffective), false, label);
      for (const hint of ["off", "neutral-light-gray"]) {
        assert.equal(isImageHashHintActive(hint, theme, invertEffective), true, label);
        assert.equal(modalStatus({ ...params, hashHint: hint }), "imageBg.statusHashHint", label);
      }
      const detected = { state: "detected", color: theme === "dark" ? "#dcdfe4" : custom.customColor };
      assert.deepEqual(resolve(params), active ? none : detected, label);
      assert.equal(modalStatus(params), active ? "imageBg.statusInvert" : "imageBg.statusAutoDetected", label);
      const blocked = { ...params, analysisStatus: "cors-blocked", analysis: null, rawSrc: "https://example.org/a.png#invert" };
      assert.deepEqual(resolve(blocked), active ? none : { state: "cors", color: "#dcdfe4" }, label);
      assert.equal(modalStatus(blocked), active ? "imageBg.statusInvert" : "imageBg.statusCors", label);
    }
  }
});

test("modal status prioritizes the module, per-image overrides and active tags over automatic settings", () => {
  const invert = { hashHint: parseImageHashHint("#invert"), invertEffective: true };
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
  const image = { hashHint: parseImageHashHint("drawing.png#invert"), invertEffective: true, analysis: light };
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
  saved.edit.imageBackground = { enabled: false, inlineEnabled: true, dark: custom, light: off, corsFallback: custom };
  saved.read.imageBackground = { enabled: true, inlineEnabled: false, dark: off, light: custom, corsFallback: off };
  saved.imageBackgroundOverrides = { "vault:图.png": custom, "url:https://example.org/image": off };
  assert.deepEqual(mergeSettings(saved), saved);
  assert.deepEqual(parseSettingsJson(JSON.stringify(saved)), saved);
});

test("invalid fields fall back independently and malformed overrides are dropped", () => {
  const saved = parseSettingsJson(JSON.stringify({
    schemaVersion: 3, edit: { imageBackground: { enabled: 0, inlineEnabled: "true", dark: { preset: "bad", customColor: "#ABC" }, light: null } },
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
    for (const mode of ["edit", "read"]) {
      assert.deepEqual(saved[mode].imageBackground, DEFAULT_SETTINGS[mode].imageBackground);
      assert.equal(saved[mode].imageBackground.inlineEnabled, false);
    }
    saved.edit.imageBackground.dark.preset = "off";
    assert.equal(saved.read.imageBackground.dark.preset, "neutral-light-gray");
  }
});

test("inline detection gates pixels and CORS after module, override, hint and theme choices", () => {
  const enabled = { ...settings, inlineEnabled: true };
  for (const analysisStatus of ["analyzed", "cors-blocked"]) {
    const inline = { isInline: true, analysisStatus, rawSrc: "https://example.org/icon" };
    assert.deepEqual(resolve(inline), none);
    assert.equal(modalStatus(inline), "imageBg.statusInlineDisabled");
    assert.equal(modalStatus({ ...inline, settings: { ...settings, enabled: false } }), "imageBg.statusDisabled");
    assert.equal(modalStatus({ ...inline, settings: { ...settings, dark: off } }), "imageBg.statusDisabled");
    const expected = { state: analysisStatus === "analyzed" ? "detected" : "cors", color: "#dcdfe4" };
    assert.deepEqual(resolve({ ...inline, isInline: false }), expected);
    assert.deepEqual(resolve({ ...inline, settings: enabled }), expected);
    assert.deepEqual(resolve({ ...inline, hashHint: "neutral-light-gray" }), { state: "override", color: "#dcdfe4" });
    assert.deepEqual(resolve({ ...inline, override: custom, hashHint: "off" }), { state: "override", color: custom.customColor });
    assert.deepEqual(resolve({ ...inline, moduleEnabled: false, override: custom }), none);
    assert.deepEqual(resolve({ ...inline, settings: enabled, hashHint: "off" }), none);
    assert.deepEqual(resolve({ ...inline, settings: enabled, hashHint: "invert-dark", invertEffective: true }), none);
    assert.equal(modalStatus({ ...inline, hashHint: "invert-dark", invertEffective: true }), "imageBg.statusInvert");
    assert.equal(modalStatus({ ...inline, hashHint: "off" }), "imageBg.statusHashHint");
    assert.equal(modalStatus({ ...inline, override: custom }), "imageBg.statusOverride");
  }
});

function imageFixture() {
  const config = structuredClone(DEFAULT_SETTINGS);
  const images = [];
  const doc = Object.assign(new EventTarget(), {
    querySelectorAll(selector) {
      if (selector === "img") return images.filter(img => img.isConnected);
      const attr = /^img\[([\w-]+)\]$/.exec(selector)?.[1];
      if (attr) return images.filter(img => img.isConnected && img.getAttribute(attr) !== null);
      return [];
    },
    body: { classList: { contains: name => name === "theme-dark" } },
    canvases: 0,
    styleReads: [],
    defaultView: {
      getComputedStyle(element) {
        doc.styleReads.push(element);
        return { filter: element.filter ?? "none" };
      },
      createEl(tag) {
        if (tag !== "canvas") throw new Error(`Unexpected element ${tag}`);
        doc.canvases++;
        return { getContext: () => ({
          drawImage() {},
          getImageData: () => ({ data: new Uint8ClampedArray([...clear, ...black]) }),
        }) };
      },
    },
  });
  const app = {
    workspace: { getLeavesOfType: () => [], getActiveFile: () => null },
    metadataCache: { getFirstLinkpathDest: path => ({ path, name: path }) },
  };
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
      matches: selector => selector.split(", ").includes("img"),
      closest(selector) {
        if (selector === "img") return this;
        if (selector === "p, li, td, th, .cm-line") return this.line ?? null;
        if (selector === ".internal-embed" || selector === ".internal-embed[src]") return this.embed ?? null;
        if (selector === ".internal-embed.image-embed" || selector === ".image-embed") return this.embed?.type === "image-embed" ? this.embed : null;
        if (selector === ".lightbox" || selector === ".lightbox .media-wrapper") return mode === "lightbox" ? this.mediaWrapper ?? this : null;
        if (selector === ".markdown-source-view.mod-cm6") return mode === "edit" ? this : null;
        if (selector.includes(".cm-content")) return mode !== "lightbox" ? this : null;
        return null;
      },
    };
    images.push(img);
    return img;
  }
  function embed(img, link, type = "image-embed") {
    img.embed = { type, getAttribute: key => key === "src" ? link : null };
    img.parentElement = img.embed;
    return img.embed;
  }
  return { app, config, controller, doc, image, embed };
}

test("data images share compact measurement keys and reuse the node hash until the source changes", t => {
  const { controller, image, doc } = imageFixture();
  const src = `data:image/png;base64,${"AAAB".repeat(128)}`;
  const next = `${src.slice(0, -1)}C`;
  const firstKey = hashDataUri(src);
  const nextKey = hashDataUri(next);
  const img = image(src);
  const multiply = t.mock.method(Math, "imul");
  assert.equal(controller.inspectImage(img).key, firstKey);
  const firstCost = multiply.mock.callCount();
  assert.ok(firstCost > 0);
  controller.update(img);
  assert.equal(controller.inspectImage(img).key, firstKey);
  assert.equal(multiply.mock.callCount(), firstCost, "no second pass over the URI on refresh or inspection");
  assert.equal(doc.canvases, 1);
  assert.equal(controller.cache.size, 1);
  const [cacheKey] = controller.cache.keys();
  assert.ok(cacheKey.startsWith(`${firstKey}|`) && !cacheKey.includes(src));
  img.src = img.currentSrc = next;
  img.setAttribute("src", next);
  assert.equal(controller.inspectImage(img).key, nextKey);
  assert.equal(doc.canvases, 2);
  assert.equal(controller.inspectImage(image(src)).key, firstKey);
  assert.equal(doc.canvases, 2, "an equivalent image reuses the previous measurement");
});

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
  const { app, controller, doc, image, embed } = imageFixture();
  const src = "app://vault/Drawing.png";
  app.vault = { adapter: { getResourcePath: () => "app://vault/" }, getFileByPath: path => ({ path, name: path }) };
  const note = image(src);
  embed(note, "Drawing.png#invert");
  note.filter = "invert(1) hue-rotate(180deg)";
  const box = image(src, "lightbox");
  controller.update(note);
  assert.equal(doc.canvases, 0);
  assert.equal(note.getAttribute("data-rl-img-bg"), null);
  controller.update(box);
  assert.equal(box.getAttribute("data-rl-img-bg"), "detected");
  const noteInfo = controller.inspectImage(note);
  assert.equal(noteInfo.key, "vault:Drawing.png");
  assert.equal(noteInfo.invertEffective, true);
  const boxInfo = controller.inspectImage(box);
  assert.equal(boxInfo.hashHint, "invert-dark");
  assert.equal(boxInfo.invertEffective, false);
  box.filter = "invert(1)";
  controller.update(box);
  assert.equal(controller.inspectImage(box).invertEffective, true);
  assert.equal(box.getAttribute("data-rl-img-bg"), null);
  assert.equal(box.style.getPropertyValue("--rl-img-bg-color"), "");
  note.filter = "none";
  controller.update(note);
  assert.equal(note.getAttribute("data-rl-img-bg"), "detected");
  for (const suffix of ["", "#light-bg"]) {
    const other = image(src + suffix);
    assert.equal(controller.inspectImage(box).hashHint, null);
    assert.equal(controller.inspectImage(image(`${src}#invert`, "lightbox")).hashHint, "invert-dark");
    other.isConnected = false;
  }

});

test("external inversion follows theme filters and restores the appropriate automatic background", () => {
  for (const expected of ["detected", "cors"]) {
    const { controller, doc, image, config } = imageFixture();
    const external = image("https://example.org/a.png#invert");
    if (expected === "cors") doc.defaultView.createEl = () => ({ getContext: () => null });
    controller.update(external);
    assert.equal(external.getAttribute("data-rl-img-bg"), expected);
    external.filter = "invert(1)";
    controller.update(external);
    assert.equal(external.getAttribute("data-rl-img-bg"), null);
    assert.equal(external.style.getPropertyValue("--rl-img-bg-color"), "");
    external.filter = "none";
    controller.update(external);
    assert.equal(external.getAttribute("data-rl-img-bg"), expected);
    assert.equal(external.style.getPropertyValue("--rl-img-bg-color"), "#dcdfe4");
    if (expected === "cors") {
      config.read.imageBackground.light = custom;
      doc.body.classList.contains = () => false;
      controller.update(external);
      assert.equal(external.getAttribute("data-rl-img-bg"), "cors");
    }
  }
});

test("external images never read a paragraph or markdown embed filter outside an image boundary", () => {
  for (const inNote of [false, true]) {
    const { controller, doc, image, embed } = imageFixture();
    const img = image("https://example.org/a.png#invert");
    const note = inNote ? embed(img, "Note.md", "markdown-embed") : null;
    img.parentElement = { filter: "invert(1)", parentElement: note };
    controller.update(img);
    assert.deepEqual(doc.styleReads, [img]);
    assert.equal(img.getAttribute("data-rl-img-bg"), "detected");
  }
});

test("ancestor inversion stops at image and lightbox boundaries and cancels child inversion", () => {
  for (const mode of ["edit", "read", "lightbox"]) {
    const { controller, doc, image, embed } = imageFixture();
    const img = image(mode === "lightbox" ? "https://example.org/a.png#invert" : "app://vault/a.png", mode);
    const boundary = mode === "lightbox" ? {} : embed(img, "a.png#invert");
    if (mode === "lightbox") img.mediaWrapper = boundary;
    boundary.filter = "invert(1)";
    boundary.parentElement = { filter: "invert(1)" };
    img.parentElement = { parentElement: boundary };
    controller.update(img);
    assert.deepEqual(doc.styleReads, [img, img.parentElement, boundary], mode);
    assert.equal(img.getAttribute("data-rl-img-bg"), null, mode);
    assert.equal(doc.canvases, 0, mode);
    img.filter = "invert(100%)";
    controller.update(img);
    assert.equal(img.getAttribute("data-rl-img-bg"), "detected", mode);
  }
});

test("filter lookup includes at most four ancestors and falls back when CSS inspection is unavailable", () => {
  const { controller, doc, image, embed } = imageFixture();
  const img = image("app://vault/a.png");
  const container = embed(img, "a.png#invert");
  container.filter = "invert(1)";
  for (let i = 0; i < 4; i++) img.parentElement = { parentElement: img.parentElement };
  controller.update(img);
  assert.equal(doc.styleReads.length, 5);
  assert.equal(img.getAttribute("data-rl-img-bg"), "detected");
  img.parentElement = img.parentElement.parentElement;
  controller.update(img);
  assert.equal(img.getAttribute("data-rl-img-bg"), null);
  delete doc.defaultView.getComputedStyle;
  controller.update(img);
  assert.equal(img.getAttribute("data-rl-img-bg"), "detected");
});

test("ordinary images, explicit hints and light mode never request computed filters", () => {
  const { controller, doc, image, config } = imageFixture();
  config.read.imageBackground.light = custom;
  for (const suffix of ["", "#other", "#invert#no-bg", "#light-bg#invert", "#invert"]) {
    if (suffix === "#invert") doc.body.classList.contains = () => false;
    const img = image(`https://example.org/a.png${suffix}`);
    img.filter = "invert(1)";
    controller.update(img);
    assert.equal(controller.inspectImage(img).invertEffective, false, suffix);
  }
  assert.equal(doc.styleReads.length, 0);
});

function observeImages(t, controller, doc) {
  const previous = { Node: globalThis.Node, MutationObserver: globalThis.MutationObserver };
  globalThis.Node = { ELEMENT_NODE: 1 };
  globalThis.MutationObserver = class {
    constructor(callback) { this.callback = callback; }
    observe(body, options) {
      this.body = body;
      body.mutate = (target, addedNodes = [], attributeName = null) => {
        if (attributeName && !options.attributeFilter.includes(attributeName)) return;
        this.callback([{ target, addedNodes, attributeName, type: attributeName ? "attributes" : "childList" }]);
      };
    }
    disconnect() { delete this.body.mutate; }
  };
  t.after(() => {
    controller.stop();
    for (const [name, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[name];
      else globalThis[name] = value;
    }
  });
  controller.attachDocument(doc);
}

function editorLine(img) {
  const attrs = new Set();
  img.line = {
    nodeType: 1, matches: selector => selector === ".cm-line", closest: () => null,
    hasAttribute: name => attrs.has(name), querySelectorAll: selector => selector === "img" ? [img] : [],
  };
  return (name, active) => {
    if (active) attrs.add(name);
    else attrs.delete(name);
    img.ownerDocument.body.mutate(img.line, [], name);
  };
}

let browserPromise;
after(async () => {
  const browser = await browserPromise?.catch(() => null);
  await browser?.close();
});

async function backgroundPage(t) {
  browserPromise ??= chromium.launch({
    timeout: 30_000,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : { channel: process.env.PLAYWRIGHT_CHANNEL || (process.platform === "win32" ? "msedge" : "chrome") }),
  });
  const browser = await browserPromise;
  const page = await browser.newPage();
  t.after(() => page.close());
  return page;
}

test("embedded notes use reading typography and image settings in both views", async t => {
  await checkMarkdownEmbedLayout(await backgroundPage(t));
});

test("a mounted note switches to reading settings without inheriting its host cell or callout", async t => {
  const page = await backgroundPage(t);
  const image = '<img src="data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22/%3E#light-bg">';
  const table = `<table><tr><th>${image}</th><td>a<br><br>b</td></tr></table>`;
  await page.setContent(`<div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content">
    <table id="host"><tr><td>a<br><br>b<section><p><br><br></p><ul><li>${image}</li></ul>${table}
      <blockquote>${table}</blockquote><div class="callout"><div class="callout-content">
        <p>title<br>${image}<br>caption</p>${table}<audio controls></audio>
        <div class="mermaid"><svg viewBox="0 0 100 500"></svg></div>
      </div></div></section></td></tr></table></div></div>
    <div class="markdown-preview-view markdown-rendered"></div><div class="hover-popover"></div>
    <div class="modal"><div class="markdown-preview-view markdown-rendered"></div></div>`);
  const states = await page.evaluate(async url => {
    const { LayoutPlugin } = await import(url);
    window.createSpan = ({ cls }) => Object.assign(document.createElement("span"), { className: cls });
    const plugin = new LayoutPlugin({});
    plugin.settings.edit.modules.images = plugin.settings.edit.modules.callouts = false;
    plugin.settings.edit.embeds.lineBreakImagesEnabled = false;
    plugin.settings.read.embeds.lineBreakImagesEnabled = true;
    plugin.attachDocument(document);
    const note = document.querySelector("section");
    const host = document.querySelector("#host");
    const snapshot = async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
      const img = note.querySelector("li img");
      let menu = 0;
      img.dispatchEvent(Object.assign(new window.MouseEvent("contextmenu"), { menu: { addItem() { menu++; } } }));
      return {
        host: [host.dataset.rlTableTypography, !!host.rows[0].cells[0].querySelector(":scope > br + .rl-table-blank-line")],
        outerBlank: !!note.querySelector("p .rl-table-blank-line"),
        tables: [...note.querySelectorAll("table")].map(el => el.dataset.rlTableTypography ?? null),
        blanks: note.querySelectorAll("table td .rl-table-blank-line").length,
        photos: note.querySelectorAll("th[data-rl-standalone-table-image]").length,
        list: !!note.querySelector("li[data-rl-standalone-image]"), line: !!note.querySelector("[data-rl-standalone-line-image]"),
        inline: plugin.isInlineNoteImage(img), background: img.dataset.rlImgBg ?? null, menu,
        portrait: !!note.querySelector(".rl-mermaid-portrait"), audio: !!note.querySelector("[data-rl-audio-embed]"),
      };
    };
    const results = [await snapshot()];
    note.className = "markdown-embed-content";
    results.push(await snapshot());
    note.className = "";
    results.push(await snapshot());
    note.className = "markdown-embed";
    const preview = document.createElement("div");
    preview.className = "markdown-preview-view markdown-rendered";
    const section = preview.appendChild(document.createElement("div"));
    section.className = "markdown-preview-section";
    section.append(...note.childNodes);
    note.append(preview);
    document.querySelector(".cm-content").append(note);
    results.push(await snapshot());
    for (const selector of ["body > .markdown-preview-view", ".hover-popover", ".modal > div", "body"]) {
      document.querySelector(selector).append(note);
      results.push(await snapshot());
    }
    plugin.onunload();
    return results;
  }, moduleUrl);
  const read = { host: ["edit-table", true], outerBlank: false, tables: ["read-table", "read-blockquote-table", "read-callout-table"],
    blanks: 3, photos: 3, list: true, line: true, inline: false, background: "override", menu: 1, portrait: true, audio: false };
  for (const index of [1, 3, 4, 5]) assert.deepEqual(states[index], read, `embedded state ${index}`);
  assert.equal(states[0].outerBlank, true);
  assert.equal(states[0].tables[0], "edit-table");
  assert.deepEqual(states[2], states[0]);
  for (const state of states.slice(6)) assert.deepEqual(state, { ...read, tables: [null, null, null], blanks: 0,
    photos: 0, list: false, line: false, background: null, menu: 0, portrait: false });
});

test("Dataview blocks release table, image, audio and diagram layout; inline fields stay in the note", async t => {
  const page = await backgroundPage(t);
  const image = '<img src="data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22/%3E">';
  const content = `<div class="callout"><div class="callout-content">
    <table><tr><td><br><br></td><td>${image}</td></tr></table><ul><li>${image}</li></ul>
    <audio controls></audio><div class="mermaid"><svg viewBox="0 0 100 500"></svg></div>
  </div></div>`;
  await page.setContent(`<div class="markdown-source-view mod-cm6"><div class="cm-content"><section>${content}</section></div></div>
    <div class="markdown-preview-view markdown-rendered"><div class="markdown-preview-section"><section>${content}</section></div></div>`);
  const { states, redundant } = await page.evaluate(async url => {
    const { LayoutPlugin, hashDataUri } = await import(url);
    window.createSpan = ({ cls }) => Object.assign(document.createElement("span"), { className: cls });
    const plugin = new LayoutPlugin({});
    plugin.settings.imageBackgroundOverrides[hashDataUri(document.images[0].src)] = { preset: "custom", customColor: "#123abc" };
    plugin.attachDocument(document);
    const sections = [...document.querySelectorAll("section")];
    const snapshot = () => sections.map(root => {
      const img = root.querySelector("td img");
      return {
        table: root.querySelector("table").dataset.rlTableTypography ?? null,
        blank: !!root.querySelector(".rl-table-blank-line"), photo: img.parentElement.hasAttribute("data-rl-standalone-table-image"),
        menu: plugin.isEligibleNoteImage(img), backdrop: img.hasAttribute("data-rl-img-bg"),
        list: !!root.querySelector("li[data-rl-standalone-image]"), audio: !!root.querySelector("audio[data-rl-audio-embed]"),
        portrait: !!root.querySelector(".rl-mermaid-portrait"), width: root.querySelector("svg").style.getPropertyValue("--rl-mermaid-natural-width"),
      };
    });
    const states = { ordinary: snapshot() };
    for (const root of sections) root.className = "block-language-my-query";
    const flush = () => new Promise(resolve => setTimeout(resolve, 0));
    await flush();
    states.beforeApi = snapshot();
    window.DataviewAPI = { settings: { dataviewJsKeyword: "my-query" } };
    sections[0].append("rendered");
    await flush();
    states.lateApi = snapshot();
    window.DataviewAPI.settings.dataviewJsKeyword = "second-query";
    sections[1].append("rendered");
    await flush();
    states.changedKeyword = snapshot();
    window.DataviewAPI.settings.dataviewJsKeyword = "my-query";
    for (const name of ["block-language-dataview", "block-language-dataviewjs", "dataview-container", "dataview-error-box", "block-language-my-query"]) {
      for (const root of sections) root.className = name;
      await Promise.resolve();
      states[name] = snapshot();
      for (const root of sections) root.className = "";
      await Promise.resolve();
    }
    for (const node of document.querySelectorAll("table, ul")) node.className = "dataview";
    await Promise.resolve();
    states.views = snapshot();
    for (const node of document.querySelectorAll("table, ul")) node.className = "";
    for (const name of ["dataview-inline-query", "dataview-inline", "inline-field-value"]) {
      for (const cell of document.querySelectorAll("td:first-child")) cell.innerHTML = `<span class="dataview ${name}"><br><br></span>`;
      await Promise.resolve();
      states[name] = snapshot();
    }
    const redundant = [];
    for (const keyword of ["dataview", "dataviewjs"]) {
      window.DataviewAPI.settings.dataviewJsKeyword = keyword;
      for (const root of sections) root.className = `block-language-${keyword}`;
      await flush();
      if (document.querySelector(".rl-dataview-block")) redundant.push(keyword);
    }
    plugin.onunload();
    return { states, redundant };
  }, moduleUrl);
  const media = { audio: true, portrait: true, width: "100px" };
  const ordinary = ["edit", "read"].map(mode => ({ table: `${mode}-callout-table`, blank: true, photo: true,
    menu: true, backdrop: true, list: true, ...media }));
  const excluded = { table: null, blank: false, photo: false, menu: false, backdrop: false, list: false, audio: false, portrait: false, width: "" };
  assert.deepEqual(redundant, []);
  for (const [name, state] of Object.entries(states)) {
    if (name === "views") assert.deepEqual(state, ordinary.map(() => ({ ...excluded, ...media })));
    else if (["ordinary", "beforeApi", "changedKeyword"].includes(name) || name.includes("inline")) assert.deepEqual(state, ordinary, name);
    else assert.deepEqual(state, [excluded, excluded], name);
  }
  await checkDataviewLayout(page);
});

test("table photos update their backdrop on caption changes and defer to effective local inversion in both modes", async t => {
  const page = await backgroundPage(t);
  const local = '<span class="internal-embed media-embed image-embed is-loaded" src="drawing.svg#invert"><img></span>';
  await page.setContent(`<body class="theme-dark"><style>.inverted { filter: invert(1) }</style>
    <div class="markdown-preview-view markdown-rendered" data-path="table.md"><div class="markdown-preview-section">
      <table><tr><td class="photo"><img></td><th>${local}</th></tr></table>
    </div></div><div class="markdown-source-view mod-cm6 is-live-preview" data-path="table.md"><div class="cm-content">
      <table class="cm-table-widget"><tr><th><div class="table-cell-wrapper photo"><img></div></th>
      <td><div class="table-cell-wrapper">${local}</div></td></tr></table>
    </div></div></body>`);
  const result = await page.evaluate(async url => {
    const { ImageLayoutClassifier, ImageBackgroundController, cloneDefaultSettings } = await import(url);
    window.createEl = tag => document.createElement(tag);
    const src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="4" height="8" fill="black"/></svg>');
    const images = [...document.images];
    for (const img of images) img.src = src;
    await Promise.all(images.map(img => img.decode()));
    const settings = cloneDefaultSettings();
    const app = { metadataCache: { getFirstLinkpathDest: path => ({ path, name: path, extension: "svg" }) } };
    const layout = new ImageLayoutClassifier(undefined, () => settings);
    const backgrounds = new ImageBackgroundController(app, () => settings);
    layout.start();
    backgrounds.start();
    const photos = [...document.querySelectorAll(".photo img")];
    const local = [...document.querySelectorAll(".internal-embed img")];
    const state = img => [img.getAttribute("data-rl-img-bg"), img.hasAttribute("data-rl-img-bg-inline")];
    const captionStates = [photos.map(state)];
    const captions = photos.map(img => {
      const text = document.createTextNode("description");
      img.before(text, document.createElement("br"));
      return text;
    });
    await Promise.resolve();
    captionStates.push(photos.map(state));
    settings.read.imageBackground.inlineEnabled = settings.edit.imageBackground.inlineEnabled = true;
    backgrounds.refresh();
    captionStates.push(photos.map(state));
    for (const caption of captions) caption.data = " ";
    await Promise.resolve();
    captionStates.push(photos.map(state));
    for (const caption of captions) caption.data = "caption";
    await Promise.resolve();
    captionStates.push(photos.map(state));
    for (const caption of captions) caption.remove();
    await Promise.resolve();
    captionStates.push(photos.map(state));
    const inspect = img => {
      const info = backgrounds.inspectImage(img);
      return [info.mode, info.hashHint, info.invertEffective, info.isInline, ...state(img)];
    };
    const invertStates = [local.map(inspect)];
    for (const img of local) img.parentElement.classList.add("inverted");
    await Promise.resolve();
    invertStates.push(local.map(inspect));
    for (const img of local) img.parentElement.setAttribute("src", "drawing.svg");
    await Promise.resolve();
    invertStates.push(local.map(inspect));
    backgrounds.stop();
    layout.stop();
    return { captionStates, invertStates };
  }, moduleUrl);
  const block = ["detected", false], off = [null, false], inline = ["detected", true];
  assert.deepEqual(result.captionStates, [block, off, inline, block, inline, block].map(state => [state, state]));
  assert.deepEqual(result.invertStates, [
    ["invert-dark", false, false, ...block], ["invert-dark", true, false, ...off], [null, false, false, ...block],
  ].map(expected => [["read", ...expected], ["edit", ...expected]]));
});

test("online #invert photos keep their cell backdrop across offscreen editor mounts, CORS changes and exit", async t => {
  const page = await backgroundPage(t);
  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 8;
    canvas.getContext("2d").fillRect(0, 0, 4, 8);
    return canvas.toDataURL().split(",")[1];
  });
  await page.route("https://images.example.org/**", route => route.fulfill({
    contentType: "image/png", headers: { "Access-Control-Allow-Origin": "*" }, body: Buffer.from(png, "base64"),
  }));
  await page.setContent(`<body class="theme-dark"><style>.inverted {filter:invert(1)}</style>
    <div class="markdown-source-view mod-cm6 is-live-preview"><div class="cm-content"><table class="cm-table-widget"><tr>
      <td><div class="table-cell-wrapper"><img></div></td>
      <td><div class="table-cell-wrapper"><img><br>caption</div></td>
    </tr></table><div class="canvas-node"></div></div></div></body>`);
  const result = await page.evaluate(async url => {
    const { ImageLayoutClassifier, ImageBackgroundController, createImageLayoutExtension,
      Decoration, EditorView, WidgetType, cloneDefaultSettings } = await import(url);
    window.createEl = tag => document.createElement(tag);
    const settings = cloneDefaultSettings();
    const plugin = createImageLayoutExtension(() => settings);
    const layout = new ImageLayoutClassifier(undefined, () => settings, plugin.refresh);
    const backgrounds = new ImageBackgroundController({}, () => settings);
    const src = "https://images.example.org/ink.png#invert";
    const markdown = `![ink](${src})`;
    const rendered = [...document.images];
    const cells = [...document.querySelectorAll("td"), document.querySelector(".canvas-node")];
    const state = img => [img.getAttribute("data-rl-img-bg"), img.hasAttribute("data-rl-img-bg-inline")];
    class Photo extends WidgetType {
      toDOM() {
        const embed = document.createElement("div");
        embed.className = "image-embed";
        embed.innerHTML = '<div class="image-wrapper"><img crossorigin="anonymous"></div>';
        embed.querySelector("img").src = src;
        return embed;
      }
    }
    layout.start();
    backgrounds.start();
    // The rendered layer loads without CORS; the same resource is readable in the editor.
    await Promise.all(rendered.map(img => new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error("image load failed"));
      img.src = src;
    })));
    const initial = rendered.map(state);
    const runs = [];
    for (const enabled of [true, false]) {
      settings.edit.embeds.lineBreakImagesEnabled = enabled;
      const editors = [markdown, `${markdown}\ncaption`, markdown].map(doc => {
        const layer = document.createElement("div");
        layer.className = "table-cell-wrapper";
        layer.dataset.ignoreSwipe = "true";
        layer.innerHTML = '<div class="cm-s-obsidian mod-cm6 node-insert-event is-live-preview"></div>';
        const widget = Decoration.replace({ widget: new Photo() }).range(0, markdown.length);
        const view = new EditorView({ parent: layer.firstElementChild, doc,
          extensions: [plugin.extension, EditorView.decorations.of(Decoration.set([widget]))] });
        return { layer, view, img: layer.querySelector("img[src]") };
      });
      await Promise.all(editors.map(({ img }) => img.decode()));
      for (const photo of rendered) photo.parentElement.style.display = "none";
      editors.forEach(({ layer }, index) => cells[index].append(layer));
      await Promise.resolve();
      await Promise.resolve();
      const snapshot = () => editors.map(({ img }) => state(img));
      const mounted = snapshot();
      const pure = editors[0].img.closest(".image-embed");
      pure.classList.add("inverted");
      await Promise.resolve();
      const inverted = snapshot();
      pure.classList.remove("inverted");
      settings.edit.embeds.lineBreakImagesEnabled = !enabled;
      plugin.refresh();
      await Promise.resolve();
      const restored = snapshot();
      for (const { view, layer } of editors) { view.destroy(); layer.remove(); }
      for (const photo of rendered) photo.parentElement.style.display = "";
      await Promise.resolve();
      runs.push({ mounted, inverted, restored, exited: rendered.map(state) });
    }
    backgrounds.stop();
    layout.stop();
    return { initial, runs };
  }, moduleUrl);
  const off = [null, false], rendered = [["cors", false], off], active = [["detected", false], off, off];
  assert.deepEqual(result.initial, rendered);
  for (const run of result.runs) {
    assert.deepEqual(run, { mounted: active, inverted: [off, off, off], restored: active, exited: rendered });
  }
});

test("line-break switches update actual editor and rendered image backgrounds without changing the source", async t => {
  const page = await backgroundPage(t);
  await page.setContent(`<body class="theme-dark"><div class="markdown-preview-view markdown-rendered"><div class="markdown-preview-section">
    <div class="el-p"><p>caption<br><img id="body"></p></div>
    <blockquote><p>caption<br><span class="image-embed"><img id="quote"></span></p></blockquote>
    <ul><li>caption<br><img id="list"></li><li><img id="pure"></li></ul></div></div>
    <div class="markdown-source-view mod-cm6 is-live-preview"></div></body>`);
  const states = await page.evaluate(async url => {
    const { ImageLayoutClassifier, ImageBackgroundController, createImageLayoutExtension, isInlineNoteImage,
      Decoration, EditorView, WidgetType, cloneDefaultSettings } = await import(url);
    window.createEl = tag => document.createElement(tag);
    const src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="4" height="8" fill="black"/></svg>');
    for (const img of document.images) img.src = src;
    class Photo extends WidgetType {
      toDOM() { return Object.assign(document.createElement("img"), { src }); }
    }
    const settings = cloneDefaultSettings();
    const layout = new ImageLayoutClassifier(undefined, () => settings);
    const plugin = createImageLayoutExtension(() => settings);
    const doc = "> caption\n> ![[quote.svg]]\n\n- caption\n\t![[list.svg]]";
    const widgets = [...doc.matchAll(/!\[\[\w+\.svg\]\]/g)].map(match =>
      Decoration.replace({ widget: new Photo() }).range(match.index, match.index + match[0].length));
    const view = new EditorView({ parent: document.querySelector(".markdown-source-view"), doc,
      extensions: [plugin.extension, EditorView.decorations.of(Decoration.set(widgets))] });
    const photos = () => [...document.querySelectorAll("img[src]:not(.cm-widgetBuffer)")];
    await Promise.all(photos().map(img => img.decode()));
    layout.start();
    const backgrounds = new ImageBackgroundController({}, () => settings);
    backgrounds.start();
    const snapshot = () => photos().map(img => [isInlineNoteImage(img), img.getAttribute("data-rl-img-bg"), img.hasAttribute("data-rl-img-bg-inline")]);
    const states = [snapshot()];
    for (const mode of ["read", "edit"]) {
      settings[mode].embeds.lineBreakImagesEnabled = false;
      plugin.refresh();
      layout.refresh();
      await Promise.resolve();
      states.push(snapshot());
    }
    settings.edit.imageBackground.inlineEnabled = settings.read.imageBackground.inlineEnabled = true;
    backgrounds.refresh();
    states.push(snapshot());
    settings.edit.embeds.lineBreakImagesEnabled = settings.read.embeds.lineBreakImagesEnabled = true;
    plugin.refresh();
    layout.refresh();
    await Promise.resolve();
    states.push(snapshot());
    backgrounds.stop();
    layout.stop();
    view.destroy();
    return states;
  }, moduleUrl);
  const block = [false, "detected", false], skipped = [true, null, false], inline = [true, "detected", true];
  const standalone = [block, block, block, block, block, block];
  assert.deepEqual(states, [standalone, [skipped, skipped, skipped, block, block, block],
    [skipped, skipped, skipped, block, skipped, skipped], [inline, inline, inline, block, inline, inline], standalone]);
});

test("editor markers switch detection and padding even when the color is unchanged", t => {
  const { controller, config, doc, image } = imageFixture();
  const img = image("https://example.org/icon.png", "edit");
  const mark = editorLine(img);
  observeImages(t, controller, doc);
  const state = () => [img.getAttribute("data-rl-img-bg"), img.getAttribute("data-rl-img-bg-inline")];
  assert.deepEqual(state(), [null, null]);
  assert.equal(doc.canvases, 0);
  for (const attr of ["data-rl-standalone-image", "data-rl-standalone-context-image", "data-rl-standalone-quote-image", "data-rl-standalone-list-image"]) {
    mark(attr, true);
    assert.deepEqual(state(), ["detected", null]);
    mark(attr, false);
    assert.deepEqual(state(), [null, null]);
    assert.equal(img.style.getPropertyValue("--rl-img-bg-color"), "");
  }
  config.edit.imageBackground.inlineEnabled = true;
  controller.refresh();
  assert.deepEqual(state(), ["detected", ""]);
  mark("data-rl-standalone-image", true);
  assert.deepEqual(state(), ["detected", null]);
  mark("data-rl-standalone-image", false);
  assert.deepEqual(state(), ["detected", ""]);
  assert.equal(doc.canvases, 1);
  controller.stop();
  assert.deepEqual(state(), [null, null]);
});

test("disabled inline detection skips vault decoding, while manual and link colors keep the icon unpadded", t => {
  const { controller, local, log, config } = vaultFixture(t);
  const img = local("Icon.png", "edit");
  editorLine(img);
  controller.update(img);
  assert.equal(img.getAttribute("data-rl-img-bg"), null);
  img.embed.getAttribute = () => "Icon.png#light-bg";
  controller.update(img);
  assert.equal(img.getAttribute("data-rl-img-bg"), "override");
  assert.equal(img.getAttribute("data-rl-img-bg-inline"), "");
  config.imageBackgroundOverrides["vault:Icon.png"] = custom;
  controller.update(img);
  assert.equal(img.style.getPropertyValue("--rl-img-bg-color"), custom.customColor);
  assert.equal(img.getAttribute("data-rl-img-bg-inline"), "");
  assert.equal(log.direct, 0);
  assert.deepEqual(log.reads, []);
});

function animationFrames(doc) {
  let next = 0;
  const frames = new Map();
  doc.defaultView.requestAnimationFrame = callback => {
    frames.set(++next, callback);
    return next;
  };
  doc.defaultView.cancelAnimationFrame = id => frames.delete(id);
  return frames;
}

function vaultFixture(t) {
  const base = imageFixture();
  const { app, doc, image, embed, controller } = base;
  const win = doc.defaultView;
  const files = new Map();
  const log = { reads: [], bitmapTypes: [], closed: 0, urls: [], revoked: [], samples: [], direct: 0 };
  const pixels = { ink: black, tainted: false };
  app.metadataCache.getFirstLinkpathDest = path => files.get(path);
  app.vault = {
    adapter: { getResourcePath: () => "app://vault/" },
    getFileByPath: path => files.get(path),
    async readBinary(file) {
      log.reads.push(file);
      return new Uint8Array([1, 2, 3]).buffer;
    },
  };
  function local(path, mode = "read") {
    if (!files.has(path)) files.set(path, { path, name: path, extension: path.split(".").pop(), stat: { mtime: 1 } });
    const img = image(`app://vault/${encodeURI(path)}?1`, mode);
    if (mode !== "lightbox") embed(img, path);
    return img;
  }
  win.createEl = () => {
    let source;
    return { getContext: () => ({
      drawImage(input) { source = input; },
      getImageData(x, y, width, height) {
        if (source.tagName === "IMG") log.direct++;
        else log.samples.push([width, height]);
        if (source.tagName === "IMG" || pixels.tainted) throw new DOMException("Tainted canvas", "SecurityError");
        const data = new Uint8ClampedArray(width * height * 4);
        for (let i = 4; i < data.length; i += 8) data.set(pixels.ink, i);
        return { data };
      },
    }) };
  };
  win.createImageBitmap = async blob => {
    log.bitmapTypes.push(blob.type);
    return { width: 512, height: 256, close() { log.closed++; } };
  };
  win.URL = {
    createObjectURL(blob) {
      log.urls.push(blob.type);
      return `blob:local/${log.urls.length}`;
    },
    revokeObjectURL(url) { log.revoked.push(url); },
  };
  win.Image = class {
    async decode() {
      if (!this.src.startsWith("blob:local/")) throw new Error("Missing image URL");
    }
  };
  observeImages(t, controller, doc);
  return { ...base, local, files, log, pixels, win };
}

test("tainted vault PNGs share one decode, stay unframed while pending and refresh every copy", async t => {
  const { controller, local, files, log } = vaultFixture(t);
  const first = local("Drawing.PNG");
  const second = local("Drawing.PNG", "edit");
  const ready = [];
  for (const img of [first, second]) {
    controller.update(img);
    const info = controller.inspectImage(img, next => ready.push(next));
    assert.equal(info.analysisStatus, "pending");
    assert.deepEqual(info.effective, none);
    assert.equal(img.getAttribute("data-rl-img-bg"), null);
    assert.equal(img.style.getPropertyValue("--rl-img-bg-color"), "");
  }
  await flush();
  assert.deepEqual(log.reads, [files.get("Drawing.PNG")]);
  assert.equal(log.direct, 1);
  assert.deepEqual(log.bitmapTypes, ["image/png"]);
  assert.deepEqual(log.samples, [[96, 48]]);
  assert.equal(log.closed, 1);
  assert.deepEqual(log.urls, []);
  assert.deepEqual(ready.map(info => [info.mode, info.analysisStatus, info.effective.state]), [
    ["read", "analyzed", "detected"], ["edit", "analyzed", "detected"],
  ]);
  for (const img of [first, second]) {
    assert.equal(img.getAttribute("data-rl-img-bg"), "detected");
    assert.equal(img.style.getPropertyValue("--rl-img-bg-color"), "#dcdfe4");
  }
});

test("a standalone vault SVG in the lightbox uses a same-origin image and the DOM dimensions", async t => {
  const { local, controller, log, files } = vaultFixture(t);
  const img = local("My Diagram.SVG", "lightbox");
  img.naturalWidth = 120;
  img.naturalHeight = 240;
  controller.update(img);
  await flush();
  assert.equal(img.getAttribute("data-rl-img-bg"), "detected");
  assert.deepEqual(log.reads, [files.get("My Diagram.SVG")]);
  assert.deepEqual(log.bitmapTypes, []);
  assert.deepEqual(log.urls, ["image/svg+xml"]);
  assert.deepEqual(log.samples, [[48, 96]]);
  assert.deepEqual(log.revoked, ["blob:local/1"]);
});

test("unsupported bitmap formats fall back to Image with decode or load events and release each URL", async t => {
  const { local, controller, win, log } = vaultFixture(t);
  win.createImageBitmap = async () => { throw new Error("unsupported bitmap"); };
  const webp = local("a.webp");
  controller.update(webp);
  await flush();
  assert.equal(webp.getAttribute("data-rl-img-bg"), "detected");
  delete win.createImageBitmap;
  win.Image = class {
    set src(url) { queueMicrotask(() => url ? this.onload() : this.onerror()); }
  };
  for (const ext of ["gif", "avif", "ico"]) {
    const img = local(`a.${ext}`);
    controller.update(img);
    await flush();
    assert.equal(img.getAttribute("data-rl-img-bg"), "detected", ext);
  }
  assert.deepEqual(log.urls, ["image/webp", "image/gif", "image/avif", "image/x-icon"]);
  assert.deepEqual(log.revoked, ["blob:local/1", "blob:local/2", "blob:local/3", "blob:local/4"]);
});

test("a white transparent PNG stays unframed in dark mode and reuses its pixels in light mode", async t => {
  const { local, controller, doc, pixels, log, config } = vaultFixture(t);
  pixels.ink = white;
  const img = local("white.png");
  controller.update(img);
  await flush();
  const info = controller.inspectImage(img);
  assert.equal(info.analysisStatus, "analyzed");
  assert.equal(info.analysis.needsDarkBackdrop, false);
  assert.equal(info.analysis.needsLightBackdrop, true);
  assert.equal(img.getAttribute("data-rl-img-bg"), null);
  config.read.imageBackground.light = custom;
  doc.body.classList.contains = () => false;
  controller.update(img);
  assert.equal(img.getAttribute("data-rl-img-bg"), "detected");
  assert.equal(img.style.getPropertyValue("--rl-img-bg-color"), custom.customColor);
  assert.equal(log.reads.length, 1);
});

test("opaque vault formats immediately report no backdrop with zero reads and a cached analysis", t => {
  const { local, controller, config, log } = vaultFixture(t);
  for (const ext of ["jpg", "JPEG", "jfif", "bmp"]) {
    const img = local(`photo.${ext}`);
    controller.update(img);
    const info = controller.inspectImage(img);
    assert.equal(info.analysisStatus, "analyzed");
    assert.equal(info.analysis.isTransparent, false);
    assert.equal(resolveImageBackgroundStatusKey(info, true, config.read.imageBackground), "imageBg.statusAutoNone");
    assert.equal(img.getAttribute("data-rl-img-bg"), null);
  }
  assert.equal(log.direct, 4);
  assert.deepEqual(log.reads, []);
});

test("a tainted HTTPS image in an embedded note never reads the note or any vault file", t => {
  const { controller, local, image, embed, log } = vaultFixture(t);
  local("Note.md");
  const external = image("https://example.org/foreign.png#invert");
  embed(external, "Note.md", "markdown-embed");
  controller.update(external);
  const info = controller.inspectImage(external);
  assert.equal(info.key, "url:https://example.org/foreign.png");
  assert.equal(info.analysisStatus, "cors-blocked");
  assert.equal(external.getAttribute("data-rl-img-bg"), "cors");
  assert.deepEqual(log.reads, []);
});

test("vault jobs hold at most four slots through decoding, then drain queued images", async t => {
  const { local, controller, win, log } = vaultFixture(t);
  const gate = Promise.withResolvers();
  const decode = win.createImageBitmap;
  let active = 0;
  let peak = 0;
  win.createImageBitmap = async blob => {
    peak = Math.max(peak, ++active);
    await gate.promise;
    active--;
    return decode(blob);
  };
  const images = Array.from({ length: 9 }, (_, n) => local(`file-${n}.png`));
  for (const img of images) controller.update(img);
  await flush();
  assert.equal(log.reads.length, 4);
  assert.equal(images.every(img => img.getAttribute("data-rl-img-bg") === null), true);
  gate.resolve();
  await flush();
  assert.equal(peak, 4);
  assert.equal(log.closed, 9);
  assert.equal(images.every(img => img.getAttribute("data-rl-img-bg") === "detected"), true);
});

test("vault read, image decode and tainted resampling failures are cached and release resources", async t => {
  const { local, controller, app, win, log, pixels } = vaultFixture(t);
  const read = app.vault.readBinary;
  app.vault.readBinary = async file => {
    const bytes = await read(file);
    if (file.name === "missing.png") throw new Error("read failed");
    return bytes;
  };
  const Image = win.Image;
  for (const path of ["missing.png", "broken.svg", "foreign-object.svg", "blocked.png"]) {
    win.Image = path === "broken.svg" ? class { async decode() { throw new Error("decode failed"); } } : Image;
    pixels.tainted = path === "foreign-object.svg" || path === "blocked.png";
    const img = local(path);
    const ready = [];
    assert.equal(controller.inspectImage(img, info => ready.push(info.analysisStatus)).analysisStatus, "pending");
    await flush();
    controller.update(img);
    assert.equal(controller.inspectImage(img).analysisStatus, "cors-blocked", path);
    assert.deepEqual(ready, ["cors-blocked"], path);
    assert.equal(img.getAttribute("data-rl-img-bg"), "cors", path);
    assert.equal(img.style.getPropertyValue("--rl-img-bg-color"), "#dcdfe4");
  }
  assert.equal(log.reads.length, 4);
  assert.equal(log.direct, 4);
  assert.deepEqual(log.revoked, ["blob:local/1", "blob:local/2"]);
  assert.equal(log.closed, 1);
});

test("a new file version and changed dimensions invalidate cached results without stale writes", async t => {
  const { local, controller, files, pixels, log, win } = vaultFixture(t);
  const img = local("edited.png");
  const first = Promise.withResolvers();
  const decode = win.createImageBitmap;
  win.createImageBitmap = async blob => {
    await first.promise;
    return decode(blob);
  };
  controller.update(img);
  await flush();
  files.get("edited.png").stat.mtime++;
  win.createImageBitmap = decode;
  pixels.ink = white;
  controller.update(img);
  await flush();
  assert.equal(controller.inspectImage(img).analysis.needsLightBackdrop, true);
  pixels.ink = black;
  first.resolve();
  await flush();
  assert.equal(img.getAttribute("data-rl-img-bg"), null);
  img.naturalWidth *= 2;
  controller.update(img);
  await flush();
  assert.equal(img.getAttribute("data-rl-img-bg"), "detected");
  assert.equal(log.reads.length, 3);
});

test("stop clears queued work and late bitmaps cannot change a restarted view", async t => {
  const { local, controller, doc, win, log, pixels } = vaultFixture(t);
  const gate = Promise.withResolvers();
  const decode = win.createImageBitmap;
  win.createImageBitmap = async blob => {
    await gate.promise;
    return decode(blob);
  };
  const images = Array.from({ length: 6 }, (_, n) => local(`stop-${n}.png`));
  const notifications = [];
  for (const img of images) controller.inspectImage(img, info => notifications.push(info));
  await flush();
  controller.stop();
  for (const img of images.slice(1)) img.isConnected = false;
  pixels.ink = white;
  win.createImageBitmap = decode;
  controller.attachDocument(doc);
  await flush();
  pixels.ink = black;
  gate.resolve();
  await flush();
  assert.equal(log.reads.length, 5);
  assert.equal(log.closed, 5);
  assert.equal(log.samples.length, 1);
  assert.deepEqual(notifications, []);
  assert.equal(controller.inspectImage(images[0]).analysis.needsLightBackdrop, true);
  assert.equal(images.every(img => img.getAttribute("data-rl-img-bg") === null), true);
});

test("detaching a document before read completion prevents decoding, writes and inspection callbacks", async t => {
  const { controller, doc, local, log } = vaultFixture(t);
  const img = local("detached.png");
  const notifications = [];
  controller.inspectImage(img, info => notifications.push(info));
  controller.detachDocument(doc);
  await flush();
  assert.equal(log.reads.length, 1);
  assert.deepEqual(log.bitmapTypes, []);
  assert.equal(img.getAttribute("data-rl-img-bg"), null);
  assert.deepEqual(notifications, []);
});

test("inspection alone starts analysis when automatic detection is off and respects cancellation", async t => {
  const { controller, config, local, log } = vaultFixture(t);
  config.read.imageBackground.enabled = false;
  const img = local("manual.png");
  controller.update(img);
  assert.equal(log.reads.length, 0);
  const notifications = [];
  const closed = controller.inspectImage(img, () => notifications.push("closed"));
  const open = controller.inspectImage(img, info => notifications.push(info));
  assert.equal(open.analysisStatus, "pending");
  closed.cancelPending();
  await flush();
  assert.equal(notifications.length, 1);
  assert.equal(notifications[0].analysis.needsDarkBackdrop, true);
  assert.deepEqual(notifications[0].effective, none);
  assert.equal(img.getAttribute("data-rl-img-bg"), null);
  assert.equal(log.reads.length, 1);
});

function openPreview(plugin, img) {
  const modal = new ImageBackgroundOverrideModal(plugin.app, plugin, img);
  const elements = new Map();
  function element({ cls, text } = {}) {
    const node = {
      ownerDocument: img.ownerDocument, textContent: text, classes: new Set(),
      style: { removeProperty(name) { if (name === "background-color") delete this.backgroundColor; } },
      addClass(name) { this.classes.add(name); },
      removeClass(name) { this.classes.delete(name); },
      toggleClass(name, enabled) { if (enabled) this.addClass(name); else this.removeClass(name); },
      setText(value) { this.textContent = value; },
      createDiv: element, createSpan: element, createEl: (tag, options) => element(options),
      appendChild() {}, addEventListener() {}, empty() { elements.clear(); },
    };
    if (cls) elements.set(cls, node);
    return node;
  }
  modal.modalEl = element();
  modal.contentEl = element();
  modal.setTitle = title => { modal.title = title; };
  modal.onOpen();
  return { modal, status: elements.get("rl-image-bg-status"), preview: elements.get("rl-image-bg-preview-img") };
}

test("the live modal replaces pending status and preview, leaving a closed modal untouched", async t => {
  const { app, config, controller, local } = vaultFixture(t);
  const plugin = new LayoutPlugin(app);
  plugin.settings = config;
  plugin.imageBackgrounds = controller;
  const img = local("preview.png");
  const closed = openPreview(plugin, img);
  const open = openPreview(plugin, img);
  const pending = open.status.textContent;
  assert.match(pending, /Waiting for the image/);
  assert.equal(open.preview.style.backgroundColor, undefined);
  closed.modal.onClose();
  await flush();
  assert.match(open.status.textContent, /Automatic backdrop applied/);
  assert.equal(open.preview.style.backgroundColor, "#dcdfe4");
  assert.equal(open.preview.classes.has("rl-image-bg-preview-padded"), true);
  assert.equal(closed.status.textContent, pending);
  assert.equal(closed.preview.style.backgroundColor, undefined);
  open.modal.onClose();
});

test("inline modal previews honor automatic and explicit colors without a frame; lightbox stays independent", () => {
  const { app, config, controller, image } = imageFixture();
  const plugin = new LayoutPlugin(app);
  plugin.settings = config;
  plugin.imageBackgrounds = controller;
  const src = "https://example.org/icon.png";
  const icon = image(src, "edit");
  editorLine(icon);
  assert.equal(controller.inspectImage(icon).isInline, true);
  for (const [enabled, override, color] of [[false, null, undefined], [true, null, "#dcdfe4"], [false, custom, custom.customColor]]) {
    config.edit.imageBackground.inlineEnabled = enabled;
    config.imageBackgroundOverrides[`url:${src}`] = override;
    const { preview, modal } = openPreview(plugin, icon);
    assert.equal(preview.style.backgroundColor, color);
    assert.equal(preview.classes.has("rl-image-bg-preview-padded"), false);
    modal.onClose();
  }
  const box = image(src, "lightbox");
  assert.equal(controller.inspectImage(box).isInline, false);
  controller.update(box);
  assert.equal(box.getAttribute("data-rl-img-bg"), "override");
  assert.equal(box.getAttribute("data-rl-img-bg-inline"), null);
});

test("editor wrapper class changes re-evaluate the enclosed image filter", t => {
  const { controller, doc, image, embed } = imageFixture();
  const img = image("app://vault/a.png", "edit");
  const wrapper = {
    nodeType: 1, parentElement: embed(img, "a.png#invert"),
    matches: selector => selector.split(", ").includes(".image-wrapper"),
    closest: () => null,
    querySelectorAll: selector => selector === "img" ? [img] : [],
  };
  img.parentElement = wrapper;
  observeImages(t, controller, doc);
  assert.equal(img.getAttribute("data-rl-img-bg"), "detected");
  wrapper.filter = "invert(1)";
  doc.body.mutate(wrapper);
  assert.equal(img.getAttribute("data-rl-img-bg"), null);
});

test("lightbox mutations share a frame and recheck connected images after styles settle", t => {
  const { controller, doc, image } = imageFixture();
  const frames = animationFrames(doc);
  observeImages(t, controller, doc);
  const first = image("https://example.org/a.png#invert", "lightbox");
  const second = image("https://example.org/b.png#invert", "lightbox");
  const removed = image("https://example.org/c.png#invert", "lightbox");
  second.filter = "invert(1)";
  doc.body.mutate({ matches: () => false, closest: () => null }, [first, second, removed]);
  doc.body.mutate(first);
  assert.equal(frames.size, 1);
  assert.equal(first.getAttribute("data-rl-img-bg"), "detected");
  assert.equal(second.getAttribute("data-rl-img-bg"), null);
  first.filter = "invert(1)";
  second.filter = "none";
  removed.isConnected = false;
  doc.styleReads.length = 0;
  for (const [id, callback] of frames) {
    frames.delete(id);
    callback();
  }
  assert.deepEqual(doc.styleReads, [first, second]);
  assert.equal(first.getAttribute("data-rl-img-bg"), null);
  assert.equal(second.getAttribute("data-rl-img-bg"), "detected");
});

test("detach cancels only its document's frame; stop also releases frames outside attached documents", t => {
  const { controller, doc, image } = imageFixture();
  const other = imageFixture();
  const frames = animationFrames(doc);
  const otherFrames = animationFrames(other.doc);
  observeImages(t, controller, doc);
  controller.attachDocument(other.doc);
  const first = image("https://example.org/a.png#invert", "lightbox");
  const second = other.image("https://example.org/b.png#invert", "lightbox");
  doc.body.mutate(first);
  other.doc.body.mutate(second);
  assert.equal(frames.size, 1);
  assert.equal(otherFrames.size, 1);
  controller.detachDocument(doc);
  assert.equal(frames.size, 0);
  assert.equal(otherFrames.size, 1);
  assert.equal(first.getAttribute("data-rl-img-bg"), null);
  controller.scheduleLightboxUpdate(doc, first);
  assert.equal(frames.size, 1);
  controller.stop();
  assert.equal(frames.size, 0);
  assert.equal(otherFrames.size, 0);
  assert.equal(second.getAttribute("data-rl-img-bg"), null);
  controller.attachDocument(doc);
  doc.body.mutate(first);
  assert.equal(frames.size, 1, "a stale frame must not prevent scheduling after restart");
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
  const plugin = new LayoutPlugin(app);
  plugin.settings = config;
  plugin.imageBackgrounds = controller;
  const menu = new ImageContextMenu(app, plugin);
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

test("inline menu keeps the palette and toggles only the clicked mode using current settings", async () => {
  const { app, config, controller, image } = imageFixture();
  const plugin = new LayoutPlugin(app);
  plugin.settings = config;
  plugin.imageBackgrounds = controller;
  const menu = new ImageContextMenu(app, plugin);
  const writes = [];
  plugin.saveData = async data => { writes.push(data); };
  let refreshes = 0;
  controller.refresh = () => { refreshes++; };
  let show;
  menu.attachDocument({ addEventListener: (_, listener) => { show = listener; }, removeEventListener() {} });
  function open(target) {
    const items = [];
    show({ target, menu: { addItem(setup) {
      const item = {};
      for (const key of ["Section", "Title", "Icon", "Checked", "Disabled"]) {
        item[`set${key}`] = value => { item[key] = value; return item; };
      }
      item.onClick = fn => { item.click = fn; return item; };
      setup(item);
      items.push(item);
    } } });
    return items;
  }
  try {
    const target = image("https://example.org/icon.png", "edit");
    editorLine(target);
    const bg = config.edit.imageBackground;
    plugin.setImageBackgroundInlineEnabled("edit", false);
    assert.equal(refreshes, 0);
    assert.equal(plugin.saveTimer, null);
    const [palette, toggle] = open(target);
    assert.equal(palette.Icon, "palette");
    assert.equal(toggle.Section, "refined-layout");
    assert.equal(toggle.Icon, undefined);
    assert.equal(toggle.Checked, false);
    assert.equal(toggle.Disabled, false);
    toggle.click();
    assert.equal(bg.inlineEnabled, true);
    assert.equal(config.read.imageBackground.inlineEnabled, false);
    assert.equal(open(target)[1].Checked, true);
    bg.enabled = false;
    toggle.click();
    const disabled = open(target);
    assert.deepEqual(disabled.map(item => item.Icon), ["palette", undefined]);
    assert.equal(disabled[1].Disabled, true);
    assert.equal(disabled[1].Checked, false);
    assert.equal(bg.inlineEnabled, true);
    assert.equal(refreshes, 1);
    config.edit.modules.images = false;
    assert.deepEqual(open(target), []);
  } finally {
    menu.stop();
    plugin.onunload();
    await plugin.saveQueue;
  }
  assert.deepEqual(writes.map(data => data.edit.imageBackground.inlineEnabled), [true]);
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
    await Promise.resolve();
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

const grayOverride = { preset: "neutral-light-gray", customColor: "#dcdfe4" };

test("source reports use readable labels, source order and compact UTF-8 sizes with and without TextEncoder", () => {
  const records = {
    "local:temp": off, "data:12:abcd": custom, "vault-link:unresolved.png": off,
    "vault:b.png": custom, "url:https://example.org/a?q=2": off, "vault:a图𐐷.png": grayOverride,
  };
  const json = JSON.stringify({ ...records, "vault:a图𐐷.png": { preset: "neutral-light-gray" } });
  const bytes = new TextEncoder().encode(json).byteLength;
  assert.deepEqual(getImageBackgroundOverridesStats(records), {
    total: 6, bySource: { vault: 2, url: 1, data: 1, other: 2 }, estimatedBytes: bytes,
  });
  assert.equal(estimateImageBackgroundOverridesBytes({}), 0);
  const encoder = globalThis.TextEncoder;
  try {
    globalThis.TextEncoder = undefined;
    assert.equal(estimateImageBackgroundOverridesBytes(records), bytes);
  } finally {
    globalThis.TextEncoder = encoder;
  }
  const entries = listImageBackgroundOverrides(records);
  assert.deepEqual(entries.map(({ source, label }) => [source, label]), [
    ["vault", "a图𐐷.png"], ["vault", "b.png"], ["url", "https://example.org/a?q=2"],
    ["data", "data:12:abcd"], ["other", "temp"], ["other", "unresolved.png"],
  ]);
  assert.deepEqual(listImageBackgroundOverrides(records, "url"), [entries[2]]);
  assert.equal(classifyImageOverrideSource("unknown:asset"), "other");
  assert.equal(formatImageOverrideLabel("unknown:asset"), "unknown:asset");
  const checked = [];
  const missing = findMissingVaultOverrides(records, path => {
    checked.push(path);
    return path === "b.png";
  });
  assert.deepEqual(checked.sort(), ["a图𐐷.png", "b.png"]);
  assert.deepEqual(missing, [{ key: "vault:a图𐐷.png", source: "vault", label: "a图𐐷.png", override: grayOverride }]);
});

test("cleanup rechecks downloaded files and notifies once per real change; clearing leaves the layout intact", async () => {
  const paths = new Set(["kept"]);
  const plugin = new LayoutPlugin({ vault: { getFileByPath: path => paths.has(path) ? { path } : null } });
  plugin.settings.language = "ja";
  plugin.settings.read.body.lineHeight = 2.1;
  const layout = structuredClone(plugin.settings);
  plugin.settings.imageBackgroundOverrides = {
    "vault:kept": custom, "vault:missing": off, "vault:syncing": custom,
    "local:temp": custom, "vault-link:missing": off, "url:https://example.org": off, "data:4:abcd": custom,
  };
  const totals = [];
  const unsubscribe = plugin.onSettingsChange(() => totals.push(plugin.getImageBackgroundOverridesStats().total));
  const writes = [];
  plugin.saveData = async data => { writes.push(data); };
  let refreshes = 0;
  plugin.imageBackgrounds.refresh = () => { refreshes++; };
  try {
    const keys = plugin.findMissingVaultImageOverrides().map(entry => entry.key);
    assert.deepEqual(keys, ["vault:missing", "vault:syncing"]);
    paths.add("syncing");
    const options = { recheckMissingVault: true };
    assert.deepEqual(plugin.removeImageBackgroundOverrides([...keys, ...keys, "absent"], options), { removed: 1, skippedExisting: 1 });
    assert.deepEqual(plugin.removeImageBackgroundOverrides(keys, options), { removed: 0, skippedExisting: 1 });
    assert.deepEqual(plugin.listImageBackgroundOverrides("vault").map(entry => entry.key), ["vault:kept", "vault:syncing"]);
    assert.equal(plugin.clearImageBackgroundOverrides("other"), 2);
    assert.equal(plugin.clearImageBackgroundOverrides("other"), 0);
    assert.deepEqual(plugin.getImageBackgroundOverridesStats().bySource, { vault: 2, url: 1, data: 1, other: 0 });
    assert.deepEqual(plugin.removeImageBackgroundOverrides(["vault:kept", "data:4:abcd"]), { removed: 2, skippedExisting: 0 });
    unsubscribe();
    assert.equal(plugin.clearImageBackgroundOverrides(), 2);
    assert.equal(plugin.clearImageBackgroundOverrides(), 0);
    assert.deepEqual(totals, [6, 4, 2]);
    assert.equal(refreshes, 4);
    assert.deepEqual(plugin.settings, layout);
  } finally {
    plugin.onunload();
    await plugin.saveQueue;
  }
  assert.deepEqual(writes.map(data => data.imageBackgroundOverrides), [{}]);
});

test("normalizing an unchanged single-image value or removing an absent key does not refresh or persist", async () => {
  const plugin = new LayoutPlugin({});
  const key = "vault:image.png";
  const writes = [];
  let refreshes = 0;
  let changes = 0;
  plugin.saveData = async data => { writes.push(data); };
  plugin.imageBackgrounds.refresh = () => { refreshes++; };
  plugin.onSettingsChange(() => changes++);
  plugin.settings.imageBackgroundOverrides[key] = off;
  plugin.setImageBackgroundOverride(key, { preset: "off", customColor: "#ABCDEF" });
  plugin.setImageBackgroundOverride("vault:missing", null);
  assert.equal(plugin.saveTimer, null);
  assert.equal(refreshes, 0);
  plugin.setImageBackgroundOverride(key, { preset: "off", customColor: "#FA0" });
  assert.equal(plugin.settings.imageBackgroundOverrides[key].customColor, "#ffaa00");
  plugin.setImageBackgroundOverride(key, null);
  plugin.setImageBackgroundOverride(key, null);
  plugin.onunload();
  await plugin.saveQueue;
  assert.equal(changes, 2);
  assert.equal(refreshes, 2);
  assert.deepEqual(writes.map(data => data.imageBackgroundOverrides), [{}]);
});

test("file events use direct lookups; a burst gets one immediate refresh and one final refresh", async () => {
  const plugin = new LayoutPlugin({});
  const records = { "vault:0.png": custom, "vault:0.png/nested": off };
  plugin.settings.imageBackgroundOverrides = new Proxy(records, { ownKeys() { assert.fail("file operations must not enumerate overrides"); } });
  const refreshes = [];
  plugin.imageBackgrounds.refresh = () => refreshes.push(records["vault:100.png"]);
  const writes = [];
  plugin.saveData = async data => { writes.push(data); };
  try {
    plugin.moveOverrides({ extension: "md" }, "note.md", "other.md");
    assert.equal(plugin.saveTimer, null);
    for (let i = 0; i < 100; i++) {
      plugin.moveOverrides(i % 2 ? new TFile() : { extension: "png" }, `${i}.png`, `${i + 1}.png`);
    }
    assert.deepEqual(refreshes, [undefined]);
    await Promise.resolve();
    assert.deepEqual(refreshes, [undefined, custom]);
    assert.deepEqual(records, { "vault:0.png/nested": off, "vault:100.png": custom });
    plugin.moveOverrides(new TFile(), "100.png");
    plugin.moveOverrides({ extension: "png" }, "0.png/nested", "final.png");
  } finally {
    plugin.settings.imageBackgroundOverrides = records;
    plugin.onunload();
    await plugin.saveQueue;
  }
  assert.equal(refreshes.length, 3, "unload cancels trailing refresh but saves the final move");
  assert.deepEqual(writes.map(data => data.imageBackgroundOverrides), [{ "vault:final.png": off }]);
});

test("folder events migrate descendants only under the matched path boundary", async () => {
  const plugin = new LayoutPlugin({});
  plugin.settings.imageBackgroundOverrides = { "vault:dir/x.png": custom, "vault:dir2/x.png": off };
  plugin.saveData = async () => {};
  plugin.moveOverrides(new TFolder(), "dir", "sub/dir");
  assert.deepEqual(plugin.settings.imageBackgroundOverrides, { "vault:sub/dir/x.png": custom, "vault:dir2/x.png": off });
  plugin.moveOverrides({ children: [], extension: "" }, "sub");
  plugin.onunload();
  await plugin.saveQueue;
  assert.deepEqual(plugin.settings.imageBackgroundOverrides, { "vault:dir2/x.png": off });
});

test("a pending write keeps its snapshot and collapses later writes and unload into one compact latest snapshot", async () => {
  const plugin = new LayoutPlugin({});
  const first = Promise.withResolvers();
  const writes = [];
  plugin.saveData = async data => {
    writes.push(data);
    if (writes.length === 1) await first.promise;
  };
  plugin.settings.imageBackgroundOverrides["vault:gray"] = { ...grayOverride };
  const initialLineHeight = plugin.settings.edit.body.lineHeight;
  const active = plugin.savePluginData();
  for (let i = 1; i <= 8; i++) {
    plugin.settings.edit.body.lineHeight = 1 + i / 10;
    assert.equal(plugin.savePluginData(), active);
  }
  plugin.setImageBackgroundOverride("vault:new", off);
  plugin.onunload();
  assert.equal(writes.length, 1);
  first.resolve();
  await active;
  assert.equal(writes.length, 2);
  assert.equal(writes[0].edit.body.lineHeight, initialLineHeight);
  assert.equal(writes[1].edit.body.lineHeight, 1.8);
  const gray = { "vault:gray": { preset: "neutral-light-gray" } };
  assert.deepEqual(writes[0].imageBackgroundOverrides, gray);
  assert.deepEqual(writes[1].imageBackgroundOverrides, { ...gray, "vault:new": off });
  assert.deepEqual(plugin.settings.imageBackgroundOverrides["vault:gray"], grayOverride);
});

test("external changes apply the newest read, normalize overrides and notify without writing back", async () => {
  const plugin = new LayoutPlugin({});
  const older = Promise.withResolvers();
  const latest = { schemaVersion: 3, language: "ja", lastSeenUpdateNotesId: "remote",
    imageBackgroundOverrides: { "vault:gray": { preset: "neutral-light-gray" } } };
  const applied = [];
  const seen = [];
  const changed = [];
  const writes = [];
  plugin.applySettings = all => applied.push([all, plugin.settings.language]);
  plugin.onUpdateNotesSeenChange(() => seen.push(plugin.lastSeenUpdateNotesId));
  plugin.onSettingsChange(() => changed.push(plugin.settings.language));
  plugin.saveData = async data => { writes.push(data); };
  plugin.loadData = () => older.promise;
  const pending = plugin.onExternalSettingsChange();
  plugin.loadData = async () => latest;
  await plugin.onExternalSettingsChange();
  older.resolve({ schemaVersion: 3, language: "en", lastSeenUpdateNotesId: "old" });
  await pending;
  assert.equal(plugin.settings.language, "ja");
  assert.deepEqual(plugin.settings.imageBackgroundOverrides, { "vault:gray": grayOverride });
  assert.deepEqual(applied, [[true, "ja"]]);
  assert.deepEqual(changed, ["ja"]);
  await plugin.onExternalSettingsChange();
  assert.deepEqual(seen, ["remote"]);
  plugin.onunload();
  await plugin.saveQueue;
  assert.deepEqual(writes, []);
});

test("local edits take precedence before, during and after a delayed external read", async () => {
  const plugin = new LayoutPlugin({});
  const read = Promise.withResolvers();
  const saving = Promise.withResolvers();
  let reads = 0;
  const writes = [];
  plugin.loadData = () => { reads++; return read.promise; };
  plugin.saveData = async data => { writes.push(data.language); await saving.promise; };
  const pending = plugin.onExternalSettingsChange();
  plugin.setLanguage("ja");
  await plugin.onExternalSettingsChange();
  assert.equal(reads, 1, "debounced local change blocks external reads");
  clearTimeout(plugin.saveTimer);
  plugin.saveTimer = null;
  const active = plugin.savePluginData();
  await plugin.onExternalSettingsChange();
  assert.equal(reads, 1, "in-flight write blocks external reads");
  plugin.settings.language = "zh-TW";
  plugin.savePluginData();
  await plugin.onExternalSettingsChange();
  assert.equal(reads, 1);
  saving.resolve();
  await active;
  read.resolve({ schemaVersion: 3, language: "en" });
  await pending;
  assert.equal(plugin.settings.language, "zh-TW");
  assert.deepEqual(writes, ["ja", "zh-TW"]);
  plugin.onunload();
});

test("failed reads and reads finishing after unload leave the current layout and listeners alone", async t => {
  const plugin = new LayoutPlugin({});
  const original = plugin.settings;
  let changes = 0;
  plugin.onSettingsChange(() => changes++);
  const error = new Error("read unavailable");
  const log = t.mock.method(console, "error", () => {});
  plugin.loadData = async () => { throw error; };
  await plugin.onExternalSettingsChange();
  assert.equal(log.mock.calls[0].arguments[1], error);
  assert.equal(plugin.settings, original);
  const read = Promise.withResolvers();
  let loads = 0;
  plugin.loadData = () => { loads++; return read.promise; };
  const pending = plugin.onExternalSettingsChange();
  plugin.onunload();
  read.resolve({ schemaVersion: 3, language: "ja" });
  await pending;
  await plugin.onExternalSettingsChange();
  assert.equal(loads, 1);
  assert.equal(plugin.settings, original);
  assert.equal(changes, 0);
});
