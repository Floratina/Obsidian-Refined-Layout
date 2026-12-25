import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

// Bundle in memory so tests need neither Obsidian nor generated files.
const result = await build({
  stdin: {
    contents: `export * from "./src/i18n/core";
      export * from "./src/i18n/import-error";
      export * from "./src/settings";
      export * from "./src/settings-catalog";`,
    resolveDir: fileURLToPath(new URL("../../", import.meta.url)),
    loader: "ts",
  },
  bundle: true,
  platform: "node",
  format: "esm",
  write: false,
});
const {
  resolveLocale, detectLocale, selectLocale, createTranslator, translatorForLocale, dictionaries,
  parseSettingsJson, SettingsImportError, formatImportError,
  SettingsCatalog, getSettingsTabs,
} = await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString("base64")}`);

test("Obsidian language aliases and script precedence", () => {
  const cases = {
    "zh-CN": ["zh", "zh-CN", "zh-SG", "zh-Hans", "ZH_cn", " zh_Hans_TW ", "zh-Hans-HK"],
    "zh-TW": ["zh-TW", "zh-HK", "zh-MO", "zh-Hant", "ZH_tw", "zh-Hant-CN"],
    ja: ["ja", "ja-JP", "JA_jp"],
    en: ["en", "en-US", "fr", "de", "ko", "zhx", "jargon", "", "   ", null, undefined, 42],
  };
  for (const [locale, codes] of Object.entries(cases)) {
    for (const code of codes) assert.equal(resolveLocale(code), locale, String(code));
  }
  assert.equal(detectLocale(() => { throw new Error("unavailable"); }), "en");
  assert.equal(detectLocale(() => "zh-TW"), "zh-TW");
  assert.equal(selectLocale("auto", () => "ja"), "ja");
  assert.equal(selectLocale("invalid", () => "zh"), "zh-CN");
  assert.equal(selectLocale(undefined, () => "fr"), "en");
  for (const locale of Object.keys(dictionaries)) {
    assert.equal(selectLocale(locale, () => { throw new Error("Manual selection must not read the app language"); }), locale);
    const imported = parseSettingsJson(JSON.stringify({ schemaVersion: 3, language: locale }));
    assert.equal(imported.language, locale);
    assert.equal(parseSettingsJson(JSON.stringify(imported)).language, locale);
  }
  for (const language of [undefined, "fr", "", null, 42, {}]) {
    assert.equal(parseSettingsJson(JSON.stringify({ schemaVersion: 3, language })).language, "auto");
  }
});

test("all four dictionaries contain complete text and matching template parameters", () => {
  assert.deepEqual(Object.keys(dictionaries).sort(), ["en", "ja", "zh-CN", "zh-TW"]);
  const keys = Object.keys(dictionaries.en).sort();
  const placeholders = (value) => [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
  for (const [locale, dictionary] of Object.entries(dictionaries)) {
    assert.deepEqual(Object.keys(dictionary).sort(), keys, locale);
    for (const key of keys) {
      assert.ok(dictionary[key].trim().length > 0, `${locale}: ${key}`);
      assert.deepEqual(placeholders(dictionary[key]), placeholders(dictionaries.en[key]), `${locale}: ${key}`);
    }
  }
  assert.equal(translatorForLocale("zh-TW")("actions.import"), "匯入設定");
  assert.equal(translatorForLocale("ja")("actions.import"), "設定をインポート");
  assert.equal(translatorForLocale("zh-CN")("headings.lineHeight", { level: "H3" }), "H3 行高");
  assert.equal(translatorForLocale("en")("headings.top", { level: "H3" }), "Space above H3");
  assert.equal(translatorForLocale("ja")("gap.contextList", { context: "Callout" }), "Callout内の見出しの直後にリストが続く場合の間隔。");
});

test("missing or empty translations fall back to English, including templates", () => {
  const t = createTranslator({ "actions.import": "" });
  assert.equal(t("actions.import"), "Import settings");
  assert.equal(t("actions.export"), "Export settings");
  assert.equal(t("headings.top", { level: "H2" }), "Space above H2");
});

test("import failures expose localized messages instead of raw exceptions", () => {
  for (const code of ["emptyInput", "readFailed", "invalidJson", "invalidRoot", "unsupportedVersion", "invalidImageBackgroundOverrides"]) {
    const captured = new SettingsImportError(code);
    for (const locale of Object.keys(dictionaries)) {
      const t = translatorForLocale(locale);
      const message = formatImportError(captured, t);
      assert.ok(message.includes(dictionaries[locale][`error.${code}`]), locale);
      assert.ok(!message.includes(captured.message), locale);
      assert.ok(!/\{\w+\}/.test(message), locale);
    }
  }
  const expectedInvalidJson = {
    en: "Import failed: The input is not valid JSON.",
    "zh-CN": "导入失败：配置内容不是有效的 JSON。",
    "zh-TW": "匯入失敗：設定內容不是有效的 JSON。",
    ja: "インポートに失敗しました：入力内容が有効な JSON ではありません。",
  };
  for (const [locale, expected] of Object.entries(expectedInvalidJson)) {
    assert.equal(formatImportError(new SettingsImportError("invalidJson"), translatorForLocale(locale)), expected);
    assert.ok(!formatImportError(new Error("untranslated detail"), translatorForLocale(locale)).includes("untranslated detail"));
  }
  assert.equal(translatorForLocale("en")("notice.copied"), "Refined Layout: Settings copied to clipboard.");
  assert.equal(translatorForLocale("zh-TW")("notice.copied"), "Refined Layout：設定已複製到剪貼簿。");
  assert.equal(translatorForLocale("ja")("notice.copied"), "Refined Layout：設定をクリップボードにコピーしました。");
});

test("group IDs remain identical across all four languages and both modes", () => {
  const baseline = {};
  for (const locale of Object.keys(dictionaries)) {
    const t = translatorForLocale(locale);
    for (const mode of ["edit", "read"]) {
      const catalog = new SettingsCatalog(t, mode);
      const idsByTab = Object.fromEntries(
        getSettingsTabs(t).map((tab) => [tab.id, catalog.build(tab).map((group) => group.id)]),
      );
      if (locale === "en") {
        baseline[mode] = idsByTab;
      } else {
        assert.deepEqual(idsByTab, baseline[mode], `${locale}:${mode}`);
      }
    }
  }
});
