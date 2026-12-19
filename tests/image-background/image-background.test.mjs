import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const bundle = await build({
  stdin: {
    contents: `export * from "./src/settings"; export * from "./src/image-background";`,
    resolveDir: fileURLToPath(new URL("../../", import.meta.url)),
    loader: "ts",
  },
  bundle: true, format: "esm", platform: "node", target: "es2021", write: false,
});
const {
  analyzeRgbaPixels, resolveEffectiveImageBackground, resolveSlotColor, isOpaqueOnlyImageUrl,
  parseImageHashHint, normalizeExternalImageUrl, hashDataUri, normalizeHexColor,
  DEFAULT_SETTINGS, mergeSettings, parseSettingsJson,
  matchVaultPathFromResourceUrl, resolveLightboxMode,
} = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);

test("Lightbox resolves encoded and raw Windows vault URLs without changing the relative filename", () => {
  const root = "app://Vault/D:/文件/Obsidian Vault/Floratina";
  const path = "附件/My Photo.PNG";
  const src = `app://vault/d:/文件/Obsidian Vault/Floratina/${path}`;
  assert.equal(matchVaultPathFromResourceUrl(`${encodeURI(src)}?t=123#no-bg`, root), path);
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
const resolve = patch => resolveEffectiveImageBackground({
  theme: "dark", moduleEnabled: true, settings, override: null, hashHint: null,
  analysisStatus: "analyzed", analysis: dark, ...patch,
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
  assert.deepEqual(parseSettingsJson(JSON.stringify(DEFAULT_SETTINGS)), DEFAULT_SETTINGS);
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
