import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const bundle = await build({
  entryPoints: [fileURLToPath(new URL("../../src/settings.ts", import.meta.url))],
  bundle: true, platform: "node", format: "esm", write: false,
});
const { DEFAULT_SETTINGS, collectActiveCssVariables, getNumberOptions, mergeSettings, parseSettingsJson,
  parseSettingsImportJson, compactImageBackgroundOverrides, SettingsImportError } =
  await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`);

const importSettings = value => parseSettingsJson(JSON.stringify(value));
const modes = ["edit", "read"];

test("imports distinguish an omitted override map from an explicit empty backup in every schema", () => {
  for (const schemaVersion of [1, 2, 3]) {
    const layout = parseSettingsImportJson(`\uFEFF ${JSON.stringify({ schemaVersion })}`);
    const empty = parseSettingsImportJson(JSON.stringify({ schemaVersion, imageBackgroundOverrides: {} }));
    assert.equal(layout.hasImageBackgroundOverrides, false);
    assert.equal(empty.hasImageBackgroundOverrides, true);
    assert.deepEqual(empty.settings.imageBackgroundOverrides, {});
    assert.equal(layout.settings.schemaVersion, 3);
  }
  for (const imageBackgroundOverrides of [null, [], "", "bad", 0, 42, false, true]) {
    const json = JSON.stringify({ schemaVersion: 3, imageBackgroundOverrides });
    for (const parse of [parseSettingsImportJson, parseSettingsJson]) {
      assert.throws(() => parse(json), error => error instanceof SettingsImportError
        && error.code === "invalidImageBackgroundOverrides");
    }
  }
});

test("compact backups preserve explicit off, remembered colors and arbitrary own keys across a round trip", () => {
  const records = {
    "vault:gray": { preset: "neutral-light-gray", customColor: "#dcdfe4" },
    "vault:custom": { preset: "custom", customColor: "#dcdfe4" },
    "vault:off": { preset: "off", customColor: "#dcdfe4" },
    "url:https://example.org/a": { preset: "neutral-light-gray", customColor: "#abcdef" },
    "data:42:abcd": { preset: "off", customColor: "#123456" },
    ["__proto__"]: { preset: "custom", customColor: "#998877" },
  };
  const snapshot = structuredClone(records);
  const compact = compactImageBackgroundOverrides(records);
  assert.deepEqual(compact, {
    ...snapshot, "vault:gray": { preset: "neutral-light-gray" },
    "vault:custom": { preset: "custom" }, "vault:off": { preset: "off" },
  });
  assert.deepEqual(records, snapshot);
  const restored = parseSettingsImportJson(JSON.stringify({ schemaVersion: 3, imageBackgroundOverrides: compact }));
  assert.equal(restored.hasImageBackgroundOverrides, true);
  assert.deepEqual(restored.settings.imageBackgroundOverrides, snapshot);
});

test("migration updates legacy layout independently of the original records and input", () => {
  const input = { schemaVersion: 2, edit: { body: { listStartEm: 0.4, listEndEm: 0.6 } },
    imageBackgroundOverrides: { "vault:a": { preset: "custom", customColor: "#FCA" } } };
  const before = structuredClone(input);
  const result = mergeSettings(input);
  assert.equal(result.edit.body.listBlockStartEm, 0.4);
  assert.equal(result.edit.body.listItemEndEm, 0.6);
  assert.deepEqual(result.imageBackgroundOverrides["vault:a"], { preset: "custom", customColor: "#ffccaa" });
  result.imageBackgroundOverrides["vault:a"].customColor = "#222222";
  assert.deepEqual(input, before);
});

test("margin bounds survive load and import while editor-only padding stays nonnegative", () => {
  const saved = structuredClone(DEFAULT_SETTINGS);
  for (const mode of modes) {
    const paths = ["headingDecoration.marginRightPx",
      "callout.paragraphSpacingEm", "callout.table.spacingTopPx", "callout.table.spacingBottomPx",
      "blockquote.table.spacingTopPx", "blockquote.table.spacingBottomPx"];
    if (mode === "read") paths.push("body.paragraphSpacingEm", "blockquote.paragraphSpacingEm", "table.spacingTopPx", "table.spacingBottomPx",
      "image.marginTopPx", "image.marginBottomPx", "headingGap.body.videoEm");
    for (const name of paths) {
      const path = name.split(".");
      const min = name.endsWith("Em") ? -5 : -64;
      assert.equal(getNumberOptions(mode, path).min, min, `${mode}.${name}`);
      const key = path.pop();
      const section = path.reduce((obj, part) => obj[part], saved[mode]);
      section[key] = key === "marginRightPx" ? -1 : min;
    }
  }
  for (const name of ["table.spacingTopPx", "table.spacingBottomPx", "blockquote.paragraphSpacingEm",
    "image.marginTopPx", "image.marginBottomPx", "headingGap.body.videoEm"]) {
    assert.equal(getNumberOptions("edit", name.split(".")).min, 0, name);
  }
  assert.deepEqual(mergeSettings(saved), saved);
  assert.deepEqual(importSettings(saved), saved);
});

test("quote sizes and signed reading gaps reach separate CSS variables after validation", () => {
  for (const edge of ["embedMarginTopPx", "embedMarginBottomPx"]) {
    assert.equal(getNumberOptions("edit", ["blockquote", edge]).min, 0);
    assert.equal(getNumberOptions("read", ["blockquote", edge]).min, -64);
  }
  const saved = importSettings({ schemaVersion: 3,
    edit: { blockquote: { image: { maxWidthPct: 10, radiusPx: 0 }, embedMarginTopPx: -1, embedMarginBottomPx: 4.5 },
      embeds: { lineBreakImagesEnabled: false } },
    read: { blockquote: { image: { maxWidthPct: 100, radiusPx: 12 }, embedMarginTopPx: -64, embedMarginBottomPx: -6.5 },
      embeds: { lineBreakImagesEnabled: "false" } },
  });
  const variables = collectActiveCssVariables(saved);
  for (const [mode, expected] of [["edit", ["10%", "0px", "0px", "4.5px"]], ["read", ["100%", "12px", "-64px", "-6.5px"]]]) {
    const suffixes = ["image-max-width-pct", "image-radius-px", "embed-margin-top-px", "embed-margin-bottom-px"];
    assert.deepEqual(suffixes.map(key => variables.get(`--rl-${mode}-blockquote-${key}`)), expected);
  }
  assert.equal(saved.edit.embeds.lineBreakImagesEnabled, false);
  assert.equal(saved.read.embeds.lineBreakImagesEnabled, true);
  assert.deepEqual(importSettings(saved), saved);
  for (const mode of modes) {
    const config = mergeSettings({ schemaVersion: 3, [mode]: { blockquote: {
      image: { maxWidthPct: 101, radiusPx: -1 }, embedMarginTopPx: -65, embedMarginBottomPx: -65,
    } } });
    assert.deepEqual(config[mode].blockquote.image, { maxWidthPct: 85, radiusPx: 8 });
    assert.equal(config[mode].blockquote.embedMarginTopPx, 0);
    assert.equal(config[mode].blockquote.embedMarginBottomPx, 0);
  }
});

test("exported settings round-trip without changing mode-specific values", () => {
  assert.deepEqual(importSettings(DEFAULT_SETTINGS), DEFAULT_SETTINGS);
  const saved = structuredClone(DEFAULT_SETTINGS);
  saved.language = "ja";
  saved.edit.body.lineHeight = 1.23;
  saved.read.callout.lastTableEndPx = -5;
  saved.read.image.maxWidthPct = 73;
  saved.edit.mermaid.portraitAspectRatio = 1.2;
  saved.read.mermaid.portraitAspectRatio = 1.4;
  saved.edit.callout.mermaid.portraitAspectRatio = 0.65;
  saved.read.callout.mermaid.portraitAspectRatio = 0.95;
  saved.read.callout.mermaid.lastEndPx = -3.5;
  assert.deepEqual(importSettings(saved), saved);
});

test("Callout indent removal is opt-in per mode and round-trips without adding CSS variables", () => {
  const variables = collectActiveCssVariables(DEFAULT_SETTINGS);
  for (const mode of modes) {
    assert.equal(DEFAULT_SETTINGS[mode].callout.stripContentIndent, false);
    assert.equal(variables.has(`--rl-${mode}-callout-strip-content-indent`), false);
    const saved = structuredClone(DEFAULT_SETTINGS);
    saved[mode].callout.stripContentIndent = true;
    const loaded = mergeSettings(saved);
    assert.equal(loaded[mode].callout.stripContentIndent, true);
    assert.equal(loaded[mode === "edit" ? "read" : "edit"].callout.stripContentIndent, false);
    const imported = importSettings(loaded);
    assert.deepEqual(imported, saved);
    assert.deepEqual(collectActiveCssVariables(imported), variables);
  }
});

test("a UTF-8 BOM and surrounding whitespace preserve the imported settings", () => {
  const saved = structuredClone(DEFAULT_SETTINGS);
  saved.language = "ja";
  saved.read.image.maxWidthPct = 73;
  assert.deepEqual(parseSettingsJson(`\uFEFF \r\n${JSON.stringify(saved)}\t `), saved);
});

test("empty input, invalid JSON, roots and unsupported schemas fail with distinct import errors", () => {
  for (const [source, code] of [["", "emptyInput"], [" \t\r\n", "emptyInput"], ["\uFEFF", "emptyInput"],
    ["{", "invalidJson"], ["null", "invalidRoot"], ["[]", "invalidRoot"],
    ["42", "invalidRoot"], ["{}", "unsupportedVersion"], ['{"schemaVersion":4}', "unsupportedVersion"]]) {
    assert.throws(() => parseSettingsJson(source), error => error instanceof SettingsImportError
      && error.code === code && (code !== "invalidJson" || error.originalError instanceof SyntaxError), source);
  }
});

test("fresh install keeps independent Callout Mermaid defaults without overwriting saved user values", () => {
  for (const empty of [null, undefined, {}]) {
    const fresh = mergeSettings(empty);
    assert.deepEqual(fresh, DEFAULT_SETTINGS);
    assert.equal(fresh.edit.callout.mermaid.portraitMaxWidthPct, 80);
    assert.equal(fresh.edit.callout.mermaid.portraitAspectRatio, 0.92);
    assert.equal(fresh.edit.mermaid.portraitMaxWidthPct, 55);
    assert.equal(fresh.read.callout.mermaid.portraitMaxWidthPct, 80);
    assert.equal(fresh.read.callout.mermaid.portraitAspectRatio, 0.92);
    assert.equal(fresh.read.mermaid.portraitMaxWidthPct, 55);
  }
  const legacySaved = structuredClone(DEFAULT_SETTINGS);
  legacySaved.edit.headings.h3.topEm = 0.4;
  legacySaved.edit.table.fontSizePx = 16;
  legacySaved.read.body.listBlockEndEm = 0;
  legacySaved.read.image.maxWidthPct = 85;
  legacySaved.read.headingGap.body.quoteEm = 0;
  assert.deepEqual(mergeSettings(legacySaved), legacySaved);

  for (const malformedBodyMermaid of [{ portraitMaxWidthPct: 101 }, { unknown: true }]) {
    const result = mergeSettings({ schemaVersion: 3, read: { mermaid: malformedBodyMermaid } });
    assert.deepEqual(result.read.callout.mermaid, DEFAULT_SETTINGS.read.callout.mermaid);
  }
  const partialBodyMermaid = mergeSettings({ schemaVersion: 3, read: { mermaid: { portraitMaxWidthPct: 72 } } });
  assert.deepEqual(partialBodyMermaid.read.callout.mermaid, {
    ...DEFAULT_SETTINGS.read.callout.mermaid,
    portraitMaxWidthPct: 72,
    portraitAspectRatio: DEFAULT_SETTINGS.read.mermaid.portraitAspectRatio,
    landscapeMinWidthPx: DEFAULT_SETTINGS.read.mermaid.landscapeMinWidthPx,
  });
});

for (const [action, load] of [["load", mergeSettings], ["import", importSettings]]) {
  test(`${action}: older schemas keep their media preferences and get independent quote and line defaults`, () => {
    for (const schemaVersion of [1, 2, 3]) {
      const saved = { schemaVersion, edit: { embeds: { mediaEnabled: false, genericEnabled: true } },
        read: { image: { maxWidthPct: 51, radiusPx: 2 }, callout: { image: { maxWidthPct: 47, radiusPx: 3 } } } };
      const result = load(saved);
      assert.equal(result.schemaVersion, 3);
      assert.deepEqual(result.edit.embeds, { ...saved.edit.embeds, lineBreakImagesEnabled: true });
      for (const mode of modes) {
        assert.equal(result[mode].embeds.lineBreakImagesEnabled, true);
        assert.equal(result[mode].callout.stripContentIndent, false);
        const quote = result[mode].blockquote;
        assert.deepEqual(quote.image, { maxWidthPct: 85, radiusPx: 8 });
        assert.equal(quote.embedMarginTopPx, 0);
        assert.equal(quote.embedMarginBottomPx, 0);
      }
      result.edit.blockquote.image.radiusPx = 20;
      result.read.embeds.lineBreakImagesEnabled = false;
      assert.equal(result.read.blockquote.image.radiusPx, 8);
      assert.equal(result.edit.callout.image.radiusPx, 8);
      assert.deepEqual(load(result), result);
    }
  });

  test(`${action}: schema 1 separates heading gaps by context and fills missing features`, () => {
    const body = { emptyLineEm: 1, paragraphEm: 2, listEm: 3, quoteEm: 4, codeEm: 5, tableEm: 6, imageEm: 7, calloutEm: 8 };
    const { schemaVersion, edit, read } = load({ schemaVersion: 1,
      edit: { headingGap: { ...body, calloutParagraphPx: -3, calloutListPx: -5, calloutTablePx: -1 } },
      read: { headingGap: { calloutParagraphPx: 0, calloutListPx: 6, calloutTablePx: 8 } },
    });
    assert.equal(schemaVersion, 3);
    assert.deepEqual(edit.headingGap.body, { ...body, videoEm: DEFAULT_SETTINGS.edit.headingGap.body.videoEm });
    assert.equal(edit.headingGap.callout.listPx, -5);
    assert.equal(read.headingGap.callout.listPx, 6);
    assert.equal(read.headingGap.callout.tablePx, 8);
    assert.equal(edit.callout.image.maxWidthPct, DEFAULT_SETTINGS.edit.callout.image.maxWidthPct);
    assert.equal(read.image.marginBottomPx, DEFAULT_SETTINGS.read.image.marginBottomPx);
    assert.equal(edit.modules.mermaid, true);
    assert.deepEqual(edit.mermaid, DEFAULT_SETTINGS.edit.mermaid);
    assert.deepEqual(read.mermaid, DEFAULT_SETTINGS.read.mermaid);
    assert.deepEqual(edit.embeds, { mediaEnabled: true, genericEnabled: false, lineBreakImagesEnabled: true });
  });

  test(`${action}: schema 2 preserves block edges and copies only CM6 list gaps to items`, () => {
    const saved = { schemaVersion: 2, edit: { modules: { body: false } }, read: {} };
    const cases = [
      ["edit", "body", 0.4, 0.6, true], ["edit", "blockquote", 0.1, 0.2, true], ["edit", "callout", 0.8, 0.9, false],
      ["read", "body", 1.1, 1.2, false], ["read", "blockquote", 1.5, 1.6, false], ["read", "callout", 1.3, 1.4, false],
    ];
    for (const [mode, context, listStartEm, listEndEm] of cases) saved[mode][context] = { listStartEm, listEndEm };
    const result = load(saved);
    assert.equal(result.schemaVersion, 3);
    assert.equal(result.edit.modules.body, false);
    assert.equal(result.edit.modules.mermaid, true);
    assert.deepEqual(result.edit.mermaid, DEFAULT_SETTINGS.edit.mermaid);
    assert.deepEqual(result.read.mermaid, DEFAULT_SETTINGS.read.mermaid);
    assert.equal(result.edit.image.radiusPx, DEFAULT_SETTINGS.edit.image.radiusPx);
    assert.deepEqual(result.read.embeds, DEFAULT_SETTINGS.read.embeds);
    for (const [mode, context, start, end, items] of cases) {
      const value = result[mode][context];
      assert.deepEqual([value.listBlockStartEm, value.listBlockEndEm, value.listItemStartEm, value.listItemEndEm],
        [start, end, items ? start : 0, items ? end : 0], `${mode}.${context}`);
      assert.equal("listStartEm" in value || "listEndEm" in value, false);
    }
  });

  test(`${action}: non-boolean Callout indent preferences fall back to off without changing the other mode`, () => {
    for (const value of ["true", 1, null, {}, []]) {
      const result = load({ schemaVersion: 3,
        edit: { callout: { stripContentIndent: value } },
        read: { callout: { stripContentIndent: true } },
      });
      assert.equal(result.edit.callout.stripContentIndent, false, JSON.stringify(value));
      assert.equal(result.read.callout.stripContentIndent, true);
    }
  });

  test(`${action}: invalid lengths, ratios, percentages and CM6 padding revert independently`, () => {
    const invalid = {
      body: { lineHeight: -1, listItemStartEm: -1, listBlockEndEm: -1 },
      headings: { h1: { topEm: -1, bottomEm: -1 } },
      blockquote: { paragraphSpacingEm: -1, listBlockStartEm: -1, headings: { h6: { topEm: -1, bottomEm: -1 } } },
      image: { maxWidthPct: 500, radiusPx: Infinity, marginTopPx: -1, marginBottomPx: -1 },
      mermaid: { portraitAspectRatio: 0, landscapeMinWidthPx: 4097 },
      table: { fontSizePx: 129, lineHeight: NaN, spacingTopPx: -1, spacingBottomPx: -1 },
      headingGap: {
        body: { emptyLineEm: -1, paragraphEm: -1, listEm: -1, codeEm: -1, quoteEm: -1, imageEm: -1, videoEm: -1 },
        callout: { emptyLineEm: -1 },
        blockquote: { emptyLineEm: -1, paragraphPx: -1, listPx: -1, quotePx: -1, codePx: -1 },
      },
    };
    const result = load({ schemaVersion: 3, edit: invalid, read: { body: { lineHeight: 4 }, image: { maxWidthPct: 9 } } });
    assert.deepEqual(result.edit, DEFAULT_SETTINGS.edit);
    assert.deepEqual(result.read, DEFAULT_SETTINGS.read);
  });

  test(`${action}: negative margins, offsets and exact numeric limits survive validation`, () => {
    const saved = structuredClone(DEFAULT_SETTINGS);
    saved.edit.headingGap.callout = { emptyLineEm: 0, paragraphPx: -3, listPx: -5, tablePx: -1,
      imagePx: -64, videoPx: -3, quotePx: -4, codePx: -2, calloutPx: -6 };
    Object.assign(saved.edit.headingGap.body, { tableEm: -5, calloutEm: -1 });
    Object.assign(saved.edit.headingGap.blockquote, { tablePx: -64, imagePx: -1, videoPx: -2, calloutPx: -3 });
    Object.assign(saved.edit.headingDecoration, { leftPx: -8, firstHeadingDecorOffsetPx: -64 });
    Object.assign(saved.edit.callout, { lastTableEndPx: -5, lastEmbedEndPx: -64, lastListEndEm: -5, listBlockEndEm: -1 });
    saved.edit.callout.headings.h3.topEm = -2;
    saved.edit.headings.h2.decorOffsetPx = -4;
    saved.edit.mermaid.portraitAspectRatio = 0.05;
    saved.read.mermaid.landscapeMinWidthPx = 4096;
    saved.read.body.listItemEndEm = -5;
    saved.read.headings.h6.bottomEm = -2;
    saved.read.headingGap.body.imageEm = -4;
    saved.read.codeBlock.marginTopEm = -1;
    saved.read.callout.marginBottomPx = -64;
    assert.deepEqual(load(saved), saved);
    // Distinguish accepted negative values from fallback to negative defaults.
    Object.assign(saved.edit.headingGap.callout, { paragraphPx: -7, listPx: -8, tablePx: -9 });
    saved.edit.headingDecoration.leftPx = -12;
    assert.deepEqual(load(saved), saved);
  });

  test(`${action}: partial Callout Mermaid settings use their own defaults for missing or invalid fields`, () => {
    const mermaid = { portraitMaxWidthPct: 83, portraitAspectRatio: 1.2, landscapeMinWidthPx: 700 };
    const result = load({ schemaVersion: 3,
      edit: { mermaid, callout: { mermaid: { portraitAspectRatio: 0.55, marginTopPx: -7 } } },
      read: { mermaid, callout: { mermaid: { portraitMaxWidthPct: 78, landscapeMinWidthPx: 4097, lastEndPx: -65 } } },
    });
    assert.deepEqual(result.edit.callout.mermaid, { ...DEFAULT_SETTINGS.edit.callout.mermaid, portraitAspectRatio: 0.55, marginTopPx: -7 });
    assert.deepEqual(result.read.callout.mermaid, { ...DEFAULT_SETTINGS.read.callout.mermaid, portraitMaxWidthPct: 78 });
  });

  test(`${action}: Callout Mermaid accepts both limits and rejects values outside them`, () => {
    const ranges = {
      portraitMaxWidthPct: [10, 100], portraitAspectRatio: [0.05, 5], landscapeMinWidthPx: [0, 4096],
      marginTopPx: [-64, 256], marginBottomPx: [-64, 256], lastEndPx: [-64, 256],
    };
    for (const mode of modes) {
      for (const [key, [min, max]] of Object.entries(ranges)) {
        for (const value of [min, max, min - 0.01, max + 0.01]) {
          const result = load({ schemaVersion: 3, [mode]: { callout: { mermaid: { [key]: value } } } });
          const expected = value < min || value > max ? DEFAULT_SETTINGS[mode].callout.mermaid[key] : value;
          assert.equal(result[mode].callout.mermaid[key], expected, `${mode}.${key}: ${value}`);
        }
      }
    }
  });

  for (const schemaVersion of [1, 2, 3]) {
    test(`${action} schema ${schemaVersion}: Callouts inherit validated Mermaid dimensions once per mode`, () => {
      const mermaid = { portraitMaxWidthPct: 72, portraitAspectRatio: 1.1, landscapeMinWidthPx: 680 };
      const spacing = { marginTopPx: 12, marginBottomPx: 12, lastEndPx: 6 };
      for (const callout of [undefined, {}, { lastTableEndPx: 0 }, ...[null, [], {}, "invalid"].map(value => ({ mermaid: value }))]) {
        const result = load({ schemaVersion, edit: { mermaid, callout },
          read: { mermaid: { portraitMaxWidthPct: 101, portraitAspectRatio: 0, landscapeMinWidthPx: 900 }, callout },
        });
        assert.deepEqual(result.edit.callout.mermaid, { ...mermaid, ...spacing });
        assert.deepEqual(result.read.callout.mermaid, {
          portraitMaxWidthPct: DEFAULT_SETTINGS.read.mermaid.portraitMaxWidthPct,
          portraitAspectRatio: DEFAULT_SETTINGS.read.mermaid.portraitAspectRatio,
          landscapeMinWidthPx: 900, ...spacing,
        });
        result.edit.mermaid.portraitMaxWidthPct = 65;
        assert.equal(load(result).edit.callout.mermaid.portraitMaxWidthPct, 72);
      }
    });

    test(`${action} schema ${schemaVersion}: Callout end gaps, nested margins and dividers migrate per side`, () => {
      const pairs = [
        [["lastEmbedEndPx", "lastTableEndPx"], [
          [{}, [6, 6], [0, 6]], [{ table: { spacingBottomPx: 12 } }, [6, 12], [0, 12]], [{ table: { spacingBottomPx: -5 } }, [6, -5], [0, -5]],
          [{ table: { spacingBottomPx: 12 }, lastEmbedEndPx: 14, lastTableEndPx: 0 }, [14, 0]],
          [{ table: { spacingBottomPx: 12 }, lastEmbedEndPx: -2, lastTableEndPx: -4 }, [-2, -4]],
          [{ table: { spacingBottomPx: 0 }, lastEmbedEndPx: NaN, lastTableEndPx: Infinity }, [6, 0], [0, 0]],
          [{ table: { spacingBottomPx: NaN }, lastTableEndPx: "7" }, [6, 6], [0, 6]],
        ]],
        [["nestedMarginTopPx", "nestedMarginBottomPx"], [
          [{}, [4, 4], [10, 9]], [{ marginTopPx: 13, marginBottomPx: -4 }, [13, -4]],
          [{ marginTopPx: 0, marginBottomPx: 21.5 }, [0, 21.5]],
          [{ marginTopPx: 13, marginBottomPx: -4, nestedMarginTopPx: NaN, nestedMarginBottomPx: Infinity }, [13, -4]],
          [{ marginTopPx: 0, marginBottomPx: 21.5, nestedMarginTopPx: "7", nestedMarginBottomPx: -Infinity }, [0, 21.5]],
          [{ marginTopPx: 13, marginBottomPx: -4, nestedMarginTopPx: 0 }, [0, -4]],
          [{ marginTopPx: 0, marginBottomPx: 21.5, nestedMarginBottomPx: -3 }, [0, -3]],
          [{ marginTopPx: 13, marginBottomPx: -4, nestedMarginTopPx: -5, nestedMarginBottomPx: 0 }, [-5, 0]],
          [{ nestedMarginTopPx: 7.5, nestedMarginBottomPx: -2 }, [7.5, -2]],
        ]],
        [["hrMarginTopEm", "hrMarginBottomEm"], [
          [{}, [0.55, 0.6], [0.55, 0.5]], [{ hrMarginTopEm: 0, hrMarginBottomEm: -0.25 }, [0, -0.25]],
          [{ hrMarginTopEm: -0.25, hrMarginBottomEm: 0 }, [-0.25, 0]],
          [{ hrMarginTopEm: NaN, hrMarginBottomEm: Infinity }, [0.55, 0.6], [0.55, 0.5]],
          [{ hrMarginTopEm: "1", hrMarginBottomEm: "0" }, [0.55, 0.6], [0.55, 0.5]],
          [{ hrMarginTopEm: "2", hrMarginBottomEm: 1.25 }, [0.55, 1.25]],
          [{ hrMarginTopEm: 1.5, hrMarginBottomEm: NaN }, [1.5, 0.6], [1.5, 0.5]],
        ]],
      ];
      for (const [keys, cases] of pairs) {
        for (const [callout, edit, read = edit] of cases) {
          const result = load({ schemaVersion, edit: { callout }, read: { callout } });
          for (const mode of modes) {
            const actual = result[mode].callout;
            assert.deepEqual(keys.map(key => actual[key]), mode === "edit" ? edit : read, `${mode}.${keys}: ${JSON.stringify(callout)}`);
            if (callout.table?.spacingBottomPx === -5) {
              assert.equal(actual.table.spacingBottomPx, -5);
              assert.equal(actual.lastTableEndPx, -5);
            }
          }
        }
      }
    });

    test(`${action} schema ${schemaVersion}: migrate embed gaps and discard obsolete card settings`, () => {
      const obsolete = { video: { maxWidthPct: 68 }, audio: { radiusPx: 9 }, generic: { borderPx: 3 } };
      const table = { innerBorderPx: 4, outerBorderPx: 6 };
      for (const [gap, editExpected, readExpected = editExpected] of [
        [{}, [12, 12], [10, 10]], [{ embedGapPx: 0 }, [0, 0]], [{ embedGapPx: 23.5 }, [23.5, 23.5]],
        [{ embedGapPx: 12, embedMarginTopPx: 0 }, [0, 12]], [{ embedGapPx: 12, embedMarginBottomPx: -3 }, [12, -3]],
        [{ embedGapPx: 12, embedMarginTopPx: -2, embedMarginBottomPx: 0 }, [-2, 0]],
        [{ embedGapPx: 12, embedMarginTopPx: NaN, embedMarginBottomPx: "5" }, [12, 12]],
        [{ embedGapPx: Infinity }, [12, 12], [10, 10]], [{ embedMarginTopPx: 25.5, embedMarginBottomPx: -3 }, [25.5, -3]],
      ]) {
        const saved = { schemaVersion };
        for (const mode of modes) {
          const edit = mode === "edit";
          saved[mode] = {
            ...obsolete, table, modules: { images: false }, embeds: { mediaEnabled: false, genericEnabled: edit },
            image: { maxWidthPct: edit ? 73 : 81, radiusPx: edit ? 0 : 4, marginTopPx: 7, marginBottomPx: 15, borderPx: 2 },
            callout: { ...obsolete, table, ...gap, image: { maxWidthPct: 62, radiusPx: edit ? 12 : 3, borderPx: 1 } },
          };
        }
        const result = load(saved);
        assert.equal(result.schemaVersion, 3);
        for (const mode of modes) {
          const current = result[mode];
          assert.equal(current.modules.images, false);
          assert.deepEqual(current.embeds, { ...saved[mode].embeds, lineBreakImagesEnabled: true });
          assert.deepEqual([current.callout.embedMarginTopPx, current.callout.embedMarginBottomPx], mode === "edit" ? editExpected : readExpected);
          assert.equal("embedGapPx" in current.callout, false);
          for (const [section, original] of [[current, saved[mode]], [current.callout, saved[mode].callout]]) {
            const expected = { ...original.image };
            delete expected.borderPx;
            assert.deepEqual(section.image, expected);
            for (const key of Object.keys(obsolete)) assert.equal(key in section, false, key);
            assert.equal(section.table.innerBorderPx, 4);
            assert.equal(section.table.outerBorderPx, 6);
          }
        }
        assert.deepEqual(load(result), result);
      }
    });
  }
}
