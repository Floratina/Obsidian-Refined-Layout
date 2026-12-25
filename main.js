/* Refined Layout - generated file */
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => RefinedLayoutPlugin
});
module.exports = __toCommonJS(main_exports);
var Obsidian4 = __toESM(require("obsidian"), 1);
var import_obsidian9 = require("obsidian");

// src/i18n/language.ts
function normalizeLanguagePreference(value) {
  switch (value) {
    case "en":
    case "zh-CN":
    case "zh-TW":
    case "ja":
      return value;
    default:
      return "auto";
  }
}

// src/settings.ts
var MODE_KEYS = ["edit", "read"];
var MODULE_KEYS = [
  "body",
  "headings",
  "callouts",
  "blockquotes",
  "images",
  "mermaid",
  "tables",
  "codeBlocks",
  "headingGaps"
];
var HEADING_LEVELS = ["h1", "h2", "h3", "h4", "h5", "h6"];
var IMAGE_BACKGROUND_PRESETS = ["off", "neutral-light-gray", "custom"];
var NEUTRAL_LIGHT_GRAY_HEX = "#dcdfe4";
function compactImageBackgroundOverrides(overrides) {
  const compact = {};
  for (const key of Object.keys(overrides)) {
    const { preset, customColor } = overrides[key];
    const color = normalizeHexColor(customColor, NEUTRAL_LIGHT_GRAY_HEX);
    Object.defineProperty(compact, key, {
      value: color === NEUTRAL_LIGHT_GRAY_HEX ? { preset } : { preset, customColor: color },
      enumerable: true,
      writable: true,
      configurable: true
    });
  }
  return compact;
}
function defaultImageBackground() {
  return {
    enabled: true,
    inlineEnabled: false,
    dark: { preset: "neutral-light-gray", customColor: NEUTRAL_LIGHT_GRAY_HEX },
    light: { preset: "off", customColor: NEUTRAL_LIGHT_GRAY_HEX },
    corsFallback: { preset: "neutral-light-gray", customColor: NEUTRAL_LIGHT_GRAY_HEX }
  };
}
function isPreset(value) {
  return IMAGE_BACKGROUND_PRESETS.some((preset) => preset === value);
}
function normalizeImageBackgroundPreset(value, fallback) {
  return isPreset(value) ? value : fallback;
}
function normalizeHexColor(value, fallback) {
  if (typeof value !== "string" || !/^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(value)) return fallback;
  const color = value.toLowerCase();
  return color.length === 4 ? color.replace(/[a-f\d]/g, "$&$&") : color;
}
function normalizeImageBackgroundSlot(candidate, defaults) {
  const slot = candidate;
  return {
    preset: normalizeImageBackgroundPreset(slot?.preset, defaults.preset),
    customColor: normalizeHexColor(slot?.customColor, defaults.customColor)
  };
}
function normalizeImageBackgroundSettings(candidate, defaults) {
  const source = candidate ?? {};
  return {
    enabled: typeof source.enabled === "boolean" ? source.enabled : defaults.enabled,
    inlineEnabled: typeof source.inlineEnabled === "boolean" ? source.inlineEnabled : defaults.inlineEnabled,
    dark: normalizeImageBackgroundSlot(source.dark, defaults.dark),
    light: normalizeImageBackgroundSlot(source.light, defaults.light),
    corsFallback: normalizeImageBackgroundSlot(source.corsFallback, defaults.corsFallback)
  };
}
function normalizeImageBackgroundOverrides(candidate) {
  const overrides = {};
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return overrides;
  for (const [key, value] of Object.entries(candidate)) {
    if (!key.trim() || !value || typeof value !== "object" || !("preset" in value) || !isPreset(value.preset)) continue;
    Object.defineProperty(overrides, key, {
      value: { preset: value.preset, customColor: normalizeHexColor("customColor" in value ? value.customColor : null, NEUTRAL_LIGHT_GRAY_HEX) },
      enumerable: true,
      writable: true,
      configurable: true
    });
  }
  return overrides;
}
var EDIT_TABLE = {
  fontSizePx: 16,
  lineHeight: 1.3,
  emptyLineHeightEm: 0.45,
  cellPaddingPx: 0.6,
  innerBorderPx: 1,
  outerBorderPx: 2,
  radiusPx: 8,
  spacingTopPx: 3.2,
  spacingBottomPx: 6
};
var READ_TABLE = {
  fontSizePx: 16,
  lineHeight: 1.3,
  emptyLineHeightEm: 0.45,
  cellPaddingPx: 6,
  innerBorderPx: 1,
  outerBorderPx: 2,
  radiusPx: 8,
  spacingTopPx: 4,
  spacingBottomPx: 6
};
var EDIT_IMAGE = { maxWidthPct: 85, radiusPx: 8 };
var READ_IMAGE = { maxWidthPct: 85, radiusPx: 8 };
var EDIT_HEADINGS = {
  h1: { lineHeight: 1.4, topEm: 0.4, bottomEm: 4e-3, decorHeightPx: 20, decorOffsetPx: 0 },
  h2: { lineHeight: 1.4, topEm: 0.4, bottomEm: 4e-3, decorHeightPx: 19.5, decorOffsetPx: 0 },
  h3: { lineHeight: 1.4, topEm: 0.25, bottomEm: 4e-3, decorHeightPx: 19, decorOffsetPx: 0 },
  h4: { lineHeight: 1.4, topEm: 0.15, bottomEm: 4e-3, decorHeightPx: 18.5, decorOffsetPx: 0 },
  h5: { lineHeight: 1.38, topEm: 0.25, bottomEm: 35e-4, decorHeightPx: 17, decorOffsetPx: 0 },
  h6: { lineHeight: 1.36, topEm: 0.25, bottomEm: 0.1625, decorHeightPx: 16, decorOffsetPx: 0.5 }
};
var READ_HEADINGS = {
  h1: { lineHeight: 1.47, topEm: 0.6, bottomEm: 0.32, decorHeightPx: 20, decorOffsetPx: 0 },
  h2: { lineHeight: 1.47, topEm: 0.6, bottomEm: 0.32, decorHeightPx: 19.5, decorOffsetPx: 0 },
  h3: { lineHeight: 1.47, topEm: 0.6, bottomEm: 0.32, decorHeightPx: 19, decorOffsetPx: 0 },
  h4: { lineHeight: 1.47, topEm: 0.6, bottomEm: 0.32, decorHeightPx: 18.5, decorOffsetPx: 0 },
  h5: { lineHeight: 1.449, topEm: 0.7, bottomEm: 0.28, decorHeightPx: 17, decorOffsetPx: 0 },
  h6: { lineHeight: 1.428, topEm: 0.7, bottomEm: 0.28, decorHeightPx: 16, decorOffsetPx: 0.5 }
};
var EDIT_CALLOUT_HEADINGS = {
  h1: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.4, bottomPx: 0 },
  h2: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.4, bottomPx: 0 },
  h3: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.4, bottomPx: 0 },
  h4: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.4, bottomPx: 0 },
  h5: { lineHeight: 1.3524, topEm: 0.35, bottomEm: 0.35, bottomPx: 0 },
  h6: { lineHeight: 1.3328, topEm: 0.35, bottomEm: 0.35, bottomPx: 0 }
};
var READ_CALLOUT_HEADINGS = {
  h1: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0, bottomPx: 4 },
  h2: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0, bottomPx: 1 },
  h3: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0, bottomPx: 5 },
  h4: { lineHeight: 1.1, topEm: 0.05, bottomEm: 0, bottomPx: 6 },
  h5: { lineHeight: 1.1, topEm: 0.35, bottomEm: 0, bottomPx: 4 },
  h6: { lineHeight: 1.1, topEm: 0.35, bottomEm: 0, bottomPx: 2 }
};
var EDIT_BLOCKQUOTE_HEADINGS = {
  h1: { lineHeight: 1.4, topEm: 0.4, bottomEm: 4e-3, bottomPx: 0 },
  h2: { lineHeight: 1.4, topEm: 0.4, bottomEm: 4e-3, bottomPx: 0 },
  h3: { lineHeight: 1.4, topEm: 0.4, bottomEm: 4e-3, bottomPx: 0 },
  h4: { lineHeight: 1.4, topEm: 0.4, bottomEm: 4e-3, bottomPx: 0 },
  h5: { lineHeight: 1.38, topEm: 0.35, bottomEm: 35e-4, bottomPx: 0 },
  h6: { lineHeight: 1.36, topEm: 0.35, bottomEm: 35e-4, bottomPx: 0 }
};
var READ_BLOCKQUOTE_HEADINGS = {
  h1: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.24, bottomPx: 0 },
  h2: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.24, bottomPx: 0 },
  h3: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.24, bottomPx: 0 },
  h4: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.2, bottomPx: 0 },
  h5: { lineHeight: 1.3524, topEm: 0.35, bottomEm: 0.175, bottomPx: 0 },
  h6: { lineHeight: 1.3328, topEm: 0.35, bottomEm: 0.14, bottomPx: 0 }
};
var DEFAULT_MERMAID = {
  portraitMaxWidthPct: 55,
  portraitAspectRatio: 0.8,
  landscapeMinWidthPx: 450
};
var ALL_MODULES = {
  body: true,
  headings: true,
  callouts: true,
  blockquotes: true,
  images: true,
  mermaid: true,
  tables: true,
  codeBlocks: true,
  headingGaps: true
};
var DEFAULT_SETTINGS = {
  language: "auto",
  schemaVersion: 3,
  imageBackgroundOverrides: {},
  edit: {
    modules: { ...ALL_MODULES },
    body: {
      lineHeight: 1.7,
      paragraphSpacingEm: 0,
      emptyLineHeightEm: 0.45,
      listItemStartEm: 0,
      listItemEndEm: 0,
      listBlockStartEm: 0,
      listBlockEndEm: 0.15
    },
    headings: EDIT_HEADINGS,
    headingDecoration: {
      leftPx: -8,
      widthPx: 2,
      radiusPx: 1,
      marginRightPx: 0,
      firstHeadingPaddingTopPx: 7.5,
      firstHeadingDecorOffsetPx: 0.5
    },
    callout: {
      radiusPx: 10,
      paddingTopPx: 12,
      paddingBottomPx: 4,
      paddingLeftPx: 18,
      paddingRightPx: 18,
      stripContentIndent: false,
      marginTopPx: 4,
      marginBottomPx: 4,
      nestedMarginTopPx: 4,
      nestedMarginBottomPx: 4,
      titleLineHeight: 1.4,
      titlePaddingTopEm: 0.1,
      titlePaddingBottomEm: 0.35,
      titlePaddingLeftPx: 0,
      titlePaddingRightPx: 0,
      titleOnlyPaddingTopEm: 0.1,
      titleOnlyPaddingBottomEm: 0.55,
      collapsedPaddingTopEm: 0.55,
      collapsedPaddingBottomEm: 0.6,
      paragraphLineHeight: 1.64825,
      paragraphSpacingEm: 0.33,
      listItemStartEm: 0,
      listItemEndEm: 0,
      listBlockStartEm: 0,
      listBlockEndEm: 0.2,
      lastListEndEm: 0.25,
      hrMarginTopEm: 0.55,
      hrMarginBottomEm: 0.6,
      embedMarginTopPx: 12,
      embedMarginBottomPx: 12,
      lastEmbedEndPx: 6,
      lastTableEndPx: 6,
      mermaid: {
        ...DEFAULT_MERMAID,
        portraitMaxWidthPct: 80,
        portraitAspectRatio: 0.92,
        marginTopPx: 12,
        marginBottomPx: 12,
        lastEndPx: 6
      },
      headings: EDIT_CALLOUT_HEADINGS,
      image: { ...EDIT_IMAGE },
      table: { ...EDIT_TABLE, cellPaddingPx: 8 }
    },
    blockquote: {
      paragraphLineHeight: 1.735,
      paragraphSpacingEm: 0,
      listItemStartEm: 0,
      listItemEndEm: 0,
      listBlockStartEm: 0,
      listBlockEndEm: 0,
      headings: EDIT_BLOCKQUOTE_HEADINGS,
      image: { ...EDIT_IMAGE },
      embedMarginTopPx: 0,
      embedMarginBottomPx: 0,
      table: { ...EDIT_TABLE }
    },
    image: { ...EDIT_IMAGE, maxWidthPct: 75, marginTopPx: 5, marginBottomPx: 10 },
    embeds: { mediaEnabled: true, genericEnabled: false, lineBreakImagesEnabled: true },
    imageBackground: defaultImageBackground(),
    mermaid: { ...DEFAULT_MERMAID },
    table: { ...EDIT_TABLE, fontSizePx: 15, lineHeight: 1.5, emptyLineHeightEm: 0.3 },
    codeBlock: {
      lineHeight: 1.62,
      innerSpacingEm: 0.2,
      marginTopEm: 0,
      marginBottomEm: 0
    },
    headingGap: {
      body: {
        emptyLineEm: 0.3,
        paragraphEm: 0.3,
        listEm: 0.45,
        quoteEm: 0.3,
        codeEm: 0.3,
        tableEm: 0.3,
        imageEm: 0.3,
        videoEm: 0.3,
        calloutEm: 0.3
      },
      callout: {
        emptyLineEm: 0,
        paragraphPx: -3,
        listPx: -5,
        quotePx: 0,
        codePx: 0,
        tablePx: -1,
        imagePx: 0,
        videoPx: 0,
        calloutPx: 0
      },
      blockquote: {
        emptyLineEm: 0,
        paragraphPx: 0,
        listPx: 0,
        quotePx: 0,
        codePx: 0,
        tablePx: 0,
        imagePx: 0,
        videoPx: 0,
        calloutPx: 0
      }
    }
  },
  read: {
    modules: { ...ALL_MODULES },
    body: {
      lineHeight: 1.735,
      paragraphSpacingEm: 0.5,
      emptyLineHeightEm: 0.5,
      listItemStartEm: 0,
      listItemEndEm: 0,
      listBlockStartEm: 0,
      listBlockEndEm: 1
    },
    headings: READ_HEADINGS,
    headingDecoration: {
      leftPx: -8,
      widthPx: 2,
      radiusPx: 1,
      marginRightPx: 0,
      firstHeadingPaddingTopPx: 0,
      firstHeadingDecorOffsetPx: 0
    },
    callout: {
      radiusPx: 10,
      paddingTopPx: 10,
      paddingBottomPx: 3,
      paddingLeftPx: 18,
      paddingRightPx: 18,
      stripContentIndent: false,
      marginTopPx: 10,
      marginBottomPx: 9,
      nestedMarginTopPx: 10,
      nestedMarginBottomPx: 9,
      titleLineHeight: 1.4,
      titlePaddingTopEm: 0.25,
      titlePaddingBottomEm: 0.36,
      titlePaddingLeftPx: 0,
      titlePaddingRightPx: 0,
      titleOnlyPaddingTopEm: 0.15,
      titleOnlyPaddingBottomEm: 0.4725,
      collapsedPaddingTopEm: 0.75,
      collapsedPaddingBottomEm: 0.9,
      paragraphLineHeight: 1.64825,
      paragraphSpacingEm: 0.51,
      listItemStartEm: 0,
      listItemEndEm: 0,
      listBlockStartEm: -0.25,
      listBlockEndEm: 0,
      lastListEndEm: 0.3,
      hrMarginTopEm: 0.55,
      hrMarginBottomEm: 0.5,
      embedMarginTopPx: 10,
      embedMarginBottomPx: 10,
      lastEmbedEndPx: 0,
      lastTableEndPx: 6,
      mermaid: {
        ...DEFAULT_MERMAID,
        portraitMaxWidthPct: 80,
        portraitAspectRatio: 0.92,
        marginTopPx: 12,
        marginBottomPx: 12,
        lastEndPx: 6
      },
      headings: READ_CALLOUT_HEADINGS,
      image: { ...READ_IMAGE, maxWidthPct: 69 },
      table: { ...READ_TABLE, spacingBottomPx: 10 }
    },
    blockquote: {
      paragraphLineHeight: 1.62,
      paragraphSpacingEm: 0.3,
      listItemStartEm: 0,
      listItemEndEm: 0,
      listBlockStartEm: 0,
      listBlockEndEm: 0,
      headings: READ_BLOCKQUOTE_HEADINGS,
      image: { ...READ_IMAGE },
      embedMarginTopPx: 0,
      embedMarginBottomPx: 0,
      table: { ...READ_TABLE }
    },
    image: { ...READ_IMAGE, maxWidthPct: 65, marginTopPx: 9, marginBottomPx: 15 },
    embeds: { mediaEnabled: true, genericEnabled: false, lineBreakImagesEnabled: true },
    imageBackground: defaultImageBackground(),
    mermaid: { ...DEFAULT_MERMAID },
    table: { ...READ_TABLE, fontSizePx: 15, lineHeight: 1.5, emptyLineHeightEm: 0.3 },
    codeBlock: {
      lineHeight: 1.35,
      innerSpacingEm: 0.2,
      marginTopEm: 0.5,
      marginBottomEm: 0.5
    },
    headingGap: {
      body: {
        emptyLineEm: 0,
        paragraphEm: 0,
        listEm: 0,
        quoteEm: -0.5,
        codeEm: 0,
        tableEm: 0,
        imageEm: 0,
        videoEm: 0,
        calloutEm: 0
      },
      callout: {
        emptyLineEm: 0,
        paragraphPx: 0,
        listPx: 6,
        quotePx: 0,
        codePx: 0,
        tablePx: 8,
        imagePx: 0,
        videoPx: 0,
        calloutPx: 0
      },
      blockquote: {
        emptyLineEm: 0,
        paragraphPx: 0,
        listPx: 0,
        quotePx: 0,
        codePx: 0,
        tablePx: 0,
        imagePx: 0,
        videoPx: 0,
        calloutPx: 0
      }
    }
  }
};
function lengthUnit(key) {
  return key.endsWith("Em") ? "em" : key.endsWith("Px") ? "px" : key.endsWith("Pct") ? "%" : "";
}
function getNumberOptions(mode, path) {
  const key = path[path.length - 1] ?? "";
  const name = path.join(".");
  if (/^(?:callout\.)?mermaid\.portraitAspectRatio$/.test(name)) return { unit: "", min: 0.05, max: 5, step: 0.05 };
  if (/^(?:callout\.)?mermaid\.landscapeMinWidthPx$/.test(name)) return { unit: "px", min: 0, max: 4096, step: 10 };
  if (name === "table.fontSizePx" || name.endsWith(".table.fontSizePx")) {
    return { unit: "px", min: 1, max: 128, step: 0.5 };
  }
  const unit = lengthUnit(key);
  if (unit === "%") return { unit, min: 10, max: 100, step: 1 };
  if (!unit && /lineHeight/i.test(key)) return { unit: "ratio", min: 0.5, max: 3, step: 0.01 };
  const sourcePadding = mode === "edit" && (/^(body|blockquote)\.list/.test(name) || /^image\.margin(Top|Bottom)Px$/.test(name) || /^blockquote\.embedMargin(Top|Bottom)Px$/.test(name) || /^(blockquote\.)?headings\.h[1-6]\.(top|bottom)Em$/.test(name) || /^headingGap\.(body|callout|blockquote)\.emptyLineEm$/.test(name) || /^headingGap\.body\.(paragraph|list|quote|code|image|video)Em$/.test(name) || /^headingGap\.blockquote\.(paragraph|list|quote|code)Px$/.test(name));
  const marginSpacing = key === "paragraphSpacingEm" && (mode === "read" || path[0] === "callout") || /^spacing(Top|Bottom)Px$/.test(key) && (mode === "read" || path[0] !== "table");
  const negative = !sourcePadding && (marginSpacing || /margin|offset|headingGap|list/i.test(name) || /^(topEm|bottomEm|bottomPx|leftPx)$/.test(key) || name === "callout.lastEmbedEndPx" || name === "callout.lastTableEndPx" || name === "callout.mermaid.lastEndPx");
  if (unit === "em") return { unit, min: negative ? -5 : 0, max: 10, step: 0.01 };
  if (unit === "px") {
    const size = /radius|border|width|height|padding/i.test(name);
    return { unit, min: negative ? -64 : 0, max: size ? 128 : 256, step: 0.5 };
  }
  return { unit, min: negative ? -10 : 0, max: 100, step: 0.01 };
}
function toKebabCase(value) {
  return value.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/_/g, "-").toLowerCase();
}
function isInactiveNumericPath(mode, path) {
  if (/^(?:callout\.)?mermaid\.portraitAspectRatio$/.test(path) || /^blockquote\.headings\.h[1-6]\.bottomPx$/.test(path)) return true;
  if (mode === "edit") {
    return path === "body.paragraphSpacingEm" || /^callout\.headings\.h[1-6]\.bottomPx$/.test(path) || path === "codeBlock.marginTopEm" || path === "codeBlock.marginBottomEm";
  }
  return path === "body.emptyLineHeightEm" || path === "headingDecoration.firstHeadingPaddingTopPx" || path === "headingDecoration.firstHeadingDecorOffsetPx" || path === "codeBlock.innerSpacingEm" || /^callout\.headings\.h[1-6]\.bottomEm$/.test(path) || /^headingGap\.(body|callout|blockquote)\.emptyLineEm$/.test(path);
}
function collectActiveCssVariables(settings) {
  const variables = /* @__PURE__ */ new Map();
  function collect(mode, source, prefix) {
    const entries = Object.entries(source);
    for (const [key, value] of entries) {
      if (key === "modules" || key === "imageBackground" || key === "imageBackgroundOverrides") continue;
      const path = prefix + key;
      if (typeof value === "number") {
        if (!isInactiveNumericPath(mode, path)) {
          variables.set(`--rl-${mode}-${toKebabCase(path).replace(/\./g, "-")}`, `${value}${lengthUnit(key)}`);
        }
      } else if (value !== null && typeof value === "object") {
        collect(mode, value, `${path}.`);
      }
    }
  }
  for (const mode of MODE_KEYS) collect(mode, settings[mode], "");
  return variables;
}
function mergeKnown(defaults, candidate, mode, path = []) {
  if (typeof defaults === "number") {
    if (!mode || typeof candidate !== "number" || !Number.isFinite(candidate)) return defaults;
    const { min, max } = getNumberOptions(mode, path);
    return candidate >= min && candidate <= max ? candidate : defaults;
  }
  if (typeof defaults === "boolean") {
    return typeof candidate === "boolean" ? candidate : defaults;
  }
  if (typeof defaults !== "object" || defaults === null) {
    return defaults;
  }
  const source = typeof candidate === "object" && candidate !== null ? candidate : {};
  const merged = {};
  for (const [key, value] of Object.entries(defaults)) {
    merged[key] = !mode && (key === "edit" || key === "read") ? mergeKnown(value, source[key], key) : mergeKnown(value, source[key], mode, [...path, key]);
  }
  return merged;
}
function cloneDefaultSettings() {
  return structuredClone(DEFAULT_SETTINGS);
}
function migrateV1ToV2(source) {
  for (const mode of MODE_KEYS) {
    const modeSettings = source[mode];
    if (typeof modeSettings !== "object" || modeSettings === null) {
      continue;
    }
    const modeRecord = modeSettings;
    const legacyGap = modeRecord.headingGap;
    if (typeof legacyGap !== "object" || legacyGap === null) {
      continue;
    }
    const gap = legacyGap;
    const body = {
      emptyLineEm: gap.emptyLineEm,
      paragraphEm: gap.paragraphEm,
      listEm: gap.listEm,
      quoteEm: gap.quoteEm,
      codeEm: gap.codeEm,
      tableEm: gap.tableEm,
      imageEm: gap.imageEm,
      calloutEm: gap.calloutEm
    };
    const callout = {
      emptyLineEm: 0,
      paragraphPx: gap.calloutParagraphPx,
      listPx: gap.calloutListPx,
      quotePx: 0,
      codePx: 0,
      tablePx: gap.calloutTablePx,
      imagePx: 0,
      calloutPx: 0
    };
    const blockquote = {
      emptyLineEm: 0,
      paragraphPx: 0,
      listPx: 0,
      quotePx: 0,
      codePx: 0,
      tablePx: 0,
      imagePx: 0,
      calloutPx: 0
    };
    modeRecord.headingGap = { body, callout, blockquote };
  }
  source.schemaVersion = 2;
  return source;
}
function migrateV2ToV3(source) {
  const ITEM_LEVEL_CONTEXTS = {
    edit: ["body", "blockquote"],
    read: []
  };
  for (const mode of MODE_KEYS) {
    const modeSettings = source[mode];
    if (typeof modeSettings !== "object" || modeSettings === null) {
      continue;
    }
    const modeRecord = modeSettings;
    for (const context of ["body", "callout", "blockquote"]) {
      const contextSettings = modeRecord[context];
      if (typeof contextSettings !== "object" || contextSettings === null) {
        continue;
      }
      const contextRecord = contextSettings;
      const legacyStart = contextRecord.listStartEm;
      const legacyEnd = contextRecord.listEndEm;
      delete contextRecord.listStartEm;
      delete contextRecord.listEndEm;
      contextRecord.listBlockStartEm = legacyStart;
      contextRecord.listBlockEndEm = legacyEnd;
      const drovesItems = ITEM_LEVEL_CONTEXTS[mode].includes(context);
      contextRecord.listItemStartEm = drovesItems ? legacyStart : 0;
      contextRecord.listItemEndEm = drovesItems ? legacyEnd : 0;
    }
  }
  source.schemaVersion = 3;
  return source;
}
function migrateSettings(candidate) {
  if (typeof candidate !== "object" || candidate === null) {
    return candidate;
  }
  const { schemaVersion, language, edit, read } = candidate;
  let source = structuredClone({ schemaVersion, language, edit, read });
  if (source.schemaVersion === 1) {
    source = migrateV1ToV2(source);
  }
  if (source.schemaVersion === 2) {
    source = migrateV2ToV3(source);
  }
  for (const mode of MODE_KEYS) {
    const record = source[mode];
    if (!record || typeof record !== "object" || !("callout" in record)) continue;
    if (!record.callout || typeof record.callout !== "object") continue;
    const callout = record.callout;
    if (!Number.isFinite(callout.nestedMarginTopPx) && Number.isFinite(callout.marginTopPx)) {
      callout.nestedMarginTopPx = callout.marginTopPx;
    }
    if (!Number.isFinite(callout.nestedMarginBottomPx) && Number.isFinite(callout.marginBottomPx)) {
      callout.nestedMarginBottomPx = callout.marginBottomPx;
    }
    if (Number.isFinite(callout.embedGapPx)) {
      if (!Number.isFinite(callout.embedMarginTopPx)) callout.embedMarginTopPx = callout.embedGapPx;
      if (!Number.isFinite(callout.embedMarginBottomPx)) callout.embedMarginBottomPx = callout.embedGapPx;
    }
    if (Number.isFinite(callout.lastTableEndPx)) continue;
    const table = callout.table;
    if (table && typeof table === "object" && "spacingBottomPx" in table && Number.isFinite(table.spacingBottomPx)) {
      callout.lastTableEndPx = table.spacingBottomPx;
    }
  }
  return source;
}
function mergeSettings(candidate) {
  const migrated = migrateSettings(candidate);
  const settings = mergeKnown(DEFAULT_SETTINGS, migrated);
  const source = typeof migrated === "object" && migrated !== null ? migrated : {};
  settings.language = normalizeLanguagePreference(source.language);
  const mermaidKeys = [
    "portraitMaxWidthPct",
    "portraitAspectRatio",
    "landscapeMinWidthPx"
  ];
  for (const mode of MODE_KEYS) {
    const saved = source[mode]?.callout?.mermaid;
    const savedBodyMermaid = source[mode]?.mermaid;
    const hasValidSavedBodyMermaid = typeof savedBodyMermaid === "object" && savedBodyMermaid !== null && !Array.isArray(savedBodyMermaid) && mermaidKeys.some((key) => {
      const value = savedBodyMermaid[key];
      if (typeof value !== "number" || !Number.isFinite(value)) return false;
      const { min, max } = getNumberOptions(mode, ["mermaid", key]);
      return value >= min && value <= max;
    });
    if (hasValidSavedBodyMermaid && (!saved || typeof saved !== "object" || Array.isArray(saved) || Object.keys(saved).length === 0)) {
      Object.assign(settings[mode].callout.mermaid, settings[mode].mermaid);
    }
    settings[mode].imageBackground = normalizeImageBackgroundSettings(
      source[mode]?.imageBackground,
      DEFAULT_SETTINGS[mode].imageBackground
    );
  }
  if (candidate && typeof candidate === "object" && "imageBackgroundOverrides" in candidate) {
    settings.imageBackgroundOverrides = normalizeImageBackgroundOverrides(candidate.imageBackgroundOverrides);
  }
  return settings;
}
var SettingsImportError = class extends Error {
  constructor(code, originalError) {
    super(`Invalid settings file: ${code}`);
    this.code = code;
    this.originalError = originalError;
    this.name = "SettingsImportError";
  }
};
function parseSettingsImportJson(json) {
  const normalized = json.trim();
  if (!normalized) throw new SettingsImportError("emptyInput");
  let candidate;
  try {
    candidate = JSON.parse(normalized);
  } catch (error) {
    throw new SettingsImportError("invalidJson", error);
  }
  if (typeof candidate !== "object" || candidate === null || Array.isArray(candidate)) {
    throw new SettingsImportError("invalidRoot");
  }
  const schemaVersion = candidate.schemaVersion;
  if (schemaVersion !== 1 && schemaVersion !== 2 && schemaVersion !== 3) {
    throw new SettingsImportError("unsupportedVersion");
  }
  const hasImageBackgroundOverrides = Object.prototype.hasOwnProperty.call(candidate, "imageBackgroundOverrides");
  if (hasImageBackgroundOverrides) {
    const overrides = candidate.imageBackgroundOverrides;
    if (!overrides || typeof overrides !== "object" || Array.isArray(overrides)) {
      throw new SettingsImportError("invalidImageBackgroundOverrides");
    }
  }
  return { settings: mergeSettings(candidate), hasImageBackgroundOverrides };
}

// src/settings-export.ts
function serializeSettings(settings, options) {
  const { schemaVersion, language, edit, read } = settings;
  const imageBackgroundOverrides = options?.includeImageBackgroundOverrides ? compactImageBackgroundOverrides(settings.imageBackgroundOverrides) : void 0;
  return JSON.stringify({ language, schemaVersion, imageBackgroundOverrides, edit, read }, null, 2);
}
function copySelection(text, doc, source) {
  if (!doc.execCommand) return false;
  const previousFocus = doc.activeElement;
  const reuse = source?.value === text && !source.disabled && source.isConnected !== false && (!source.ownerDocument || source.ownerDocument === doc);
  if (!reuse && !doc.body) return false;
  const textarea = reuse ? source : doc.createElement("textarea");
  const { selectionStart, selectionEnd, selectionDirection } = textarea;
  try {
    if (!reuse) {
      textarea.readOnly = true;
      textarea.value = text;
      if (textarea.style) {
        textarea.style.cssText = "position: fixed; left: -10000px; top: 0; opacity: 0; pointer-events: none;";
      }
      doc.body.appendChild(textarea);
    }
    textarea.focus?.({ preventScroll: true });
    textarea.select?.();
    textarea.setSelectionRange?.(0, text.length);
    return doc.execCommand?.("copy") === true;
  } finally {
    try {
      if (!reuse) {
        if (textarea.remove) textarea.remove();
        else doc.body.removeChild?.(textarea);
      } else if (selectionStart != null && selectionEnd != null) {
        textarea.setSelectionRange?.(selectionStart, selectionEnd, selectionDirection || void 0);
      }
    } catch (error) {
      console.error("[Refined Layout] Failed to clean up the copy selection.", error);
    }
    try {
      previousFocus?.focus?.({ preventScroll: true });
    } catch (error) {
      console.error("[Refined Layout] Failed to restore focus after copying.", error);
    }
  }
}
async function copyTextToClipboard(text, doc, sourceTextarea) {
  const win = doc.defaultView ?? (typeof window !== "undefined" ? window : void 0);
  let clipboardError;
  try {
    const clipboard = win?.navigator?.clipboard;
    if (clipboard?.writeText) {
      await clipboard.writeText(text);
      return { status: "copied", method: "clipboard" };
    }
  } catch (error) {
    clipboardError = error;
  }
  try {
    if (copySelection(text, doc, sourceTextarea)) return { status: "copied", method: "execCommand" };
  } catch (error) {
    console.error("[Refined Layout] Failed to copy selected text.", error);
  }
  if (clipboardError !== void 0) console.error("[Refined Layout] Failed to write to clipboard.", clipboardError);
  return { status: "failed" };
}

// src/blank-line-navigation.ts
var import_state = require("@codemirror/state");
var import_view = require("@codemirror/view");

// src/dataview.ts
var CUSTOM_DATAVIEW_BLOCK = "rl-dataview-block";
var BLOCK_CLASSES = ["block-language-dataview", "block-language-dataviewjs", "dataview-container", "dataview-error-box", CUSTOM_DATAVIEW_BLOCK];
var DATAVIEW_BLOCK_SELECTOR = `${BLOCK_CLASSES.map((name) => `.${name}`).join(", ")}, table.dataview, ul.dataview`;
var BLOCK_CLASS = new RegExp(`(?:^|\\s)(?:${BLOCK_CLASSES.join("|")})(?:\\s|$)`);
var VIEW_CLASS = /(?:^|\s)dataview(?:\s|$)/;
function dataviewScopeChanged(element, previous) {
  const current = element.getAttribute("class") ?? "";
  if (BLOCK_CLASS.test(current) !== BLOCK_CLASS.test(previous ?? "")) return true;
  return (element.tagName === "TABLE" || element.tagName === "UL") && VIEW_CLASS.test(current) !== VIEW_CLASS.test(previous ?? "");
}
function customDataviewClass() {
  const api = window.DataviewAPI;
  const keyword = api?.settings?.dataviewJsKeyword;
  return keyword && keyword !== "dataviewjs" && keyword !== "dataview" && !/\s/.test(keyword) ? `block-language-${keyword}` : null;
}
function markCustomDataviewBlocks(root, className) {
  for (const block of root.getElementsByClassName(className)) block.classList.add(CUSTOM_DATAVIEW_BLOCK);
}
function updateCustomDataviewBlock(element, className) {
  element.classList.toggle(CUSTOM_DATAVIEW_BLOCK, !!className && element.classList.contains(className));
}
function clearCustomDataviewBlocks(doc) {
  for (const block of doc.querySelectorAll(`.${CUSTOM_DATAVIEW_BLOCK}`)) block.classList.remove(CUSTOM_DATAVIEW_BLOCK);
}

// src/note-scope.ts
var EDIT_VIEW = ".markdown-source-view.mod-cm6";
var READ_VIEW = ".markdown-preview-view.markdown-rendered";
var NOTE_EMBED = ".markdown-embed, .markdown-embed-content";
var EMBED_HOST = `${EDIT_VIEW}, ${READ_VIEW}, .hover-popover`;
var NON_NOTE = ".modal-container, .modal, .settings-modal, .vertical-tab-content, .setting-item";
function isHostedNoteEmbed(embed) {
  return !!embed.closest(EMBED_HOST) && !embed.closest(NON_NOTE);
}
function noteMode(element, embed) {
  if (embed) return isHostedNoteEmbed(embed) ? "read" : null;
  if (element.closest(NON_NOTE)) return null;
  return element.closest(EDIT_VIEW) ? "edit" : element.closest(READ_VIEW) ? "read" : null;
}
function closestInNote(element, selector, embed) {
  const match = element.closest(selector);
  return embed && !embed.contains(match) ? null : match;
}
var SCOPE_CLASS = /(?:^|\s)(?:markdown-embed(?:-content)?|markdown-source-view|mod-cm6|markdown-preview-view|markdown-rendered|hover-popover|modal-container|modal|settings-modal|vertical-tab-content|setting-item|canvas-wrapper|canvas-node|canvas-embed|mermaid|cm-callout|callout|el-blockquote)(?:\s|$)/;
function noteScopeChanged(element, previous) {
  const current = element.getAttribute("class") ?? "";
  if (!SCOPE_CLASS.test(current) && !SCOPE_CLASS.test(previous ?? "")) return false;
  const old = (previous ?? "").split(/\s+/);
  for (const name of old) if (SCOPE_CLASS.test(name) && !element.classList.contains(name)) return true;
  for (const name of element.classList) if (SCOPE_CLASS.test(name) && !old.includes(name)) return true;
  return false;
}

// src/blank-line-navigation.ts
var TABLE_EXCLUDED = `.canvas-wrapper, .canvas-node, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}, ${NOTE_EMBED}`;
var EXCLUDED = `${TABLE_EXCLUDED}, .callout, .cm-callout, .cm-table-widget`;
var EMBED_EXCLUDED = `.callout, .cm-callout, .cm-table-widget, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}`;
var HTML_EXCLUDED = `${EMBED_EXCLUDED}, input, textarea, select, [contenteditable="true"]`;
var EMBED = '.external-embed, .internal-embed, .webview-frame, .image-embed, .video-embed, .audio-embed, .cm-html-embed, iframe, video, audio, img[src][contenteditable="false"]';
var AFTER_WIDGET = `${EMBED}, .cm-image-reveal-gap`;
var BLOCKING_WIDGET = `[contenteditable="false"], .cm-widgetBuffer, ${AFTER_WIDGET}`;
function isTableCellEditor(view) {
  const table = view.dom.closest("table");
  return !!table?.getAttribute("data-rl-table-typography")?.startsWith("edit-") && view.dom.closest("th, td")?.closest("table") === table;
}
function harmlessDecoration(element) {
  if (element.closest(".cm-fold-indicator") || element.matches('img.cm-widgetBuffer[aria-hidden="true"]')) return true;
  return element.tagName === "SPAN" && element.childNodes.length === 0 && !element.matches(AFTER_WIDGET) && element.getBoundingClientRect().width === 0;
}
function hasBlockingWidget(dom) {
  for (const widget of dom.querySelectorAll(BLOCKING_WIDGET)) {
    if (!harmlessDecoration(widget)) return true;
  }
  return false;
}
function renderedLine(view, line, excluded) {
  const { node } = view.domAtPos(line.from);
  const element = node.nodeType === 1 ? node : node.parentElement;
  const dom = element?.closest(".cm-line");
  if (!dom || dom.parentElement !== view.contentDOM || view.posAtDOM(dom, 0) !== line.from) return null;
  if (dom.closest(excluded) || dom.getClientRects().length === 0) return null;
  return dom;
}
function textLineElement(view, line, excluded, block = view.lineBlockAt(line.from)) {
  if (block.type !== import_view.BlockType.Text || block.from !== line.from || block.to !== line.to) return null;
  if (!view.visibleRanges.some(({ from, to }) => from <= line.from && to >= line.to)) return null;
  const dom = renderedLine(view, line, excluded);
  return dom && !hasBlockingWidget(dom) ? dom : null;
}
function knownEmbed(element, selector) {
  if (!element.matches(selector) || element.parentElement?.closest(EXCLUDED) || element.matches(EMBED_EXCLUDED) || element.querySelector(".cm-editor")) return false;
  return !element.matches(".cm-html-embed") || !element.querySelector(HTML_EXCLUDED);
}
function standaloneEmbed(dom) {
  if (!dom.childNodes) return false;
  let found = false;
  for (const node of dom.childNodes) {
    if (node.nodeType === 8 || node.nodeType === 3 && !node.textContent?.trim()) continue;
    if (node.nodeType !== 1) return false;
    const element = node;
    if (harmlessDecoration(element)) continue;
    if (found || !knownEmbed(element, EMBED)) return false;
    found = true;
  }
  return found;
}
function isEmbedEdge(view, block, current, blank, forward) {
  const type = block.type;
  if (type === import_view.BlockType.WidgetRange) {
    const widget2 = forward ? blank.previousElementSibling : blank.nextElementSibling;
    return !!widget2 && widget2.parentElement === view.contentDOM && knownEmbed(widget2, EMBED);
  }
  if (block.from !== current.from || block.to !== current.to) return false;
  const dom = renderedLine(view, current, EXCLUDED);
  if (!dom || dom.matches(".HyperMD-codeblock")) return false;
  if (type === import_view.BlockType.Text) {
    return (forward ? dom.nextElementSibling : dom.previousElementSibling) === blank && standaloneEmbed(dom);
  }
  if (!Array.isArray(type) || type.length !== 2) return false;
  const [text, after] = type;
  if (text.type !== import_view.BlockType.Text || text.from !== current.from || text.to !== current.to || after.type !== import_view.BlockType.WidgetAfter || after.from !== current.to || after.to !== current.to || hasBlockingWidget(dom)) return false;
  const widget = dom.nextElementSibling;
  return !!widget && knownEmbed(widget, AFTER_WIDGET) && (forward ? widget.nextElementSibling : dom.previousElementSibling) === blank;
}
var FRAME = ":is(iframe, .webview-frame)";
var MEDIA = `${FRAME}[data-rl-video-embed], video, ${FRAME}[data-rl-embed-kind="responsive-audio"], ${FRAME}[data-rl-embed-kind="fixed-audio"], audio[data-rl-audio-embed], .audio-embed[data-rl-audio-embed]`;
var GENERIC = `${FRAME}[data-rl-embed-kind="generic"]`;
function followsHeadingBlank(next, classes) {
  if (!next) return false;
  return next.matches('.cm-line:not([class*="HyperMD-header"]), .cm-callout, .cm-table-widget, .image-embed') || classes.contains("rl-edit-media") && next.matches(`.video-embed, ${MEDIA}, .cm-html-embed:has(${MEDIA})`) || classes.contains("rl-edit-generic-embeds") && next.matches(`${GENERIC}, .cm-html-embed:has(${GENERIC})`);
}
function compressedBlank(view, line, dom, tableCell) {
  if (line.length !== 0 || !dom.matches(":has(> br:only-child)")) return false;
  const classes = dom.ownerDocument.body.classList;
  const bodyRule = classes.contains("rl-edit-body");
  const codeRule = classes.contains("rl-edit-code-blocks") && dom.matches(".HyperMD-codeblock.HyperMD-codeblock-bg");
  const headingRule = classes.contains("rl-edit-heading-gaps") && dom.previousElementSibling?.matches('[class*="HyperMD-header"]') && followsHeadingBlank(dom.nextElementSibling, classes);
  if (!tableCell && !bodyRule && !codeRule && !headingRule) return false;
  const style = dom.ownerDocument.defaultView.getComputedStyle(dom);
  return style.visibility !== "hidden" && Number.parseFloat(style.lineHeight) < Math.max(view.defaultLineHeight, Number.parseFloat(style.fontSize)) - 0.5;
}
function insideAtomicRange(view, pos) {
  let inside = false;
  for (const ranges of view.state.facet(import_view.EditorView.atomicRanges)) {
    ranges(view).between(pos, pos, (from, to) => {
      if (from < pos && to > pos) inside = true;
    });
  }
  return inside;
}
function cursorAt(head, original, goalColumn) {
  return import_state.EditorSelection.cursor(head, original.assoc || -1, original.bidiLevel ?? void 0, goalColumn);
}
function moveAcrossBlankLines(view, forward, extend = false) {
  const selection = view.state.selection;
  if (!view.hasFocus || view.composing || view.compositionStarted || view.state.readOnly || selection.ranges.length !== 1 || !extend && !selection.main.empty) return false;
  const tableCell = isTableCellEditor(view);
  const excluded = tableCell ? TABLE_EXCLUDED : EXCLUDED;
  if (!view.dom.closest(".markdown-source-view.mod-cm6") || view.dom.closest(excluded) || view.dom.classList.contains("cm-vimMode")) return false;
  const body = view.dom.ownerDocument.body;
  if (!body.classList.contains("refined-layout-enabled")) return false;
  const start = selection.main;
  const doc = view.state.doc;
  const current = doc.lineAt(start.head);
  const block = view.lineBlockAt(start.head);
  const replaced = block.type === import_view.BlockType.WidgetRange;
  let outerLine = current;
  if (replaced) {
    if (tableCell || start.head !== block.from && start.head !== block.to) return false;
    const first = doc.lineAt(block.from);
    const last = doc.lineAt(block.to);
    if (block.from !== first.from || block.to !== last.to) return false;
    outerLine = forward ? last : first;
  }
  const nextNumber = outerLine.number + (forward ? 1 : -1);
  if (nextNumber < 1 || nextNumber > doc.lines) return false;
  const next = doc.line(nextNumber);
  if ((replaced || current.length !== 0) && next.length !== 0) return false;
  const nextDOM = textLineElement(view, next, excluded);
  if (!nextDOM) return false;
  const nextBlank = compressedBlank(view, next, nextDOM, tableCell);
  const currentDOM = textLineElement(view, current, excluded, block);
  const fromEmbed = !currentDOM;
  if (fromEmbed && (tableCell || !nextBlank || !isEmbedEdge(view, block, current, nextDOM, forward))) return false;
  const currentBlank = currentDOM && compressedBlank(view, current, currentDOM, tableCell);
  if (!currentBlank && !nextBlank) return false;
  if (Array.from(body.querySelectorAll(".suggestion-container")).some((element) => element.getClientRects().length > 0 && element.ownerDocument.defaultView.getComputedStyle(element).visibility !== "hidden")) return false;
  const cursor = cursorAt(start.head, start, start.goalColumn);
  if (!currentBlank && !replaced) {
    const boundary = view.moveToLineBoundary(cursor, forward, true);
    if (boundary.head !== (forward ? current.to : current.from)) return false;
  }
  const native = view.moveVertically(cursor, forward);
  let target;
  if (nextBlank) {
    if (fromEmbed) {
      const overshot = forward ? native.head > next.from : native.head < next.from;
      if (!overshot) return false;
    } else if (native.head === next.from) return false;
    target = cursorAt(next.from, native, native.goalColumn);
  } else {
    if (!currentBlank || next.length === 0) return false;
    const edge = forward ? next.from : next.to;
    const coords = view.coordsAtPos(edge, forward ? 1 : -1);
    if (!coords || native.goalColumn === void 0) return false;
    const y = (coords.top + coords.bottom) / 2;
    const pos = view.posAtCoords({
      x: view.contentDOM.getBoundingClientRect().left + native.goalColumn,
      y
    });
    if (pos === null || pos < next.from || pos > next.to) return false;
    const after = view.coordsAtPos(pos, 1);
    const assoc = after && y < after.top ? -1 : 1;
    if (pos === native.head && assoc === native.assoc) return false;
    target = import_state.EditorSelection.cursor(pos, assoc, void 0, native.goalColumn);
  }
  if (target.head === start.head || insideAtomicRange(view, target.head)) return false;
  view.dispatch({
    selection: import_state.EditorSelection.create([extend ? import_state.EditorSelection.range(start.anchor, target.head, target.goalColumn, target.bidiLevel ?? void 0) : target]),
    scrollIntoView: true,
    userEvent: extend ? "select.extend" : "select"
  });
  return true;
}
function handleTableArrow(event) {
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
  const target = event.target;
  if (!target || target.nodeType !== 1) return;
  const editor = target.closest(".cm-editor");
  if (!editor) return;
  const view = import_view.EditorView.findFromDOM(editor);
  if (!view || view.dom !== editor || !isTableCellEditor(view)) return;
  if (!moveAcrossBlankLines(view, event.key === "ArrowDown", event.shiftKey)) return;
  event.preventDefault();
  event.stopPropagation();
}
function createBlankLineNavigation() {
  const views = /* @__PURE__ */ new Set();
  const lifecycle = import_view.ViewPlugin.define((view) => {
    views.add(view);
    view.requestMeasure();
    return { destroy: () => {
      views.delete(view);
    } };
  });
  return {
    extension: [
      lifecycle,
      // Nested cell editors need not inherit the note's extensions. Capture
      // their arrows on the containing editor before the table handles them.
      import_view.ViewPlugin.define((view) => {
        view.dom.addEventListener("keydown", handleTableArrow, true);
        return { destroy: () => {
          view.dom.removeEventListener("keydown", handleTableArrow, true);
        } };
      }),
      // Host/plugin arrow keymaps can already occupy the high-precedence group.
      // Run before those handlers; unaffected keys still fall through to them.
      import_state.Prec.highest(import_view.keymap.of([
        { key: "ArrowUp", run: (view) => moveAcrossBlankLines(view, false), shift: (view) => moveAcrossBlankLines(view, false, true) },
        { key: "ArrowDown", run: (view) => moveAcrossBlankLines(view, true), shift: (view) => moveAcrossBlankLines(view, true, true) }
      ]))
    ],
    requestMeasure() {
      for (const view of views) view.requestMeasure();
    }
  };
}

// src/image-layout.ts
var import_state2 = require("@codemirror/state");
var import_view2 = require("@codemirror/view");
var Obsidian = __toESM(require("obsidian"), 1);
var STANDALONE_IMAGE_ATTR = "data-rl-standalone-image";
var STANDALONE_QUOTE_IMAGE_ATTR = "data-rl-standalone-quote-image";
var STANDALONE_LIST_IMAGE_ATTR = "data-rl-standalone-list-image";
var STANDALONE_CONTEXT_IMAGE_ATTR = "data-rl-standalone-context-image";
var STANDALONE_TABLE_IMAGE_ATTR = "data-rl-standalone-table-image";
var STANDALONE_LINE_IMAGE_ATTR = "data-rl-standalone-line-image";
var STANDALONE_LINE_BREAK_ATTR = "data-rl-standalone-image-break";
var EDITOR_ATTRIBUTES = [STANDALONE_IMAGE_ATTR, STANDALONE_QUOTE_IMAGE_ATTR, STANDALONE_LIST_IMAGE_ATTR, STANDALONE_CONTEXT_IMAGE_ATTR];
var IMAGE_LAYOUT_ATTRIBUTES = [...EDITOR_ATTRIBUTES, STANDALONE_LINE_IMAGE_ATTR, STANDALONE_TABLE_IMAGE_ATTR];
var IMAGE_EXTENSION = /\.(?:png|jpe?g|jfif|gif|webp|svg|bmp|avif|ico|tiff?|heic|heif)$/i;
var QUOTE = /^[ \t]*>[ \t]?/;
var LIST = /^([-*+]|\d{1,9}[.)])(?:[ \t]+|$)/;
var TABLE = "table, td, th, .cm-table-widget";
var CELL = "td, th";
var CELL_WRAPPER = ".table-cell-wrapper";
var CELL_CONTENT = `${CELL}, ${CELL_WRAPPER}`;
var LIST_CHROME = ".list-bullet, .list-collapse-indicator, input.task-list-item-checkbox, ul, ol";
var IMAGE = "img[src], .image-embed";
var EXCLUDED2 = `.canvas-wrapper, .canvas-node, .canvas-embed, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}, .pdf-embed, .metadata-container, .view-header, .embedded-backlinks`;
var READ_CONTENT = `${READ_VIEW} .markdown-preview-section`;
var EDIT_CALLOUT = `${EDIT_VIEW} :is(.callout, .cm-callout) .callout-content`;
var EDIT_TABLE2 = `${EDIT_VIEW} .cm-content, ${EDIT_CALLOUT}`;
var EDITOR_EXCLUDED = `${EXCLUDED2}, ${NOTE_EMBED}`;
function wikiImage(text) {
  let end = text.length - 2;
  for (let i = 3; i < text.length; i++) {
    if (text[i] === "\\") {
      if (text[i + 1] === "|") end = Math.min(end, i);
      i++;
    } else if (text[i] === "|" || text[i] === "#") end = Math.min(end, i);
    else if (text.startsWith("]]", i)) {
      return i === text.length - 2 && IMAGE_EXTENSION.test(text.slice(3, end).trim());
    }
  }
  return false;
}
function afterPair(text, start, close) {
  const open = text[start];
  let depth = 1;
  for (let i = start + 1; i < text.length; i++) {
    if (text[i] === "\\") i++;
    else if (text[i] === close) {
      if (--depth === 0) return i + 1;
    } else if (text[i] === open && (open === "[" || open === "(")) depth++;
    else if (open === "<" && text[i] === "<") return -1;
  }
  return -1;
}
function markdownImage(text) {
  const labelEnd = afterPair(text, 1, "]");
  if (labelEnd < 0) return false;
  if (text[labelEnd] === "[") return afterPair(text, labelEnd, "]") === text.length;
  if (text[labelEnd] !== "(" || !text.endsWith(")")) return false;
  const body = text.slice(labelEnd + 1, -1).trim();
  if (!body) return false;
  let i = 0;
  if (body[0] === "<") {
    i = afterPair(body, 0, ">");
    if (i < 0 || !body.slice(1, i - 1).trim()) return false;
  } else {
    while (i < body.length && !/\s/.test(body[i])) {
      if (body[i] === "\\") i += 2;
      else if (body[i] === "(") {
        i = afterPair(body, i, ")");
        if (i < 0) return false;
      } else if (body[i] === ")" || body[i] === "<" || body[i] === ">") return false;
      else i++;
    }
  }
  if (i === body.length) return true;
  if (i > body.length || !/\s/.test(body[i])) return false;
  const title = body.slice(i).trimStart();
  const quote = title[0];
  return (quote === '"' || quote === "'" || quote === "(") && afterPair(title, 0, quote === "(" ? ")" : quote) === title.length;
}
function htmlImage(text) {
  if (!/^<img\s/i.test(text) || !text.endsWith(">")) return false;
  const attribute2 = /\s+([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'`=<>]+)))?/y;
  let src = false;
  let offset = 4;
  while (offset < text.length) {
    attribute2.lastIndex = offset;
    const match = attribute2.exec(text);
    if (!match) break;
    if (match[1].toLowerCase() === "src") {
      if (src || !(match[2] ?? match[3] ?? match[4])?.trim()) return false;
      src = true;
    }
    offset = attribute2.lastIndex;
  }
  return src && /^\s*\/?>$/.test(text.slice(offset));
}
function isStandaloneImageMarkdownLine(line) {
  if (/^(?: {4}| {0,3}\t)|[\r\n]/.test(line)) return false;
  const text = line.trim();
  if (text[0] === "<") return htmlImage(text);
  if (!text.startsWith("![")) return false;
  if (text.startsWith("![[") && text.endsWith("]]")) return wikiImage(text);
  return markdownImage(text);
}
function ignorable(node) {
  return node.nodeType === 8 || node.nodeType === 3 && !node.textContent?.trim();
}
function isStandaloneImageParagraph(paragraph) {
  const list = paragraph.tagName === "LI";
  let found = false;
  let onLine = false;
  for (const node of paragraph.childNodes) {
    if (ignorable(node)) continue;
    if (node.nodeType !== 1) return false;
    const element = node;
    if (element.tagName === "BR" || element.classList.contains("rl-table-blank-line") && paragraph.matches(CELL_CONTENT) && element.childNodes.length === 1 && element.firstElementChild?.tagName === "BR") {
      onLine = false;
      continue;
    }
    if (list && element.matches(LIST_CHROME)) continue;
    if (onLine || !element.matches(IMAGE)) return false;
    found = onLine = true;
  }
  return found;
}
function pureCellLayer(cell) {
  if (!cell.querySelector(":scope > .table-cell-wrapper")) {
    return isStandaloneImageParagraph(cell) && !cell.querySelector(".cm-editor") ? cell : null;
  }
  let rendered = null;
  for (const node of cell.childNodes) {
    if (ignorable(node)) continue;
    if (node.nodeType !== 1) return null;
    const layer = node;
    if (layer.matches(".table-row-drag-handle, .table-col-drag-handle")) continue;
    if (!layer.matches(CELL_WRAPPER)) return null;
    if (layer.matches(".cm-editor") || layer.querySelector(".cm-editor")) continue;
    if (rendered) return null;
    rendered = layer;
  }
  return rendered && isStandaloneImageParagraph(rendered) ? rendered : null;
}
function isStandaloneImageContainer(container) {
  if (container.matches(CELL)) return !!pureCellLayer(container);
  if (container.matches(CELL_WRAPPER)) {
    const cell = container.parentElement;
    return !!cell?.matches(CELL) && pureCellLayer(cell) === container;
  }
  return container.matches("p, li") && isStandaloneImageParagraph(container);
}
function isInlineNoteImage(img) {
  if (img.closest(".lightbox")) return false;
  const embed = img.closest(NOTE_EMBED);
  const container = closestInNote(img, "p, li, td, th, .cm-line", embed);
  if (!container) return false;
  if (container.matches(".cm-line")) {
    if (container.closest(TABLE)) return !container.hasAttribute(STANDALONE_CONTEXT_IMAGE_ATTR);
    return !EDITOR_ATTRIBUTES.some((name) => container.hasAttribute(name));
  }
  const cell = closestInNote(container, CELL, embed);
  if (cell) return !pureCellLayer(cell)?.contains(img);
  if (closestInNote(img, `[${STANDALONE_LINE_IMAGE_ATTR}]`, embed)) return false;
  return !isStandaloneImageContainer(container);
}
var MarkdownContext = class _MarkdownContext {
  constructor() {
    this.depth = 0;
    this.items = [];
    this.fence = "";
  }
  copy() {
    const state = new _MarkdownContext();
    state.depth = this.depth;
    state.fence = this.fence;
    state.items = this.items.slice();
    return state;
  }
  get item() {
    return this.items[this.items.length - 1]?.line ?? 0;
  }
  scan(line, number, classify) {
    let depth = 0;
    let quote;
    while (quote = QUOTE.exec(line)) {
      depth++;
      line = line.slice(quote[0].length);
    }
    if (this.fence) {
      if (depth >= this.depth) {
        const close = depth === this.depth && /^\s*(`{3,}|~{3,})\s*$/.exec(line);
        if (close && close[1].startsWith(this.fence)) this.fence = "";
        return "none";
      }
      this.fence = "";
    }
    if (this.depth !== depth) {
      this.depth = depth;
      this.items.length = 0;
    }
    let text = line.trimStart();
    if (!text) return "none";
    let indent = 0;
    for (let i = 0; i < line.length - text.length; i++) indent += line[i] === "	" ? 4 - indent % 4 : 1;
    while (this.items.length && indent < this.items[this.items.length - 1].indent) this.items.pop();
    if (/^(?:(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$/.test(text)) return "none";
    let marker;
    while (marker = LIST.exec(text)) {
      indent += marker[1].length + 1;
      this.items.push({ indent, line: number });
      text = text.slice(marker[0].length).replace(/^\[[ xX]\][ \t]+/, "");
    }
    if (!this.item && indent >= 4) return "none";
    const fence = /^(`{3,}|~{3,})(.*)$/.exec(text);
    if (fence && !(fence[1][0] === "`" && fence[2].includes("`"))) {
      this.fence = fence[1];
      return "none";
    }
    if (!classify || !text) return "none";
    if (isStandaloneImageMarkdownLine(text)) return this.item ? "list" : depth ? "quote" : "standalone";
    if (/^(?:#{1,6}(?:\s|$)|\[![^\]]+\]|={3,}\s*$)/.test(text) || text.includes("|") && /(?:^\||\|\s*$|\s\|\s)/.test(text)) return "none";
    return "text";
  }
};
var MarkdownPrefix = class {
  constructor() {
    this.line = 1;
    this.from = 0;
    this.context = new MarkdownContext();
  }
  invalidate(from) {
    if (from >= this.from) return;
    this.line = 1;
    this.from = 0;
    this.context = new MarkdownContext();
  }
  before(doc, line) {
    this.invalidate(line.from);
    if (line.number > this.line) {
      const lines = doc.iterLines(this.line, line.number);
      while (!lines.next().done) this.context.scan(lines.value, this.line++, false);
      this.from = line.from;
    }
    return this.context.copy();
  }
};
function createImageLayoutExtension(getSettings) {
  const host = Obsidian;
  const livePreviewField = host.editorLivePreviewField;
  const views = /* @__PURE__ */ new Set();
  const mark = (name) => import_view2.Decoration.line({ attributes: { [name]: "" } });
  const marks = {
    standalone: mark(STANDALONE_IMAGE_ATTR),
    quote: mark(STANDALONE_QUOTE_IMAGE_ATTR),
    list: mark(STANDALONE_LIST_IMAGE_ATTR),
    table: mark(STANDALONE_CONTEXT_IMAGE_ATTR)
  };
  function livePreview(view) {
    const field = livePreviewField ? view.state.field(livePreviewField, false) : void 0;
    if (typeof field === "boolean") return field;
    const source = view.dom.closest(".markdown-source-view");
    return !source || source.classList.contains("is-live-preview");
  }
  function context(view, previous) {
    const connected = view.dom.isConnected;
    const inTable = !!view.dom.closest(TABLE);
    const excluded = !!view.dom.closest(EDITOR_EXCLUDED);
    const live = livePreview(view);
    const lineBreaks = getSettings?.().edit.embeds.lineBreakImagesEnabled ?? true;
    if (previous && previous.connected === connected && previous.inTable === inTable && previous.excluded === excluded && previous.live === live && previous.lineBreaks === lineBreaks) return previous;
    return { connected, inTable, excluded, live, lineBreaks };
  }
  function build(view, prefix, scope) {
    if (!scope.connected || !scope.live || scope.excluded) return import_view2.Decoration.none;
    const doc = view.state.doc;
    const ranges = [];
    if (scope.inTable) {
      const lines = doc.iterLines();
      let from = 0;
      while (!lines.next().done) {
        const text = lines.value;
        if (text.trim()) {
          if (!isStandaloneImageMarkdownLine(text)) return import_view2.Decoration.none;
          ranges.push(marks.table.range(from));
        }
        from += text.length + 1;
      }
      return ranges.length ? import_view2.Decoration.set(ranges) : import_view2.Decoration.none;
    }
    if (!view.visibleRanges.length) return import_view2.Decoration.none;
    const checkNeighbors = !scope.lineBreaks;
    const first = doc.lineAt(view.visibleRanges[0].from).number;
    let next = checkNeighbors ? Math.max(1, first - 1) : first;
    const state = prefix.before(doc, doc.line(next));
    let previous = "none";
    let previousFrom = 0;
    let pending;
    let last = 0;
    for (const { from, to } of view.visibleRanges) {
      const start = Math.max(last + 1, doc.lineAt(from).number);
      const end = doc.lineAt(to).number;
      if (end < start) continue;
      last = end;
      const skipTo = checkNeighbors ? start - 1 : start;
      if (next < skipTo) {
        const skipped = doc.iterLines(next, skipTo);
        while (!skipped.next().done) state.scan(skipped.value, next++, false);
      }
      for (; next <= end; next++) {
        const line = doc.line(next);
        const { depth, item } = state;
        const kind = state.scan(line.text, next, true);
        const same = depth === state.depth && item === state.item;
        if (pending && !(same && kind === "text")) ranges.push(pending.range(previousFrom));
        pending = void 0;
        if (next >= start && kind !== "none" && kind !== "text") {
          if (!checkNeighbors) ranges.push(marks[kind].range(line.from));
          else if (!same || previous !== "text") pending = marks[kind];
        }
        previous = kind;
        previousFrom = line.from;
      }
      if (pending) {
        const after = state.copy();
        if (end === doc.lines || after.scan(doc.line(end + 1).text, end + 1, true) !== "text" || after.depth !== state.depth || after.item !== state.item) ranges.push(pending.range(previousFrom));
        pending = void 0;
      }
    }
    return ranges.length ? import_view2.Decoration.set(ranges) : import_view2.Decoration.none;
  }
  function refreshView(view) {
    const plugin = view.plugin(extension);
    if (plugin && context(view, plugin.scope) !== plugin.scope) view.dispatch({});
  }
  const extension = import_view2.ViewPlugin.define((view) => {
    const prefix = new MarkdownPrefix();
    const scope = context(view);
    views.add(view);
    const win = view.dom.ownerDocument.defaultView;
    const frame = !scope.connected && win ? win.requestAnimationFrame(() => refreshView(view)) : void 0;
    return {
      scope,
      decorations: build(view, prefix, scope),
      destroy() {
        if (frame !== void 0) win?.cancelAnimationFrame(frame);
        views.delete(view);
      },
      update(update) {
        const next = context(update.view, this.scope);
        if (!update.docChanged && !update.viewportChanged && next === this.scope) return;
        this.scope = next;
        if (update.docChanged) update.changes.iterChangedRanges((from) => prefix.invalidate(from));
        const decorations = build(update.view, prefix, next);
        if (this.decorations !== decorations && !import_state2.RangeSet.eq([this.decorations], [decorations])) {
          this.decorations = decorations;
          update.view.requestMeasure();
        }
      }
    };
  }, { decorations: (plugin) => plugin.decorations });
  return {
    extension,
    refresh() {
      for (const view of views) refreshView(view);
    }
  };
}
var MARKED = `:is(p, li)[${STANDALONE_IMAGE_ATTR}]:not(.cm-line)`;
var LINE_MARKS = `[${STANDALONE_LINE_IMAGE_ATTR}], [${STANDALONE_LINE_BREAK_ATTR}]`;
var TABLE_MARKED = `[${STANDALONE_TABLE_IMAGE_ATTR}]`;
var CANDIDATES = `${MARKED}, ${TABLE_MARKED}, :is(${CELL_CONTENT}):has(> img[src], > .image-embed), :is(p, li):has(> img[src], > .image-embed, > :is(${LINE_MARKS}))`;
var SCOPE_CLASS2 = /(?:^|\s)(?:markdown-preview-section|is-live-preview|cm-content|callout-content|el-p|cm-table-widget|canvas-embed|mermaid|pdf-embed|metadata-container|view-header|embedded-backlinks)(?:\s|$)/;
function updateLineImages(container, enabled) {
  let changed = false;
  let candidate = null;
  let mixed = false;
  const list = container.tagName === "LI";
  function toggle(element, name, value) {
    if (element.hasAttribute(name) === value) return;
    element.toggleAttribute(name, value);
    changed = true;
  }
  for (const node of container.childNodes) {
    if (ignorable(node)) continue;
    if (node.nodeType !== 1) {
      mixed = true;
      continue;
    }
    const element = node;
    if (element.tagName === "BR") {
      if (candidate) toggle(candidate, STANDALONE_LINE_IMAGE_ATTR, !mixed);
      let hide = false;
      if (candidate && !mixed) {
        let before = node.previousSibling;
        let after = node.nextSibling;
        while (before && ignorable(before)) before = before.previousSibling;
        while (after && ignorable(after)) after = after.nextSibling;
        hide = before === candidate && !!after;
      }
      toggle(element, STANDALONE_LINE_BREAK_ATTR, hide);
      candidate = null;
      mixed = false;
    } else if (enabled && element.matches(IMAGE) && !mixed && !candidate) {
      candidate = element;
    } else {
      toggle(element, STANDALONE_LINE_IMAGE_ATTR, false);
      if (!list || !element.matches(LIST_CHROME)) mixed = true;
    }
  }
  if (candidate) toggle(candidate, STANDALONE_LINE_IMAGE_ATTR, !mixed);
  return changed;
}
var ImageLayoutClassifier = class {
  constructor(requestMeasure, getSettings, refreshEditors) {
    this.requestMeasure = requestMeasure;
    this.getSettings = getSettings;
    this.refreshEditors = refreshEditors;
    this.observers = /* @__PURE__ */ new Map();
    this.measureFrames = /* @__PURE__ */ new Map();
  }
  start() {
    this.attachDocument(document);
  }
  attachDocument(doc) {
    if (this.observers.has(doc)) return;
    const candidates = this.refreshEditors ? `${CANDIDATES}, .cm-editor` : CANDIDATES;
    const observer = new MutationObserver((records) => {
      const containers = /* @__PURE__ */ new Set();
      let editorsChanged = false;
      const collect = (node) => {
        if (node.nodeType !== 1) return;
        const element = node;
        if (element.matches(".cm-editor")) editorsChanged = true;
        else if (element.matches(CANDIDATES)) containers.add(element);
        for (const item of element.querySelectorAll(candidates)) {
          if (item.matches(".cm-editor")) editorsChanged = true;
          else containers.add(item);
        }
      };
      for (const record of records) {
        const target = record.type === "characterData" ? record.target.parentElement : record.target;
        if (!target) continue;
        if (target.matches("p, li")) containers.add(target);
        const parent = target.parentElement;
        const cell = target.closest(CELL);
        if (cell && !containers.has(cell) && !target.closest(".table-cell-wrapper .cm-editor .cm-content")) {
          containers.add(cell);
          for (const child of cell.children) {
            if (child.matches(`${CELL_WRAPPER}, ${TABLE_MARKED}`)) containers.add(child);
          }
        }
        if (record.type === "attributes") {
          if (parent?.matches("p, li")) containers.add(parent);
          if (record.attributeName === "class" && (SCOPE_CLASS2.test(target.getAttribute("class") ?? "") || SCOPE_CLASS2.test(record.oldValue ?? "") || noteScopeChanged(target, record.oldValue) || dataviewScopeChanged(target, record.oldValue))) collect(target);
        } else if (record.type === "childList") {
          for (const node of record.addedNodes) collect(node);
          for (const node of record.removedNodes) {
            if (node.nodeType !== 1) continue;
            const element = node;
            if (element.matches(LINE_MARKS) && !element.parentElement?.matches("p, li")) {
              element.removeAttribute(STANDALONE_LINE_IMAGE_ATTR);
              element.removeAttribute(STANDALONE_LINE_BREAK_ATTR);
            }
            collect(element);
          }
        }
      }
      if (editorsChanged) this.refreshEditors?.();
      if (containers.size) this.update(doc, containers);
    });
    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeOldValue: true,
      attributeFilter: ["src", "class"]
    });
    this.observers.set(doc, observer);
    this.refreshEditors?.();
    this.refresh(doc);
  }
  refresh(doc) {
    if (!doc) {
      for (const attached of this.observers.keys()) this.refresh(attached);
    } else if (this.observers.has(doc)) this.update(doc, doc.querySelectorAll(CANDIDATES));
  }
  update(doc, containers) {
    let measure = false;
    const settings = this.getSettings?.();
    for (const p of containers) {
      if (p.ownerDocument !== doc || p.matches(".cm-line")) continue;
      const embed = p.closest(NOTE_EMBED);
      const inCell = p.matches(`${CELL_CONTENT}, ${TABLE_MARKED}`);
      const edit = !embed && !!p.closest(inCell ? EDIT_TABLE2 : EDIT_CALLOUT);
      const eligible = p.isConnected && (embed ? isHostedNoteEmbed(embed) : edit || !!p.closest(READ_CONTENT)) && !p.closest(EXCLUDED2);
      if (inCell) {
        const cell = closestInNote(p, CELL, embed);
        const pure = eligible && !!cell && pureCellLayer(cell) === p;
        if (p.hasAttribute(STANDALONE_TABLE_IMAGE_ATTR) !== pure) {
          p.toggleAttribute(STANDALONE_TABLE_IMAGE_ATTR, pure);
          if (p.isConnected && (edit || embed?.closest(EDIT_VIEW))) measure = true;
        }
        continue;
      }
      const paragraph = eligible && !closestInNote(p, TABLE, embed);
      const standalone = paragraph && isStandaloneImageParagraph(p);
      const changed = p.hasAttribute(STANDALONE_IMAGE_ATTR) !== standalone;
      if (changed) p.toggleAttribute(STANDALONE_IMAGE_ATTR, standalone);
      const lines = paragraph && !standalone && (settings?.[edit ? "edit" : "read"].embeds.lineBreakImagesEnabled ?? true) && (!!embed || p.matches(".el-p > p, blockquote p, .callout-content p, li, li > p")) && !!p.querySelector(":scope > br");
      const lineChanged = (lines || !!p.querySelector(`:scope > :is(${LINE_MARKS})`)) && updateLineImages(p, lines);
      if ((changed || lineChanged) && p.isConnected && (edit || embed?.closest(EDIT_VIEW))) measure = true;
    }
    const win = doc.defaultView;
    if (measure && win && this.requestMeasure && !this.measureFrames.has(doc)) {
      this.measureFrames.set(doc, win.requestAnimationFrame(() => {
        this.measureFrames.delete(doc);
        this.requestMeasure?.();
      }));
    }
  }
  detachDocument(doc) {
    const observer = this.observers.get(doc);
    if (!observer) return;
    observer.disconnect();
    this.observers.delete(doc);
    const frame = this.measureFrames.get(doc);
    if (frame !== void 0) doc.defaultView?.cancelAnimationFrame(frame);
    this.measureFrames.delete(doc);
    for (const p of doc.querySelectorAll(MARKED)) p.removeAttribute(STANDALONE_IMAGE_ATTR);
    for (const layer of doc.querySelectorAll(TABLE_MARKED)) layer.removeAttribute(STANDALONE_TABLE_IMAGE_ATTR);
    for (const element of doc.querySelectorAll(LINE_MARKS)) {
      element.removeAttribute(STANDALONE_LINE_IMAGE_ATTR);
      element.removeAttribute(STANDALONE_LINE_BREAK_ATTR);
    }
  }
  stop() {
    for (const doc of this.observers.keys()) this.detachDocument(doc);
  }
};

// src/image-background.ts
var OPAQUE_ANALYSIS = Object.freeze({
  transparentRatio: 0,
  isTransparent: false,
  darkRatio: 0,
  veryDarkRatio: 0,
  lightRatio: 0,
  veryLightRatio: 0,
  needsDarkBackdrop: false,
  needsLightBackdrop: false
});
function analyzeRgbaPixels(data, width, height) {
  const count = width * height;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 || data.length < count * 4) {
    return OPAQUE_ANALYSIS;
  }
  let transparent = 0;
  let visible = 0;
  let dark = 0;
  let veryDark = 0;
  let light = 0;
  let veryLight = 0;
  for (let i = 0; i < count * 4; i += 4) {
    const alpha = data[i + 3];
    if (alpha < 245) transparent++;
    if (alpha < 24) continue;
    const weight = alpha / 255;
    const luminance = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
    visible += weight;
    if (luminance <= 0.32) dark += weight;
    if (luminance <= 0.2) veryDark += weight;
    if (luminance >= 0.72) light += weight;
    if (luminance >= 0.85) veryLight += weight;
  }
  const transparentRatio = transparent / count;
  const isTransparent = transparentRatio >= 0.02 && visible > 0;
  const darkRatio = visible ? dark / visible : 0;
  const veryDarkRatio = visible ? veryDark / visible : 0;
  const lightRatio = visible ? light / visible : 0;
  const veryLightRatio = visible ? veryLight / visible : 0;
  return {
    transparentRatio,
    isTransparent,
    darkRatio,
    veryDarkRatio,
    lightRatio,
    veryLightRatio,
    needsDarkBackdrop: isTransparent && (darkRatio >= 0.04 || veryDarkRatio >= 0.015),
    needsLightBackdrop: isTransparent && (lightRatio >= 0.04 || veryLightRatio >= 0.015)
  };
}
function resolveSlotColor(slot) {
  if (slot.preset === "off") return null;
  return slot.preset === "custom" ? normalizeHexColor(slot.customColor, NEUTRAL_LIGHT_GRAY_HEX) : NEUTRAL_LIGHT_GRAY_HEX;
}
function withoutSuffix(src) {
  const end = src.search(/[?#]/);
  return end < 0 ? src : src.slice(0, end);
}
function resourcePath(src) {
  let path = withoutSuffix(src);
  try {
    path = decodeURIComponent(path);
  } catch {
  }
  return path.replace(/\\/g, "/");
}
function matchVaultPathFromResourceUrl(src, resourceRoot) {
  const path = resourcePath(src);
  let root = resourcePath(resourceRoot);
  if (!root) return null;
  if (!root.endsWith("/")) root += "/";
  if (path.length <= root.length || path.slice(0, root.length).toLowerCase() !== root.toLowerCase()) return null;
  return path.slice(root.length);
}
function resolveLightboxMode(activeViewMode, settings) {
  if (activeViewMode === "preview") return "read";
  if (activeViewMode === "source") return "edit";
  return !settings.edit.modules.images && settings.read.modules.images ? "read" : "edit";
}
function isOpaqueOnlyImageUrl(rawSrc) {
  let path = withoutSuffix(rawSrc);
  if (/^[a-z][\w+.-]*:\/\//i.test(path)) {
    try {
      path = new URL(path).pathname;
    } catch {
      return false;
    }
  }
  return /\.(?:jpe?g|jfif|bmp)$/i.test(path);
}
function parseImageHashHint(rawSrc) {
  if (!rawSrc) return null;
  const start = rawSrc.indexOf("#");
  if (start < 0) return null;
  let hint = null;
  for (const token of rawSrc.slice(start + 1).toLowerCase().split("#")) {
    if (token === "no-bg") hint = "off";
    else if (token === "light-bg") hint = "neutral-light-gray";
    else if (token === "invert" && !hint) hint = "invert-dark";
  }
  return hint;
}
function hasEffectiveInvertFilter(filterValue) {
  if (!filterValue || filterValue === "none") return false;
  const invert = /invert\(\s*(?:(\+?(?:\d*\.)?\d+(?:e[+-]?\d+)?)(%)?)?\s*\)/gi;
  let inverted = false;
  let match;
  while (match = invert.exec(filterValue)) {
    const prev = match.index > 0 ? filterValue[match.index - 1] : "";
    if (prev && !/[\s)]/.test(prev)) continue;
    if (match[1] === void 0 || Number(match[1]) >= (match[2] ? 50 : 0.5)) inverted = !inverted;
  }
  return inverted;
}
function isImageHashHintActive(hint, theme, invertEffective = false) {
  return hint !== null && (hint !== "invert-dark" || theme === "dark" && invertEffective);
}
function normalizeExternalImageUrl(rawSrc) {
  if (!/^https?:\/\//i.test(rawSrc)) return null;
  try {
    const url = new URL(rawSrc);
    url.hash = "";
    return `url:${url.href}`;
  } catch {
    return null;
  }
}
function cacheKeyForImageUrl(raw) {
  return normalizeExternalImageUrl(raw) ?? withoutSuffix(raw);
}
function hashDataUri(dataUri) {
  let first = 2166136261;
  let second = 2654435769;
  for (let i = 0; i < dataUri.length; i++) {
    const code = dataUri.charCodeAt(i);
    first = Math.imul(first ^ code, 16777619);
    second = Math.imul(second ^ code, 16777619);
  }
  const hex = (n) => (n >>> 0).toString(16).padStart(8, "0");
  return `data:${dataUri.length}:${hex(first)}${hex(second)}`;
}
var NONE = Object.freeze({ state: "none", color: null });
function resolveEffectiveImageBackground(params) {
  const { theme, moduleEnabled, settings, override, hashHint, analysisStatus, analysis } = params;
  if (!moduleEnabled) return NONE;
  if (override) return override.preset === "off" ? NONE : { state: "override", color: resolveSlotColor(override) };
  if (isImageHashHintActive(hashHint, theme, params.invertEffective)) {
    return hashHint === "neutral-light-gray" ? { state: "override", color: NEUTRAL_LIGHT_GRAY_HEX } : NONE;
  }
  const slot = settings[theme];
  if (!settings.enabled || slot.preset === "off") return NONE;
  if (params.isInline && !settings.inlineEnabled) return NONE;
  if (analysisStatus === "cors-blocked") {
    if (settings.corsFallback.preset === "off" || isOpaqueOnlyImageUrl(params.rawSrc ?? "")) return NONE;
    return { state: "cors", color: resolveSlotColor(settings.corsFallback) };
  }
  if (analysisStatus === "analyzed" && analysis && (theme === "dark" ? analysis.needsDarkBackdrop : analysis.needsLightBackdrop)) {
    return { state: "detected", color: resolveSlotColor(slot) };
  }
  return NONE;
}
var CONTENT = `${EDIT_VIEW} .cm-content, ${READ_VIEW} .markdown-preview-section`;
var EXCLUDED3 = `.canvas-wrapper, .canvas-node, .canvas-embed, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}, .pdf-embed, .callout-icon, .metadata-container, .view-header, .embedded-backlinks`;
var ATTRIBUTE = "data-rl-img-bg";
var INLINE_ATTRIBUTE = "data-rl-img-bg-inline";
var COLOR = "--rl-img-bg-color";
var PENDING = { analysisStatus: "pending", analysis: null };
var BLOCKED = { analysisStatus: "cors-blocked", analysis: null };
var MAX_LOCAL_DECODES = 4;
var IMAGE_MIME = {
  png: "image/png",
  svg: "image/svg+xml",
  webp: "image/webp",
  gif: "image/gif",
  avif: "image/avif",
  ico: "image/x-icon",
  bmp: "image/bmp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jfif: "image/jpeg"
};
function vaultIdentity(file, rawLinkOrSrc) {
  return { key: `vault:${file.path}`, label: file.name, rawLinkOrSrc, file };
}
function sampleImage(doc, source, width, height) {
  const canvas = doc.defaultView?.createEl?.("canvas") ?? createEl("canvas");
  const scale = Math.min(1, 96 / Math.max(width, height));
  const w = canvas.width = Math.max(1, Math.round(width * scale));
  const h = canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  ctx.drawImage(source, 0, 0, w, h);
  return { analysisStatus: "analyzed", analysis: analyzeRgbaPixels(ctx.getImageData(0, 0, w, h).data, w, h) };
}
async function sampleLocalBlob(doc, blob, task) {
  const win = doc.defaultView;
  if (!win) return BLOCKED;
  if (blob.type !== "image/svg+xml" && win.createImageBitmap) {
    let bitmap;
    try {
      bitmap = await win.createImageBitmap(blob);
    } catch {
    }
    if (bitmap) {
      try {
        if (!task.images.size) return BLOCKED;
        return sampleImage(doc, bitmap, bitmap.width || task.width, bitmap.height || task.height);
      } finally {
        bitmap.close();
      }
    }
  }
  if (!task.images.size) return BLOCKED;
  const url = win.URL.createObjectURL(blob);
  try {
    const decoded = new win.Image();
    if (decoded.decode) {
      decoded.src = url;
      await decoded.decode();
    } else {
      await new Promise((resolve, reject) => {
        decoded.onload = () => resolve();
        decoded.onerror = reject;
        decoded.src = url;
      });
    }
    if (!task.images.size) return BLOCKED;
    return sampleImage(doc, decoded, decoded.naturalWidth || task.width, decoded.naturalHeight || task.height);
  } finally {
    win.URL.revokeObjectURL(url);
  }
}
function themeOf(doc) {
  return doc.body.classList.contains("theme-dark") ? "dark" : "light";
}
function noteImageMode(element) {
  if (element?.tagName !== "IMG" || !element.getAttribute("src")?.trim() || element.matches("img.cm-widgetBuffer, img.emoji") || element.closest(`${EXCLUDED3}, .lightbox, .rl-image-bg-modal`)) return null;
  const embed = element.closest(NOTE_EMBED);
  if (embed) return isHostedNoteEmbed(embed) ? "read" : null;
  if (!element.closest(CONTENT)) return null;
  return element.closest(EDIT_VIEW) ? "edit" : "read";
}
var ImageBackgroundController = class {
  constructor(app, getSettings, requestMeasure) {
    this.app = app;
    this.getSettings = getSettings;
    this.requestMeasure = requestMeasure;
    this.observers = /* @__PURE__ */ new Map();
    this.cache = /* @__PURE__ */ new Map();
    this.dataUriHashes = /* @__PURE__ */ new WeakMap();
    this.pending = /* @__PURE__ */ new Map();
    this.queue = /* @__PURE__ */ new Set();
    this.inspections = /* @__PURE__ */ new Map();
    this.activeDecodes = 0;
    this.generation = 0;
    this.measureFrames = /* @__PURE__ */ new Map();
    this.lightboxFrames = /* @__PURE__ */ new Map();
    this.onLoad = (event) => {
      const target = event.target;
      if (this.isManagedImage(target)) {
        this.update(target);
        this.notifyInspection(target);
      }
    };
  }
  isEligibleNoteImage(element) {
    return noteImageMode(element) !== null;
  }
  isEligibleLightboxImage(element) {
    return element?.tagName === "IMG" && !!element.getAttribute("src")?.trim() && !!element.closest(".lightbox .media-wrapper") && !element.closest(`.rl-image-bg-modal, .clickable-icon, ${DATAVIEW_BLOCK_SELECTOR}`);
  }
  isManagedImage(element) {
    return this.isEligibleNoteImage(element) || this.isEligibleLightboxImage(element);
  }
  lightboxMode(doc, settings) {
    const leaves = this.app.workspace.getLeavesOfType("markdown");
    let leaf = leaves[0];
    for (const candidate of leaves) {
      const container = candidate.view.containerEl;
      if (container.ownerDocument !== doc) continue;
      if (container.closest(".workspace-leaf.mod-active")) {
        leaf = candidate;
        break;
      }
      if (leaf?.view.containerEl.ownerDocument !== doc) leaf = candidate;
    }
    const view = leaf?.view;
    return resolveLightboxMode(view?.getMode?.(), settings);
  }
  sourcePath(img) {
    const view = img.closest(".markdown-source-view, .markdown-preview-view");
    const path = view?.getAttribute("data-path");
    if (path) return path;
    if (view) {
      const leaf = this.app.workspace.getLeavesOfType("markdown").find((item) => item.view.containerEl.contains(view));
      const file = leaf?.view?.file;
      if (file) return file.path;
    }
    return this.app.workspace.getActiveFile()?.path ?? "";
  }
  resolveRecord(img, lightbox) {
    const src = img.currentSrc || img.src;
    const link = lightbox || /^https?:\/\//i.test(src) ? null : img.closest(".internal-embed.image-embed")?.getAttribute("src");
    const embedHint = parseImageHashHint(link);
    const hashHint = embedHint ?? parseImageHashHint(img.getAttribute("src")) ?? parseImageHashHint(img.src) ?? parseImageHashHint(src);
    if (!lightbox) {
      const identity2 = link ? this.resolveNoteIdentity(img, link) : this.resolveSourceIdentity(img, src);
      return identity2 ? { identity: identity2, hashHint } : null;
    }
    const resource = cacheKeyForImageUrl(src);
    let match = null;
    for (const note of img.ownerDocument.querySelectorAll("img")) {
      if (!note.isConnected || !this.isEligibleNoteImage(note) || cacheKeyForImageUrl(note.currentSrc || note.src) !== resource) continue;
      const record = this.resolveRecord(note, false);
      if (!record) continue;
      if (record.hashHint === hashHint) return record;
      if (hashHint) continue;
      if (match && match.hashHint !== record.hashHint) {
        match = null;
        break;
      }
      match = record;
    }
    if (match) return match;
    const identity = this.resolveSourceIdentity(img, src);
    return identity ? { identity, hashHint } : null;
  }
  resolveNoteIdentity(img, link) {
    const path = link.split("#", 1)[0];
    if (!path) return null;
    const file = this.app.metadataCache.getFirstLinkpathDest(path, this.sourcePath(img));
    return file ? vaultIdentity(file, link) : {
      key: `vault-link:${path}`,
      label: path.split("/").pop() || path,
      rawLinkOrSrc: link,
      file: null
    };
  }
  dataUriHash(img, raw) {
    const cached = this.dataUriHashes.get(img);
    if (cached?.raw === raw) return cached.hash;
    const hash = hashDataUri(raw);
    this.dataUriHashes.set(img, { raw, hash });
    return hash;
  }
  resolveSourceIdentity(img, src) {
    if (!src) return null;
    const key = normalizeExternalImageUrl(src);
    if (key) {
      const url = new URL(src);
      return { key, label: url.pathname.split("/").pop() || url.hostname, rawLinkOrSrc: src, file: null };
    }
    if (/^data:/i.test(src)) return { key: this.dataUriHash(img, src), label: "data-image", rawLinkOrSrc: src, file: null };
    const path = matchVaultPathFromResourceUrl(src, this.app.vault.adapter.getResourcePath(""));
    const file = path && this.app.vault.getFileByPath(path);
    if (file) return vaultIdentity(file, src);
    const local = withoutSuffix(src);
    return { key: `local:${local}`, label: local.split("/").pop() || local, rawLinkOrSrc: src, file: null };
  }
  cacheMeasurement(key, result) {
    if (this.cache.size >= 500) this.cache.delete(this.cache.keys().next().value);
    this.cache.set(key, result);
  }
  analyze(img, file) {
    const { naturalWidth: width, naturalHeight: height } = img;
    if (!img.complete || width <= 0 || height <= 0) return PENDING;
    const src = img.currentSrc || img.src;
    const resource = /^data:/i.test(src) ? this.dataUriHash(img, src) : src;
    const key = `${resource}|${img.crossOrigin ?? "no-cors"}|${width}x${height}|${file?.stat?.mtime ?? ""}`;
    const cached = this.cache.get(key);
    if (cached) return cached;
    const pending = this.pending.get(key);
    if (pending) {
      pending.images.add(img);
      return PENDING;
    }
    let result;
    try {
      result = sampleImage(img.ownerDocument, img, width, height);
    } catch {
      if (file && isOpaqueOnlyImageUrl(file.path)) {
        result = { analysisStatus: "analyzed", analysis: OPAQUE_ANALYSIS };
      } else if (file && typeof this.app.vault?.readBinary === "function") {
        const task = { key, file, width, height, images: /* @__PURE__ */ new Set([img]) };
        this.pending.set(key, task);
        this.queue.add(task);
        this.drainQueue();
        return PENDING;
      } else {
        result = BLOCKED;
      }
    }
    this.cacheMeasurement(key, result);
    return result;
  }
  drainQueue() {
    while (this.activeDecodes < MAX_LOCAL_DECODES && this.queue.size) {
      const task = this.queue.values().next().value;
      this.queue.delete(task);
      this.activeDecodes++;
      void this.analyzeLocal(task, this.generation);
    }
  }
  async readLocal(task) {
    const bytes = await this.app.vault.readBinary(task.file);
    const doc = task.images.values().next().value?.ownerDocument;
    if (!doc) return BLOCKED;
    const type = IMAGE_MIME[task.file.extension.toLowerCase()] ?? "application/octet-stream";
    return sampleLocalBlob(doc, new Blob([bytes], { type }), task);
  }
  async analyzeLocal(task, generation) {
    let result;
    try {
      result = await this.readLocal(task);
    } catch {
      result = BLOCKED;
    } finally {
      if (generation === this.generation) {
        this.activeDecodes--;
        this.drainQueue();
      }
    }
    if (generation !== this.generation || this.pending.get(task.key) !== task) return;
    this.pending.delete(task.key);
    this.cacheMeasurement(task.key, result);
    for (const img of task.images) {
      if (!img.isConnected || !this.observers.has(img.ownerDocument)) continue;
      this.update(img);
      this.notifyInspection(img);
    }
  }
  hasEffectiveInversion(img) {
    const win = img.ownerDocument?.defaultView;
    if (!win?.getComputedStyle) return false;
    const boundary = img.closest(".image-embed") ?? img.closest(".lightbox .media-wrapper");
    let inverted = false;
    let element = img;
    for (let depth = 0; element && depth <= 4; depth++) {
      if (hasEffectiveInvertFilter(win.getComputedStyle(element).filter)) inverted = !inverted;
      if (!boundary || element === boundary) break;
      element = element.parentElement;
    }
    return inverted;
  }
  imageContext(img) {
    const noteMode2 = noteImageMode(img);
    const lightbox = noteMode2 === null;
    if (lightbox && !this.isEligibleLightboxImage(img)) return null;
    const record = this.resolveRecord(img, lightbox);
    if (!record) return null;
    const { identity, hashHint } = record;
    const settings = this.getSettings();
    const mode = noteMode2 ?? this.lightboxMode(img.ownerDocument, settings);
    const theme = themeOf(img.ownerDocument);
    const override = settings.imageBackgroundOverrides[identity.key] ?? null;
    const isInline = !lightbox && isInlineNoteImage(img);
    const invertEffective = theme === "dark" && hashHint === "invert-dark" && this.hasEffectiveInversion(img);
    return {
      mode,
      identity,
      theme,
      isInline,
      moduleEnabled: settings[mode].modules.images,
      settings: settings[mode].imageBackground,
      override,
      hashHint,
      invertEffective,
      rawSrc: identity.rawLinkOrSrc
    };
  }
  inspectImage(img, onReady) {
    const context = this.imageContext(img);
    if (!context) return null;
    const { identity, mode, theme, isInline, override, hashHint, invertEffective } = context;
    const measurement = this.analyze(img, identity.file);
    const effective = resolveEffectiveImageBackground({ ...context, ...measurement });
    const info = {
      key: identity.key,
      label: identity.label,
      previewSrc: img.currentSrc || img.src,
      mode,
      theme,
      isInline,
      override,
      hashHint,
      invertEffective,
      ...measurement,
      effective
    };
    if (onReady && measurement.analysisStatus === "pending") {
      const listeners = this.inspections.get(img) ?? /* @__PURE__ */ new Set();
      this.inspections.set(img, listeners);
      listeners.add(onReady);
      info.cancelPending = () => {
        listeners.delete(onReady);
        if (!listeners.size && this.inspections.get(img) === listeners) this.inspections.delete(img);
      };
    }
    return info;
  }
  notifyInspection(img) {
    const listeners = this.inspections.get(img);
    if (!listeners) return;
    const info = this.inspectImage(img);
    if (info?.analysisStatus === "pending") return;
    this.inspections.delete(img);
    if (info) for (const listener of listeners) listener(info);
  }
  update(img) {
    const context = this.imageContext(img);
    let effective = NONE;
    if (context?.moduleEnabled) {
      const { override, hashHint, settings, theme, invertEffective } = context;
      const detect = !override && settings.enabled && settings[theme].preset !== "off" && (!context.isInline || settings.inlineEnabled) && !isImageHashHintActive(hashHint, theme, invertEffective);
      effective = resolveEffectiveImageBackground(detect ? { ...context, ...this.analyze(img, context.identity.file) } : { ...context, analysisStatus: "pending" });
    }
    const state = effective.state === "none" || !effective.color ? null : effective.state;
    const inline = state && context?.isInline ? "" : null;
    if (img.getAttribute(ATTRIBUTE) === state && img.style.getPropertyValue(COLOR) === (effective.color ?? "") && img.getAttribute(INLINE_ATTRIBUTE) === inline) return;
    if (inline === null) img.removeAttribute(INLINE_ATTRIBUTE);
    else img.setAttribute(INLINE_ATTRIBUTE, inline);
    if (state && effective.color) {
      img.setAttribute(ATTRIBUTE, state);
      img.style.setProperty(COLOR, effective.color);
    } else {
      img.removeAttribute(ATTRIBUTE);
      img.style.removeProperty(COLOR);
    }
    const doc = img.ownerDocument;
    if (this.requestMeasure && !this.measureFrames.has(doc) && img.closest(EDIT_VIEW) && !img.closest(".lightbox")) {
      const win = doc.defaultView ?? window;
      const id = win.requestAnimationFrame(() => {
        this.measureFrames.delete(doc);
        this.requestMeasure?.();
      });
      this.measureFrames.set(doc, { win, id });
    }
  }
  start() {
    this.attachDocument(document);
  }
  refresh(doc) {
    if (!doc) {
      for (const attached of this.observers.keys()) this.refresh(attached);
      return;
    }
    for (const img of doc.querySelectorAll("img")) this.update(img);
  }
  scheduleLightboxUpdate(doc, img) {
    const pending = this.lightboxFrames.get(doc);
    if (pending) {
      pending.images.add(img);
      return;
    }
    const win = doc.defaultView;
    if (!win?.requestAnimationFrame) return;
    const images = /* @__PURE__ */ new Set([img]);
    const id = win.requestAnimationFrame(() => {
      this.lightboxFrames.delete(doc);
      for (const image of images) {
        if (image.isConnected && image.ownerDocument === doc && this.isEligibleLightboxImage(image)) this.update(image);
      }
    });
    this.lightboxFrames.set(doc, { win, id, images });
  }
  attachDocument(doc) {
    if (this.observers.has(doc)) return;
    let theme = themeOf(doc);
    const observer = new MutationObserver((records) => {
      const currentTheme = themeOf(doc);
      const themeChanged = theme !== currentTheme;
      if (themeChanged) {
        theme = currentTheme;
        this.refresh(doc);
      }
      const images = /* @__PURE__ */ new Set();
      const collect = (node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const element = node;
        if (element.tagName === "IMG") images.add(element);
        else for (const img of element.querySelectorAll("img")) images.add(img);
      };
      for (const record of records) {
        const target = record.type === "characterData" ? record.target.parentElement : record.target;
        if (!target) continue;
        if (record.attributeName && IMAGE_LAYOUT_ATTRIBUTES.includes(record.attributeName) || target.matches("img, .internal-embed, .image-embed, .image-wrapper") || target.closest(".lightbox") || record.attributeName === "class" && (noteScopeChanged(target, record.oldValue) || dataviewScopeChanged(target, record.oldValue)) || record.type !== "attributes" && target.matches("p, li, td, th, .table-cell-wrapper")) collect(target);
        for (const node of record.addedNodes) collect(node);
      }
      for (const img of images) {
        if (!img.isConnected) continue;
        if (!themeChanged) this.update(img);
        if (img.closest(".lightbox")) this.scheduleLightboxUpdate(doc, img);
      }
    });
    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeOldValue: true,
      attributeFilter: ["src", "class", ...IMAGE_LAYOUT_ATTRIBUTES]
    });
    this.observers.set(doc, observer);
    doc.addEventListener("load", this.onLoad, true);
    this.refresh(doc);
  }
  cancelMeasure(doc) {
    if (doc) {
      const frame = this.measureFrames.get(doc);
      if (!frame) return;
      frame.win.cancelAnimationFrame(frame.id);
      this.measureFrames.delete(doc);
      return;
    }
    for (const frame of this.measureFrames.values()) frame.win.cancelAnimationFrame(frame.id);
    this.measureFrames.clear();
  }
  cancelLightboxFrames(doc) {
    if (doc) {
      const frame = this.lightboxFrames.get(doc);
      if (!frame) return;
      frame.win.cancelAnimationFrame(frame.id);
      this.lightboxFrames.delete(doc);
      return;
    }
    for (const frame of this.lightboxFrames.values()) frame.win.cancelAnimationFrame(frame.id);
    this.lightboxFrames.clear();
  }
  detachDocument(doc) {
    for (const img of this.inspections.keys()) {
      if (img.ownerDocument === doc) this.inspections.delete(img);
    }
    for (const task of this.pending.values()) {
      for (const img of task.images) {
        if (img.ownerDocument === doc) task.images.delete(img);
      }
      if (!task.images.size) {
        this.queue.delete(task);
        this.pending.delete(task.key);
      }
    }
    this.cancelMeasure(doc);
    this.cancelLightboxFrames(doc);
    this.observers.get(doc)?.disconnect();
    this.observers.delete(doc);
    doc.removeEventListener("load", this.onLoad, true);
    for (const img of doc.querySelectorAll(`img[${ATTRIBUTE}]`)) {
      img.removeAttribute(ATTRIBUTE);
      img.removeAttribute(INLINE_ATTRIBUTE);
      img.style.removeProperty(COLOR);
    }
    for (const img of doc.querySelectorAll(`img[${INLINE_ATTRIBUTE}]`)) img.removeAttribute(INLINE_ATTRIBUTE);
  }
  stop() {
    this.generation++;
    this.queue.clear();
    for (const task of this.pending.values()) task.images.clear();
    this.pending.clear();
    this.inspections.clear();
    this.activeDecodes = 0;
    for (const doc of this.observers.keys()) this.detachDocument(doc);
    this.cancelMeasure();
    this.cancelLightboxFrames();
    this.cache.clear();
  }
};

// src/image-background-overrides.ts
var SOURCE_ORDER = { vault: 0, url: 1, data: 2, other: 3 };
function classifyImageOverrideSource(key) {
  if (key.startsWith("vault:")) return "vault";
  if (key.startsWith("url:")) return "url";
  if (key.startsWith("data:")) return "data";
  return "other";
}
function formatImageOverrideLabel(key) {
  return key.replace(/^(?:vault|url|vault-link|local):/, "");
}
function estimateImageBackgroundOverridesBytes(overrides) {
  const json = JSON.stringify(compactImageBackgroundOverrides(overrides));
  if (json === "{}") return 0;
  return typeof TextEncoder === "undefined" ? new Blob([json]).size : new TextEncoder().encode(json).byteLength;
}
function getImageBackgroundOverridesStats(overrides) {
  const bySource = { vault: 0, url: 0, data: 0, other: 0 };
  const keys = Object.keys(overrides);
  for (const key of keys) bySource[classifyImageOverrideSource(key)]++;
  return { total: keys.length, bySource, estimatedBytes: estimateImageBackgroundOverridesBytes(overrides) };
}
function compareEntries(a, b) {
  return SOURCE_ORDER[a.source] - SOURCE_ORDER[b.source] || a.label.localeCompare(b.label) || a.key.localeCompare(b.key);
}
function listImageBackgroundOverrides(overrides, source) {
  const entries = [];
  for (const key of Object.keys(overrides)) {
    const kind = classifyImageOverrideSource(key);
    if (source && kind !== source) continue;
    entries.push({ key, source: kind, label: formatImageOverrideLabel(key), override: overrides[key] });
  }
  return entries.sort(compareEntries);
}
function findMissingVaultOverrides(overrides, hasVaultFile) {
  const missing = [];
  for (const key of Object.keys(overrides)) {
    if (!key.startsWith("vault:")) continue;
    const path = key.slice("vault:".length);
    if (!hasVaultFile(path)) missing.push({ key, source: "vault", label: path, override: overrides[key] });
  }
  return missing.sort(compareEntries);
}

// src/image-context-menu.ts
var import_obsidian3 = require("obsidian");

// src/i18n/index.ts
var import_obsidian = require("obsidian");

// src/i18n/en.ts
var en = {
  "actions.back": "Back",
  "language.name": "Language",
  "language.description": "Choose the plugin's language. Changes apply immediately.",
  "language.auto": "Follow Obsidian",
  "mode.edit": "Editing view",
  "mode.read": "Reading view",
  "tabs.body": "Body & lists",
  "tabs.bodyDesc": "Line height, blank lines, and list spacing in the main body.",
  "tabs.headings": "Headings H1\u2013H6",
  "tabs.headingsDesc": "Line height and vertical spacing for each heading level in the main body.",
  "tabs.headingDecoration": "Heading decorations",
  "tabs.headingDecorationDesc": "Position, size, and offset of heading decorations provided by the theme. Shares the Headings module switch.",
  "tabs.calloutDesc": "Appearance, title bar, body, and inner elements of Callout cards.",
  "context.blockquote": "Blockquote",
  "tabs.blockquoteDesc": "Body text, embedded content, tables, and headings inside blockquotes.",
  "tabs.image": "Embedded content",
  "tabs.imageDesc": "Unified sizing, corner radius, spacing, and scope switches for images, videos, audio, and standalone web embeds.",
  "tabs.mermaid": "Mermaid diagrams",
  "tabs.mermaidDesc": "Responsive width rules for portrait and landscape Mermaid diagrams.",
  "tabs.table": "Body tables",
  "tabs.tableDesc": "Cell padding, borders, corner radius, and margins of body tables.",
  "tabs.codeBlock": "Code blocks",
  "tabs.codeBlockDesc": "Code block line height and vertical spacing for each view.",
  "tabs.headingGap": "After headings",
  "tabs.headingGapDesc": "Spacing adjustments for text, lists, code blocks, and other elements after headings.",
  "actions.manage": "Manage settings",
  "actions.manageDesc": "Import, export, or reset settings for both views.",
  "updateNotes.name": "Changelog",
  "updateNotes.description": "See improvements and fixes in the current version.",
  "updateNotes.open": "View changelog",
  "updateNotes.updatedTitle": "You've updated Refined Layout!",
  "updateNotes.updatedDescription": "Please review the improvements and fixes in the current version.",
  "updateNotes.welcomeTitle": "Welcome to Refined Layout!",
  "updateNotes.welcomeDescription": "See improvements and fixes in the current version.",
  "actions.export": "Export settings",
  "actions.exportDesc": "View and copy your layout settings as JSON, with an option to include custom per-image backgrounds.",
  "actions.import": "Import settings",
  "actions.importDesc": "Paste exported JSON settings or load a JSON file to replace the current settings.",
  "actions.resetAll": "Reset settings",
  "actions.resetAllDesc": "Restore defaults for both views, all module switches, and clear all custom per-image backgrounds (keeps your language choice).",
  "actions.cancel": "Cancel",
  "actions.close": "Close",
  "exportModal.title": "Export settings",
  "exportModal.description": "Copy the JSON below to share your layout settings, or include custom per-image backgrounds for a full backup.",
  "exportModal.includeOverrides": "Include custom per-image backgrounds",
  "exportModal.includeOverridesDescOff": "Off by default to keep local image paths and external URLs out of shared presets.",
  "exportModal.includeOverridesDescOn": "Includes {count} saved image override(s) ({size}), including vault paths and external URLs. Recommended for personal backups.",
  "exportModal.includeOverridesDescOnEmpty": "0 saved image overrides. Importing this backup will explicitly clear per-image backgrounds on the target vault.",
  "exportModal.copy": "Copy to clipboard",
  "exportModal.copied": "Copied",
  "importModal.title": "Import settings",
  "importModal.description": "Paste exported JSON below, or load a JSON file. Layout-only imports keep your current custom per-image backgrounds; full backups replace them.",
  "importModal.placeholder": "Paste JSON settings here...",
  "importModal.fromFile": "Import from JSON file",
  "importModal.confirm": "Import",
  "importModal.error": "Import failed: {detail}.",
  "resetAll.title": "Reset all settings?",
  "resetAll.description": "This will restore defaults for both views and all module switches, and clear all custom per-image backgrounds, replacing your current layout adjustments. Your interface language choice will be kept.",
  "aria.mode": "Settings view",
  "aria.groups": "Setting groups",
  "aria.scrollLeft": "Scroll tabs left",
  "aria.scrollRight": "Scroll tabs right",
  "search.fieldWithMode": "{name} ({mode})",
  "actions.resetSection": "Reset this section",
  "aria.headingLevel": "Heading level",
  "short.headings": "H1\u2013H6",
  "short.decorationLevels": "H1\u2013H6 sizes",
  "short.calloutAppearance": "Card & margins",
  "short.calloutTitle": "Title bar",
  "short.calloutSpecialTitle": "Special titles",
  "short.calloutBody": "Body & lists",
  "short.calloutHr": "Divider",
  "short.calloutEmbeds": "Embeds",
  "short.calloutMermaid": "Mermaid",
  "short.calloutTable": "Tables",
  "short.imageSize": "Size & look",
  "body.group": "Body typography",
  "body.lineHeight": "Body line height",
  "body.lineHeightDesc": "Line height of regular body text.",
  "body.emptyLine": "Blank line height",
  "body.emptyLineDesc": "Height of blank lines in the CodeMirror source view.",
  "body.paragraphSpacing": "Paragraph spacing",
  "body.paragraphSpacingDesc": "Vertical spacing between regular paragraphs in reading view.",
  "list.group": "List spacing",
  "list.groupDesc": "Item spacing controls gaps between items. List spacing controls the space above the first and below the last item, separating the list from surrounding content. At these outer edges, only list spacing applies; item spacing is not added.",
  "list.itemTop": "Space above list items",
  "list.itemBottom": "Space below list items",
  "list.blockTop": "Space above the list",
  "list.blockBottom": "Space below the list",
  "body.listItemTopDesc": "Space between each body list item and the previous item.",
  "body.listItemBottomDesc": "Space between each body list item and the next item.",
  "body.listBlockTopDesc": "Space between the first body list item and the preceding content.",
  "body.listBlockBottomDesc": "Space between the last body list item and the following content.",
  "headings.firstLine": "First document line",
  "headings.firstTop": "First-line heading top adjustment",
  "headings.firstTopDesc": "Fine adjustment above a heading on the first document line.",
  "headings.group": "Heading typography & spacing",
  "headings.lineHeight": "{level} line height",
  "headings.top": "Space above {level}",
  "headings.bottom": "Space below {level}",
  "headings.lineHeightDesc": "Line height of heading text.",
  "headings.topDesc": "Space above the heading.",
  "headings.bottomDesc": "Space below the heading.",
  "decoration.group": "Position & appearance",
  "decoration.groupDesc": "Adjust heading decoration lines supplied by the theme's ::before pseudo-element. No decoration is added if the theme does not provide one.",
  "decoration.left": "Horizontal offset",
  "decoration.leftDesc": "Horizontal offset of the pseudo-element relative to the heading text.",
  "decoration.width": "Width",
  "decoration.widthDesc": "Width of the pseudo-element decoration line.",
  "decoration.radius": "Corner radius",
  "decoration.radiusDesc": "Corner radius of the pseudo-element decoration line.",
  "decoration.right": "Right spacing",
  "decoration.rightDesc": "Space between the right edge of the pseudo-element and the heading text.",
  "decoration.firstOffset": "First-line decoration adjustment",
  "decoration.firstOffsetDesc": "Additional offset only when the first document line is a heading. Positive values move down; negative values move up.",
  "decoration.levels": "Decoration height & vertical adjustment",
  "decoration.height": "{level} height",
  "decoration.offset": "{level} vertical adjustment",
  "decoration.heightDesc": "Height of the pseudo-element.",
  "decoration.offsetDesc": "Fine adjustment from vertical centering on the first line. Positive values move down; negative values move up.",
  "callout.appearance": "Card appearance & margins",
  "callout.radius": "Card corner radius",
  "callout.radiusDesc": "Corner radius of Callout cards.",
  "callout.marginTop": "Card top margin",
  "callout.marginTopDesc": "Space between the Callout and the preceding content.",
  "callout.marginBottom": "Card bottom margin",
  "callout.marginBottomDesc": "Space between the Callout and the following content.",
  "callout.nestedMarginTop": "Nested card top margin",
  "callout.nestedMarginTopDesc": "Space above a Callout nested inside another Callout. Does not override heading-to-content spacing.",
  "callout.nestedMarginBottom": "Nested card bottom margin",
  "callout.nestedMarginBottomDesc": "Space below a Callout nested inside another Callout.",
  "callout.padding": "Card padding",
  "callout.paddingTop": "Card top padding",
  "callout.paddingTopDesc": "Padding at the top of the Callout card.",
  "callout.paddingBottom": "Card bottom padding",
  "callout.paddingBottomDesc": "Padding at the bottom of the Callout card.",
  "callout.paddingLeft": "Card left padding",
  "callout.paddingLeftDesc": "Padding on the left of the Callout card.",
  "callout.paddingRight": "Card right padding",
  "callout.paddingRightDesc": "Padding on the right of the Callout card.",
  "callout.stripContentIndent": "Remove content left indent",
  "callout.stripContentIndentDesc": "Resets the left padding and margin of the Callout content container (.callout-content) to 0 to strip extra indentation added by Obsidian or themes, without affecting card padding or vertical spacing.",
  "callout.title": "Title bar typography & padding",
  "callout.titleLineHeight": "Title line height",
  "callout.titleLineHeightDesc": "Line height of the title bar text.",
  "callout.titleTop": "Title top padding",
  "callout.titleTopDesc": "Padding at the top of the title bar.",
  "callout.titleBottom": "Title bottom padding",
  "callout.titleBottomDesc": "Padding below the title bar. Conflicting space is suppressed automatically for title-only or collapsed cards, or when a heading follows.",
  "callout.titleLeft": "Title left padding",
  "callout.titleLeftDesc": "Padding on the left of the title bar.",
  "callout.titleRight": "Title right padding",
  "callout.titleRightDesc": "Padding on the right of the title bar.",
  "callout.specialTitle": "Title padding in special states",
  "callout.titleOnlyTop": "Title-only top padding",
  "callout.titleOnlyTopDesc": "Top padding when the Callout contains only a title.",
  "callout.titleOnlyBottom": "Title-only bottom padding",
  "callout.titleOnlyBottomDesc": "Bottom padding for title-only Callouts, independent of the card bottom padding used for Callouts with content.",
  "callout.collapsedTop": "Collapsed top padding",
  "callout.collapsedTopDesc": "Top padding of collapsed Callouts.",
  "callout.collapsedBottom": "Collapsed bottom padding",
  "callout.collapsedBottomDesc": "Bottom padding of collapsed Callouts.",
  "context.bodyGroup": "Inner body & lists",
  "context.lineHeight": "Inner body line height",
  "callout.lineHeightDesc": "Body line height inside Callouts, independent of regular body text.",
  "context.paragraphSpacing": "Inner paragraph spacing",
  "callout.paragraphSpacingDesc": "Paragraph spacing inside Callouts.",
  "callout.listItemTopDesc": "Space between each Callout list item and the previous item.",
  "callout.listItemBottomDesc": "Space between each Callout list item and the next item.",
  "callout.listBlockTopDesc": "Space between the first Callout list item and the preceding content.",
  "callout.listBlockBottomDesc": "Space between the last Callout list item and the following content.",
  "callout.lastList": "Space below a final list",
  "callout.lastListDesc": "Override the space below the list when it is the last element in a Callout.",
  "callout.hr": "Callout horizontal rules",
  "callout.hrMarginTop": "Horizontal rule top spacing",
  "callout.hrMarginTopDesc": "Space above horizontal rules inside Callouts.",
  "callout.hrMarginBottom": "Horizontal rule bottom spacing",
  "callout.hrMarginBottomDesc": "Space below horizontal rules inside Callouts.",
  "callout.image": "Callout embedded content",
  "callout.embedMarginTop": "Inner top spacing",
  "callout.embedMarginTopDesc": "Space above images or enabled embed cards inside Callouts. Does not override heading-to-content spacing.",
  "callout.embedMarginBottom": "Inner bottom spacing",
  "callout.embedMarginBottomDesc": "Space below images or enabled embed cards inside Callouts.",
  "callout.lastEmbed": "Last embedded content bottom spacing",
  "callout.lastEmbedDesc": "Overrides inner bottom spacing when an image or enabled embed card is the last element in a Callout.",
  "callout.mermaid": "Callout Mermaid diagrams",
  "callout.mermaidMarginTop": "Inner top spacing",
  "callout.mermaidMarginTopDesc": "Space above Mermaid diagrams inside Callouts. Preserves title bar spacing when the diagram is the first element.",
  "callout.mermaidMarginBottom": "Inner bottom spacing",
  "callout.mermaidMarginBottomDesc": "Space below Mermaid diagrams inside Callouts.",
  "callout.lastMermaid": "Last Mermaid diagram bottom spacing",
  "callout.lastMermaidDesc": "Overrides inner bottom spacing when a Mermaid diagram is the last element in a Callout.",
  "callout.table": "Callout tables",
  "callout.lastTable": "Last table bottom spacing",
  "callout.lastTableDesc": "Overrides table bottom spacing when a table is the last element in a Callout.",
  "blockquote.lineHeightDesc": "Body line height inside blockquotes, independent of regular body text.",
  "blockquote.paragraphSpacingDesc": "Paragraph spacing inside blockquotes.",
  "blockquote.listItemTopDesc": "Space between each blockquote list item and the previous item.",
  "blockquote.listItemBottomDesc": "Space between each blockquote list item and the next item.",
  "blockquote.listBlockTopDesc": "Space between the first blockquote list item and the preceding content.",
  "blockquote.listBlockBottomDesc": "Space between the last blockquote list item and the following content.",
  "blockquote.image": "Blockquote embedded content",
  "blockquote.embedMarginTopDesc": "Space above images or enabled embed cards inside blockquotes. Does not override heading-to-content spacing.",
  "blockquote.embedMarginBottomDesc": "Space below images or enabled embed cards inside blockquotes.",
  "blockquote.table": "Blockquote tables",
  "context.headings": "Headings inside {context} (H1\u2013H6)",
  "context.headingLineHeightDesc": "Line height of inner headings.",
  "context.headingTopDesc": "Space above inner headings.",
  "context.headingBottomDesc": "Space below inner headings.",
  "image.group": "Body embedded content",
  "image.marginTop": "Top spacing",
  "image.marginBottom": "Bottom spacing",
  "image.marginTopEditDesc": "Space above embedded content. Source blank lines are controlled by Body \u2192 Blank line height.",
  "image.marginBottomEditDesc": "Space below embedded content. Source blank lines are controlled by Body \u2192 Blank line height.",
  "image.marginTopReadDesc": "Top margin of body embedded content, replacing regular paragraph margins.",
  "image.marginBottomReadDesc": "Bottom margin of body embedded content, replacing regular paragraph margins.",
  "image.maxWidth": "Maximum width",
  "image.maxWidthDesc": "Maximum width relative to the content area. Platform width caps, fixed-width players, and narrower standalone embeds are not stretched.",
  "image.radius": "Corner radius",
  "image.radiusDesc": "Corner radius for images and embed cards. Respects inline card radii (such as Spotify) and native audio bars; set to 0 to leave unrounded cards untouched.",
  "embeds.group": "Embed switches",
  "embeds.groupDesc": "Toggle layout behavior for line-break images, audio/video media, and other standalone web embeds across body, Callouts, blockquotes, and heading gaps.",
  "embeds.media": "Video, audio & local media",
  "embeds.mediaDesc": "Style local audio/video, external videos, and supported video, music, and podcast embeds. Does not affect images.",
  "embeds.generic": "Other standalone embeds",
  "embeds.genericDesc": "Style other standalone web iframes (maps, calendars, posts, documents) with centering, maximum width cap, corner radius, and spacing.",
  "embeds.lineBreakImages": "Standalone layout for line-break images",
  "embeds.lineBreakImagesDesc": "Apply standalone image alignment, radius, and width limits to single images placed on their own line right after text without a blank line (across body, Callouts, and blockquotes). When strict line breaks are enabled, Obsidian's native inline flow is respected.",
  "imageBg.group": "Transparent image background",
  "imageBg.groupDesc": "Detect transparent images (including embedded SVG files) and add a backdrop when foreground details blend into the theme background.",
  "imageBg.enabled": "Automatic transparent image backdrop",
  "imageBg.enabledDesc": "Inspect loaded images in the note body and Callouts for transparency and contrast, adding a backdrop only when needed.",
  "imageBg.inlineEnabled": "Automatic backdrop for inline images",
  "imageBg.inlineEnabledDesc": "Also detect and apply automatic backdrops (without extra frame padding) to transparent images mixed with text or placed side by side on one line. Per-image overrides remain available from the context menu.",
  "imageBg.dark": "Dark mode background",
  "imageBg.darkDesc": "Background applied to transparent images containing dark text or details in dark mode.",
  "imageBg.light": "Light mode background",
  "imageBg.lightDesc": "Background applied to transparent images containing light text or details in light mode.",
  "imageBg.corsFallback": "CORS-blocked external image fallback",
  "imageBg.corsFallbackDesc": "Fallback background when an external image cannot be inspected due to cross-origin restrictions (excluding opaque formats like JPG and BMP).",
  "imageBg.presetOff": "Off",
  "imageBg.presetNeutralGray": "Neutral light gray",
  "imageBg.presetCustom": "Custom color",
  "imageBg.presetAuto": "Follow automatic detection",
  "imageBg.contextMenu": "Set image background",
  "imageBg.modalTitle": "Set image background",
  "imageBg.modalMode": "Background mode",
  "imageBg.modalModeDesc": "Choose an explicit background for this image or return to automatic detection.",
  "imageBg.modalColor": "Custom color",
  "imageBg.modalColorDesc": "Pick a color or enter a 6-digit hex value.",
  "imageBg.modalSwatches": "Quick swatches",
  "imageBg.modalPreview": "Preview",
  "imageBg.statusAutoDetected": "Current: Automatic backdrop applied",
  "imageBg.statusAutoNone": "Current: No automatic backdrop needed",
  "imageBg.statusPending": "Current: Waiting for the image to finish loading",
  "imageBg.statusDisabled": "Current: Automatic backdrop is disabled for this view or theme",
  "imageBg.statusInlineDisabled": "Current: Automatic backdrop is off for inline images (per-image override is still available)",
  "imageBg.statusCors": "Current: Cross-origin image (using fallback setting)",
  "imageBg.statusCorsOff": "Current: Cross-origin image (fallback is off)",
  "imageBg.statusCorsOpaque": "Current: Cross-origin image (opaque format; fallback skipped)",
  "imageBg.statusOverride": "Current: Custom per-image override active",
  "imageBg.statusHashHint": "Current: Link tag hint active (#no-bg / #light-bg)",
  "imageBg.statusInvert": "Current: Native dark-mode inversion (#invert) active; automatic backdrop skipped",
  "imageOverrides.name": "Manage transparent image backgrounds",
  "imageOverrides.description": "When you choose a background option other than \u201CFollow automatic detection\u201D for transparent images, the plugin saves those color records. You can manage them here.",
  "imageOverrides.summaryEmpty": "No custom per-image backgrounds saved yet. Right-click an image in a note to set one.",
  "imageOverrides.manage": "Manage",
  "imageOverrides.modalTitle": "Manage transparent image backgrounds",
  "imageOverrides.totalCount": "{count} saved",
  "imageOverrides.estimatedSize": "Approx. {size}",
  "imageOverrides.filterAll": "All",
  "imageOverrides.sourceVault": "Vault",
  "imageOverrides.sourceUrl": "External URL",
  "imageOverrides.sourceData": "Embedded data",
  "imageOverrides.sourceOther": "Other",
  "imageOverrides.filterMissing": "Missing",
  "imageOverrides.checkMissing": "Check file integrity",
  "imageOverrides.checkMissingTooltip": "Check whether recorded local image files still exist in this vault (does not check external web images).",
  "imageOverrides.checkNoneMissing": "All saved vault image files currently exist on this device.",
  "imageOverrides.checkFoundMissing": "{count} vault image file(s) were not found on this device. If you sync across devices, make sure attachments have finished syncing before removing them.",
  "imageOverrides.cleanMissing": "Remove missing ({count})",
  "imageOverrides.missingBadge": "Missing",
  "imageOverrides.removeItem": "Remove override and follow automatic detection",
  "imageOverrides.showMore": "Show more ({remaining} remaining)",
  "imageOverrides.emptyList": "No records in this view.",
  "imageOverrides.clearSource": "Clear {source} ({count})",
  "imageOverrides.clearAll": "Clear all",
  "imageOverrides.clearAllTitle": "Clear all custom per-image backgrounds?",
  "imageOverrides.clearAllDesc": "This will remove all {count} saved per-image background override(s). Your layout settings and language choice will not be affected.",
  "imageOverrides.clearSourceTitle": "Clear {source} overrides?",
  "imageOverrides.clearSourceDesc": "This will remove {count} saved override(s) from {source}. Other records and your layout settings will be kept.",
  "imageOverrides.noticeCleared": "Refined Layout: Removed {count} custom per-image background(s).",
  "imageOverrides.noticeCleanedWithSkipped": "Refined Layout: Removed {removed} missing record(s); kept {skipped} file(s) that now exist on this device.",
  "actions.save": "Save",
  "mermaid.group": "Responsive diagram widths",
  "mermaid.groupDesc": "Classify portrait and regular/landscape diagrams using the original diagram aspect ratio (viewBox on legacy Mermaid, or original width/height attributes on Obsidian 1.15+).",
  "mermaid.portraitWidth": "Portrait maximum width",
  "mermaid.portraitWidthDesc": "Center portrait diagrams at their original size without enlarging them. Scale down proportionally only when they exceed this percentage of the body width.",
  "mermaid.portraitRatio": "Portrait aspect ratio threshold",
  "mermaid.portraitRatioDesc": "Original SVG width divided by height. Ratios at or below this value are treated as portrait.",
  "mermaid.landscapeWidth": "Landscape minimum width",
  "mermaid.landscapeWidthDesc": "Minimum width for regular or landscape Mermaid diagrams. Allow horizontal scrolling when space is insufficient.",
  "mermaid.landscapeWidthDisabledNotice": "Obsidian 1.15+ natively supports responsive Mermaid diagrams with zoom and pan, so a minimum landscape width is no longer needed and \u201CLandscape minimum width\u201D is disabled in this version.",
  "table.group": "Body table typography & appearance",
  "table.fontSize": "Font size",
  "table.fontSizeDesc": "Size of text in table headers and cells.",
  "table.lineHeight": "Text line height",
  "table.lineHeightDesc": "Line height of header and cell text, as a multiple of the font size.",
  "table.emptyLine": "Blank line height",
  "table.emptyLineDesc": "Height of each blank line inside a cell, controlling the space between paragraphs.",
  "table.cellPadding": "Cell padding",
  "table.cellPaddingDesc": "Padding inside table cells.",
  "table.innerBorder": "Inner border width",
  "table.innerBorderDesc": "Width of borders inside the table.",
  "table.outerBorder": "Outer border width",
  "table.outerBorderDesc": "Width of the table's outer border.",
  "table.radius": "Table corner radius",
  "table.radiusDesc": "Corner radius of the whole table.",
  "table.top": "Space above tables",
  "table.topDesc": "Space between a table and the preceding content.",
  "table.bottom": "Space below tables",
  "table.bottomDesc": "Space between a table and the following content.",
  "code.group": "Code block typography & spacing",
  "code.lineHeight": "Code line height",
  "code.lineHeightDesc": "Line height inside code blocks.",
  "code.emptyLine": "Inner blank line spacing",
  "code.emptyLineDesc": "Blank line spacing inside code blocks in editing view.",
  "code.top": "Space above code blocks",
  "code.topDesc": "Space above code blocks in reading view.",
  "code.bottom": "Space below code blocks",
  "code.bottomDesc": "Space below code blocks in reading view.",
  "context.body": "Body",
  "context.quote": "Blockquote",
  "gap.group": "Spacing after headings: {context}",
  "gap.emptyLine": "Blank line height after headings",
  "gap.emptyLineDesc": "Height of a blank line between a heading and a non-heading element.",
  "gap.paragraph": "Following paragraph spacing",
  "gap.paragraphDesc": "Top spacing adjustment for body text immediately after a heading, with no blank line.",
  "gap.list": "Following list spacing",
  "gap.listDesc": "Top spacing adjustment for a list immediately after a body heading.",
  "gap.quote": "Following blockquote spacing",
  "gap.quoteDesc": "Top spacing adjustment for a blockquote immediately after a body heading.",
  "gap.code": "Following code block spacing",
  "gap.codeDesc": "Top spacing adjustment for a code block immediately after a body heading.",
  "gap.table": "Following table spacing",
  "gap.tableDesc": "Top spacing adjustment for a table immediately after a body heading.",
  "gap.image": "Following image spacing",
  "gap.imageDesc": "Top spacing adjustment for an image immediately after a body heading.",
  "gap.video": "Following media card spacing",
  "gap.videoDesc": "Top spacing adjustment for a video, audio, or enabled embed card immediately after a body heading.",
  "gap.callout": "Following Callout spacing",
  "gap.calloutDesc": "Top spacing adjustment for a Callout immediately after a body heading.",
  "gap.contextEmptyLine": "Height of blank lines after headings in {context}.",
  "gap.contextParagraph": "Spacing for body text immediately after a heading in {context}.",
  "gap.contextList": "Spacing for a list immediately after a heading in {context}.",
  "gap.contextQuote": "Spacing for a blockquote immediately after a heading in {context}.",
  "gap.contextCode": "Spacing for a code block immediately after a heading in {context}.",
  "gap.contextTable": "Spacing for a table immediately after a heading in {context}.",
  "gap.contextImage": "Spacing for an image immediately after a heading in {context}.",
  "gap.contextVideo": "Spacing for a media card immediately after a heading in {context}.",
  "gap.contextCallout": "Spacing for a Callout immediately after a heading in {context}.",
  "unit.ratio": "\xD7",
  "notice.copied": "Refined Layout: Settings copied to clipboard.",
  "notice.copyFailed": "Refined Layout: Could not copy automatically. Please select and copy the text manually.",
  "notice.imported": "Refined Layout: Settings imported.",
  "notice.resetAll": "Refined Layout: Settings for both views have been reset.",
  "error.emptyInput": "No settings JSON was provided",
  "error.readFailed": "Could not read the selected settings file",
  "error.invalidJson": "The input is not valid JSON",
  "error.invalidRoot": "The settings JSON must contain an object at its root",
  "error.unsupportedVersion": "The settings schemaVersion must be 1, 2, or 3",
  "error.invalidImageBackgroundOverrides": "Custom per-image backgrounds must be a JSON object",
  "error.invalidConfig": "The settings format is invalid"
};

// src/i18n/zh-CN.ts
var translations = {
  "actions.back": "\u8FD4\u56DE",
  "language.name": "\u754C\u9762\u8BED\u8A00",
  "language.description": "\u9009\u62E9\u63D2\u4EF6\u7684\u663E\u793A\u8BED\u8A00\uFF0C\u5207\u6362\u540E\u7ACB\u5373\u751F\u6548\u3002",
  "language.auto": "\u8DDF\u968F Obsidian",
  "mode.edit": "\u7F16\u8F91\u6A21\u5F0F",
  "mode.read": "\u9605\u8BFB\u6A21\u5F0F",
  "tabs.body": "\u6B63\u6587\u4E0E\u5217\u8868",
  "tabs.bodyDesc": "\u666E\u901A\u6B63\u6587\u3001\u7A7A\u884C\u548C\u5217\u8868\u95F4\u8DDD\u8BBE\u7F6E\u3002",
  "tabs.headings": "\u6B63\u6587\u6807\u9898 H1\u2013H6",
  "tabs.headingsDesc": "\u6B63\u6587\u6807\u9898\u5404\u7EA7\u522B\u7684\u884C\u9AD8\u548C\u4E0A\u4E0B\u8FB9\u8DDD\u3002",
  "tabs.headingDecoration": "\u6807\u9898\u4F2A\u5143\u7D20",
  "tabs.headingDecorationDesc": "\u4E3B\u9898\u6807\u9898\u88C5\u9970\u7EBF\u7684\u4F4D\u7F6E\u3001\u5C3A\u5BF8\u548C\u504F\u79FB\u3002\u4E0E\u300C\u6B63\u6587\u6807\u9898 H1\u2013H6\u300D\u5171\u7528\u540C\u4E00\u4E2A\u6A21\u5757\u5F00\u5173\u3002",
  "tabs.calloutDesc": "Callout \u5361\u7247\u5916\u89C2\u3001\u6807\u9898\u680F\u3001\u6B63\u6587\u53CA\u5185\u90E8\u5143\u7D20\u6392\u7248\u3002",
  "context.blockquote": "\u5F15\u7528\u5757",
  "tabs.blockquoteDesc": "\u5F15\u7528\u5757\u5185\u90E8\u6B63\u6587\u3001\u5D4C\u5165\u5F0F\u5185\u5BB9\u3001\u8868\u683C\u548C\u5404\u7EA7\u6807\u9898\u6392\u7248\u3002",
  "tabs.image": "\u5D4C\u5165\u5F0F\u5185\u5BB9",
  "tabs.imageDesc": "\u7EDF\u4E00\u8BBE\u7F6E\u6B63\u6587\u56FE\u7247\u3001\u89C6\u9891\u3001\u97F3\u4E50\u4E0E\u72EC\u7ACB\u7F51\u9875\u5D4C\u5165\u7684\u5C3A\u5BF8\u3001\u5706\u89D2\u3001\u95F4\u8DDD\u548C\u542F\u7528\u5F00\u5173\u3002",
  "tabs.mermaid": "Mermaid \u56FE\u8868",
  "tabs.mermaidDesc": "\u7EB5\u5411\u4E0E\u6A2A\u5411 Mermaid \u56FE\u8868\u7684\u81EA\u9002\u5E94\u5BBD\u5EA6\u89C4\u5219\u3002",
  "tabs.table": "\u6B63\u6587\u8868\u683C",
  "tabs.tableDesc": "\u6B63\u6587\u8868\u683C\u7684\u5355\u5143\u683C\u5185\u8FB9\u8DDD\u3001\u6846\u7EBF\u3001\u5706\u89D2\u548C\u5916\u8FB9\u8DDD\u3002",
  "tabs.codeBlock": "\u4EE3\u7801\u5757",
  "tabs.codeBlockDesc": "\u4EE3\u7801\u5757\u884C\u9AD8\u53CA\u6A21\u5F0F\u76F8\u5173\u7684\u4E0A\u4E0B\u8FB9\u8DDD\u8BBE\u7F6E\u3002",
  "tabs.headingGap": "\u6807\u9898\u540E\u9996\u5143\u7D20",
  "tabs.headingGapDesc": "\u6807\u9898\u540E\u63A5\u6B63\u6587\u3001\u5217\u8868\u3001\u4EE3\u7801\u5757\u7B49\u5143\u7D20\u65F6\u7684\u95F4\u8DDD\u8865\u507F\u3002",
  "actions.manage": "\u914D\u7F6E\u7BA1\u7406",
  "actions.manageDesc": "\u5BFC\u5165\u3001\u5BFC\u51FA\u6216\u91CD\u7F6E\u7F16\u8F91\u548C\u9605\u8BFB\u4E24\u5957\u914D\u7F6E\u3002",
  "updateNotes.name": "\u66F4\u65B0\u65E5\u5FD7",
  "updateNotes.description": "\u67E5\u770B\u5F53\u524D\u7248\u672C\u7684\u6539\u8FDB\u4E0E\u4FEE\u590D\u3002",
  "updateNotes.open": "\u67E5\u770B\u65E5\u5FD7",
  "updateNotes.updatedTitle": "\u60A8\u5DF2\u66F4\u65B0 Refined Layout\uFF01",
  "updateNotes.updatedDescription": "\u8BF7\u67E5\u770B\u5F53\u524D\u7248\u672C\u7684\u6539\u8FDB\u4E0E\u4FEE\u590D\u3002",
  "updateNotes.welcomeTitle": "\u6B22\u8FCE\u4F7F\u7528 Refined Layout\uFF01",
  "updateNotes.welcomeDescription": "\u67E5\u770B\u5F53\u524D\u7248\u672C\u7684\u6539\u8FDB\u4E0E\u4FEE\u590D\u3002",
  "actions.export": "\u5BFC\u51FA\u914D\u7F6E",
  "actions.exportDesc": "\u67E5\u770B\u5E76\u590D\u5236\u5F53\u524D\u6392\u7248\u8BBE\u7F6E\u7684 JSON \u914D\u7F6E\uFF0C\u53EF\u9009\u5305\u542B\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\u3002",
  "actions.import": "\u5BFC\u5165\u914D\u7F6E",
  "actions.importDesc": "\u7C98\u8D34\u5BFC\u51FA\u7684 JSON \u914D\u7F6E\u6216\u4ECE JSON \u6587\u4EF6\u5BFC\u5165\uFF0C\u6210\u529F\u540E\u7ACB\u5373\u66FF\u6362\u5F53\u524D\u914D\u7F6E\u3002",
  "actions.resetAll": "\u91CD\u7F6E\u914D\u7F6E",
  "actions.resetAllDesc": "\u6062\u590D\u7F16\u8F91\u548C\u9605\u8BFB\u4E24\u5957\u8BBE\u7F6E\u3001\u5168\u90E8\u6A21\u5757\u5F00\u5173\uFF0C\u5E76\u6E05\u7A7A\u6240\u6709\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\uFF08\u4FDD\u7559\u754C\u9762\u8BED\u8A00\uFF09\u3002",
  "actions.cancel": "\u53D6\u6D88",
  "actions.close": "\u5173\u95ED",
  "exportModal.title": "\u5BFC\u51FA\u914D\u7F6E",
  "exportModal.description": "\u590D\u5236\u4E0B\u65B9 JSON \u6587\u672C\u5373\u53EF\u5206\u4EAB\u6392\u7248\u914D\u7F6E\uFF1B\u5982\u9700\u4E2A\u4EBA\u5B8C\u6574\u5907\u4EFD\u6216\u8FC1\u79FB\u8BBE\u5907\uFF0C\u53EF\u52FE\u9009\u5305\u542B\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\u3002",
  "exportModal.includeOverrides": "\u5305\u542B\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F",
  "exportModal.includeOverridesDescOff": "\u9ED8\u8BA4\u5173\u95ED\uFF0C\u4EC5\u5BFC\u51FA\u6392\u7248\u53C2\u6570\uFF0C\u4E0D\u9644\u5E26\u672C\u5730\u56FE\u7247\u8DEF\u5F84\u548C\u5916\u94FE\u5730\u5740\uFF0C\u9002\u5408\u5206\u4EAB\u7ED9\u4ED6\u4EBA\u3002",
  "exportModal.includeOverridesDescOn": "\u5DF2\u5305\u542B {count} \u6761\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\uFF08\u7EA6 {size}\uFF09\uFF0C\u542B\u5E93\u5185\u8DEF\u5F84\u4E0E\u5916\u94FE\u5730\u5740\uFF0C\u9002\u5408\u4E2A\u4EBA\u5907\u4EFD\u6216\u8FC1\u79FB\u8BBE\u5907\u3002",
  "exportModal.includeOverridesDescOnEmpty": "\u5F53\u524D\u6709 0 \u6761\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\uFF1B\u5BFC\u51FA\u5185\u5BB9\u4F1A\u663E\u5F0F\u5305\u542B\u7A7A\u5217\u8868\uFF0C\u5BFC\u5165\u540E\u5C06\u6E05\u7A7A\u76EE\u6807\u5E93\u7684\u5355\u56FE\u80CC\u666F\u3002",
  "exportModal.copy": "\u590D\u5236\u5230\u526A\u8D34\u677F",
  "exportModal.copied": "\u5DF2\u590D\u5236",
  "importModal.title": "\u5BFC\u5165\u914D\u7F6E",
  "importModal.description": "\u5728\u4E0B\u65B9\u7C98\u8D34\u5BFC\u51FA\u7684 JSON \u914D\u7F6E\uFF0C\u6216\u4ECE JSON \u6587\u4EF6\u8BFB\u53D6\u3002\u5BFC\u5165\u7EAF\u6392\u7248\u914D\u7F6E\u4F1A\u4FDD\u7559\u5F53\u524D\u5E93\u7684\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\uFF1B\u5BFC\u5165\u5B8C\u6574\u5907\u4EFD\u5219\u4F1A\u4E00\u5E76\u66FF\u6362\u3002",
  "importModal.placeholder": "\u5728\u6B64\u7C98\u8D34 JSON \u914D\u7F6E\u6587\u672C...",
  "importModal.fromFile": "\u4ECE JSON \u6587\u4EF6\u5BFC\u5165",
  "importModal.confirm": "\u5BFC\u5165",
  "importModal.error": "\u5BFC\u5165\u5931\u8D25\uFF1A{detail}\u3002",
  "resetAll.title": "\u91CD\u7F6E\u5168\u90E8\u914D\u7F6E\uFF1F",
  "resetAll.description": "\u8FD9\u4F1A\u5C06\u7F16\u8F91\u548C\u9605\u8BFB\u4E24\u5957\u914D\u7F6E\u53CA\u5168\u90E8\u6A21\u5757\u5F00\u5173\u6062\u590D\u4E3A\u9ED8\u8BA4\u503C\uFF0C\u5E76\u6E05\u7A7A\u6240\u6709\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\uFF0C\u66FF\u6362\u4F60\u5F53\u524D\u7684\u6392\u7248\u8C03\u6574\u3002\u754C\u9762\u8BED\u8A00\u9009\u62E9\u4F1A\u4FDD\u7559\u3002",
  "aria.mode": "\u8BBE\u7F6E\u6A21\u5F0F",
  "aria.groups": "\u8BBE\u7F6E\u5206\u7EC4",
  "aria.scrollLeft": "\u5411\u5DE6\u6EDA\u52A8\u6807\u7B7E",
  "aria.scrollRight": "\u5411\u53F3\u6EDA\u52A8\u6807\u7B7E",
  "search.fieldWithMode": "{name}\uFF08{mode}\uFF09",
  "actions.resetSection": "\u6062\u590D\u672C\u533A\u9ED8\u8BA4\u503C",
  "aria.headingLevel": "\u6807\u9898\u7EA7\u522B",
  "short.headings": "\u5404\u7EA7\u6807\u9898",
  "short.decorationLevels": "\u5404\u7EA7\u9AD8\u5EA6\u4E0E\u8865\u507F",
  "short.calloutAppearance": "\u5916\u89C2\u4E0E\u5916\u8FB9\u8DDD",
  "short.calloutTitle": "\u6807\u9898\u680F",
  "short.calloutSpecialTitle": "\u7279\u6B8A\u6807\u9898",
  "short.calloutBody": "\u6B63\u6587\u4E0E\u5217\u8868",
  "short.calloutHr": "\u5206\u9694\u7EBF",
  "short.calloutEmbeds": "\u5D4C\u5165\u5F0F\u5185\u5BB9",
  "short.calloutMermaid": "Mermaid",
  "short.calloutTable": "\u8868\u683C",
  "short.imageSize": "\u5C3A\u5BF8\u4E0E\u5916\u89C2",
  "body.group": "\u6B63\u6587\u6392\u7248",
  "body.lineHeight": "\u6B63\u6587\u884C\u9AD8",
  "body.lineHeightDesc": "\u666E\u901A\u6B63\u6587\u6587\u672C\u7684\u884C\u9AD8\u3002",
  "body.emptyLine": "\u7A7A\u884C\u9AD8\u5EA6",
  "body.emptyLineDesc": "CodeMirror \u6E90\u7801\u89C6\u56FE\u4E2D\u7A7A\u767D\u884C\u7684\u9AD8\u5EA6\u3002",
  "body.paragraphSpacing": "\u6BB5\u843D\u95F4\u8DDD",
  "body.paragraphSpacingDesc": "\u9605\u8BFB\u89C6\u56FE\u4E2D\u666E\u901A\u6BB5\u843D\u4E4B\u95F4\u7684\u5782\u76F4\u95F4\u8DDD\u3002",
  "list.group": "\u5217\u8868\u95F4\u8DDD",
  "list.groupDesc": "\u300C\u6761\u76EE\u300D\u63A7\u5236\u6761\u76EE\u4E0E\u6761\u76EE\u4E4B\u95F4\uFF1B\u300C\u6574\u4F53\u300D\u63A7\u5236\u5217\u8868\u9996\u9879\u4E0A\u65B9\u548C\u672B\u9879\u4E0B\u65B9\uFF0C\u5373\u5217\u8868\u4E0E\u524D\u540E\u5185\u5BB9\u7684\u8DDD\u79BB\u3002\u9996\u672B\u4E24\u7AEF\u7531\u300C\u6574\u4F53\u300D\u51B3\u5B9A\uFF0C\u4E0D\u4E0E\u300C\u6761\u76EE\u300D\u53E0\u52A0\u3002",
  "list.itemTop": "\u5217\u8868\u6761\u76EE\u4E0A\u95F4\u8DDD",
  "list.itemBottom": "\u5217\u8868\u6761\u76EE\u4E0B\u95F4\u8DDD",
  "list.blockTop": "\u5217\u8868\u6574\u4F53\u4E0A\u95F4\u8DDD",
  "list.blockBottom": "\u5217\u8868\u6574\u4F53\u4E0B\u95F4\u8DDD",
  "body.listItemTopDesc": "\u6B63\u6587\u5217\u8868\u4E2D\uFF0C\u6BCF\u4E2A\u6761\u76EE\u4E0E\u4E0A\u4E00\u4E2A\u6761\u76EE\u7684\u95F4\u8DDD\u3002",
  "body.listItemBottomDesc": "\u6B63\u6587\u5217\u8868\u4E2D\uFF0C\u6BCF\u4E2A\u6761\u76EE\u4E0E\u4E0B\u4E00\u4E2A\u6761\u76EE\u7684\u95F4\u8DDD\u3002",
  "body.listBlockTopDesc": "\u6B63\u6587\u5217\u8868\u9996\u9879\u4E0E\u524D\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "body.listBlockBottomDesc": "\u6B63\u6587\u5217\u8868\u672B\u9879\u4E0E\u540E\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "headings.firstLine": "\u6587\u6863\u9996\u884C",
  "headings.firstTop": "\u9996\u884C\u6807\u9898\u9876\u90E8\u8865\u507F",
  "headings.firstTopDesc": "\u6587\u6863\u7B2C\u4E00\u884C\u662F\u6807\u9898\u65F6\u7684\u9876\u90E8\u5FAE\u8C03\u8865\u507F\u3002",
  "headings.group": "\u5404\u7EA7\u6807\u9898\u6392\u7248\u4E0E\u95F4\u8DDD",
  "headings.lineHeight": "{level} \u884C\u9AD8",
  "headings.top": "{level} \u4E0A\u95F4\u8DDD",
  "headings.bottom": "{level} \u4E0B\u95F4\u8DDD",
  "headings.lineHeightDesc": "\u6807\u9898\u6587\u5B57\u884C\u9AD8\u3002",
  "headings.topDesc": "\u6807\u9898\u9876\u90E8\u95F4\u8DDD\u3002",
  "headings.bottomDesc": "\u6807\u9898\u5E95\u90E8\u95F4\u8DDD\u3002",
  "decoration.group": "\u4F4D\u7F6E\u4E0E\u5916\u89C2",
  "decoration.groupDesc": "\u8C03\u6574\u4E3B\u9898\u5DF2\u7ECF\u63D0\u4F9B\u7684\u6807\u9898 ::before \u4F2A\u5143\u7D20\u88C5\u9970\u7EBF\uFF1B\u6CA1\u6709\u6807\u9898\u4F2A\u5143\u7D20\u7684\u4E3B\u9898\u4E0D\u4F1A\u65B0\u589E\u88C5\u9970\u3002",
  "decoration.left": "\u6C34\u5E73\u504F\u79FB",
  "decoration.leftDesc": "\u4F2A\u5143\u7D20\u76F8\u5BF9\u6807\u9898\u6587\u5B57\u7684\u6C34\u5E73\u504F\u79FB\u4F4D\u7F6E\u3002",
  "decoration.width": "\u5BBD\u5EA6",
  "decoration.widthDesc": "\u4F2A\u5143\u7D20\u88C5\u9970\u7EBF\u7684\u5BBD\u5EA6\u3002",
  "decoration.radius": "\u5706\u89D2",
  "decoration.radiusDesc": "\u4F2A\u5143\u7D20\u88C5\u9970\u7EBF\u7684\u5706\u89D2\u534A\u5F84\u3002",
  "decoration.right": "\u53F3\u95F4\u8DDD",
  "decoration.rightDesc": "\u4F2A\u5143\u7D20\u53F3\u4FA7\u4E0E\u6807\u9898\u6587\u672C\u7684\u8DDD\u79BB\u3002",
  "decoration.firstOffset": "\u6587\u6863\u9996\u6807\u9898\u989D\u5916\u8865\u507F",
  "decoration.firstOffsetDesc": "\u4EC5\u5728\u6587\u6863\u7B2C\u4E00\u884C\u5C31\u662F\u6807\u9898\u65F6\u53E0\u52A0\uFF1B\u6B63\u503C\u5411\u4E0B\uFF0C\u8D1F\u503C\u5411\u4E0A\u3002",
  "decoration.levels": "\u5404\u7EA7\u6807\u9898\u88C5\u9970\u9AD8\u5EA6\u4E0E\u5782\u76F4\u8865\u507F",
  "decoration.height": "{level} \u9AD8\u5EA6",
  "decoration.offset": "{level} \u5782\u76F4\u8865\u507F",
  "decoration.heightDesc": "\u4F2A\u5143\u7D20\u9AD8\u5EA6\u3002",
  "decoration.offsetDesc": "\u5728\u7B2C\u4E00\u884C\u5782\u76F4\u5C45\u4E2D\u7684\u57FA\u7840\u4E0A\u5FAE\u8C03\uFF1B\u6B63\u503C\u5411\u4E0B\uFF0C\u8D1F\u503C\u5411\u4E0A\u3002",
  "callout.appearance": "\u5361\u7247\u5916\u89C2\u4E0E\u5916\u8FB9\u8DDD",
  "callout.radius": "\u5361\u7247\u5706\u89D2",
  "callout.radiusDesc": "Callout \u5361\u7247\u5706\u89D2\u534A\u5F84\u3002",
  "callout.marginTop": "\u5361\u7247\u4E0A\u5916\u8FB9\u8DDD",
  "callout.marginTopDesc": "Callout \u4E0E\u524D\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "callout.marginBottom": "\u5361\u7247\u4E0B\u5916\u8FB9\u8DDD",
  "callout.marginBottomDesc": "Callout \u4E0E\u540E\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "callout.nestedMarginTop": "\u5D4C\u5957\u5361\u7247\u4E0A\u5916\u8FB9\u8DDD",
  "callout.nestedMarginTopDesc": "\u5D4C\u5957\u5728\u5176\u4ED6 Callout \u5185\u90E8\u7684 Callout \u4E0E\u4E0A\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\uFF1B\u4E0D\u4F1A\u8986\u76D6\u6807\u9898\u7D27\u90BB\u5143\u7D20\u7684\u4E13\u5C5E\u95F4\u8DDD\u3002",
  "callout.nestedMarginBottom": "\u5D4C\u5957\u5361\u7247\u4E0B\u5916\u8FB9\u8DDD",
  "callout.nestedMarginBottomDesc": "\u5D4C\u5957\u5728\u5176\u4ED6 Callout \u5185\u90E8\u7684 Callout \u4E0E\u4E0B\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "callout.padding": "\u5361\u7247\u5185\u8FB9\u8DDD",
  "callout.paddingTop": "\u5361\u7247\u4E0A\u5185\u8FB9\u8DDD",
  "callout.paddingTopDesc": "Callout \u5361\u7247\u9876\u90E8\u5185\u8FB9\u8DDD\u3002",
  "callout.paddingBottom": "\u5361\u7247\u4E0B\u5185\u8FB9\u8DDD",
  "callout.paddingBottomDesc": "Callout \u5361\u7247\u5E95\u90E8\u5185\u8FB9\u8DDD\u3002",
  "callout.paddingLeft": "\u5361\u7247\u5DE6\u5185\u8FB9\u8DDD",
  "callout.paddingLeftDesc": "Callout \u5361\u7247\u5DE6\u4FA7\u5185\u8FB9\u8DDD\u3002",
  "callout.paddingRight": "\u5361\u7247\u53F3\u5185\u8FB9\u8DDD",
  "callout.paddingRightDesc": "Callout \u5361\u7247\u53F3\u4FA7\u5185\u8FB9\u8DDD\u3002",
  "callout.stripContentIndent": "\u5F3A\u5236\u6D88\u9664\u5185\u5BB9\u533A\u5DE6\u4FA7\u7F29\u8FDB",
  "callout.stripContentIndentDesc": "\u5C06 Callout \u5185\u5BB9\u5BB9\u5668\uFF08.callout-content\uFF09\u7684\u5DE6\u4FA7\u5185\u5916\u8FB9\u8DDD\u6E05\u96F6\uFF0C\u6D88\u9664 Obsidian \u6216\u90E8\u5206\u4E3B\u9898\u9ED8\u8BA4\u6DFB\u52A0\u7684\u989D\u5916\u7F29\u8FDB\uFF1B\u4E0D\u5F71\u54CD\u5361\u7247\u672C\u8EAB\u7684\u5185\u8FB9\u8DDD\u548C\u4E0A\u4E0B\u95F4\u8DDD\u3002",
  "callout.title": "\u6807\u9898\u680F\u6392\u7248\u4E0E\u5E38\u89C4\u5185\u8FB9\u8DDD",
  "callout.titleLineHeight": "\u6807\u9898\u884C\u9AD8",
  "callout.titleLineHeightDesc": "\u6807\u9898\u680F\u6587\u5B57\u884C\u9AD8\u3002",
  "callout.titleTop": "\u6807\u9898\u4E0A\u5185\u8FB9\u8DDD",
  "callout.titleTopDesc": "\u6807\u9898\u680F\u9876\u90E8\u5185\u8FB9\u8DDD\u3002",
  "callout.titleBottom": "\u6807\u9898\u4E0B\u5185\u8FB9\u8DDD",
  "callout.titleBottomDesc": "\u6807\u9898\u680F\u5E95\u90E8\u5185\u8FB9\u8DDD\uFF1B\u4EC5\u6807\u9898\u3001\u6298\u53E0\u6216\u540E\u63A5\u6807\u9898\u65F6\u4F1A\u81EA\u52A8\u6291\u5236\u51B2\u7A81\u7A7A\u767D\u3002",
  "callout.titleLeft": "\u6807\u9898\u5DE6\u5185\u8FB9\u8DDD",
  "callout.titleLeftDesc": "\u6807\u9898\u680F\u5DE6\u4FA7\u5185\u8FB9\u8DDD\u3002",
  "callout.titleRight": "\u6807\u9898\u53F3\u5185\u8FB9\u8DDD",
  "callout.titleRightDesc": "\u6807\u9898\u680F\u53F3\u4FA7\u5185\u8FB9\u8DDD\u3002",
  "callout.specialTitle": "\u7279\u6B8A\u72B6\u6001\u6807\u9898\u680F\u5185\u8FB9\u8DDD",
  "callout.titleOnlyTop": "\u4EC5\u6807\u9898\u65F6\u4E0A\u5185\u8FB9\u8DDD",
  "callout.titleOnlyTopDesc": "Callout \u53EA\u6709\u6807\u9898\u65F6\u7684\u9876\u90E8\u5185\u8FB9\u8DDD\u3002",
  "callout.titleOnlyBottom": "\u4EC5\u6807\u9898\u65F6\u4E0B\u5185\u8FB9\u8DDD",
  "callout.titleOnlyBottomDesc": "Callout \u53EA\u6709\u6807\u9898\u65F6\u7684\u5E95\u90E8\u5185\u8FB9\u8DDD\uFF1B\u72EC\u7ACB\u4E8E\u6709\u5185\u5BB9 Callout \u7684\u5361\u7247\u4E0B\u5185\u8FB9\u8DDD\u3002",
  "callout.collapsedTop": "\u6298\u53E0\u72B6\u6001\u4E0A\u5185\u8FB9\u8DDD",
  "callout.collapsedTopDesc": "\u6298\u53E0 Callout \u7684\u9876\u90E8\u5185\u8FB9\u8DDD\u3002",
  "callout.collapsedBottom": "\u6298\u53E0\u72B6\u6001\u4E0B\u5185\u8FB9\u8DDD",
  "callout.collapsedBottomDesc": "\u6298\u53E0 Callout \u7684\u5E95\u90E8\u5185\u8FB9\u8DDD\u3002",
  "context.bodyGroup": "\u5185\u90E8\u6B63\u6587\u4E0E\u5217\u8868",
  "context.lineHeight": "\u5185\u90E8\u6B63\u6587\u884C\u9AD8",
  "callout.lineHeightDesc": "Callout \u6B63\u6587\u884C\u9AD8\uFF0C\u72EC\u7ACB\u4E8E\u666E\u901A\u6B63\u6587\u3002",
  "context.paragraphSpacing": "\u5185\u90E8\u6BB5\u843D\u95F4\u8DDD",
  "callout.paragraphSpacingDesc": "Callout \u6BB5\u843D\u95F4\u8DDD\u3002",
  "callout.listItemTopDesc": "Callout \u5217\u8868\u4E2D\uFF0C\u6BCF\u4E2A\u6761\u76EE\u4E0E\u4E0A\u4E00\u4E2A\u6761\u76EE\u7684\u95F4\u8DDD\u3002",
  "callout.listItemBottomDesc": "Callout \u5217\u8868\u4E2D\uFF0C\u6BCF\u4E2A\u6761\u76EE\u4E0E\u4E0B\u4E00\u4E2A\u6761\u76EE\u7684\u95F4\u8DDD\u3002",
  "callout.listBlockTopDesc": "Callout \u5217\u8868\u9996\u9879\u4E0E\u524D\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "callout.listBlockBottomDesc": "Callout \u5217\u8868\u672B\u9879\u4E0E\u540E\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "callout.lastList": "\u672B\u5C3E\u5217\u8868\u6574\u4F53\u4E0B\u95F4\u8DDD",
  "callout.lastListDesc": "\u5217\u8868\u662F Callout \u6700\u540E\u4E00\u4E2A\u5143\u7D20\u65F6\uFF0C\u8986\u76D6\u300C\u5217\u8868\u6574\u4F53\u4E0B\u95F4\u8DDD\u300D\u3002",
  "callout.hr": "Callout \u5185\u90E8\u5206\u9694\u7EBF",
  "callout.hrMarginTop": "\u5206\u9694\u7EBF\u4E0A\u95F4\u8DDD",
  "callout.hrMarginTopDesc": "\u5206\u9694\u7EBF\u4E0E\u4E0A\u65B9\u5185\u5BB9\u4E4B\u95F4\u7684\u8DDD\u79BB\u3002",
  "callout.hrMarginBottom": "\u5206\u9694\u7EBF\u4E0B\u95F4\u8DDD",
  "callout.hrMarginBottomDesc": "\u5206\u9694\u7EBF\u4E0E\u4E0B\u65B9\u5185\u5BB9\u4E4B\u95F4\u7684\u8DDD\u79BB\u3002",
  "callout.image": "Callout \u5185\u90E8\u5D4C\u5165\u5F0F\u5185\u5BB9",
  "callout.embedMarginTop": "\u5185\u90E8\u4E0A\u95F4\u8DDD",
  "callout.embedMarginTopDesc": "Callout \u5185\u56FE\u7247\u6216\u5DF2\u542F\u7528\u7684\u5D4C\u5165\u5361\u7247\u4E0E\u4E0A\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\uFF1B\u4E0D\u4F1A\u8986\u76D6\u6807\u9898\u7D27\u90BB\u5143\u7D20\u7684\u4E13\u5C5E\u95F4\u8DDD\u3002",
  "callout.embedMarginBottom": "\u5185\u90E8\u4E0B\u95F4\u8DDD",
  "callout.embedMarginBottomDesc": "Callout \u5185\u56FE\u7247\u6216\u5DF2\u542F\u7528\u7684\u5D4C\u5165\u5361\u7247\u4E0E\u4E0B\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "callout.lastEmbed": "\u672B\u5C3E\u5D4C\u5165\u5F0F\u5185\u5BB9\u4E0B\u95F4\u8DDD",
  "callout.lastEmbedDesc": "\u56FE\u7247\u6216\u5DF2\u542F\u7528\u7684\u5D4C\u5165\u5361\u7247\u662F Callout \u6700\u540E\u4E00\u4E2A\u5143\u7D20\u65F6\uFF0C\u8986\u76D6\u300C\u5185\u90E8\u4E0B\u95F4\u8DDD\u300D\u3002",
  "callout.mermaid": "Callout \u5185\u90E8 Mermaid \u56FE\u8868",
  "callout.mermaidMarginTop": "\u5185\u90E8\u4E0A\u95F4\u8DDD",
  "callout.mermaidMarginTopDesc": "Callout \u5185 Mermaid \u56FE\u8868\u4E0E\u4E0A\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\uFF1B\u4F5C\u4E3A\u9996\u4E2A\u5143\u7D20\u65F6\u4FDD\u7559\u6807\u9898\u680F\u8854\u63A5\u3002",
  "callout.mermaidMarginBottom": "\u5185\u90E8\u4E0B\u95F4\u8DDD",
  "callout.mermaidMarginBottomDesc": "Callout \u5185 Mermaid \u56FE\u8868\u4E0E\u4E0B\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "callout.lastMermaid": "\u672B\u5C3E Mermaid \u56FE\u8868\u4E0B\u95F4\u8DDD",
  "callout.lastMermaidDesc": "Mermaid \u56FE\u8868\u662F Callout \u6700\u540E\u4E00\u4E2A\u5143\u7D20\u65F6\uFF0C\u8986\u76D6\u300C\u5185\u90E8\u4E0B\u95F4\u8DDD\u300D\u3002",
  "callout.table": "Callout \u5185\u90E8\u8868\u683C",
  "callout.lastTable": "\u672B\u5C3E\u8868\u683C\u4E0B\u95F4\u8DDD",
  "callout.lastTableDesc": "\u8868\u683C\u662F Callout \u6700\u540E\u4E00\u4E2A\u5143\u7D20\u65F6\uFF0C\u8986\u76D6\u300C\u8868\u683C\u4E0B\u95F4\u8DDD\u300D\u3002",
  "blockquote.lineHeightDesc": "\u5F15\u7528\u5757\u6B63\u6587\u884C\u9AD8\uFF0C\u72EC\u7ACB\u4E8E\u666E\u901A\u6B63\u6587\u3002",
  "blockquote.paragraphSpacingDesc": "\u5F15\u7528\u5757\u6BB5\u843D\u95F4\u8DDD\u3002",
  "blockquote.listItemTopDesc": "\u5F15\u7528\u5757\u5217\u8868\u4E2D\uFF0C\u6BCF\u4E2A\u6761\u76EE\u4E0E\u4E0A\u4E00\u4E2A\u6761\u76EE\u7684\u95F4\u8DDD\u3002",
  "blockquote.listItemBottomDesc": "\u5F15\u7528\u5757\u5217\u8868\u4E2D\uFF0C\u6BCF\u4E2A\u6761\u76EE\u4E0E\u4E0B\u4E00\u4E2A\u6761\u76EE\u7684\u95F4\u8DDD\u3002",
  "blockquote.listBlockTopDesc": "\u5F15\u7528\u5757\u5217\u8868\u9996\u9879\u4E0E\u524D\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "blockquote.listBlockBottomDesc": "\u5F15\u7528\u5757\u5217\u8868\u672B\u9879\u4E0E\u540E\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "blockquote.image": "\u5F15\u7528\u5757\u5185\u90E8\u5D4C\u5165\u5F0F\u5185\u5BB9",
  "blockquote.embedMarginTopDesc": "\u5F15\u7528\u5757\u5185\u56FE\u7247\u6216\u5DF2\u542F\u7528\u7684\u5D4C\u5165\u5361\u7247\u4E0E\u4E0A\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\uFF1B\u4E0D\u4F1A\u8986\u76D6\u6807\u9898\u7D27\u90BB\u5143\u7D20\u7684\u4E13\u5C5E\u95F4\u8DDD\u3002",
  "blockquote.embedMarginBottomDesc": "\u5F15\u7528\u5757\u5185\u56FE\u7247\u6216\u5DF2\u542F\u7528\u7684\u5D4C\u5165\u5361\u7247\u4E0E\u4E0B\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "blockquote.table": "\u5F15\u7528\u5757\u5185\u90E8\u8868\u683C",
  "context.headings": "{context} \u5185\u90E8\u5404\u7EA7\u6807\u9898 (H1\u2013H6)",
  "context.headingLineHeightDesc": "\u5185\u90E8\u6807\u9898\u884C\u9AD8\u3002",
  "context.headingTopDesc": "\u5185\u90E8\u6807\u9898\u9876\u90E8\u95F4\u8DDD\u3002",
  "context.headingBottomDesc": "\u5185\u90E8\u6807\u9898\u5E95\u90E8\u95F4\u8DDD\u3002",
  "image.group": "\u6B63\u6587\u5D4C\u5165\u5F0F\u5185\u5BB9\u5C3A\u5BF8\u4E0E\u5916\u89C2",
  "image.marginTop": "\u4E0A\u95F4\u8DDD",
  "image.marginBottom": "\u4E0B\u95F4\u8DDD",
  "image.marginTopEditDesc": "\u5D4C\u5165\u5F0F\u5185\u5BB9\u4E0A\u65B9\u7684\u7559\u767D\u3002\u6E90\u7801\u4E2D\u7684\u5B9E\u9645\u7A7A\u884C\u4ECD\u7531\u300C\u6B63\u6587 \u2192 \u7A7A\u884C\u9AD8\u5EA6\u300D\u63A7\u5236\u3002",
  "image.marginBottomEditDesc": "\u5D4C\u5165\u5F0F\u5185\u5BB9\u4E0B\u65B9\u7684\u7559\u767D\u3002\u6E90\u7801\u4E2D\u7684\u5B9E\u9645\u7A7A\u884C\u4ECD\u7531\u300C\u6B63\u6587 \u2192 \u7A7A\u884C\u9AD8\u5EA6\u300D\u63A7\u5236\u3002",
  "image.marginTopReadDesc": "\u6B63\u6587\u5D4C\u5165\u5F0F\u5185\u5BB9\u7684\u4E0A\u8FB9\u8DDD\uFF0C\u66FF\u4EE3\u539F\u6709\u7684\u6BB5\u843D\u4E0A\u8FB9\u8DDD\u3002",
  "image.marginBottomReadDesc": "\u6B63\u6587\u5D4C\u5165\u5F0F\u5185\u5BB9\u7684\u4E0B\u8FB9\u8DDD\uFF0C\u66FF\u4EE3\u539F\u6709\u7684\u6BB5\u843D\u4E0B\u8FB9\u8DDD\u3002",
  "image.maxWidth": "\u6700\u5927\u5BBD\u5EA6",
  "image.maxWidthDesc": "\u76F8\u5BF9\u6240\u5728\u5185\u5BB9\u533A\u57DF\u7684\u6700\u5927\u5BBD\u5EA6\uFF1B\u5E73\u53F0\u81EA\u5E26\u4E0A\u9650\u3001\u56FA\u5B9A\u5C3A\u5BF8\u64AD\u653E\u5668\u53CA\u539F\u672C\u8F83\u7A84\u7684\u5361\u7247\u4E0D\u4F1A\u88AB\u5F3A\u884C\u62C9\u5BBD\u3002",
  "image.radius": "\u5706\u89D2",
  "image.radiusDesc": "\u56FE\u7247\u4E0E\u5D4C\u5165\u5361\u7247\u7684\u5706\u89D2\u534A\u5F84\u3002\u5C0A\u91CD\u5361\u7247\u81EA\u5E26\u7684\u5185\u8054\u5706\u89D2\uFF08\u5982 Spotify\uFF09\u53CA\u539F\u751F\u97F3\u9891\u64AD\u653E\u6761\uFF1B\u8BBE\u4E3A 0 \u65F6\u4E0D\u5E72\u9884\u672A\u5E26\u5706\u89D2\u7684\u5361\u7247\uFF0C\u56FE\u7247\u4E0E\u89C6\u9891\u53D8\u4E3A\u76F4\u89D2\u3002",
  "embeds.group": "\u5D4C\u5165\u7C7B\u578B\u5F00\u5173",
  "embeds.groupDesc": "\u5206\u522B\u63A7\u5236\u6362\u884C\u72EC\u7ACB\u56FE\u7247\u3001\u97F3\u89C6\u9891\u5A92\u4F53\u5361\u7247\u548C\u5176\u4ED6\u72EC\u7ACB\u7F51\u9875\u5D4C\u5165\u5361\u7247\u7684\u6392\u7248\uFF0C\u8DE8\u6B63\u6587\u3001Callout\u3001\u5F15\u7528\u5757\u4E0E\u6807\u9898\u540E\u95F4\u8DDD\u751F\u6548\u3002",
  "embeds.media": "\u97F3\u89C6\u9891\u4E0E\u672C\u5730\u5A92\u4F53\u6392\u7248",
  "embeds.mediaDesc": "\u542F\u7528\u672C\u5730\u97F3\u89C6\u9891\u3001\u5916\u94FE\u89C6\u9891\u4EE5\u53CA\u4E3B\u6D41\u89C6\u9891\u3001\u97F3\u4E50\u548C\u64AD\u5BA2\u5E73\u53F0\u5D4C\u5165\u5361\u7247\u7684\u6392\u7248\u3002\u5173\u95ED\u540E\u4E0D\u5F71\u54CD\u666E\u901A\u56FE\u7247\u3002",
  "embeds.generic": "\u5176\u4ED6\u72EC\u7ACB\u5D4C\u5165\u5361\u7247\u6392\u7248",
  "embeds.genericDesc": "\u542F\u7528\u72EC\u5360\u4E00\u884C\u7684\u5176\u4ED6\u7F51\u9875 iframe\uFF08\u5982\u5730\u56FE\u3001\u65E5\u5386\u3001\u63A8\u6587\u3001\u6587\u6863\u7B49\uFF09\u7684\u5C45\u4E2D\u3001\u6700\u5927\u5BBD\u5EA6\u4E0A\u9650\u3001\u5706\u89D2\u548C\u95F4\u8DDD\u8BBE\u7F6E\u3002",
  "embeds.lineBreakImages": "\u6362\u884C\u540E\u72EC\u7ACB\u56FE\u7247\u6392\u7248",
  "embeds.lineBreakImagesDesc": "\u5C06\u6587\u5B57\u540E\u76F4\u63A5\u6362\u884C\uFF08\u672A\u9694\u7A7A\u884C\uFF09\u4E14\u72EC\u5360\u4E00\u884C\u7684\u5355\u5F20\u56FE\u7247\u6309\u72EC\u7ACB\u56FE\u7247\u6392\u7248\uFF08\u5C45\u4E2D\u3001\u5706\u89D2\u4E0E\u6700\u5927\u5BBD\u5EA6\u4E0A\u9650\uFF09\uFF0C\u8DE8\u6B63\u6587\u3001Callout \u548C\u5F15\u7528\u5757\u751F\u6548\u3002\u5F00\u542F\u4E25\u683C\u6362\u884C\u65F6\u5C0A\u91CD Obsidian \u539F\u751F\u884C\u5185\u6392\u7248\u3002",
  "imageBg.group": "\u900F\u660E\u56FE\u7247\u80CC\u666F",
  "imageBg.groupDesc": "\u81EA\u52A8\u68C0\u6D4B\u5305\u542B SVG \u6587\u4EF6\u5728\u5185\u7684\u900F\u660E\u5E95\u56FE\u7247\uFF0C\u5728\u524D\u666F\u6587\u5B57\u6216\u7EBF\u6761\u4E0E\u5F53\u524D\u4E3B\u9898\u80CC\u666F\u63A5\u8FD1\u65F6\u8865\u5145\u67D4\u548C\u5E95\u8272\u3002",
  "imageBg.enabled": "\u542F\u7528\u900F\u660E\u5E95\u56FE\u7247\u81EA\u52A8\u57AB\u5E95",
  "imageBg.enabledDesc": "\u68C0\u6D4B\u6B63\u6587\u4E0E Callout \u5185\u5DF2\u52A0\u8F7D\u56FE\u7247\u7684\u900F\u660E\u5EA6\u4E0E\u524D\u666F\u660E\u6697\uFF0C\u4EC5\u5728\u9700\u8981\u65F6\u8865\u5145\u80CC\u666F\u8272\u3002",
  "imageBg.inlineEnabled": "\u884C\u5185\u56FE\u7247\u81EA\u52A8\u57AB\u5E95",
  "imageBg.inlineEnabledDesc": "\u5F00\u542F\u540E\uFF0C\u6B63\u6587\u6216 Callout \u4E2D\u4E0E\u6587\u5B57\u6DF7\u6392\u3001\u6216\u540C\u884C\u5E76\u6392\u7684\u900F\u660E\u56FE\u7247\u4E5F\u4F1A\u53C2\u4E0E\u81EA\u52A8\u68C0\u6D4B\u4E0E\u57AB\u5E95\uFF08\u4E0D\u9644\u52A0\u5916\u6846\u7559\u767D\uFF09\uFF1B\u5173\u95ED\u65F6\u4ECD\u53EF\u901A\u8FC7\u53F3\u952E\u5355\u72EC\u6307\u5B9A\u80CC\u666F\u8272\u3002",
  "imageBg.dark": "\u6DF1\u8272\u6A21\u5F0F\u80CC\u666F\u8272",
  "imageBg.darkDesc": "\u5728\u6DF1\u8272\u6A21\u5F0F\u4E0B\uFF0C\u4E3A\u5305\u542B\u6DF1\u8272\u6587\u5B57\u6216\u7EBF\u6761\u7684\u900F\u660E\u56FE\u7247\u8865\u5145\u7684\u80CC\u666F\u8272\u3002",
  "imageBg.light": "\u6D45\u8272\u6A21\u5F0F\u80CC\u666F\u8272",
  "imageBg.lightDesc": "\u5728\u6D45\u8272\u6A21\u5F0F\u4E0B\uFF0C\u4E3A\u5305\u542B\u6D45\u8272\u6587\u5B57\u6216\u7EBF\u6761\u7684\u900F\u660E\u56FE\u7247\u8865\u5145\u7684\u80CC\u666F\u8272\u3002",
  "imageBg.corsFallback": "\u8DE8\u57DF\u5916\u94FE\u56FE\u7247\u56DE\u9000\u80CC\u666F\u8272",
  "imageBg.corsFallbackDesc": "\u5916\u94FE\u56FE\u7247\u56E0\u6D4F\u89C8\u5668\u8DE8\u57DF\u9650\u5236\uFF08CORS\uFF09\u65E0\u6CD5\u8BFB\u53D6\u50CF\u7D20\u65F6\u7684\u5904\u7406\u65B9\u5F0F\uFF08\u5DF2\u81EA\u52A8\u6392\u9664 JPG\u3001BMP \u7B49\u4E0D\u900F\u660E\u683C\u5F0F\uFF09\u3002",
  "imageBg.presetOff": "\u5173",
  "imageBg.presetNeutralGray": "\u4E2D\u6027\u6D45\u7070",
  "imageBg.presetCustom": "\u81EA\u5B9A\u4E49\u989C\u8272",
  "imageBg.presetAuto": "\u8DDF\u968F\u81EA\u52A8\u68C0\u6D4B",
  "imageBg.contextMenu": "\u5355\u72EC\u6307\u5B9A\u80CC\u666F\u8272",
  "imageBg.modalTitle": "\u5355\u72EC\u6307\u5B9A\u56FE\u7247\u80CC\u666F\u8272",
  "imageBg.modalMode": "\u80CC\u666F\u6A21\u5F0F",
  "imageBg.modalModeDesc": "\u4E3A\u8FD9\u5F20\u56FE\u7247\u5355\u72EC\u6307\u5B9A\u80CC\u666F\u8272\uFF0C\u6216\u6062\u590D\u8DDF\u968F\u81EA\u52A8\u68C0\u6D4B\u3002",
  "imageBg.modalColor": "\u81EA\u5B9A\u4E49\u989C\u8272",
  "imageBg.modalColorDesc": "\u4F7F\u7528\u53D6\u8272\u5668\u6216\u8F93\u5165\u5341\u516D\u8FDB\u5236\u989C\u8272\u503C\uFF08\u4F8B\u5982 #dcdfe4\uFF09\u3002",
  "imageBg.modalSwatches": "\u5E38\u7528\u8272\u677F",
  "imageBg.modalPreview": "\u6548\u679C\u9884\u89C8",
  "imageBg.statusAutoDetected": "\u5F53\u524D\u72B6\u6001\uFF1A\u5DF2\u7531\u81EA\u52A8\u68C0\u6D4B\u6DFB\u52A0\u80CC\u666F",
  "imageBg.statusAutoNone": "\u5F53\u524D\u72B6\u6001\uFF1A\u81EA\u52A8\u68C0\u6D4B\u5224\u5B9A\u65E0\u9700\u57AB\u5E95",
  "imageBg.statusPending": "\u5F53\u524D\u72B6\u6001\uFF1A\u56FE\u7247\u5C1A\u672A\u52A0\u8F7D\u5B8C\u6210\uFF0C\u6682\u672A\u5206\u6790",
  "imageBg.statusDisabled": "\u5F53\u524D\u72B6\u6001\uFF1A\u5F53\u524D\u6A21\u5F0F\u6216\u4E3B\u9898\u672A\u542F\u7528\u81EA\u52A8\u57AB\u5E95",
  "imageBg.statusInlineDisabled": "\u5F53\u524D\u72B6\u6001\uFF1A\u884C\u5185\u56FE\u7247\u81EA\u52A8\u57AB\u5E95\u5DF2\u5173\u95ED\uFF08\u53EF\u5355\u72EC\u6307\u5B9A\u80CC\u666F\u8272\uFF09",
  "imageBg.statusCors": "\u5F53\u524D\u72B6\u6001\uFF1A\u8DE8\u57DF\u5916\u94FE\u56FE\u7247\uFF08\u6B63\u6309\u56DE\u9000\u9009\u9879\u5904\u7406\uFF09",
  "imageBg.statusCorsOff": "\u5F53\u524D\u72B6\u6001\uFF1A\u8DE8\u57DF\u5916\u94FE\u56FE\u7247\uFF08\u56DE\u9000\u80CC\u666F\u5DF2\u5173\u95ED\uFF09",
  "imageBg.statusCorsOpaque": "\u5F53\u524D\u72B6\u6001\uFF1A\u8DE8\u57DF\u5916\u94FE\u56FE\u7247\uFF08\u4E0D\u900F\u660E\u683C\u5F0F\uFF0C\u5DF2\u8DF3\u8FC7\u56DE\u9000\u57AB\u5E95\uFF09",
  "imageBg.statusOverride": "\u5F53\u524D\u72B6\u6001\uFF1A\u5DF2\u542F\u7528\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F",
  "imageBg.statusHashHint": "\u5F53\u524D\u72B6\u6001\uFF1A\u53D7\u94FE\u63A5\u672B\u5C3E\u6807\u8BB0\u63A7\u5236\uFF08#no-bg / #light-bg\uFF09",
  "imageBg.statusInvert": "\u5F53\u524D\u72B6\u6001\uFF1A\u6DF1\u8272\u6A21\u5F0F\u4E0B\u5DF2\u542F\u7528\u539F\u751F\u53CD\u8272\uFF08#invert\uFF09\uFF0C\u5DF2\u8DF3\u8FC7\u81EA\u52A8\u57AB\u5E95",
  "imageOverrides.name": "\u900F\u660E\u56FE\u7247\u80CC\u666F\u7BA1\u7406",
  "imageOverrides.description": "\u5F53\u60A8\u4E3A\u90E8\u5206\u900F\u660E\u5E95\u8272\u56FE\u7247\u9009\u62E9\u4E86\u300C\u8DDF\u968F\u81EA\u52A8\u68C0\u6D4B\u300D\u4EE5\u5916\u7684\u80CC\u666F\u8272\u8BBE\u5B9A\uFF0C\u63D2\u4EF6\u4F1A\u8BB0\u5F55\u989C\u8272\u6570\u636E\u3002\u60A8\u53EF\u4EE5\u5728\u8FD9\u91CC\u7BA1\u7406\u8FD9\u4E9B\u6570\u636E\u3002",
  "imageOverrides.summaryEmpty": "\u6682\u65E0\u5DF2\u4FDD\u5B58\u7684\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\u8BB0\u5F55\u3002\u53EF\u5728\u7B14\u8BB0\u4E2D\u53F3\u952E\u56FE\u7247\u5355\u72EC\u6307\u5B9A\u80CC\u666F\u8272\u3002",
  "imageOverrides.manage": "\u7BA1\u7406",
  "imageOverrides.modalTitle": "\u900F\u660E\u56FE\u7247\u80CC\u666F\u7BA1\u7406",
  "imageOverrides.totalCount": "\u5171 {count} \u6761\u8BB0\u5F55",
  "imageOverrides.estimatedSize": "\u7EA6 {size}",
  "imageOverrides.filterAll": "\u5168\u90E8",
  "imageOverrides.sourceVault": "\u5E93\u5185\u56FE\u7247",
  "imageOverrides.sourceUrl": "\u5916\u94FE\u56FE\u7247",
  "imageOverrides.sourceData": "\u5185\u5D4C\u6570\u636E",
  "imageOverrides.sourceOther": "\u5176\u4ED6\u6765\u6E90",
  "imageOverrides.filterMissing": "\u672C\u673A\u7F3A\u5931",
  "imageOverrides.checkMissing": "\u68C0\u67E5\u6587\u4EF6\u5B8C\u6574\u6027",
  "imageOverrides.checkMissingTooltip": "\u68C0\u67E5\u5DF2\u8BB0\u5F55\u7684\u672C\u5730\u56FE\u7247\u6587\u4EF6\u5728\u5F53\u524D\u7B14\u8BB0\u5E93\u4E2D\u662F\u5426\u4ECD\u7136\u5B58\u5728\uFF08\u4E0D\u5305\u62EC\u7F51\u7EDC\u56FE\u7247\uFF09\u3002",
  "imageOverrides.checkNoneMissing": "\u68C0\u67E5\u5B8C\u6210\uFF1A\u6240\u6709\u5DF2\u8BB0\u5F55\u7684\u5E93\u5185\u56FE\u7247\u5728\u672C\u673A\u5747\u5B58\u5728\u3002",
  "imageOverrides.checkFoundMissing": "\u5728\u672C\u673A\u672A\u627E\u5230 {count} \u6761\u5E93\u5185\u56FE\u7247\u8BB0\u5F55\u3002\u82E5\u6B63\u5728\u4F7F\u7528\u591A\u8BBE\u5907\u540C\u6B65\uFF0C\u8BF7\u786E\u8BA4\u9644\u4EF6\u5DF2\u540C\u6B65\u5B8C\u6210\u540E\u518D\u6E05\u7406\u3002",
  "imageOverrides.cleanMissing": "\u6E05\u7406\u5931\u6548\u8BB0\u5F55 ({count})",
  "imageOverrides.missingBadge": "\u672C\u673A\u672A\u627E\u5230",
  "imageOverrides.removeItem": "\u79FB\u9664\u8BB0\u5F55\u5E76\u6062\u590D\u8DDF\u968F\u81EA\u52A8\u68C0\u6D4B",
  "imageOverrides.showMore": "\u663E\u793A\u66F4\u591A\uFF08\u5269\u4F59 {remaining} \u6761\uFF09",
  "imageOverrides.emptyList": "\u5F53\u524D\u5206\u7C7B\u4E0B\u6CA1\u6709\u8BB0\u5F55\u3002",
  "imageOverrides.clearSource": "\u6E05\u7A7A{source} ({count})",
  "imageOverrides.clearAll": "\u6E05\u7A7A\u5168\u90E8",
  "imageOverrides.clearAllTitle": "\u6E05\u7A7A\u5168\u90E8\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\uFF1F",
  "imageOverrides.clearAllDesc": "\u8FD9\u4F1A\u79FB\u9664\u5168\u90E8 {count} \u6761\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\u8BB0\u5F55\uFF0C\u6062\u590D\u8DDF\u968F\u81EA\u52A8\u68C0\u6D4B\uFF1B\u6392\u7248\u53C2\u6570\u4E0E\u754C\u9762\u8BED\u8A00\u4E0D\u53D7\u5F71\u54CD\u3002",
  "imageOverrides.clearSourceTitle": "\u6E05\u7A7A{source}\u7684\u5355\u56FE\u80CC\u666F\uFF1F",
  "imageOverrides.clearSourceDesc": "\u8FD9\u4F1A\u79FB\u9664 {source} \u4E0B\u7684 {count} \u6761\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\u8BB0\u5F55\uFF0C\u5176\u4ED6\u6765\u6E90\u8BB0\u5F55\u548C\u6392\u7248\u53C2\u6570\u4F1A\u4FDD\u7559\u3002",
  "imageOverrides.noticeCleared": "Refined Layout\uFF1A\u5DF2\u6E05\u7406 {count} \u6761\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\u8BB0\u5F55\u3002",
  "imageOverrides.noticeCleanedWithSkipped": "Refined Layout\uFF1A\u5DF2\u6E05\u7406 {removed} \u6761\u5931\u6548\u8BB0\u5F55\uFF0C\u53E6\u6709 {skipped} \u4E2A\u6587\u4EF6\u5DF2\u5728\u672C\u673A\u91CD\u65B0\u627E\u5230\u5E76\u4FDD\u7559\u3002",
  "actions.save": "\u786E\u5B9A",
  "mermaid.group": "\u56FE\u8868\u81EA\u9002\u5E94\u4E0E\u5BBD\u5EA6\u89C4\u5219",
  "mermaid.groupDesc": "\u6309\u56FE\u8868\u539F\u59CB\u5BBD\u9AD8\u6BD4\u533A\u5206\u7EB5\u5411\u56FE\u548C\u666E\u901A/\u6A2A\u5411\u56FE\uFF08\u65E7\u7248\u8BFB\u53D6 viewBox\uFF0CObsidian 1.15+ \u8BFB\u53D6\u539F\u59CB\u5BBD\u9AD8\u5C5E\u6027\uFF09\u3002",
  "mermaid.portraitWidth": "\u7EB5\u5411\u56FE\u6700\u5927\u5BBD\u5EA6",
  "mermaid.portraitWidthDesc": "\u7EB5\u5411\u56FE\u6309\u539F\u59CB\u5C3A\u5BF8\u5C45\u4E2D\u663E\u793A\uFF0C\u4E0D\u4E3B\u52A8\u653E\u5927\uFF1B\u8D85\u8FC7\u6B64\u6B63\u6587\u5BBD\u5EA6\u6BD4\u4F8B\u65F6\u624D\u7B49\u6BD4\u7F29\u5C0F\u3002",
  "mermaid.portraitRatio": "\u7EB5\u5411\u5224\u5B9A\u5BBD\u9AD8\u6BD4",
  "mermaid.portraitRatioDesc": "SVG \u539F\u59CB\u5BBD\u5EA6\u9664\u4EE5\u9AD8\u5EA6\uFF1B\u5C0F\u4E8E\u6216\u7B49\u4E8E\u8BE5\u503C\u65F6\u89C6\u4E3A\u7EB5\u5411\u56FE\u3002",
  "mermaid.landscapeWidth": "\u6A2A\u5411\u56FE\u6700\u5C0F\u5BBD\u5EA6",
  "mermaid.landscapeWidthDesc": "\u666E\u901A\u6216\u6A2A\u5411 Mermaid \u7684\u6700\u5C0F\u5BBD\u5EA6\uFF1B\u7A7A\u95F4\u4E0D\u8DB3\u65F6\u5141\u8BB8\u6A2A\u5411\u6EDA\u52A8\u3002",
  "mermaid.landscapeWidthDisabledNotice": "Obsidian 1.15 \u8D77\u5DF2\u539F\u751F\u652F\u6301 Mermaid \u56FE\u8868\u81EA\u9002\u5E94\u4E0E\u7F29\u653E\u5E73\u79FB\uFF0C\u65E0\u9700\u518D\u9650\u5236\u6A2A\u5411\u6700\u5C0F\u5BBD\u5EA6\uFF0C\u56E0\u6B64\u300C\u6A2A\u5411\u56FE\u6700\u5C0F\u5BBD\u5EA6\u300D\u5728\u5F53\u524D\u7248\u672C\u4E0B\u5DF2\u505C\u7528\u3002",
  "table.group": "\u6B63\u6587\u8868\u683C\u6392\u7248\u4E0E\u5916\u89C2",
  "table.fontSize": "\u6587\u5B57\u5B57\u53F7",
  "table.fontSizeDesc": "\u8868\u5934\u548C\u5355\u5143\u683C\u4E2D\u6587\u5B57\u7684\u5927\u5C0F\u3002",
  "table.lineHeight": "\u6587\u5B57\u884C\u9AD8",
  "table.lineHeightDesc": "\u8868\u5934\u548C\u5355\u5143\u683C\u4E2D\u6587\u5B57\u7684\u884C\u9AD8\uFF0C\u4EE5\u5B57\u53F7\u7684\u500D\u6570\u8BA1\u7B97\u3002",
  "table.emptyLine": "\u7A7A\u884C\u9AD8\u5EA6",
  "table.emptyLineDesc": "\u5355\u5143\u683C\u5185\u6BCF\u4E2A\u7A7A\u884C\u5360\u636E\u7684\u9AD8\u5EA6\uFF0C\u7528\u4E8E\u8C03\u6574\u6BB5\u843D\u4E4B\u95F4\u7684\u7559\u767D\u3002",
  "table.cellPadding": "\u5355\u5143\u683C\u5185\u8FB9\u8DDD",
  "table.cellPaddingDesc": "\u8868\u683C\u5355\u5143\u683C\u5185\u8FB9\u8DDD\u3002",
  "table.innerBorder": "\u5185\u6846\u7EBF\u5BBD\u5EA6",
  "table.innerBorderDesc": "\u8868\u683C\u5185\u90E8\u8FB9\u6846\u5BBD\u5EA6\u3002",
  "table.outerBorder": "\u5916\u8FB9\u6846\u5BBD\u5EA6",
  "table.outerBorderDesc": "\u8868\u683C\u5916\u8FB9\u6846\u5BBD\u5EA6\u3002",
  "table.radius": "\u8868\u683C\u5706\u89D2",
  "table.radiusDesc": "\u8868\u683C\u6574\u4F53\u5706\u89D2\u3002",
  "table.top": "\u8868\u683C\u4E0A\u95F4\u8DDD",
  "table.topDesc": "\u8868\u683C\u4E0E\u524D\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "table.bottom": "\u8868\u683C\u4E0B\u95F4\u8DDD",
  "table.bottomDesc": "\u8868\u683C\u4E0E\u540E\u65B9\u5185\u5BB9\u7684\u8DDD\u79BB\u3002",
  "code.group": "\u4EE3\u7801\u5757\u6392\u7248\u4E0E\u95F4\u8DDD",
  "code.lineHeight": "\u4EE3\u7801\u884C\u9AD8",
  "code.lineHeightDesc": "\u4EE3\u7801\u5757\u5185\u90E8\u884C\u9AD8\u3002",
  "code.emptyLine": "\u5185\u90E8\u7A7A\u884C\u95F4\u8DDD",
  "code.emptyLineDesc": "\u7F16\u8F91\u6A21\u5F0F\u4EE3\u7801\u5757\u5185\u90E8\u7A7A\u884C\u7684\u95F4\u8DDD\u3002",
  "code.top": "\u4EE3\u7801\u5757\u4E0A\u95F4\u8DDD",
  "code.topDesc": "\u9605\u8BFB\u6A21\u5F0F\u4EE3\u7801\u5757\u9876\u90E8\u95F4\u8DDD\u3002",
  "code.bottom": "\u4EE3\u7801\u5757\u4E0B\u95F4\u8DDD",
  "code.bottomDesc": "\u9605\u8BFB\u6A21\u5F0F\u4EE3\u7801\u5757\u5E95\u90E8\u95F4\u8DDD\u3002",
  "context.body": "\u6B63\u6587",
  "context.quote": "Quote (\u5F15\u7528\u5757)",
  "gap.group": "{context} \u5185\u6807\u9898\u540E\u9996\u5143\u7D20\u95F4\u8DDD",
  "gap.emptyLine": "\u6807\u9898\u540E\u7A7A\u884C\u9AD8\u5EA6",
  "gap.emptyLineDesc": "\u6807\u9898\u3001\u7A7A\u884C\u3001\u975E\u6807\u9898\u5143\u7D20\u7EC4\u5408\u4E2D\u7684\u7A7A\u884C\u9AD8\u5EA6\u3002",
  "gap.paragraph": "\u7D27\u90BB\u6B63\u6587\u95F4\u8DDD",
  "gap.paragraphDesc": "\u6B63\u6587\u6807\u9898\u540E\u6CA1\u6709\u7A7A\u884C\u4E14\u7D27\u90BB\u6B63\u6587\u65F6\u7684\u9876\u90E8\u8865\u507F\u3002",
  "gap.list": "\u7D27\u90BB\u5217\u8868\u95F4\u8DDD",
  "gap.listDesc": "\u6B63\u6587\u6807\u9898\u540E\u7D27\u90BB\u5217\u8868\u65F6\u7684\u9876\u90E8\u8865\u507F\u3002",
  "gap.quote": "\u7D27\u90BB Quote \u95F4\u8DDD",
  "gap.quoteDesc": "\u6B63\u6587\u6807\u9898\u540E\u7D27\u90BB Quote \u65F6\u7684\u9876\u90E8\u8865\u507F\u3002",
  "gap.code": "\u7D27\u90BB\u4EE3\u7801\u5757\u95F4\u8DDD",
  "gap.codeDesc": "\u6B63\u6587\u6807\u9898\u540E\u7D27\u90BB\u4EE3\u7801\u5757\u65F6\u7684\u9876\u90E8\u8865\u507F\u3002",
  "gap.table": "\u7D27\u90BB\u8868\u683C\u95F4\u8DDD",
  "gap.tableDesc": "\u6B63\u6587\u6807\u9898\u540E\u7D27\u90BB\u8868\u683C\u65F6\u7684\u9876\u90E8\u8865\u507F\u3002",
  "gap.image": "\u7D27\u90BB\u56FE\u7247\u95F4\u8DDD",
  "gap.imageDesc": "\u6B63\u6587\u6807\u9898\u540E\u7D27\u90BB\u56FE\u7247\u65F6\u7684\u9876\u90E8\u8865\u507F\u3002",
  "gap.video": "\u7D27\u90BB\u5A92\u4F53\u5361\u7247\u95F4\u8DDD",
  "gap.videoDesc": "\u6B63\u6587\u6807\u9898\u540E\u7D27\u90BB\u89C6\u9891\u3001\u97F3\u9891\u6216\u5DF2\u542F\u7528\u7684\u5D4C\u5165\u5361\u7247\u65F6\u7684\u9876\u90E8\u8865\u507F\u3002",
  "gap.callout": "\u7D27\u90BB Callout \u95F4\u8DDD",
  "gap.calloutDesc": "\u6B63\u6587\u6807\u9898\u540E\u7D27\u90BB Callout \u65F6\u7684\u9876\u90E8\u8865\u507F\u3002",
  "gap.contextEmptyLine": "{context} \u5185\u6807\u9898\u540E\u7A7A\u884C\u7684\u9AD8\u5EA6\u3002",
  "gap.contextParagraph": "{context} \u5185\u6807\u9898\u540E\u7D27\u90BB\u6B63\u6587\u65F6\u7684\u95F4\u8DDD\u3002",
  "gap.contextList": "{context} \u5185\u6807\u9898\u540E\u7D27\u90BB\u5217\u8868\u65F6\u7684\u95F4\u8DDD\u3002",
  "gap.contextQuote": "{context} \u5185\u6807\u9898\u540E\u7D27\u90BB Quote \u65F6\u7684\u95F4\u8DDD\u3002",
  "gap.contextCode": "{context} \u5185\u6807\u9898\u540E\u7D27\u90BB\u4EE3\u7801\u5757\u65F6\u7684\u95F4\u8DDD\u3002",
  "gap.contextTable": "{context} \u5185\u6807\u9898\u540E\u7D27\u90BB\u8868\u683C\u65F6\u7684\u95F4\u8DDD\u3002",
  "gap.contextImage": "{context} \u5185\u6807\u9898\u540E\u7D27\u90BB\u56FE\u7247\u65F6\u7684\u95F4\u8DDD\u3002",
  "gap.contextVideo": "{context} \u5185\u6807\u9898\u540E\u7D27\u90BB\u5A92\u4F53\u5361\u7247\u65F6\u7684\u95F4\u8DDD\u3002",
  "gap.contextCallout": "{context} \u5185\u6807\u9898\u540E\u7D27\u90BB Callout \u65F6\u7684\u95F4\u8DDD\u3002",
  "unit.ratio": "\u500D",
  "notice.copied": "Refined Layout\uFF1A\u914D\u7F6E\u5DF2\u590D\u5236\u5230\u526A\u8D34\u677F\u3002",
  "notice.copyFailed": "Refined Layout\uFF1A\u65E0\u6CD5\u81EA\u52A8\u590D\u5236\u5230\u526A\u8D34\u677F\uFF0C\u8BF7\u624B\u52A8\u5168\u9009\u590D\u5236\u4E0A\u65B9\u6587\u672C\u3002",
  "notice.imported": "Refined Layout\uFF1A\u914D\u7F6E\u5DF2\u5BFC\u5165\u3002",
  "notice.resetAll": "Refined Layout\uFF1A\u7F16\u8F91\u548C\u9605\u8BFB\u4E24\u5957\u914D\u7F6E\u5DF2\u6062\u590D\u9ED8\u8BA4\u503C\u3002",
  "error.emptyInput": "\u672A\u8F93\u5165\u914D\u7F6E\u5185\u5BB9",
  "error.readFailed": "\u65E0\u6CD5\u8BFB\u53D6\u6240\u9009\u914D\u7F6E\u6587\u4EF6",
  "error.invalidJson": "\u914D\u7F6E\u5185\u5BB9\u4E0D\u662F\u6709\u6548\u7684 JSON",
  "error.invalidRoot": "\u914D\u7F6E\u5185\u5BB9\u6839\u8282\u70B9\u5FC5\u987B\u662F JSON \u5BF9\u8C61",
  "error.unsupportedVersion": "\u914D\u7F6E\u7684 schemaVersion \u5FC5\u987B\u662F 1\u30012 \u6216 3",
  "error.invalidImageBackgroundOverrides": "\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\u5B57\u6BB5\u5FC5\u987B\u662F JSON \u5BF9\u8C61",
  "error.invalidConfig": "\u914D\u7F6E\u683C\u5F0F\u65E0\u6548"
};

// src/i18n/zh-TW.ts
var translations2 = {
  "actions.back": "\u8FD4\u56DE",
  "language.name": "\u4ECB\u9762\u8A9E\u8A00",
  "language.description": "\u9078\u64C7\u5916\u639B\u7A0B\u5F0F\u7684\u986F\u793A\u8A9E\u8A00\uFF0C\u5207\u63DB\u5F8C\u7ACB\u5373\u751F\u6548\u3002",
  "language.auto": "\u8DDF\u96A8 Obsidian",
  "mode.edit": "\u7DE8\u8F2F\u6A21\u5F0F",
  "mode.read": "\u95B1\u8B80\u6A21\u5F0F",
  "tabs.body": "\u5167\u6587\u8207\u6E05\u55AE",
  "tabs.bodyDesc": "\u4E00\u822C\u5167\u6587\u3001\u7A7A\u767D\u884C\u8207\u6E05\u55AE\u9593\u8DDD\u8A2D\u5B9A\u3002",
  "tabs.headings": "\u5167\u6587\u6A19\u984C H1\u2013H6",
  "tabs.headingsDesc": "\u5167\u6587\u5404\u5C64\u7D1A\u6A19\u984C\u7684\u884C\u9AD8\u8207\u4E0A\u4E0B\u908A\u8DDD\u3002",
  "tabs.headingDecoration": "\u6A19\u984C\u507D\u5143\u7D20",
  "tabs.headingDecorationDesc": "\u4F48\u666F\u4E3B\u984C\u6A19\u984C\u88DD\u98FE\u7DDA\u7684\u4F4D\u7F6E\u3001\u5C3A\u5BF8\u8207\u504F\u79FB\u3002\u8207\u300C\u5167\u6587\u6A19\u984C H1\u2013H6\u300D\u5171\u7528\u540C\u4E00\u500B\u6A21\u7D44\u958B\u95DC\u3002",
  "tabs.calloutDesc": "Callout \u5361\u7247\u5916\u89C0\u3001\u6A19\u984C\u5217\u3001\u5167\u6587\u8207\u5167\u90E8\u5143\u7D20\u6392\u7248\u3002",
  "context.blockquote": "\u5F15\u7528\u5340\u584A",
  "tabs.blockquoteDesc": "\u5F15\u7528\u5340\u584A\u5167\u7684\u5167\u6587\u3001\u5D4C\u5165\u5F0F\u5167\u5BB9\u3001\u8868\u683C\u8207\u5404\u5C64\u7D1A\u6A19\u984C\u6392\u7248\u3002",
  "tabs.image": "\u5D4C\u5165\u5F0F\u5167\u5BB9",
  "tabs.imageDesc": "\u7D71\u4E00\u8A2D\u5B9A\u5167\u6587\u5716\u7247\u3001\u5F71\u7247\u3001\u97F3\u6A02\u8207\u7368\u7ACB\u7DB2\u9801\u5D4C\u5165\u7684\u5C3A\u5BF8\u3001\u5713\u89D2\u3001\u9593\u8DDD\u8207\u555F\u7528\u958B\u95DC\u3002",
  "tabs.mermaid": "Mermaid \u5716\u8868",
  "tabs.mermaidDesc": "\u76F4\u5411\u8207\u6A6B\u5411 Mermaid \u5716\u8868\u7684\u81EA\u9069\u61C9\u5BEC\u5EA6\u898F\u5247\u3002",
  "tabs.table": "\u5167\u6587\u8868\u683C",
  "tabs.tableDesc": "\u5167\u6587\u8868\u683C\u7684\u5132\u5B58\u683C\u5167\u8DDD\u3001\u6846\u7DDA\u3001\u5713\u89D2\u8207\u5916\u8DDD\u3002",
  "tabs.codeBlock": "\u7A0B\u5F0F\u78BC\u5340\u584A",
  "tabs.codeBlockDesc": "\u7A0B\u5F0F\u78BC\u5340\u584A\u884C\u9AD8\u8207\u5404\u6A21\u5F0F\u7684\u4E0A\u4E0B\u908A\u8DDD\u8A2D\u5B9A\u3002",
  "tabs.headingGap": "\u6A19\u984C\u5F8C\u9996\u500B\u5143\u7D20",
  "tabs.headingGapDesc": "\u6A19\u984C\u5F8C\u63A5\u5167\u6587\u3001\u6E05\u55AE\u3001\u7A0B\u5F0F\u78BC\u5340\u584A\u7B49\u5143\u7D20\u6642\u7684\u9593\u8DDD\u88DC\u511F\u3002",
  "actions.manage": "\u8A2D\u5B9A\u7BA1\u7406",
  "actions.manageDesc": "\u532F\u5165\u3001\u532F\u51FA\u6216\u91CD\u8A2D\u7DE8\u8F2F\u8207\u95B1\u8B80\u5169\u5957\u8A2D\u5B9A\u3002",
  "updateNotes.name": "\u66F4\u65B0\u65E5\u8A8C",
  "updateNotes.description": "\u6AA2\u8996\u76EE\u524D\u7248\u672C\u7684\u6539\u5584\u8207\u4FEE\u6B63\u3002",
  "updateNotes.open": "\u6AA2\u8996\u65E5\u8A8C",
  "updateNotes.updatedTitle": "\u60A8\u5DF2\u66F4\u65B0 Refined Layout\uFF01",
  "updateNotes.updatedDescription": "\u8ACB\u6AA2\u8996\u76EE\u524D\u7248\u672C\u7684\u6539\u5584\u8207\u4FEE\u6B63\u3002",
  "updateNotes.welcomeTitle": "\u6B61\u8FCE\u4F7F\u7528 Refined Layout\uFF01",
  "updateNotes.welcomeDescription": "\u6AA2\u8996\u76EE\u524D\u7248\u672C\u7684\u6539\u5584\u8207\u4FEE\u6B63\u3002",
  "actions.export": "\u532F\u51FA\u8A2D\u5B9A",
  "actions.exportDesc": "\u6AA2\u8996\u4E26\u8907\u88FD\u76EE\u524D\u6392\u7248\u8A2D\u5B9A\u7684 JSON \u5167\u5BB9\uFF0C\u53EF\u9078\u64C7\u5305\u542B\u55AE\u5716\u81EA\u8A02\u80CC\u666F\u3002",
  "actions.import": "\u532F\u5165\u8A2D\u5B9A",
  "actions.importDesc": "\u8CBC\u4E0A\u532F\u51FA\u7684 JSON \u8A2D\u5B9A\u6216\u5F9E JSON \u6A94\u6848\u532F\u5165\uFF0C\u6210\u529F\u5F8C\u7ACB\u5373\u53D6\u4EE3\u76EE\u524D\u8A2D\u5B9A\u3002",
  "actions.resetAll": "\u91CD\u8A2D\u8A2D\u5B9A",
  "actions.resetAllDesc": "\u9084\u539F\u7DE8\u8F2F\u8207\u95B1\u8B80\u5169\u5957\u8A2D\u5B9A\u53CA\u6240\u6709\u6A21\u7D44\u958B\u95DC\u7684\u9810\u8A2D\u503C\uFF0C\u4E26\u6E05\u9664\u6240\u6709\u55AE\u5716\u81EA\u8A02\u80CC\u666F\uFF08\u4FDD\u7559\u4ECB\u9762\u8A9E\u8A00\uFF09\u3002",
  "actions.cancel": "\u53D6\u6D88",
  "actions.close": "\u95DC\u9589",
  "exportModal.title": "\u532F\u51FA\u8A2D\u5B9A",
  "exportModal.description": "\u8907\u88FD\u4E0B\u65B9 JSON \u6587\u5B57\u5373\u53EF\u5206\u4EAB\u6392\u7248\u8A2D\u5B9A\uFF1B\u5982\u9700\u500B\u4EBA\u5B8C\u6574\u5099\u4EFD\u6216\u79FB\u8F49\u88DD\u7F6E\uFF0C\u53EF\u52FE\u9078\u5305\u542B\u55AE\u5716\u81EA\u8A02\u80CC\u666F\u3002",
  "exportModal.includeOverrides": "\u5305\u542B\u55AE\u5716\u81EA\u8A02\u80CC\u666F",
  "exportModal.includeOverridesDescOff": "\u9810\u8A2D\u95DC\u9589\uFF0C\u50C5\u532F\u51FA\u6392\u7248\u53C3\u6578\uFF0C\u4E0D\u9644\u5E36\u672C\u6A5F\u5716\u7247\u8DEF\u5F91\u8207\u5916\u93C8\u7DB2\u5740\uFF0C\u9069\u5408\u5206\u4EAB\u7D66\u4ED6\u4EBA\u3002",
  "exportModal.includeOverridesDescOn": "\u5DF2\u5305\u542B {count} \u7B46\u55AE\u5716\u81EA\u8A02\u80CC\u666F\uFF08\u7D04 {size}\uFF09\uFF0C\u542B\u5EAB\u5167\u8DEF\u5F91\u8207\u5916\u93C8\u7DB2\u5740\uFF0C\u9069\u5408\u500B\u4EBA\u5099\u4EFD\u6216\u79FB\u8F49\u88DD\u7F6E\u3002",
  "exportModal.includeOverridesDescOnEmpty": "\u76EE\u524D\u6709 0 \u7B46\u55AE\u5716\u81EA\u8A02\u80CC\u666F\uFF1B\u532F\u51FA\u5167\u5BB9\u6703\u660E\u78BA\u5305\u542B\u7A7A\u6E05\u55AE\uFF0C\u532F\u5165\u5F8C\u5C07\u6E05\u7A7A\u76EE\u6A19\u5EAB\u7684\u55AE\u5716\u80CC\u666F\u3002",
  "exportModal.copy": "\u8907\u88FD\u5230\u526A\u8CBC\u7C3F",
  "exportModal.copied": "\u5DF2\u8907\u88FD",
  "importModal.title": "\u532F\u5165\u8A2D\u5B9A",
  "importModal.description": "\u5728\u4E0B\u65B9\u8CBC\u4E0A\u532F\u51FA\u7684 JSON \u8A2D\u5B9A\uFF0C\u6216\u5F9E JSON \u6A94\u6848\u8B80\u53D6\u3002\u532F\u5165\u7D14\u6392\u7248\u8A2D\u5B9A\u6703\u4FDD\u7559\u76EE\u524D\u5EAB\u7684\u55AE\u5716\u81EA\u8A02\u80CC\u666F\uFF1B\u532F\u5165\u5B8C\u6574\u5099\u4EFD\u5247\u6703\u4E00\u4F75\u53D6\u4EE3\u3002",
  "importModal.placeholder": "\u5728\u6B64\u8CBC\u4E0A JSON \u8A2D\u5B9A\u6587\u5B57...",
  "importModal.fromFile": "\u5F9E JSON \u6A94\u6848\u532F\u5165",
  "importModal.confirm": "\u532F\u5165",
  "importModal.error": "\u532F\u5165\u5931\u6557\uFF1A{detail}\u3002",
  "resetAll.title": "\u91CD\u8A2D\u6240\u6709\u8A2D\u5B9A\uFF1F",
  "resetAll.description": "\u9019\u6703\u5C07\u7DE8\u8F2F\u8207\u95B1\u8B80\u5169\u5957\u8A2D\u5B9A\u53CA\u6240\u6709\u6A21\u7D44\u958B\u95DC\u9084\u539F\u70BA\u9810\u8A2D\u503C\uFF0C\u4E26\u6E05\u9664\u6240\u6709\u55AE\u5716\u81EA\u8A02\u80CC\u666F\uFF0C\u53D6\u4EE3\u4F60\u76EE\u524D\u7684\u6392\u7248\u8ABF\u6574\u3002\u4ECB\u9762\u8A9E\u8A00\u9078\u64C7\u6703\u4FDD\u7559\u3002",
  "aria.mode": "\u8A2D\u5B9A\u6A21\u5F0F",
  "aria.groups": "\u8A2D\u5B9A\u5206\u7D44",
  "aria.scrollLeft": "\u5411\u5DE6\u6372\u52D5\u5206\u9801",
  "aria.scrollRight": "\u5411\u53F3\u6372\u52D5\u5206\u9801",
  "search.fieldWithMode": "{name}\uFF08{mode}\uFF09",
  "actions.resetSection": "\u9084\u539F\u6B64\u5340\u9810\u8A2D\u503C",
  "aria.headingLevel": "\u6A19\u984C\u5C64\u7D1A",
  "short.headings": "\u5404\u5C64\u7D1A\u6A19\u984C",
  "short.decorationLevels": "\u5404\u5C64\u7D1A\u9AD8\u5EA6\u8207\u88DC\u511F",
  "short.calloutAppearance": "\u5916\u89C0\u8207\u5916\u8DDD",
  "short.calloutTitle": "\u6A19\u984C\u5217",
  "short.calloutSpecialTitle": "\u7279\u6B8A\u6A19\u984C",
  "short.calloutBody": "\u5167\u6587\u8207\u6E05\u55AE",
  "short.calloutHr": "\u5206\u9694\u7DDA",
  "short.calloutEmbeds": "\u5D4C\u5165\u5F0F\u5167\u5BB9",
  "short.calloutMermaid": "Mermaid",
  "short.calloutTable": "\u8868\u683C",
  "short.imageSize": "\u5C3A\u5BF8\u8207\u5916\u89C0",
  "body.group": "\u5167\u6587\u6392\u7248",
  "body.lineHeight": "\u5167\u6587\u884C\u9AD8",
  "body.lineHeightDesc": "\u4E00\u822C\u5167\u6587\u6587\u5B57\u7684\u884C\u9AD8\u3002",
  "body.emptyLine": "\u7A7A\u767D\u884C\u9AD8\u5EA6",
  "body.emptyLineDesc": "CodeMirror \u539F\u59CB\u78BC\u6AA2\u8996\u4E2D\u7A7A\u767D\u884C\u7684\u9AD8\u5EA6\u3002",
  "body.paragraphSpacing": "\u6BB5\u843D\u9593\u8DDD",
  "body.paragraphSpacingDesc": "\u95B1\u8B80\u6AA2\u8996\u4E2D\u4E00\u822C\u6BB5\u843D\u4E4B\u9593\u7684\u5782\u76F4\u9593\u8DDD\u3002",
  "list.group": "\u6E05\u55AE\u9593\u8DDD",
  "list.groupDesc": "\u300C\u9805\u76EE\u300D\u63A7\u5236\u9805\u76EE\u4E4B\u9593\u7684\u9593\u8DDD\uFF1B\u300C\u6574\u9AD4\u300D\u63A7\u5236\u6E05\u55AE\u9996\u9805\u4E0A\u65B9\u8207\u672B\u9805\u4E0B\u65B9\uFF0C\u4E5F\u5C31\u662F\u6E05\u55AE\u8207\u524D\u5F8C\u5167\u5BB9\u7684\u8DDD\u96E2\u3002\u9996\u5C3E\u5169\u7AEF\u7531\u300C\u6574\u9AD4\u300D\u6C7A\u5B9A\uFF0C\u4E0D\u8207\u300C\u9805\u76EE\u300D\u758A\u52A0\u3002",
  "list.itemTop": "\u6E05\u55AE\u9805\u76EE\u4E0A\u9593\u8DDD",
  "list.itemBottom": "\u6E05\u55AE\u9805\u76EE\u4E0B\u9593\u8DDD",
  "list.blockTop": "\u6E05\u55AE\u6574\u9AD4\u4E0A\u9593\u8DDD",
  "list.blockBottom": "\u6E05\u55AE\u6574\u9AD4\u4E0B\u9593\u8DDD",
  "body.listItemTopDesc": "\u5167\u6587\u6E05\u55AE\u4E2D\uFF0C\u5404\u9805\u76EE\u8207\u524D\u4E00\u9805\u7684\u9593\u8DDD\u3002",
  "body.listItemBottomDesc": "\u5167\u6587\u6E05\u55AE\u4E2D\uFF0C\u5404\u9805\u76EE\u8207\u4E0B\u4E00\u9805\u7684\u9593\u8DDD\u3002",
  "body.listBlockTopDesc": "\u5167\u6587\u6E05\u55AE\u9996\u9805\u8207\u524D\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "body.listBlockBottomDesc": "\u5167\u6587\u6E05\u55AE\u672B\u9805\u8207\u5F8C\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "headings.firstLine": "\u6587\u4EF6\u9996\u884C",
  "headings.firstTop": "\u9996\u884C\u6A19\u984C\u9802\u90E8\u88DC\u511F",
  "headings.firstTopDesc": "\u6587\u4EF6\u7B2C\u4E00\u884C\u662F\u6A19\u984C\u6642\u7684\u9802\u90E8\u5FAE\u8ABF\u88DC\u511F\u3002",
  "headings.group": "\u5404\u5C64\u7D1A\u6A19\u984C\u6392\u7248\u8207\u9593\u8DDD",
  "headings.lineHeight": "{level} \u884C\u9AD8",
  "headings.top": "{level} \u4E0A\u9593\u8DDD",
  "headings.bottom": "{level} \u4E0B\u9593\u8DDD",
  "headings.lineHeightDesc": "\u6A19\u984C\u6587\u5B57\u884C\u9AD8\u3002",
  "headings.topDesc": "\u6A19\u984C\u9802\u90E8\u9593\u8DDD\u3002",
  "headings.bottomDesc": "\u6A19\u984C\u5E95\u90E8\u9593\u8DDD\u3002",
  "decoration.group": "\u4F4D\u7F6E\u8207\u5916\u89C0",
  "decoration.groupDesc": "\u8ABF\u6574\u4F48\u666F\u4E3B\u984C\u65E2\u6709\u7684\u6A19\u984C ::before \u507D\u5143\u7D20\u88DD\u98FE\u7DDA\uFF1B\u82E5\u4E3B\u984C\u672A\u63D0\u4F9B\u6A19\u984C\u507D\u5143\u7D20\uFF0C\u4E0D\u6703\u65B0\u589E\u88DD\u98FE\u3002",
  "decoration.left": "\u6C34\u5E73\u504F\u79FB",
  "decoration.leftDesc": "\u507D\u5143\u7D20\u76F8\u5C0D\u65BC\u6A19\u984C\u6587\u5B57\u7684\u6C34\u5E73\u504F\u79FB\u4F4D\u7F6E\u3002",
  "decoration.width": "\u5BEC\u5EA6",
  "decoration.widthDesc": "\u507D\u5143\u7D20\u88DD\u98FE\u7DDA\u7684\u5BEC\u5EA6\u3002",
  "decoration.radius": "\u5713\u89D2",
  "decoration.radiusDesc": "\u507D\u5143\u7D20\u88DD\u98FE\u7DDA\u7684\u5713\u89D2\u534A\u5F91\u3002",
  "decoration.right": "\u53F3\u9593\u8DDD",
  "decoration.rightDesc": "\u507D\u5143\u7D20\u53F3\u5074\u8207\u6A19\u984C\u6587\u5B57\u7684\u8DDD\u96E2\u3002",
  "decoration.firstOffset": "\u6587\u4EF6\u9996\u6A19\u984C\u984D\u5916\u88DC\u511F",
  "decoration.firstOffsetDesc": "\u50C5\u5728\u6587\u4EF6\u7B2C\u4E00\u884C\u5C31\u662F\u6A19\u984C\u6642\u758A\u52A0\uFF1B\u6B63\u503C\u5411\u4E0B\uFF0C\u8CA0\u503C\u5411\u4E0A\u3002",
  "decoration.levels": "\u5404\u5C64\u7D1A\u6A19\u984C\u88DD\u98FE\u9AD8\u5EA6\u8207\u5782\u76F4\u88DC\u511F",
  "decoration.height": "{level} \u9AD8\u5EA6",
  "decoration.offset": "{level} \u5782\u76F4\u88DC\u511F",
  "decoration.heightDesc": "\u507D\u5143\u7D20\u9AD8\u5EA6\u3002",
  "decoration.offsetDesc": "\u4EE5\u7B2C\u4E00\u884C\u5782\u76F4\u7F6E\u4E2D\u70BA\u57FA\u6E96\u5FAE\u8ABF\uFF1B\u6B63\u503C\u5411\u4E0B\uFF0C\u8CA0\u503C\u5411\u4E0A\u3002",
  "callout.appearance": "\u5361\u7247\u5916\u89C0\u8207\u5916\u8DDD",
  "callout.radius": "\u5361\u7247\u5713\u89D2",
  "callout.radiusDesc": "Callout \u5361\u7247\u5713\u89D2\u534A\u5F91\u3002",
  "callout.marginTop": "\u5361\u7247\u4E0A\u5916\u8DDD",
  "callout.marginTopDesc": "Callout \u8207\u524D\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "callout.marginBottom": "\u5361\u7247\u4E0B\u5916\u8DDD",
  "callout.marginBottomDesc": "Callout \u8207\u5F8C\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "callout.nestedMarginTop": "\u5DE2\u72C0\u5361\u7247\u4E0A\u5916\u8DDD",
  "callout.nestedMarginTopDesc": "\u5DE2\u72C0\u4F4D\u65BC\u5176\u4ED6 Callout \u5167\u90E8\u7684 Callout \u8207\u4E0A\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\uFF1B\u4E0D\u6703\u8986\u5BEB\u6A19\u984C\u7DCA\u9130\u5143\u7D20\u7684\u5C08\u5C6C\u9593\u8DDD\u3002",
  "callout.nestedMarginBottom": "\u5DE2\u72C0\u5361\u7247\u4E0B\u5916\u8DDD",
  "callout.nestedMarginBottomDesc": "\u5DE2\u72C0\u4F4D\u65BC\u5176\u4ED6 Callout \u5167\u90E8\u7684 Callout \u8207\u4E0B\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "callout.padding": "\u5361\u7247\u5167\u8DDD",
  "callout.paddingTop": "\u5361\u7247\u4E0A\u5167\u8DDD",
  "callout.paddingTopDesc": "Callout \u5361\u7247\u9802\u90E8\u5167\u8DDD\u3002",
  "callout.paddingBottom": "\u5361\u7247\u4E0B\u5167\u8DDD",
  "callout.paddingBottomDesc": "Callout \u5361\u7247\u5E95\u90E8\u5167\u8DDD\u3002",
  "callout.paddingLeft": "\u5361\u7247\u5DE6\u5167\u8DDD",
  "callout.paddingLeftDesc": "Callout \u5361\u7247\u5DE6\u5074\u5167\u8DDD\u3002",
  "callout.paddingRight": "\u5361\u7247\u53F3\u5167\u8DDD",
  "callout.paddingRightDesc": "Callout \u5361\u7247\u53F3\u5074\u5167\u8DDD\u3002",
  "callout.stripContentIndent": "\u5F37\u5236\u6D88\u9664\u5167\u5BB9\u5340\u5DE6\u5074\u7E2E\u6392",
  "callout.stripContentIndentDesc": "\u5C07 Callout \u5167\u5BB9\u5BB9\u5668\uFF08.callout-content\uFF09\u7684\u5DE6\u5074\u5167\u5916\u8DDD\u6B78\u96F6\uFF0C\u6D88\u9664 Obsidian \u6216\u90E8\u5206\u4F48\u666F\u4E3B\u984C\u9810\u8A2D\u52A0\u5165\u7684\u984D\u5916\u7E2E\u6392\uFF1B\u4E0D\u5F71\u97FF\u5361\u7247\u672C\u8EAB\u7684\u5167\u8DDD\u8207\u4E0A\u4E0B\u9593\u8DDD\u3002",
  "callout.title": "\u6A19\u984C\u5217\u6392\u7248\u8207\u4E00\u822C\u5167\u8DDD",
  "callout.titleLineHeight": "\u6A19\u984C\u884C\u9AD8",
  "callout.titleLineHeightDesc": "\u6A19\u984C\u5217\u6587\u5B57\u884C\u9AD8\u3002",
  "callout.titleTop": "\u6A19\u984C\u4E0A\u5167\u8DDD",
  "callout.titleTopDesc": "\u6A19\u984C\u5217\u9802\u90E8\u5167\u8DDD\u3002",
  "callout.titleBottom": "\u6A19\u984C\u4E0B\u5167\u8DDD",
  "callout.titleBottomDesc": "\u6A19\u984C\u5217\u5E95\u90E8\u5167\u8DDD\uFF1B\u50C5\u6709\u6A19\u984C\u3001\u5DF2\u647A\u758A\u6216\u5F8C\u63A5\u6A19\u984C\u6642\uFF0C\u6703\u81EA\u52D5\u6291\u5236\u885D\u7A81\u7684\u7A7A\u767D\u3002",
  "callout.titleLeft": "\u6A19\u984C\u5DE6\u5167\u8DDD",
  "callout.titleLeftDesc": "\u6A19\u984C\u5217\u5DE6\u5074\u5167\u8DDD\u3002",
  "callout.titleRight": "\u6A19\u984C\u53F3\u5167\u8DDD",
  "callout.titleRightDesc": "\u6A19\u984C\u5217\u53F3\u5074\u5167\u8DDD\u3002",
  "callout.specialTitle": "\u7279\u6B8A\u72C0\u614B\u6A19\u984C\u5217\u5167\u8DDD",
  "callout.titleOnlyTop": "\u50C5\u6709\u6A19\u984C\u6642\u4E0A\u5167\u8DDD",
  "callout.titleOnlyTopDesc": "Callout \u50C5\u6709\u6A19\u984C\u6642\u7684\u9802\u90E8\u5167\u8DDD\u3002",
  "callout.titleOnlyBottom": "\u50C5\u6709\u6A19\u984C\u6642\u4E0B\u5167\u8DDD",
  "callout.titleOnlyBottomDesc": "Callout \u50C5\u6709\u6A19\u984C\u6642\u7684\u5E95\u90E8\u5167\u8DDD\uFF1B\u7368\u7ACB\u65BC\u6709\u5167\u5BB9 Callout \u7684\u5361\u7247\u4E0B\u5167\u8DDD\u3002",
  "callout.collapsedTop": "\u647A\u758A\u72C0\u614B\u4E0A\u5167\u8DDD",
  "callout.collapsedTopDesc": "\u5DF2\u647A\u758A Callout \u7684\u9802\u90E8\u5167\u8DDD\u3002",
  "callout.collapsedBottom": "\u647A\u758A\u72C0\u614B\u4E0B\u5167\u8DDD",
  "callout.collapsedBottomDesc": "\u5DF2\u647A\u758A Callout \u7684\u5E95\u90E8\u5167\u8DDD\u3002",
  "context.bodyGroup": "\u5167\u90E8\u5167\u6587\u8207\u6E05\u55AE",
  "context.lineHeight": "\u5167\u90E8\u5167\u6587\u884C\u9AD8",
  "callout.lineHeightDesc": "Callout \u5167\u6587\u884C\u9AD8\uFF0C\u7368\u7ACB\u65BC\u4E00\u822C\u5167\u6587\u3002",
  "context.paragraphSpacing": "\u5167\u90E8\u6BB5\u843D\u9593\u8DDD",
  "callout.paragraphSpacingDesc": "Callout \u6BB5\u843D\u9593\u8DDD\u3002",
  "callout.listItemTopDesc": "Callout \u6E05\u55AE\u4E2D\uFF0C\u5404\u9805\u76EE\u8207\u524D\u4E00\u9805\u7684\u9593\u8DDD\u3002",
  "callout.listItemBottomDesc": "Callout \u6E05\u55AE\u4E2D\uFF0C\u5404\u9805\u76EE\u8207\u4E0B\u4E00\u9805\u7684\u9593\u8DDD\u3002",
  "callout.listBlockTopDesc": "Callout \u6E05\u55AE\u9996\u9805\u8207\u524D\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "callout.listBlockBottomDesc": "Callout \u6E05\u55AE\u672B\u9805\u8207\u5F8C\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "callout.lastList": "\u672B\u5C3E\u6E05\u55AE\u6574\u9AD4\u4E0B\u9593\u8DDD",
  "callout.lastListDesc": "\u6E05\u55AE\u662F Callout \u6700\u5F8C\u4E00\u500B\u5143\u7D20\u6642\uFF0C\u8986\u5BEB\u300C\u6E05\u55AE\u6574\u9AD4\u4E0B\u9593\u8DDD\u300D\u3002",
  "callout.hr": "Callout \u5167\u90E8\u5206\u9694\u7DDA",
  "callout.hrMarginTop": "\u5206\u9694\u7DDA\u4E0A\u9593\u8DDD",
  "callout.hrMarginTopDesc": "\u5206\u9694\u7DDA\u8207\u4E0A\u65B9\u5167\u5BB9\u4E4B\u9593\u7684\u8DDD\u96E2\u3002",
  "callout.hrMarginBottom": "\u5206\u9694\u7DDA\u4E0B\u9593\u8DDD",
  "callout.hrMarginBottomDesc": "\u5206\u9694\u7DDA\u8207\u4E0B\u65B9\u5167\u5BB9\u4E4B\u9593\u7684\u8DDD\u96E2\u3002",
  "callout.image": "Callout \u5167\u90E8\u5D4C\u5165\u5F0F\u5167\u5BB9",
  "callout.embedMarginTop": "\u5167\u90E8\u4E0A\u9593\u8DDD",
  "callout.embedMarginTopDesc": "Callout \u5167\u5716\u7247\u6216\u5DF2\u555F\u7528\u7684\u5D4C\u5165\u5361\u7247\u8207\u4E0A\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\uFF1B\u4E0D\u6703\u8986\u5BEB\u6A19\u984C\u7DCA\u9130\u5143\u7D20\u7684\u5C08\u5C6C\u9593\u8DDD\u3002",
  "callout.embedMarginBottom": "\u5167\u90E8\u4E0B\u9593\u8DDD",
  "callout.embedMarginBottomDesc": "Callout \u5167\u5716\u7247\u6216\u5DF2\u555F\u7528\u7684\u5D4C\u5165\u5361\u7247\u8207\u4E0B\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "callout.lastEmbed": "\u672B\u5C3E\u5D4C\u5165\u5F0F\u5167\u5BB9\u4E0B\u9593\u8DDD",
  "callout.lastEmbedDesc": "\u5716\u7247\u6216\u5DF2\u555F\u7528\u7684\u5D4C\u5165\u5361\u7247\u662F Callout \u6700\u5F8C\u4E00\u500B\u5143\u7D20\u6642\uFF0C\u8986\u5BEB\u300C\u5167\u90E8\u4E0B\u9593\u8DDD\u300D\u3002",
  "callout.mermaid": "Callout \u5167\u90E8 Mermaid \u5716\u8868",
  "callout.mermaidMarginTop": "\u5167\u90E8\u4E0A\u9593\u8DDD",
  "callout.mermaidMarginTopDesc": "Callout \u5167 Mermaid \u5716\u8868\u8207\u4E0A\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\uFF1B\u4F5C\u70BA\u9996\u500B\u5143\u7D20\u6642\u4FDD\u7559\u6A19\u984C\u5217\u929C\u63A5\u3002",
  "callout.mermaidMarginBottom": "\u5167\u90E8\u4E0B\u9593\u8DDD",
  "callout.mermaidMarginBottomDesc": "Callout \u5167 Mermaid \u5716\u8868\u8207\u4E0B\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "callout.lastMermaid": "\u672B\u5C3E Mermaid \u5716\u8868\u4E0B\u9593\u8DDD",
  "callout.lastMermaidDesc": "Mermaid \u5716\u8868\u662F Callout \u6700\u5F8C\u4E00\u500B\u5143\u7D20\u6642\uFF0C\u8986\u5BEB\u300C\u5167\u90E8\u4E0B\u9593\u8DDD\u300D\u3002",
  "callout.table": "Callout \u5167\u90E8\u8868\u683C",
  "callout.lastTable": "\u672B\u5C3E\u8868\u683C\u4E0B\u9593\u8DDD",
  "callout.lastTableDesc": "\u8868\u683C\u662F Callout \u6700\u5F8C\u4E00\u500B\u5143\u7D20\u6642\uFF0C\u8986\u5BEB\u300C\u8868\u683C\u4E0B\u9593\u8DDD\u300D\u3002",
  "blockquote.lineHeightDesc": "\u5F15\u7528\u5340\u584A\u5167\u6587\u884C\u9AD8\uFF0C\u7368\u7ACB\u65BC\u4E00\u822C\u5167\u6587\u3002",
  "blockquote.paragraphSpacingDesc": "\u5F15\u7528\u5340\u584A\u6BB5\u843D\u9593\u8DDD\u3002",
  "blockquote.listItemTopDesc": "\u5F15\u7528\u5340\u584A\u6E05\u55AE\u4E2D\uFF0C\u5404\u9805\u76EE\u8207\u524D\u4E00\u9805\u7684\u9593\u8DDD\u3002",
  "blockquote.listItemBottomDesc": "\u5F15\u7528\u5340\u584A\u6E05\u55AE\u4E2D\uFF0C\u5404\u9805\u76EE\u8207\u4E0B\u4E00\u9805\u7684\u9593\u8DDD\u3002",
  "blockquote.listBlockTopDesc": "\u5F15\u7528\u5340\u584A\u6E05\u55AE\u9996\u9805\u8207\u524D\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "blockquote.listBlockBottomDesc": "\u5F15\u7528\u5340\u584A\u6E05\u55AE\u672B\u9805\u8207\u5F8C\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "blockquote.image": "\u5F15\u7528\u5340\u584A\u5167\u90E8\u5D4C\u5165\u5F0F\u5167\u5BB9",
  "blockquote.embedMarginTopDesc": "\u5F15\u7528\u5340\u584A\u5167\u5716\u7247\u6216\u5DF2\u555F\u7528\u7684\u5D4C\u5165\u5361\u7247\u8207\u4E0A\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\uFF1B\u4E0D\u6703\u8986\u5BEB\u6A19\u984C\u7DCA\u9130\u5143\u7D20\u7684\u5C08\u5C6C\u9593\u8DDD\u3002",
  "blockquote.embedMarginBottomDesc": "\u5F15\u7528\u5340\u584A\u5167\u5716\u7247\u6216\u5DF2\u555F\u7528\u7684\u5D4C\u5165\u5361\u7247\u8207\u4E0B\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "blockquote.table": "\u5F15\u7528\u5340\u584A\u5167\u90E8\u8868\u683C",
  "context.headings": "{context} \u5167\u90E8\u5404\u5C64\u7D1A\u6A19\u984C (H1\u2013H6)",
  "context.headingLineHeightDesc": "\u5167\u90E8\u6A19\u984C\u884C\u9AD8\u3002",
  "context.headingTopDesc": "\u5167\u90E8\u6A19\u984C\u9802\u90E8\u9593\u8DDD\u3002",
  "context.headingBottomDesc": "\u5167\u90E8\u6A19\u984C\u5E95\u90E8\u9593\u8DDD\u3002",
  "image.group": "\u5167\u6587\u5D4C\u5165\u5F0F\u5167\u5BB9\u5C3A\u5BF8\u8207\u5916\u89C0",
  "image.marginTop": "\u4E0A\u9593\u8DDD",
  "image.marginBottom": "\u4E0B\u9593\u8DDD",
  "image.marginTopEditDesc": "\u5D4C\u5165\u5F0F\u5167\u5BB9\u4E0A\u65B9\u7684\u7559\u767D\u3002\u539F\u59CB\u78BC\u4E2D\u7684\u5BE6\u969B\u7A7A\u767D\u884C\u4ECD\u7531\u300C\u5167\u6587 \u2192 \u7A7A\u767D\u884C\u9AD8\u5EA6\u300D\u63A7\u5236\u3002",
  "image.marginBottomEditDesc": "\u5D4C\u5165\u5F0F\u5167\u5BB9\u4E0B\u65B9\u7684\u7559\u767D\u3002\u539F\u59CB\u78BC\u4E2D\u7684\u5BE6\u969B\u7A7A\u767D\u884C\u4ECD\u7531\u300C\u5167\u6587 \u2192 \u7A7A\u767D\u884C\u9AD8\u5EA6\u300D\u63A7\u5236\u3002",
  "image.marginTopReadDesc": "\u5167\u6587\u5D4C\u5165\u5F0F\u5167\u5BB9\u7684\u4E0A\u908A\u754C\uFF0C\u53D6\u4EE3\u539F\u6709\u7684\u6BB5\u843D\u4E0A\u908A\u754C\u3002",
  "image.marginBottomReadDesc": "\u5167\u6587\u5D4C\u5165\u5F0F\u5167\u5BB9\u7684\u4E0B\u908A\u754C\uFF0C\u53D6\u4EE3\u539F\u6709\u7684\u6BB5\u843D\u4E0B\u908A\u754C\u3002",
  "image.maxWidth": "\u6700\u5927\u5BEC\u5EA6",
  "image.maxWidthDesc": "\u76F8\u5C0D\u65BC\u6240\u5728\u5167\u5BB9\u5340\u57DF\u7684\u6700\u5927\u5BEC\u5EA6\uFF1B\u5E73\u53F0\u539F\u6709\u4E0A\u9650\u3001\u56FA\u5B9A\u5C3A\u5BF8\u64AD\u653E\u5668\u53CA\u539F\u672C\u8F03\u7A84\u7684\u5361\u7247\u4E0D\u6703\u88AB\u5F37\u884C\u62C9\u5BEC\u3002",
  "image.radius": "\u5713\u89D2",
  "image.radiusDesc": "\u5716\u7247\u8207\u5D4C\u5165\u5361\u7247\u7684\u5713\u89D2\u534A\u5F91\u3002\u5C0A\u91CD\u5361\u7247\u5167\u5EFA\u7684\u884C\u5167\u5713\u89D2\uFF08\u5982 Spotify\uFF09\u53CA\u539F\u751F\u97F3\u8A0A\u64AD\u653E\u689D\uFF1B\u8A2D\u70BA 0 \u6642\u4E0D\u5E72\u9810\u672A\u5E36\u5713\u89D2\u7684\u5361\u7247\uFF0C\u5716\u7247\u8207\u5F71\u7247\u8B8A\u70BA\u76F4\u89D2\u3002",
  "embeds.group": "\u5D4C\u5165\u985E\u578B\u958B\u95DC",
  "embeds.groupDesc": "\u5206\u5225\u63A7\u5236\u63DB\u884C\u7368\u7ACB\u5716\u7247\u3001\u5F71\u97F3\u5A92\u9AD4\u5361\u7247\u8207\u5176\u4ED6\u7368\u7ACB\u7DB2\u9801\u5D4C\u5165\u5361\u7247\u7684\u6392\u7248\uFF0C\u8DE8\u5167\u6587\u3001Callout\u3001\u5F15\u7528\u5340\u584A\u8207\u6A19\u984C\u5F8C\u9593\u8DDD\u751F\u6548\u3002",
  "embeds.media": "\u5F71\u97F3\u8207\u672C\u5730\u5A92\u9AD4\u6392\u7248",
  "embeds.mediaDesc": "\u555F\u7528\u672C\u5730\u5F71\u97F3\u3001\u5916\u9023\u5F71\u7247\u4EE5\u53CA\u4E3B\u6D41\u5F71\u7247\u3001\u97F3\u6A02\u8207 Podcast \u5E73\u53F0\u5D4C\u5165\u5361\u7247\u7684\u6392\u7248\u3002\u95DC\u9589\u5F8C\u4E0D\u5F71\u97FF\u4E00\u822C\u5716\u7247\u3002",
  "embeds.generic": "\u5176\u4ED6\u7368\u7ACB\u5D4C\u5165\u5361\u7247\u6392\u7248",
  "embeds.genericDesc": "\u555F\u7528\u7368\u5360\u4E00\u884C\u7684\u5176\u4ED6\u7DB2\u9801 iframe\uFF08\u5982\u5730\u5716\u3001\u65E5\u66C6\u3001\u8CBC\u6587\u3001\u6587\u4EF6\u7B49\uFF09\u7684\u7F6E\u4E2D\u3001\u6700\u5927\u5BEC\u5EA6\u4E0A\u9650\u3001\u5713\u89D2\u8207\u9593\u8DDD\u8A2D\u5B9A\u3002",
  "embeds.lineBreakImages": "\u63DB\u884C\u5F8C\u7368\u7ACB\u5716\u7247\u6392\u7248",
  "embeds.lineBreakImagesDesc": "\u5C07\u6587\u5B57\u5F8C\u76F4\u63A5\u63DB\u884C\uFF08\u672A\u9694\u7A7A\u884C\uFF09\u4E14\u7368\u5360\u4E00\u884C\u7684\u55AE\u5F35\u5716\u7247\u5957\u7528\u7368\u7ACB\u5716\u7247\u6392\u7248\uFF08\u7F6E\u4E2D\u3001\u5713\u89D2\u8207\u6700\u5927\u5BEC\u5EA6\u4E0A\u9650\uFF09\uFF0C\u8DE8\u5167\u6587\u3001Callout \u8207\u5F15\u7528\u5340\u584A\u751F\u6548\u3002\u958B\u555F\u56B4\u683C\u63DB\u884C\u6642\u5C0A\u91CD Obsidian \u539F\u751F\u884C\u5167\u6392\u7248\u3002",
  "imageBg.group": "\u900F\u660E\u5716\u7247\u80CC\u666F",
  "imageBg.groupDesc": "\u81EA\u52D5\u5075\u6E2C\u5305\u542B SVG \u6A94\u6848\u5728\u5167\u7684\u900F\u660E\u5E95\u5716\u7247\uFF0C\u5728\u524D\u666F\u6587\u5B57\u6216\u7DDA\u689D\u8207\u76EE\u524D\u4E3B\u984C\u80CC\u666F\u63A5\u8FD1\u6642\u88DC\u5145\u67D4\u548C\u5E95\u8272\u3002",
  "imageBg.enabled": "\u555F\u7528\u900F\u660E\u5E95\u5716\u7247\u81EA\u52D5\u588A\u5E95",
  "imageBg.enabledDesc": "\u5075\u6E2C\u5167\u6587\u8207 Callout \u5167\u5DF2\u8F09\u5165\u5716\u7247\u7684\u900F\u660E\u5EA6\u8207\u524D\u666F\u660E\u6697\uFF0C\u50C5\u5728\u9700\u8981\u6642\u88DC\u5145\u80CC\u666F\u8272\u3002",
  "imageBg.inlineEnabled": "\u884C\u5167\u5716\u7247\u81EA\u52D5\u588A\u5E95",
  "imageBg.inlineEnabledDesc": "\u958B\u555F\u5F8C\uFF0C\u5167\u6587\u6216 Callout \u4E2D\u8207\u6587\u5B57\u6DF7\u6392\u3001\u6216\u540C\u884C\u4E26\u6392\u7684\u900F\u660E\u5716\u7247\u4E5F\u6703\u53C3\u8207\u81EA\u52D5\u5075\u6E2C\u8207\u588A\u5E95\uFF08\u4E0D\u9644\u52A0\u5916\u6846\u7559\u767D\uFF09\uFF1B\u95DC\u9589\u6642\u4ECD\u53EF\u900F\u904E\u53F3\u9375\u55AE\u7368\u6307\u5B9A\u80CC\u666F\u8272\u3002",
  "imageBg.dark": "\u6DF1\u8272\u6A21\u5F0F\u80CC\u666F\u8272",
  "imageBg.darkDesc": "\u5728\u6DF1\u8272\u6A21\u5F0F\u4E0B\uFF0C\u70BA\u5305\u542B\u6DF1\u8272\u6587\u5B57\u6216\u7DDA\u689D\u7684\u900F\u660E\u5716\u7247\u88DC\u5145\u7684\u80CC\u666F\u8272\u3002",
  "imageBg.light": "\u6DFA\u8272\u6A21\u5F0F\u80CC\u666F\u8272",
  "imageBg.lightDesc": "\u5728\u6DFA\u8272\u6A21\u5F0F\u4E0B\uFF0C\u70BA\u5305\u542B\u6DFA\u8272\u6587\u5B57\u6216\u7DDA\u689D\u7684\u900F\u660E\u5716\u7247\u88DC\u5145\u7684\u80CC\u666F\u8272\u3002",
  "imageBg.corsFallback": "\u8DE8\u7DB2\u57DF\u5916\u9023\u5716\u7247\u56DE\u9000\u80CC\u666F\u8272",
  "imageBg.corsFallbackDesc": "\u5916\u9023\u5716\u7247\u56E0\u700F\u89BD\u5668\u8DE8\u4F86\u6E90\u9650\u5236\uFF08CORS\uFF09\u7121\u6CD5\u8B80\u53D6\u50CF\u7D20\u6642\u7684\u8655\u7406\u65B9\u5F0F\uFF08\u5DF2\u81EA\u52D5\u6392\u9664 JPG\u3001BMP \u7B49\u4E0D\u900F\u660E\u683C\u5F0F\uFF09\u3002",
  "imageBg.presetOff": "\u95DC",
  "imageBg.presetNeutralGray": "\u4E2D\u6027\u6DFA\u7070",
  "imageBg.presetCustom": "\u81EA\u8A02\u984F\u8272",
  "imageBg.presetAuto": "\u8DDF\u96A8\u81EA\u52D5\u5075\u6E2C",
  "imageBg.contextMenu": "\u55AE\u7368\u6307\u5B9A\u80CC\u666F\u8272",
  "imageBg.modalTitle": "\u55AE\u7368\u6307\u5B9A\u5716\u7247\u80CC\u666F\u8272",
  "imageBg.modalMode": "\u80CC\u666F\u6A21\u5F0F",
  "imageBg.modalModeDesc": "\u70BA\u9019\u5F35\u5716\u7247\u55AE\u7368\u6307\u5B9A\u80CC\u666F\u8272\uFF0C\u6216\u6062\u5FA9\u8DDF\u96A8\u81EA\u52D5\u5075\u6E2C\u3002",
  "imageBg.modalColor": "\u81EA\u8A02\u984F\u8272",
  "imageBg.modalColorDesc": "\u4F7F\u7528\u9078\u8272\u5668\u6216\u8F38\u5165\u5341\u516D\u9032\u4F4D\u8272\u78BC\uFF08\u4F8B\u5982 #dcdfe4\uFF09\u3002",
  "imageBg.modalSwatches": "\u5E38\u7528\u8272\u7968",
  "imageBg.modalPreview": "\u6548\u679C\u9810\u89BD",
  "imageBg.statusAutoDetected": "\u76EE\u524D\u72C0\u614B\uFF1A\u5DF2\u7531\u81EA\u52D5\u5075\u6E2C\u5957\u7528\u80CC\u666F",
  "imageBg.statusAutoNone": "\u76EE\u524D\u72C0\u614B\uFF1A\u81EA\u52D5\u5075\u6E2C\u5224\u5B9A\u7121\u9700\u588A\u5E95",
  "imageBg.statusPending": "\u76EE\u524D\u72C0\u614B\uFF1A\u5716\u7247\u5C1A\u672A\u8F09\u5165\u5B8C\u6210\uFF0C\u66AB\u672A\u5206\u6790",
  "imageBg.statusDisabled": "\u76EE\u524D\u72C0\u614B\uFF1A\u76EE\u524D\u6A21\u5F0F\u6216\u4E3B\u984C\u672A\u555F\u7528\u81EA\u52D5\u588A\u5E95",
  "imageBg.statusInlineDisabled": "\u76EE\u524D\u72C0\u614B\uFF1A\u884C\u5167\u5716\u7247\u81EA\u52D5\u588A\u5E95\u5DF2\u95DC\u9589\uFF08\u53EF\u55AE\u7368\u6307\u5B9A\u80CC\u666F\u8272\uFF09",
  "imageBg.statusCors": "\u76EE\u524D\u72C0\u614B\uFF1A\u8DE8\u7DB2\u57DF\u5916\u9023\u5716\u7247\uFF08\u4F9D\u56DE\u9000\u8A2D\u5B9A\u8655\u7406\u4E2D\uFF09",
  "imageBg.statusCorsOff": "\u76EE\u524D\u72C0\u614B\uFF1A\u8DE8\u7DB2\u57DF\u5916\u9023\u5716\u7247\uFF08\u56DE\u9000\u80CC\u666F\u5DF2\u95DC\u9589\uFF09",
  "imageBg.statusCorsOpaque": "\u76EE\u524D\u72C0\u614B\uFF1A\u8DE8\u7DB2\u57DF\u5916\u9023\u5716\u7247\uFF08\u4E0D\u900F\u660E\u683C\u5F0F\uFF0C\u5DF2\u7565\u904E\u56DE\u9000\u588A\u5E95\uFF09",
  "imageBg.statusOverride": "\u76EE\u524D\u72C0\u614B\uFF1A\u5DF2\u555F\u7528\u55AE\u5716\u81EA\u8A02\u80CC\u666F",
  "imageBg.statusHashHint": "\u76EE\u524D\u72C0\u614B\uFF1A\u53D7\u9023\u7D50\u672B\u5C3E\u6A19\u8A18\u63A7\u5236\uFF08#no-bg / #light-bg\uFF09",
  "imageBg.statusInvert": "\u76EE\u524D\u72C0\u614B\uFF1A\u6DF1\u8272\u6A21\u5F0F\u4E0B\u5DF2\u555F\u7528\u539F\u751F\u53CD\u8272\uFF08#invert\uFF09\uFF0C\u5DF2\u7565\u904E\u81EA\u52D5\u588A\u5E95",
  "imageOverrides.name": "\u900F\u660E\u5716\u7247\u80CC\u666F\u7BA1\u7406",
  "imageOverrides.description": "\u7576\u60A8\u70BA\u90E8\u5206\u900F\u660E\u5E95\u8272\u5716\u7247\u9078\u64C7\u4E86\u300C\u8DDF\u96A8\u81EA\u52D5\u5075\u6E2C\u300D\u4EE5\u5916\u7684\u80CC\u666F\u8272\u8A2D\u5B9A\u6642\uFF0C\u5916\u639B\u7A0B\u5F0F\u6703\u8A18\u9304\u984F\u8272\u8CC7\u6599\u3002\u60A8\u53EF\u4EE5\u5728\u9019\u88E1\u7BA1\u7406\u9019\u4E9B\u8CC7\u6599\u3002",
  "imageOverrides.summaryEmpty": "\u5C1A\u7121\u5DF2\u5132\u5B58\u7684\u55AE\u5716\u81EA\u8A02\u80CC\u666F\u7D00\u9304\u3002\u53EF\u5728\u7B46\u8A18\u4E2D\u53F3\u9375\u9EDE\u64CA\u5716\u7247\u55AE\u7368\u6307\u5B9A\u80CC\u666F\u8272\u3002",
  "imageOverrides.manage": "\u7BA1\u7406",
  "imageOverrides.modalTitle": "\u900F\u660E\u5716\u7247\u80CC\u666F\u7BA1\u7406",
  "imageOverrides.totalCount": "\u5171 {count} \u7B46\u7D00\u9304",
  "imageOverrides.estimatedSize": "\u7D04 {size}",
  "imageOverrides.filterAll": "\u5168\u90E8",
  "imageOverrides.sourceVault": "\u5EAB\u5167\u5716\u7247",
  "imageOverrides.sourceUrl": "\u5916\u93C8\u5716\u7247",
  "imageOverrides.sourceData": "\u5167\u5D4C\u8CC7\u6599",
  "imageOverrides.sourceOther": "\u5176\u4ED6\u4F86\u6E90",
  "imageOverrides.filterMissing": "\u672C\u6A5F\u7F3A\u5931",
  "imageOverrides.checkMissing": "\u6AA2\u67E5\u6A94\u6848\u5B8C\u6574\u6027",
  "imageOverrides.checkMissingTooltip": "\u6AA2\u67E5\u5DF2\u8A18\u9304\u7684\u672C\u6A5F\u5716\u7247\u6A94\u6848\u5728\u76EE\u524D\u7B46\u8A18\u5EAB\u4E2D\u662F\u5426\u4ECD\u7136\u5B58\u5728\uFF08\u4E0D\u5305\u62EC\u7DB2\u8DEF\u5716\u7247\uFF09\u3002",
  "imageOverrides.checkNoneMissing": "\u6AA2\u67E5\u5B8C\u6210\uFF1A\u6240\u6709\u5DF2\u7D00\u9304\u7684\u5EAB\u5167\u5716\u7247\u5728\u672C\u6A5F\u7686\u5B58\u5728\u3002",
  "imageOverrides.checkFoundMissing": "\u5728\u672C\u6A5F\u627E\u4E0D\u5230 {count} \u7B46\u5EAB\u5167\u5716\u7247\u7D00\u9304\u3002\u82E5\u6B63\u5728\u4F7F\u7528\u591A\u88DD\u7F6E\u540C\u6B65\uFF0C\u8ACB\u78BA\u8A8D\u9644\u4EF6\u5DF2\u540C\u6B65\u5B8C\u6210\u5F8C\u518D\u6E05\u7406\u3002",
  "imageOverrides.cleanMissing": "\u6E05\u7406\u5931\u6548\u7D00\u9304 ({count})",
  "imageOverrides.missingBadge": "\u672C\u6A5F\u627E\u4E0D\u5230",
  "imageOverrides.removeItem": "\u79FB\u9664\u7D00\u9304\u4E26\u6062\u5FA9\u8DDF\u96A8\u81EA\u52D5\u5075\u6E2C",
  "imageOverrides.showMore": "\u986F\u793A\u66F4\u591A\uFF08\u5269\u9918 {remaining} \u7B46\uFF09",
  "imageOverrides.emptyList": "\u76EE\u524D\u5206\u985E\u4E0B\u6C92\u6709\u7D00\u9304\u3002",
  "imageOverrides.clearSource": "\u6E05\u7A7A{source} ({count})",
  "imageOverrides.clearAll": "\u6E05\u7A7A\u5168\u90E8",
  "imageOverrides.clearAllTitle": "\u6E05\u7A7A\u6240\u6709\u55AE\u5716\u81EA\u8A02\u80CC\u666F\uFF1F",
  "imageOverrides.clearAllDesc": "\u9019\u6703\u79FB\u9664\u5168\u90E8 {count} \u7B46\u55AE\u5716\u81EA\u8A02\u80CC\u666F\u7D00\u9304\uFF0C\u6062\u5FA9\u8DDF\u96A8\u81EA\u52D5\u5075\u6E2C\uFF1B\u6392\u7248\u53C3\u6578\u8207\u4ECB\u9762\u8A9E\u8A00\u4E0D\u53D7\u5F71\u97FF\u3002",
  "imageOverrides.clearSourceTitle": "\u6E05\u7A7A{source}\u7684\u55AE\u5716\u80CC\u666F\uFF1F",
  "imageOverrides.clearSourceDesc": "\u9019\u6703\u79FB\u9664 {source} \u4E0B\u7684 {count} \u7B46\u55AE\u5716\u81EA\u8A02\u80CC\u666F\u7D00\u9304\uFF0C\u5176\u4ED6\u4F86\u6E90\u7D00\u9304\u8207\u6392\u7248\u53C3\u6578\u6703\u4FDD\u7559\u3002",
  "imageOverrides.noticeCleared": "Refined Layout\uFF1A\u5DF2\u6E05\u7406 {count} \u7B46\u55AE\u5716\u81EA\u8A02\u80CC\u666F\u7D00\u9304\u3002",
  "imageOverrides.noticeCleanedWithSkipped": "Refined Layout\uFF1A\u5DF2\u6E05\u7406 {removed} \u7B46\u5931\u6548\u7D00\u9304\uFF0C\u53E6\u6709 {skipped} \u500B\u6A94\u6848\u5DF2\u5728\u672C\u6A5F\u91CD\u65B0\u627E\u5230\u4E26\u4FDD\u7559\u3002",
  "actions.save": "\u78BA\u5B9A",
  "mermaid.group": "\u5716\u8868\u81EA\u9069\u61C9\u8207\u5BEC\u5EA6\u898F\u5247",
  "mermaid.groupDesc": "\u4F9D\u5716\u8868\u539F\u59CB\u5BEC\u9AD8\u6BD4\u5340\u5206\u76F4\u5411\u5716\u8207\u4E00\u822C\uFF0F\u6A6B\u5411\u5716\uFF08\u820A\u7248\u8B80\u53D6 viewBox\uFF0CObsidian 1.15+ \u8B80\u53D6\u539F\u59CB\u5BEC\u9AD8\u5C6C\u6027\uFF09\u3002",
  "mermaid.portraitWidth": "\u76F4\u5411\u5716\u6700\u5927\u5BEC\u5EA6",
  "mermaid.portraitWidthDesc": "\u76F4\u5411\u5716\u4EE5\u539F\u59CB\u5C3A\u5BF8\u7F6E\u4E2D\u986F\u793A\uFF0C\u4E0D\u4E3B\u52D5\u653E\u5927\uFF1B\u8D85\u904E\u6B64\u5167\u6587\u5BEC\u5EA6\u6BD4\u4F8B\u6642\u624D\u7B49\u6BD4\u4F8B\u7E2E\u5C0F\u3002",
  "mermaid.portraitRatio": "\u76F4\u5411\u5224\u5B9A\u5BEC\u9AD8\u6BD4",
  "mermaid.portraitRatioDesc": "SVG \u539F\u59CB\u5BEC\u5EA6\u9664\u4EE5\u9AD8\u5EA6\uFF1B\u5C0F\u65BC\u6216\u7B49\u65BC\u6B64\u503C\u6642\u8996\u70BA\u76F4\u5411\u5716\u3002",
  "mermaid.landscapeWidth": "\u6A6B\u5411\u5716\u6700\u5C0F\u5BEC\u5EA6",
  "mermaid.landscapeWidthDesc": "\u4E00\u822C\u6216\u6A6B\u5411 Mermaid \u5716\u8868\u7684\u6700\u5C0F\u5BEC\u5EA6\uFF1B\u7A7A\u9593\u4E0D\u8DB3\u6642\u5141\u8A31\u6C34\u5E73\u6372\u52D5\u3002",
  "mermaid.landscapeWidthDisabledNotice": "Obsidian 1.15 \u8D77\u5DF2\u539F\u751F\u652F\u63F4 Mermaid \u5716\u8868\u81EA\u9069\u61C9\u8207\u7E2E\u653E\u5E73\u79FB\uFF0C\u7121\u9700\u518D\u9650\u5236\u6A6B\u5411\u6700\u5C0F\u5BEC\u5EA6\uFF0C\u56E0\u6B64\u300C\u6A6B\u5411\u5716\u6700\u5C0F\u5BEC\u5EA6\u300D\u5728\u76EE\u524D\u7248\u672C\u4E0B\u5DF2\u505C\u7528\u3002",
  "table.group": "\u5167\u6587\u8868\u683C\u6392\u7248\u8207\u5916\u89C0",
  "table.fontSize": "\u5B57\u578B\u5927\u5C0F",
  "table.fontSizeDesc": "\u8868\u982D\u8207\u5132\u5B58\u683C\u5167\u6587\u5B57\u7684\u5927\u5C0F\u3002",
  "table.lineHeight": "\u6587\u5B57\u884C\u9AD8",
  "table.lineHeightDesc": "\u8868\u982D\u8207\u5132\u5B58\u683C\u5167\u6587\u5B57\u7684\u884C\u9AD8\uFF0C\u4EE5\u5B57\u578B\u5927\u5C0F\u7684\u500D\u6578\u8A08\u7B97\u3002",
  "table.emptyLine": "\u7A7A\u767D\u884C\u9AD8\u5EA6",
  "table.emptyLineDesc": "\u5132\u5B58\u683C\u5167\u6BCF\u500B\u7A7A\u767D\u884C\u7684\u9AD8\u5EA6\uFF0C\u7528\u65BC\u8ABF\u6574\u6BB5\u843D\u4E4B\u9593\u7684\u7559\u767D\u3002",
  "table.cellPadding": "\u5132\u5B58\u683C\u5167\u8DDD",
  "table.cellPaddingDesc": "\u8868\u683C\u5132\u5B58\u683C\u5167\u8DDD\u3002",
  "table.innerBorder": "\u5167\u6846\u7DDA\u5BEC\u5EA6",
  "table.innerBorderDesc": "\u8868\u683C\u5167\u90E8\u6846\u7DDA\u5BEC\u5EA6\u3002",
  "table.outerBorder": "\u5916\u6846\u7DDA\u5BEC\u5EA6",
  "table.outerBorderDesc": "\u8868\u683C\u5916\u6846\u7DDA\u5BEC\u5EA6\u3002",
  "table.radius": "\u8868\u683C\u5713\u89D2",
  "table.radiusDesc": "\u8868\u683C\u6574\u9AD4\u5713\u89D2\u3002",
  "table.top": "\u8868\u683C\u4E0A\u9593\u8DDD",
  "table.topDesc": "\u8868\u683C\u8207\u524D\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "table.bottom": "\u8868\u683C\u4E0B\u9593\u8DDD",
  "table.bottomDesc": "\u8868\u683C\u8207\u5F8C\u65B9\u5167\u5BB9\u7684\u8DDD\u96E2\u3002",
  "code.group": "\u7A0B\u5F0F\u78BC\u5340\u584A\u6392\u7248\u8207\u9593\u8DDD",
  "code.lineHeight": "\u7A0B\u5F0F\u78BC\u884C\u9AD8",
  "code.lineHeightDesc": "\u7A0B\u5F0F\u78BC\u5340\u584A\u5167\u90E8\u884C\u9AD8\u3002",
  "code.emptyLine": "\u5167\u90E8\u7A7A\u767D\u884C\u9593\u8DDD",
  "code.emptyLineDesc": "\u7DE8\u8F2F\u6A21\u5F0F\u4E2D\u7A0B\u5F0F\u78BC\u5340\u584A\u5167\u90E8\u7A7A\u767D\u884C\u7684\u9593\u8DDD\u3002",
  "code.top": "\u7A0B\u5F0F\u78BC\u5340\u584A\u4E0A\u9593\u8DDD",
  "code.topDesc": "\u95B1\u8B80\u6A21\u5F0F\u4E2D\u7A0B\u5F0F\u78BC\u5340\u584A\u7684\u9802\u90E8\u9593\u8DDD\u3002",
  "code.bottom": "\u7A0B\u5F0F\u78BC\u5340\u584A\u4E0B\u9593\u8DDD",
  "code.bottomDesc": "\u95B1\u8B80\u6A21\u5F0F\u4E2D\u7A0B\u5F0F\u78BC\u5340\u584A\u7684\u5E95\u90E8\u9593\u8DDD\u3002",
  "context.body": "\u5167\u6587",
  "context.quote": "\u5F15\u7528\u5340\u584A",
  "gap.group": "{context}\u5167\u6A19\u984C\u5F8C\u9996\u500B\u5143\u7D20\u9593\u8DDD",
  "gap.emptyLine": "\u6A19\u984C\u5F8C\u7A7A\u767D\u884C\u9AD8\u5EA6",
  "gap.emptyLineDesc": "\u6A19\u984C\u3001\u7A7A\u767D\u884C\u3001\u975E\u6A19\u984C\u5143\u7D20\u7D44\u5408\u4E2D\u7684\u7A7A\u767D\u884C\u9AD8\u5EA6\u3002",
  "gap.paragraph": "\u7DCA\u9130\u5167\u6587\u9593\u8DDD",
  "gap.paragraphDesc": "\u5167\u6587\u6A19\u984C\u5F8C\u6C92\u6709\u7A7A\u767D\u884C\u4E14\u7DCA\u9130\u5167\u6587\u6642\u7684\u9802\u90E8\u88DC\u511F\u3002",
  "gap.list": "\u7DCA\u9130\u6E05\u55AE\u9593\u8DDD",
  "gap.listDesc": "\u5167\u6587\u6A19\u984C\u5F8C\u7DCA\u9130\u6E05\u55AE\u6642\u7684\u9802\u90E8\u88DC\u511F\u3002",
  "gap.quote": "\u7DCA\u9130\u5F15\u7528\u5340\u584A\u9593\u8DDD",
  "gap.quoteDesc": "\u5167\u6587\u6A19\u984C\u5F8C\u7DCA\u9130\u5F15\u7528\u5340\u584A\u6642\u7684\u9802\u90E8\u88DC\u511F\u3002",
  "gap.code": "\u7DCA\u9130\u7A0B\u5F0F\u78BC\u5340\u584A\u9593\u8DDD",
  "gap.codeDesc": "\u5167\u6587\u6A19\u984C\u5F8C\u7DCA\u9130\u7A0B\u5F0F\u78BC\u5340\u584A\u6642\u7684\u9802\u90E8\u88DC\u511F\u3002",
  "gap.table": "\u7DCA\u9130\u8868\u683C\u9593\u8DDD",
  "gap.tableDesc": "\u5167\u6587\u6A19\u984C\u5F8C\u7DCA\u9130\u8868\u683C\u6642\u7684\u9802\u90E8\u88DC\u511F\u3002",
  "gap.image": "\u7DCA\u9130\u5716\u7247\u9593\u8DDD",
  "gap.imageDesc": "\u5167\u6587\u6A19\u984C\u5F8C\u7DCA\u9130\u5716\u7247\u6642\u7684\u9802\u90E8\u88DC\u511F\u3002",
  "gap.video": "\u7DCA\u9130\u5A92\u9AD4\u5361\u7247\u9593\u8DDD",
  "gap.videoDesc": "\u5167\u6587\u6A19\u984C\u5F8C\u7DCA\u9130\u5F71\u7247\u3001\u97F3\u8A0A\u6216\u5DF2\u555F\u7528\u7684\u5D4C\u5165\u5361\u7247\u6642\u7684\u9802\u90E8\u88DC\u511F\u3002",
  "gap.callout": "\u7DCA\u9130 Callout \u9593\u8DDD",
  "gap.calloutDesc": "\u5167\u6587\u6A19\u984C\u5F8C\u7DCA\u9130 Callout \u6642\u7684\u9802\u90E8\u88DC\u511F\u3002",
  "gap.contextEmptyLine": "{context}\u5167\u6A19\u984C\u5F8C\u7A7A\u767D\u884C\u7684\u9AD8\u5EA6\u3002",
  "gap.contextParagraph": "{context}\u5167\u6A19\u984C\u5F8C\u7DCA\u9130\u5167\u6587\u6642\u7684\u9593\u8DDD\u3002",
  "gap.contextList": "{context}\u5167\u6A19\u984C\u5F8C\u7DCA\u9130\u6E05\u55AE\u6642\u7684\u9593\u8DDD\u3002",
  "gap.contextQuote": "{context}\u5167\u6A19\u984C\u5F8C\u7DCA\u9130\u5F15\u7528\u5340\u584A\u6642\u7684\u9593\u8DDD\u3002",
  "gap.contextCode": "{context}\u5167\u6A19\u984C\u5F8C\u7DCA\u9130\u7A0B\u5F0F\u78BC\u5340\u584A\u6642\u7684\u9593\u8DDD\u3002",
  "gap.contextTable": "{context}\u5167\u6A19\u984C\u5F8C\u7DCA\u9130\u8868\u683C\u6642\u7684\u9593\u8DDD\u3002",
  "gap.contextImage": "{context}\u5167\u6A19\u984C\u5F8C\u7DCA\u9130\u5716\u7247\u6642\u7684\u9593\u8DDD\u3002",
  "gap.contextVideo": "{context}\u5167\u6A19\u984C\u5F8C\u7DCA\u9130\u5A92\u9AD4\u5361\u7247\u6642\u7684\u9593\u8DDD\u3002",
  "gap.contextCallout": "{context}\u5167\u6A19\u984C\u5F8C\u7DCA\u9130 Callout \u6642\u7684\u9593\u8DDD\u3002",
  "unit.ratio": "\u500D",
  "notice.copied": "Refined Layout\uFF1A\u8A2D\u5B9A\u5DF2\u8907\u88FD\u5230\u526A\u8CBC\u7C3F\u3002",
  "notice.copyFailed": "Refined Layout\uFF1A\u7121\u6CD5\u81EA\u52D5\u8907\u88FD\u5230\u526A\u8CBC\u7C3F\uFF0C\u8ACB\u624B\u52D5\u5168\u9078\u8907\u88FD\u4E0A\u65B9\u6587\u5B57\u3002",
  "notice.imported": "Refined Layout\uFF1A\u8A2D\u5B9A\u5DF2\u532F\u5165\u3002",
  "notice.resetAll": "Refined Layout\uFF1A\u7DE8\u8F2F\u8207\u95B1\u8B80\u5169\u5957\u8A2D\u5B9A\u5DF2\u9084\u539F\u70BA\u9810\u8A2D\u503C\u3002",
  "error.emptyInput": "\u672A\u8F38\u5165\u8A2D\u5B9A\u5167\u5BB9",
  "error.readFailed": "\u7121\u6CD5\u8B80\u53D6\u6240\u9078\u8A2D\u5B9A\u6A94",
  "error.invalidJson": "\u8A2D\u5B9A\u5167\u5BB9\u4E0D\u662F\u6709\u6548\u7684 JSON",
  "error.invalidRoot": "\u8A2D\u5B9A\u5167\u5BB9\u7684\u6839\u7BC0\u9EDE\u5FC5\u9808\u662F JSON \u7269\u4EF6",
  "error.unsupportedVersion": "\u8A2D\u5B9A\u7684 schemaVersion \u5FC5\u9808\u662F 1\u30012 \u6216 3",
  "error.invalidImageBackgroundOverrides": "\u55AE\u5716\u81EA\u8A02\u80CC\u666F\u6B04\u4F4D\u5FC5\u9808\u662F JSON \u7269\u4EF6",
  "error.invalidConfig": "\u8A2D\u5B9A\u683C\u5F0F\u7121\u6548"
};

// src/i18n/ja.ts
var translations3 = {
  "actions.back": "\u623B\u308B",
  "language.name": "\u8868\u793A\u8A00\u8A9E",
  "language.description": "\u30D7\u30E9\u30B0\u30A4\u30F3\u306E\u8868\u793A\u8A00\u8A9E\u3092\u9078\u629E\u3057\u307E\u3059\u3002\u5909\u66F4\u306F\u3059\u3050\u306B\u53CD\u6620\u3055\u308C\u307E\u3059\u3002",
  "language.auto": "Obsidian \u306B\u5408\u308F\u305B\u308B",
  "mode.edit": "\u7DE8\u96C6\u30D3\u30E5\u30FC",
  "mode.read": "\u95B2\u89A7\u30D3\u30E5\u30FC",
  "tabs.body": "\u672C\u6587\u3068\u30EA\u30B9\u30C8",
  "tabs.bodyDesc": "\u901A\u5E38\u306E\u672C\u6587\u3001\u7A7A\u884C\u3001\u30EA\u30B9\u30C8\u306E\u9593\u9694\u3092\u8A2D\u5B9A\u3057\u307E\u3059\u3002",
  "tabs.headings": "\u898B\u51FA\u3057 H1\u2013H6",
  "tabs.headingsDesc": "\u672C\u6587\u306E\u5404\u898B\u51FA\u3057\u30EC\u30D9\u30EB\u306E\u884C\u306E\u9AD8\u3055\u3068\u4E0A\u4E0B\u306E\u4F59\u767D\u3092\u8A2D\u5B9A\u3057\u307E\u3059\u3002",
  "tabs.headingDecoration": "\u898B\u51FA\u3057\u306E\u88C5\u98FE",
  "tabs.headingDecorationDesc": "\u30C6\u30FC\u30DE\u304C\u63D0\u4F9B\u3059\u308B\u898B\u51FA\u3057\u306E\u88C5\u98FE\u7DDA\u306E\u4F4D\u7F6E\u3001\u30B5\u30A4\u30BA\u3001\u30AA\u30D5\u30BB\u30C3\u30C8\u3092\u8A2D\u5B9A\u3057\u307E\u3059\u3002\u300C\u898B\u51FA\u3057 H1\u2013H6\u300D\u3068\u30E2\u30B8\u30E5\u30FC\u30EB\u5207\u308A\u66FF\u3048\u3092\u5171\u6709\u3057\u307E\u3059\u3002",
  "tabs.calloutDesc": "Callout \u30AB\u30FC\u30C9\u306E\u5916\u89B3\u3001\u30BF\u30A4\u30C8\u30EB\u30D0\u30FC\u3001\u672C\u6587\u3001\u5185\u90E8\u8981\u7D20\u3092\u8A2D\u5B9A\u3057\u307E\u3059\u3002",
  "context.blockquote": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF",
  "tabs.blockquoteDesc": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u672C\u6587\u3001\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u3001\u8868\u3001\u5404\u30EC\u30D9\u30EB\u306E\u898B\u51FA\u3057\u3092\u8A2D\u5B9A\u3057\u307E\u3059\u3002",
  "tabs.image": "\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4",
  "tabs.imageDesc": "\u672C\u6587\u306E\u753B\u50CF\u3001\u52D5\u753B\u3001\u97F3\u58F0\u3001\u305D\u306E\u4ED6\u306E\u72EC\u7ACB Web \u57CB\u3081\u8FBC\u307F\u306E\u30B5\u30A4\u30BA\u3001\u89D2\u306E\u4E38\u307F\u3001\u9593\u9694\u3001\u5207\u308A\u66FF\u3048\u8A2D\u5B9A\u3092\u307E\u3068\u3081\u3066\u8ABF\u6574\u3057\u307E\u3059\u3002",
  "tabs.mermaid": "Mermaid \u56F3",
  "tabs.mermaidDesc": "\u7E26\u9577\u30FB\u6A2A\u9577\u306E Mermaid \u56F3\u306E\u5E45\u306E\u8ABF\u6574\u30EB\u30FC\u30EB\u3092\u8A2D\u5B9A\u3057\u307E\u3059\u3002",
  "tabs.table": "\u672C\u6587\u306E\u8868",
  "tabs.tableDesc": "\u672C\u6587\u306E\u8868\u306E\u30BB\u30EB\u5185\u4F59\u767D\u3001\u67A0\u7DDA\u3001\u89D2\u306E\u4E38\u307F\u3001\u5916\u5074\u306E\u4F59\u767D\u3092\u8A2D\u5B9A\u3057\u307E\u3059\u3002",
  "tabs.codeBlock": "\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF",
  "tabs.codeBlockDesc": "\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u306E\u884C\u306E\u9AD8\u3055\u3068\u30D3\u30E5\u30FC\u3054\u3068\u306E\u4E0A\u4E0B\u306E\u4F59\u767D\u3092\u8A2D\u5B9A\u3057\u307E\u3059\u3002",
  "tabs.headingGap": "\u898B\u51FA\u3057\u76F4\u5F8C\u306E\u9593\u9694",
  "tabs.headingGapDesc": "\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u7D9A\u304F\u672C\u6587\u3001\u30EA\u30B9\u30C8\u3001\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u306A\u3069\u306E\u9593\u9694\u3092\u8ABF\u6574\u3057\u307E\u3059\u3002",
  "actions.manage": "\u8A2D\u5B9A\u306E\u7BA1\u7406",
  "actions.manageDesc": "\u7DE8\u96C6\u30FB\u95B2\u89A7\u306E\u4E21\u30D3\u30E5\u30FC\u306E\u8A2D\u5B9A\u3092\u30A4\u30F3\u30DD\u30FC\u30C8\u3001\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u3001\u30EA\u30BB\u30C3\u30C8\u3057\u307E\u3059\u3002",
  "updateNotes.name": "\u66F4\u65B0\u5C65\u6B74",
  "updateNotes.description": "\u73FE\u5728\u306E\u30D0\u30FC\u30B8\u30E7\u30F3\u306E\u6539\u5584\u70B9\u3068\u4FEE\u6B63\u5185\u5BB9\u3092\u78BA\u8A8D\u3057\u307E\u3059\u3002",
  "updateNotes.open": "\u66F4\u65B0\u5C65\u6B74\u3092\u898B\u308B",
  "updateNotes.updatedTitle": "Refined Layout \u3092\u66F4\u65B0\u3057\u307E\u3057\u305F\uFF01",
  "updateNotes.updatedDescription": "\u73FE\u5728\u306E\u30D0\u30FC\u30B8\u30E7\u30F3\u306E\u6539\u5584\u70B9\u3068\u4FEE\u6B63\u5185\u5BB9\u3092\u3054\u78BA\u8A8D\u304F\u3060\u3055\u3044\u3002",
  "updateNotes.welcomeTitle": "Refined Layout \u3078\u3088\u3046\u3053\u305D\uFF01",
  "updateNotes.welcomeDescription": "\u73FE\u5728\u306E\u30D0\u30FC\u30B8\u30E7\u30F3\u306E\u6539\u5584\u70B9\u3068\u4FEE\u6B63\u5185\u5BB9\u3092\u78BA\u8A8D\u3057\u307E\u3059\u3002",
  "actions.export": "\u8A2D\u5B9A\u3092\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8",
  "actions.exportDesc": "\u73FE\u5728\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u3092 JSON \u3068\u3057\u3066\u8868\u793A\u30FB\u30B3\u30D4\u30FC\u3057\u307E\u3059\uFF08\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u542B\u3081\u308B\u3053\u3068\u3082\u3067\u304D\u307E\u3059\uFF09\u3002",
  "actions.import": "\u8A2D\u5B9A\u3092\u30A4\u30F3\u30DD\u30FC\u30C8",
  "actions.importDesc": "\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u3057\u305F JSON \u8A2D\u5B9A\u3092\u8CBC\u308A\u4ED8\u3051\u308B\u304B\u3001JSON \u30D5\u30A1\u30A4\u30EB\u304B\u3089\u8AAD\u307F\u8FBC\u3093\u3067\u73FE\u5728\u306E\u8A2D\u5B9A\u3092\u7F6E\u304D\u63DB\u3048\u307E\u3059\u3002",
  "actions.resetAll": "\u8A2D\u5B9A\u3092\u30EA\u30BB\u30C3\u30C8",
  "actions.resetAllDesc": "\u4E21\u30D3\u30E5\u30FC\u306E\u8A2D\u5B9A\u30FB\u3059\u3079\u3066\u306E\u30E2\u30B8\u30E5\u30FC\u30EB\u5207\u308A\u66FF\u3048\u3092\u521D\u671F\u5024\u306B\u623B\u3057\u3001\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u3059\u3079\u3066\u6D88\u53BB\u3057\u307E\u3059\uFF08\u8868\u793A\u8A00\u8A9E\u306F\u7DAD\u6301\u3057\u307E\u3059\uFF09\u3002",
  "actions.cancel": "\u30AD\u30E3\u30F3\u30BB\u30EB",
  "actions.close": "\u9589\u3058\u308B",
  "exportModal.title": "\u8A2D\u5B9A\u3092\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8",
  "exportModal.description": "\u4E0B\u306E JSON \u30C6\u30AD\u30B9\u30C8\u3092\u30B3\u30D4\u30FC\u3057\u3066\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u3092\u5171\u6709\u3067\u304D\u307E\u3059\u3002\u5B8C\u5168\u306A\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7\u3084\u79FB\u884C\u306B\u306F\u3001\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u542B\u3081\u308B\u30AA\u30D7\u30B7\u30E7\u30F3\u3092\u6709\u52B9\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  "exportModal.includeOverrides": "\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u542B\u3081\u308B",
  "exportModal.includeOverridesDescOff": "\u65E2\u5B9A\u3067\u306F\u30AA\u30D5\u3067\u3059\u3002\u5171\u6709\u6642\u306B\u30ED\u30FC\u30AB\u30EB\u753B\u50CF\u30D1\u30B9\u3084\u5916\u90E8 URL \u304C\u542B\u307E\u308C\u306A\u3044\u3088\u3046\u306B\u3057\u307E\u3059\u3002",
  "exportModal.includeOverridesDescOn": "{count} \u4EF6\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\uFF08\u7D04 {size}\uFF09\u3092\u542B\u3081\u307E\u3059\u3002\u4FDD\u7BA1\u5EAB\u5185\u306E\u30D1\u30B9\u3084\u5916\u90E8 URL \u3082\u542B\u307E\u308C\u308B\u305F\u3081\u3001\u500B\u4EBA\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7\u5411\u3051\u3067\u3059\u3002",
  "exportModal.includeOverridesDescOnEmpty": "\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u306F 0 \u4EF6\u3067\u3059\u3002\u7A7A\u306E\u30EA\u30B9\u30C8\u3068\u3057\u3066\u51FA\u529B\u3055\u308C\u3001\u30A4\u30F3\u30DD\u30FC\u30C8\u5148\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u6D88\u53BB\u3057\u307E\u3059\u3002",
  "exportModal.copy": "\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9\u306B\u30B3\u30D4\u30FC",
  "exportModal.copied": "\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F",
  "importModal.title": "\u8A2D\u5B9A\u3092\u30A4\u30F3\u30DD\u30FC\u30C8",
  "importModal.description": "\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u3057\u305F JSON \u3092\u8CBC\u308A\u4ED8\u3051\u308B\u304B\u3001JSON \u30D5\u30A1\u30A4\u30EB\u3092\u8AAD\u307F\u8FBC\u3093\u3067\u304F\u3060\u3055\u3044\u3002\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u306E\u307F\u306E\u5834\u5408\u306F\u73FE\u5728\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u4FDD\u6301\u3057\u3001\u5B8C\u5168\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7\u306E\u5834\u5408\u306F\u7F6E\u304D\u63DB\u3048\u307E\u3059\u3002",
  "importModal.placeholder": "\u3053\u3053\u306B JSON \u8A2D\u5B9A\u3092\u8CBC\u308A\u4ED8\u3051...",
  "importModal.fromFile": "JSON \u30D5\u30A1\u30A4\u30EB\u304B\u3089\u8AAD\u307F\u8FBC\u3080",
  "importModal.confirm": "\u30A4\u30F3\u30DD\u30FC\u30C8",
  "importModal.error": "\u30A4\u30F3\u30DD\u30FC\u30C8\u306B\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A{detail}\u3002",
  "resetAll.title": "\u3059\u3079\u3066\u306E\u8A2D\u5B9A\u3092\u30EA\u30BB\u30C3\u30C8\u3057\u307E\u3059\u304B\uFF1F",
  "resetAll.description": "\u4E21\u30D3\u30E5\u30FC\u306E\u8A2D\u5B9A\u3068\u3059\u3079\u3066\u306E\u30E2\u30B8\u30E5\u30FC\u30EB\u5207\u308A\u66FF\u3048\u3092\u521D\u671F\u5024\u306B\u623B\u3057\u3001\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u3059\u3079\u3066\u6D88\u53BB\u3057\u3066\u3001\u73FE\u5728\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u8ABF\u6574\u3092\u7F6E\u304D\u63DB\u3048\u307E\u3059\u3002\u8868\u793A\u8A00\u8A9E\u306E\u9078\u629E\u306F\u7DAD\u6301\u3055\u308C\u307E\u3059\u3002",
  "aria.mode": "\u8A2D\u5B9A\u5BFE\u8C61\u306E\u30D3\u30E5\u30FC",
  "aria.groups": "\u8A2D\u5B9A\u30B0\u30EB\u30FC\u30D7",
  "aria.scrollLeft": "\u30BF\u30D6\u3092\u5DE6\u3078\u30B9\u30AF\u30ED\u30FC\u30EB",
  "aria.scrollRight": "\u30BF\u30D6\u3092\u53F3\u3078\u30B9\u30AF\u30ED\u30FC\u30EB",
  "search.fieldWithMode": "{name}\uFF08{mode}\uFF09",
  "actions.resetSection": "\u3053\u306E\u30AB\u30C6\u30B4\u30EA\u30FC\u3092\u30EA\u30BB\u30C3\u30C8",
  "aria.headingLevel": "\u898B\u51FA\u3057\u30EC\u30D9\u30EB",
  "short.headings": "\u5404\u898B\u51FA\u3057",
  "short.decorationLevels": "\u5404\u30EC\u30D9\u30EB\u306E\u9AD8\u3055",
  "short.calloutAppearance": "\u5916\u89B3\u3068\u4F59\u767D",
  "short.calloutTitle": "\u30BF\u30A4\u30C8\u30EB\u30D0\u30FC",
  "short.calloutSpecialTitle": "\u7279\u6B8A\u30BF\u30A4\u30C8\u30EB",
  "short.calloutBody": "\u672C\u6587\u3068\u30EA\u30B9\u30C8",
  "short.calloutHr": "\u6C34\u5E73\u7DDA",
  "short.calloutEmbeds": "\u57CB\u3081\u8FBC\u307F",
  "short.calloutMermaid": "Mermaid",
  "short.calloutTable": "\u8868",
  "short.imageSize": "\u30B5\u30A4\u30BA\u3068\u5916\u89B3",
  "body.group": "\u672C\u6587\u306E\u66F8\u5F0F",
  "body.lineHeight": "\u672C\u6587\u306E\u884C\u306E\u9AD8\u3055",
  "body.lineHeightDesc": "\u901A\u5E38\u306E\u672C\u6587\u306E\u884C\u306E\u9AD8\u3055\u3002",
  "body.emptyLine": "\u7A7A\u884C\u306E\u9AD8\u3055",
  "body.emptyLineDesc": "CodeMirror \u306E\u30BD\u30FC\u30B9\u30D3\u30E5\u30FC\u3067\u306E\u7A7A\u884C\u306E\u9AD8\u3055\u3002",
  "body.paragraphSpacing": "\u6BB5\u843D\u9593\u9694",
  "body.paragraphSpacingDesc": "\u95B2\u89A7\u30D3\u30E5\u30FC\u3067\u306E\u901A\u5E38\u306E\u6BB5\u843D\u9593\u306E\u7E26\u65B9\u5411\u306E\u9593\u9694\u3002",
  "list.group": "\u30EA\u30B9\u30C8\u306E\u9593\u9694",
  "list.groupDesc": "\u300C\u9805\u76EE\u9593\u9694\u300D\u306F\u9805\u76EE\u540C\u58EB\u306E\u9593\u9694\u3092\u8ABF\u6574\u3057\u307E\u3059\u3002\u300C\u30EA\u30B9\u30C8\u5168\u4F53\u306E\u9593\u9694\u300D\u306F\u5148\u982D\u9805\u76EE\u306E\u4E0A\u3068\u672B\u5C3E\u9805\u76EE\u306E\u4E0B\u3001\u3064\u307E\u308A\u524D\u5F8C\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3092\u8ABF\u6574\u3057\u307E\u3059\u3002\u30EA\u30B9\u30C8\u306E\u4E21\u7AEF\u306B\u306F\u5168\u4F53\u306E\u9593\u9694\u306E\u307F\u304C\u9069\u7528\u3055\u308C\u3001\u9805\u76EE\u9593\u9694\u306F\u52A0\u7B97\u3055\u308C\u307E\u305B\u3093\u3002",
  "list.itemTop": "\u30EA\u30B9\u30C8\u9805\u76EE\u306E\u4E0A\u306E\u9593\u9694",
  "list.itemBottom": "\u30EA\u30B9\u30C8\u9805\u76EE\u306E\u4E0B\u306E\u9593\u9694",
  "list.blockTop": "\u30EA\u30B9\u30C8\u5168\u4F53\u306E\u4E0A\u306E\u9593\u9694",
  "list.blockBottom": "\u30EA\u30B9\u30C8\u5168\u4F53\u306E\u4E0B\u306E\u9593\u9694",
  "body.listItemTopDesc": "\u672C\u6587\u306E\u30EA\u30B9\u30C8\u3067\u3001\u5404\u9805\u76EE\u3068\u524D\u306E\u9805\u76EE\u3068\u306E\u9593\u9694\u3002",
  "body.listItemBottomDesc": "\u672C\u6587\u306E\u30EA\u30B9\u30C8\u3067\u3001\u5404\u9805\u76EE\u3068\u6B21\u306E\u9805\u76EE\u3068\u306E\u9593\u9694\u3002",
  "body.listBlockTopDesc": "\u672C\u6587\u306E\u30EA\u30B9\u30C8\u306E\u5148\u982D\u9805\u76EE\u3068\u305D\u306E\u524D\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "body.listBlockBottomDesc": "\u672C\u6587\u306E\u30EA\u30B9\u30C8\u306E\u672B\u5C3E\u9805\u76EE\u3068\u305D\u306E\u5F8C\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "headings.firstLine": "\u6587\u66F8\u306E\u5148\u982D\u884C",
  "headings.firstTop": "\u5148\u982D\u884C\u306E\u898B\u51FA\u3057\u306E\u4E0A\u90E8\u8ABF\u6574",
  "headings.firstTopDesc": "\u6587\u66F8\u306E\u5148\u982D\u884C\u304C\u898B\u51FA\u3057\u306E\u5834\u5408\u306B\u3001\u4E0A\u90E8\u306E\u4F59\u767D\u3092\u5FAE\u8ABF\u6574\u3057\u307E\u3059\u3002",
  "headings.group": "\u5404\u30EC\u30D9\u30EB\u306E\u898B\u51FA\u3057\u306E\u66F8\u5F0F\u3068\u9593\u9694",
  "headings.lineHeight": "{level} \u306E\u884C\u306E\u9AD8\u3055",
  "headings.top": "{level} \u306E\u4E0A\u306E\u9593\u9694",
  "headings.bottom": "{level} \u306E\u4E0B\u306E\u9593\u9694",
  "headings.lineHeightDesc": "\u898B\u51FA\u3057\u306E\u6587\u5B57\u306E\u884C\u306E\u9AD8\u3055\u3002",
  "headings.topDesc": "\u898B\u51FA\u3057\u306E\u4E0A\u306E\u9593\u9694\u3002",
  "headings.bottomDesc": "\u898B\u51FA\u3057\u306E\u4E0B\u306E\u9593\u9694\u3002",
  "decoration.group": "\u4F4D\u7F6E\u3068\u5916\u89B3",
  "decoration.groupDesc": "\u30C6\u30FC\u30DE\u306E ::before \u7591\u4F3C\u8981\u7D20\u306B\u3088\u308B\u898B\u51FA\u3057\u306E\u88C5\u98FE\u7DDA\u3092\u8ABF\u6574\u3057\u307E\u3059\u3002\u30C6\u30FC\u30DE\u306B\u88C5\u98FE\u304C\u306A\u3044\u5834\u5408\u3001\u65B0\u305F\u306A\u88C5\u98FE\u306F\u8FFD\u52A0\u3057\u307E\u305B\u3093\u3002",
  "decoration.left": "\u6A2A\u65B9\u5411\u306E\u30AA\u30D5\u30BB\u30C3\u30C8",
  "decoration.leftDesc": "\u898B\u51FA\u3057\u306E\u6587\u5B57\u306B\u5BFE\u3059\u308B\u7591\u4F3C\u8981\u7D20\u306E\u6A2A\u65B9\u5411\u306E\u30AA\u30D5\u30BB\u30C3\u30C8\u3002",
  "decoration.width": "\u5E45",
  "decoration.widthDesc": "\u7591\u4F3C\u8981\u7D20\u306E\u88C5\u98FE\u7DDA\u306E\u5E45\u3002",
  "decoration.radius": "\u89D2\u306E\u4E38\u307F",
  "decoration.radiusDesc": "\u7591\u4F3C\u8981\u7D20\u306E\u88C5\u98FE\u7DDA\u306E\u89D2\u306E\u534A\u5F84\u3002",
  "decoration.right": "\u53F3\u5074\u306E\u9593\u9694",
  "decoration.rightDesc": "\u7591\u4F3C\u8981\u7D20\u306E\u53F3\u7AEF\u3068\u898B\u51FA\u3057\u306E\u6587\u5B57\u3068\u306E\u8DDD\u96E2\u3002",
  "decoration.firstOffset": "\u5148\u982D\u884C\u306E\u88C5\u98FE\u306E\u8FFD\u52A0\u8ABF\u6574",
  "decoration.firstOffsetDesc": "\u6587\u66F8\u306E\u5148\u982D\u884C\u304C\u898B\u51FA\u3057\u306E\u5834\u5408\u306E\u307F\u52A0\u7B97\u3057\u307E\u3059\u3002\u6B63\u306E\u5024\u3067\u4E0B\u3078\u3001\u8CA0\u306E\u5024\u3067\u4E0A\u3078\u79FB\u52D5\u3057\u307E\u3059\u3002",
  "decoration.levels": "\u898B\u51FA\u3057\u306E\u88C5\u98FE\u306E\u9AD8\u3055\u3068\u7E26\u4F4D\u7F6E\u8ABF\u6574",
  "decoration.height": "{level} \u306E\u9AD8\u3055",
  "decoration.offset": "{level} \u306E\u7E26\u4F4D\u7F6E\u8ABF\u6574",
  "decoration.heightDesc": "\u7591\u4F3C\u8981\u7D20\u306E\u9AD8\u3055\u3002",
  "decoration.offsetDesc": "\u6700\u521D\u306E\u884C\u306E\u7E26\u65B9\u5411\u306E\u4E2D\u592E\u3092\u57FA\u6E96\u306B\u5FAE\u8ABF\u6574\u3057\u307E\u3059\u3002\u6B63\u306E\u5024\u3067\u4E0B\u3078\u3001\u8CA0\u306E\u5024\u3067\u4E0A\u3078\u79FB\u52D5\u3057\u307E\u3059\u3002",
  "callout.appearance": "\u30AB\u30FC\u30C9\u306E\u5916\u89B3\u3068\u5916\u5074\u306E\u4F59\u767D",
  "callout.radius": "\u30AB\u30FC\u30C9\u306E\u89D2\u306E\u4E38\u307F",
  "callout.radiusDesc": "Callout \u30AB\u30FC\u30C9\u306E\u89D2\u306E\u534A\u5F84\u3002",
  "callout.marginTop": "\u30AB\u30FC\u30C9\u306E\u4E0A\u306E\u5916\u5074\u4F59\u767D",
  "callout.marginTopDesc": "Callout \u3068\u305D\u306E\u524D\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "callout.marginBottom": "\u30AB\u30FC\u30C9\u306E\u4E0B\u306E\u5916\u5074\u4F59\u767D",
  "callout.marginBottomDesc": "Callout \u3068\u305D\u306E\u5F8C\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "callout.nestedMarginTop": "\u5165\u308C\u5B50\u30AB\u30FC\u30C9\u306E\u4E0A\u306E\u5916\u5074\u4F59\u767D",
  "callout.nestedMarginTopDesc": "\u5225\u306E Callout \u306E\u4E2D\u306B\u5165\u308C\u5B50\u306B\u306A\u3063\u305F Callout \u3068\u305D\u306E\u4E0A\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002\u898B\u51FA\u3057\u76F4\u5F8C\u306E\u9593\u9694\u306F\u4E0A\u66F8\u304D\u3057\u307E\u305B\u3093\u3002",
  "callout.nestedMarginBottom": "\u5165\u308C\u5B50\u30AB\u30FC\u30C9\u306E\u4E0B\u306E\u5916\u5074\u4F59\u767D",
  "callout.nestedMarginBottomDesc": "\u5225\u306E Callout \u306E\u4E2D\u306B\u5165\u308C\u5B50\u306B\u306A\u3063\u305F Callout \u3068\u305D\u306E\u4E0B\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "callout.padding": "\u30AB\u30FC\u30C9\u306E\u5185\u5074\u4F59\u767D",
  "callout.paddingTop": "\u30AB\u30FC\u30C9\u306E\u4E0A\u306E\u5185\u5074\u4F59\u767D",
  "callout.paddingTopDesc": "Callout \u30AB\u30FC\u30C9\u306E\u4E0A\u5074\u306E\u5185\u5074\u4F59\u767D\u3002",
  "callout.paddingBottom": "\u30AB\u30FC\u30C9\u306E\u4E0B\u306E\u5185\u5074\u4F59\u767D",
  "callout.paddingBottomDesc": "Callout \u30AB\u30FC\u30C9\u306E\u4E0B\u5074\u306E\u5185\u5074\u4F59\u767D\u3002",
  "callout.paddingLeft": "\u30AB\u30FC\u30C9\u306E\u5DE6\u306E\u5185\u5074\u4F59\u767D",
  "callout.paddingLeftDesc": "Callout \u30AB\u30FC\u30C9\u306E\u5DE6\u5074\u306E\u5185\u5074\u4F59\u767D\u3002",
  "callout.paddingRight": "\u30AB\u30FC\u30C9\u306E\u53F3\u306E\u5185\u5074\u4F59\u767D",
  "callout.paddingRightDesc": "Callout \u30AB\u30FC\u30C9\u306E\u53F3\u5074\u306E\u5185\u5074\u4F59\u767D\u3002",
  "callout.stripContentIndent": "\u672C\u6587\u30A8\u30EA\u30A2\u306E\u5DE6\u30A4\u30F3\u30C7\u30F3\u30C8\u3092\u5F37\u5236\u89E3\u9664",
  "callout.stripContentIndentDesc": "Callout \u672C\u6587\u30B3\u30F3\u30C6\u30CA\uFF08.callout-content\uFF09\u306E\u5DE6\u5074\u306E\u5185\u5074\u30FB\u5916\u5074\u4F59\u767D\u3092 0 \u306B\u30EA\u30BB\u30C3\u30C8\u3057\u3001Obsidian \u3084\u4E00\u90E8\u30C6\u30FC\u30DE\u306B\u3088\u308B\u4F59\u5206\u306A\u5B57\u4E0B\u3052\u3092\u53D6\u308A\u9664\u304D\u307E\u3059\u3002\u30AB\u30FC\u30C9\u81EA\u4F53\u306E\u5185\u5074\u4F59\u767D\u3084\u4E0A\u4E0B\u306E\u9593\u9694\u306B\u306F\u5F71\u97FF\u3057\u307E\u305B\u3093\u3002",
  "callout.title": "\u30BF\u30A4\u30C8\u30EB\u30D0\u30FC\u306E\u66F8\u5F0F\u3068\u4F59\u767D",
  "callout.titleLineHeight": "\u30BF\u30A4\u30C8\u30EB\u306E\u884C\u306E\u9AD8\u3055",
  "callout.titleLineHeightDesc": "\u30BF\u30A4\u30C8\u30EB\u30D0\u30FC\u306E\u6587\u5B57\u306E\u884C\u306E\u9AD8\u3055\u3002",
  "callout.titleTop": "\u30BF\u30A4\u30C8\u30EB\u306E\u4E0A\u306E\u5185\u5074\u4F59\u767D",
  "callout.titleTopDesc": "\u30BF\u30A4\u30C8\u30EB\u30D0\u30FC\u306E\u4E0A\u5074\u306E\u5185\u5074\u4F59\u767D\u3002",
  "callout.titleBottom": "\u30BF\u30A4\u30C8\u30EB\u306E\u4E0B\u306E\u5185\u5074\u4F59\u767D",
  "callout.titleBottomDesc": "\u30BF\u30A4\u30C8\u30EB\u30D0\u30FC\u306E\u4E0B\u5074\u306E\u5185\u5074\u4F59\u767D\u3002\u30BF\u30A4\u30C8\u30EB\u306E\u307F\u3001\u6298\u308A\u305F\u305F\u307F\u4E2D\u3001\u307E\u305F\u306F\u898B\u51FA\u3057\u304C\u7D9A\u304F\u5834\u5408\u306F\u3001\u91CD\u8907\u3059\u308B\u7A7A\u767D\u3092\u81EA\u52D5\u7684\u306B\u6291\u3048\u307E\u3059\u3002",
  "callout.titleLeft": "\u30BF\u30A4\u30C8\u30EB\u306E\u5DE6\u306E\u5185\u5074\u4F59\u767D",
  "callout.titleLeftDesc": "\u30BF\u30A4\u30C8\u30EB\u30D0\u30FC\u306E\u5DE6\u5074\u306E\u5185\u5074\u4F59\u767D\u3002",
  "callout.titleRight": "\u30BF\u30A4\u30C8\u30EB\u306E\u53F3\u306E\u5185\u5074\u4F59\u767D",
  "callout.titleRightDesc": "\u30BF\u30A4\u30C8\u30EB\u30D0\u30FC\u306E\u53F3\u5074\u306E\u5185\u5074\u4F59\u767D\u3002",
  "callout.specialTitle": "\u7279\u6B8A\u306A\u72B6\u614B\u306E\u30BF\u30A4\u30C8\u30EB\u4F59\u767D",
  "callout.titleOnlyTop": "\u30BF\u30A4\u30C8\u30EB\u306E\u307F\u306E\u5834\u5408\u306E\u4E0A\u306E\u4F59\u767D",
  "callout.titleOnlyTopDesc": "Callout \u304C\u30BF\u30A4\u30C8\u30EB\u306E\u307F\u306E\u5834\u5408\u306E\u4E0A\u5074\u306E\u5185\u5074\u4F59\u767D\u3002",
  "callout.titleOnlyBottom": "\u30BF\u30A4\u30C8\u30EB\u306E\u307F\u306E\u5834\u5408\u306E\u4E0B\u306E\u4F59\u767D",
  "callout.titleOnlyBottomDesc": "\u30BF\u30A4\u30C8\u30EB\u306E\u307F\u306E Callout \u306E\u4E0B\u5074\u306E\u5185\u5074\u4F59\u767D\u3002\u672C\u6587\u304C\u3042\u308B Callout \u306E\u30AB\u30FC\u30C9\u4E0B\u5074\u4F59\u767D\u3068\u306F\u72EC\u7ACB\u3057\u3066\u3044\u307E\u3059\u3002",
  "callout.collapsedTop": "\u6298\u308A\u305F\u305F\u307F\u6642\u306E\u4E0A\u306E\u4F59\u767D",
  "callout.collapsedTopDesc": "\u6298\u308A\u305F\u305F\u3093\u3060 Callout \u306E\u4E0A\u5074\u306E\u5185\u5074\u4F59\u767D\u3002",
  "callout.collapsedBottom": "\u6298\u308A\u305F\u305F\u307F\u6642\u306E\u4E0B\u306E\u4F59\u767D",
  "callout.collapsedBottomDesc": "\u6298\u308A\u305F\u305F\u3093\u3060 Callout \u306E\u4E0B\u5074\u306E\u5185\u5074\u4F59\u767D\u3002",
  "context.bodyGroup": "\u5185\u90E8\u306E\u672C\u6587\u3068\u30EA\u30B9\u30C8",
  "context.lineHeight": "\u5185\u90E8\u306E\u672C\u6587\u306E\u884C\u306E\u9AD8\u3055",
  "callout.lineHeightDesc": "Callout \u5185\u306E\u672C\u6587\u306E\u884C\u306E\u9AD8\u3055\u3002\u901A\u5E38\u306E\u672C\u6587\u3068\u306F\u72EC\u7ACB\u3057\u3066\u3044\u307E\u3059\u3002",
  "context.paragraphSpacing": "\u5185\u90E8\u306E\u6BB5\u843D\u9593\u9694",
  "callout.paragraphSpacingDesc": "Callout \u5185\u306E\u6BB5\u843D\u9593\u9694\u3002",
  "callout.listItemTopDesc": "Callout \u5185\u306E\u30EA\u30B9\u30C8\u3067\u3001\u5404\u9805\u76EE\u3068\u524D\u306E\u9805\u76EE\u3068\u306E\u9593\u9694\u3002",
  "callout.listItemBottomDesc": "Callout \u5185\u306E\u30EA\u30B9\u30C8\u3067\u3001\u5404\u9805\u76EE\u3068\u6B21\u306E\u9805\u76EE\u3068\u306E\u9593\u9694\u3002",
  "callout.listBlockTopDesc": "Callout \u5185\u306E\u30EA\u30B9\u30C8\u306E\u5148\u982D\u9805\u76EE\u3068\u305D\u306E\u524D\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "callout.listBlockBottomDesc": "Callout \u5185\u306E\u30EA\u30B9\u30C8\u306E\u672B\u5C3E\u9805\u76EE\u3068\u305D\u306E\u5F8C\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "callout.lastList": "\u672B\u5C3E\u30EA\u30B9\u30C8\u306E\u4E0B\u306E\u9593\u9694",
  "callout.lastListDesc": "\u30EA\u30B9\u30C8\u304C Callout \u306E\u6700\u5F8C\u306E\u8981\u7D20\u306E\u5834\u5408\u3001\u300C\u30EA\u30B9\u30C8\u5168\u4F53\u306E\u4E0B\u306E\u9593\u9694\u300D\u3092\u4E0A\u66F8\u304D\u3057\u307E\u3059\u3002",
  "callout.hr": "Callout \u5185\u306E\u6C34\u5E73\u7DDA",
  "callout.hrMarginTop": "\u6C34\u5E73\u7DDA\u306E\u4E0A\u306E\u9593\u9694",
  "callout.hrMarginTopDesc": "\u6C34\u5E73\u7DDA\u3068\u305D\u306E\u4E0A\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "callout.hrMarginBottom": "\u6C34\u5E73\u7DDA\u306E\u4E0B\u306E\u9593\u9694",
  "callout.hrMarginBottomDesc": "\u6C34\u5E73\u7DDA\u3068\u305D\u306E\u4E0B\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "callout.image": "Callout \u5185\u306E\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4",
  "callout.embedMarginTop": "\u5185\u90E8\u306E\u4E0A\u306E\u9593\u9694",
  "callout.embedMarginTopDesc": "Callout \u5185\u306E\u753B\u50CF\u3084\u6709\u52B9\u5316\u3057\u305F\u57CB\u3081\u8FBC\u307F\u30AB\u30FC\u30C9\u3068\u305D\u306E\u4E0A\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002\u898B\u51FA\u3057\u76F4\u5F8C\u306E\u9593\u9694\u306F\u4E0A\u66F8\u304D\u3057\u307E\u305B\u3093\u3002",
  "callout.embedMarginBottom": "\u5185\u90E8\u306E\u4E0B\u306E\u9593\u9694",
  "callout.embedMarginBottomDesc": "Callout \u5185\u306E\u753B\u50CF\u3084\u6709\u52B9\u5316\u3057\u305F\u57CB\u3081\u8FBC\u307F\u30AB\u30FC\u30C9\u3068\u305D\u306E\u4E0B\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "callout.lastEmbed": "\u672B\u5C3E\u306E\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u4E0B\u306E\u9593\u9694",
  "callout.lastEmbedDesc": "\u753B\u50CF\u307E\u305F\u306F\u6709\u52B9\u5316\u3055\u308C\u305F\u57CB\u3081\u8FBC\u307F\u30AB\u30FC\u30C9\u304C Callout \u306E\u6700\u5F8C\u306E\u8981\u7D20\u306E\u5834\u5408\u3001\u300C\u5185\u90E8\u306E\u4E0B\u306E\u9593\u9694\u300D\u3092\u4E0A\u66F8\u304D\u3057\u307E\u3059\u3002",
  "callout.mermaid": "Callout \u5185\u306E Mermaid \u56F3",
  "callout.mermaidMarginTop": "\u5185\u90E8\u306E\u4E0A\u306E\u9593\u9694",
  "callout.mermaidMarginTopDesc": "Callout \u5185\u306E Mermaid \u56F3\u3068\u305D\u306E\u4E0A\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002\u5148\u982D\u8981\u7D20\u306E\u5834\u5408\u306F\u30BF\u30A4\u30C8\u30EB\u30D0\u30FC\u3068\u306E\u4F59\u767D\u3092\u7DAD\u6301\u3057\u307E\u3059\u3002",
  "callout.mermaidMarginBottom": "\u5185\u90E8\u306E\u4E0B\u306E\u9593\u9694",
  "callout.mermaidMarginBottomDesc": "Callout \u5185\u306E Mermaid \u56F3\u3068\u305D\u306E\u4E0B\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "callout.lastMermaid": "\u672B\u5C3E\u306E Mermaid \u56F3\u306E\u4E0B\u306E\u9593\u9694",
  "callout.lastMermaidDesc": "Mermaid \u56F3\u304C Callout \u306E\u6700\u5F8C\u306E\u8981\u7D20\u306E\u5834\u5408\u3001\u300C\u5185\u90E8\u306E\u4E0B\u306E\u9593\u9694\u300D\u3092\u4E0A\u66F8\u304D\u3057\u307E\u3059\u3002",
  "callout.table": "Callout \u5185\u306E\u8868",
  "callout.lastTable": "\u672B\u5C3E\u306E\u8868\u306E\u4E0B\u306E\u9593\u9694",
  "callout.lastTableDesc": "\u8868\u304C Callout \u306E\u6700\u5F8C\u306E\u8981\u7D20\u306E\u5834\u5408\u3001\u300C\u8868\u306E\u4E0B\u306E\u9593\u9694\u300D\u3092\u4E0A\u66F8\u304D\u3057\u307E\u3059\u3002",
  "blockquote.lineHeightDesc": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u672C\u6587\u306E\u884C\u306E\u9AD8\u3055\u3002\u901A\u5E38\u306E\u672C\u6587\u3068\u306F\u72EC\u7ACB\u3057\u3066\u3044\u307E\u3059\u3002",
  "blockquote.paragraphSpacingDesc": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u6BB5\u843D\u9593\u9694\u3002",
  "blockquote.listItemTopDesc": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u30EA\u30B9\u30C8\u3067\u3001\u5404\u9805\u76EE\u3068\u524D\u306E\u9805\u76EE\u3068\u306E\u9593\u9694\u3002",
  "blockquote.listItemBottomDesc": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u30EA\u30B9\u30C8\u3067\u3001\u5404\u9805\u76EE\u3068\u6B21\u306E\u9805\u76EE\u3068\u306E\u9593\u9694\u3002",
  "blockquote.listBlockTopDesc": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u30EA\u30B9\u30C8\u306E\u5148\u982D\u9805\u76EE\u3068\u305D\u306E\u524D\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "blockquote.listBlockBottomDesc": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u30EA\u30B9\u30C8\u306E\u672B\u5C3E\u9805\u76EE\u3068\u305D\u306E\u5F8C\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "blockquote.image": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4",
  "blockquote.embedMarginTopDesc": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u753B\u50CF\u3084\u6709\u52B9\u5316\u3057\u305F\u57CB\u3081\u8FBC\u307F\u30AB\u30FC\u30C9\u3068\u305D\u306E\u4E0A\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002\u898B\u51FA\u3057\u76F4\u5F8C\u306E\u9593\u9694\u306F\u4E0A\u66F8\u304D\u3057\u307E\u305B\u3093\u3002",
  "blockquote.embedMarginBottomDesc": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u753B\u50CF\u3084\u6709\u52B9\u5316\u3057\u305F\u57CB\u3081\u8FBC\u307F\u30AB\u30FC\u30C9\u3068\u305D\u306E\u4E0B\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "blockquote.table": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u8868",
  "context.headings": "{context} \u5185\u306E\u898B\u51FA\u3057 (H1\u2013H6)",
  "context.headingLineHeightDesc": "\u5185\u90E8\u306E\u898B\u51FA\u3057\u306E\u884C\u306E\u9AD8\u3055\u3002",
  "context.headingTopDesc": "\u5185\u90E8\u306E\u898B\u51FA\u3057\u306E\u4E0A\u306E\u9593\u9694\u3002",
  "context.headingBottomDesc": "\u5185\u90E8\u306E\u898B\u51FA\u3057\u306E\u4E0B\u306E\u9593\u9694\u3002",
  "image.group": "\u672C\u6587\u306E\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4",
  "image.marginTop": "\u4E0A\u90E8\u9593\u9694",
  "image.marginBottom": "\u4E0B\u90E8\u9593\u9694",
  "image.marginTopEditDesc": "\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u4E0A\u5074\u306E\u4F59\u767D\u3002\u30BD\u30FC\u30B9\u5185\u306E\u7A7A\u884C\u306F\u300C\u672C\u6587 \u2192 \u7A7A\u884C\u306E\u9AD8\u3055\u300D\u3067\u8ABF\u6574\u3057\u307E\u3059\u3002",
  "image.marginBottomEditDesc": "\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u4E0B\u5074\u306E\u4F59\u767D\u3002\u30BD\u30FC\u30B9\u5185\u306E\u7A7A\u884C\u306F\u300C\u672C\u6587 \u2192 \u7A7A\u884C\u306E\u9AD8\u3055\u300D\u3067\u8ABF\u6574\u3057\u307E\u3059\u3002",
  "image.marginTopReadDesc": "\u672C\u6587\u306E\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u4E0A\u30DE\u30FC\u30B8\u30F3\u3002\u901A\u5E38\u306E\u6BB5\u843D\u306E\u4E0A\u30DE\u30FC\u30B8\u30F3\u306B\u4EE3\u308F\u3063\u3066\u9069\u7528\u3057\u307E\u3059\u3002",
  "image.marginBottomReadDesc": "\u672C\u6587\u306E\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u4E0B\u30DE\u30FC\u30B8\u30F3\u3002\u901A\u5E38\u306E\u6BB5\u843D\u306E\u4E0B\u30DE\u30FC\u30B8\u30F3\u306B\u4EE3\u308F\u3063\u3066\u9069\u7528\u3057\u307E\u3059\u3002",
  "image.maxWidth": "\u6700\u5927\u5E45",
  "image.maxWidthDesc": "\u30B3\u30F3\u30C6\u30F3\u30C4\u9818\u57DF\u306B\u5BFE\u3059\u308B\u6700\u5927\u5E45\u3002\u30D7\u30E9\u30C3\u30C8\u30D5\u30A9\u30FC\u30E0\u4E0A\u9650\u3001\u56FA\u5B9A\u5E45\u30D7\u30EC\u30FC\u30E4\u30FC\u3001\u3088\u308A\u72ED\u3044\u72EC\u7ACB\u30AB\u30FC\u30C9\u306F\u5F15\u304D\u4F38\u3070\u3057\u307E\u305B\u3093\u3002",
  "image.radius": "\u89D2\u306E\u4E38\u307F",
  "image.radiusDesc": "\u753B\u50CF\u3068\u57CB\u3081\u8FBC\u307F\u30AB\u30FC\u30C9\u306E\u89D2\u306E\u534A\u5F84\u3002\u30AB\u30FC\u30C9\u5074\u306E\u30A4\u30F3\u30E9\u30A4\u30F3\u89D2\u4E38\uFF08Spotify \u306A\u3069\uFF09\u3084\u6A19\u6E96\u306E\u97F3\u58F0\u30D0\u30FC\u3092\u5C0A\u91CD\u3057\u30010 \u306B\u3059\u308B\u3068\u672A\u8A2D\u5B9A\u306E\u30AB\u30FC\u30C9\u306F\u5143\u306E\u5916\u89B3\u3092\u4FDD\u3061\u307E\u3059\uFF08\u753B\u50CF\u30FB\u52D5\u753B\u306F\u89D2\u4E38\u306A\u3057\u306B\u306A\u308A\u307E\u3059\uFF09\u3002",
  "embeds.group": "\u57CB\u3081\u8FBC\u307F\u306E\u5207\u308A\u66FF\u3048",
  "embeds.groupDesc": "\u672C\u6587\u30FBCallout\u30FB\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u30FB\u898B\u51FA\u3057\u76F4\u5F8C\u306E\u9593\u9694\u306B\u308F\u305F\u308A\u3001\u6539\u884C\u76F4\u5F8C\u306E\u72EC\u7ACB\u753B\u50CF\u3001\u30E1\u30C7\u30A3\u30A2\u30AB\u30FC\u30C9\u3001\u305D\u306E\u4ED6\u306E\u72EC\u7ACB\u57CB\u3081\u8FBC\u307F\u306E\u66F8\u5F0F\u3092\u500B\u5225\u306B\u5207\u308A\u66FF\u3048\u307E\u3059\u3002",
  "embeds.media": "\u52D5\u753B\u30FB\u97F3\u58F0\u30FB\u30ED\u30FC\u30AB\u30EB\u30E1\u30C7\u30A3\u30A2",
  "embeds.mediaDesc": "\u30ED\u30FC\u30AB\u30EB\u52D5\u753B\u30FB\u97F3\u58F0\u3001\u5916\u90E8\u52D5\u753B\u3001\u5BFE\u5FDC\u3059\u308B\u52D5\u753B\u30FB\u97F3\u697D\u30FB\u30DD\u30C3\u30C9\u30AD\u30E3\u30B9\u30C8\u57CB\u3081\u8FBC\u307F\u306E\u66F8\u5F0F\u3092\u6709\u52B9\u306B\u3057\u307E\u3059\u3002\u753B\u50CF\u306B\u306F\u5F71\u97FF\u3057\u307E\u305B\u3093\u3002",
  "embeds.generic": "\u305D\u306E\u4ED6\u306E\u72EC\u7ACB\u57CB\u3081\u8FBC\u307F\u306E\u66F8\u5F0F",
  "embeds.genericDesc": "\u5358\u72EC\u884C\u306E\u305D\u306E\u4ED6\u306E Web iframe\uFF08\u5730\u56F3\u30FB\u30AB\u30EC\u30F3\u30C0\u30FC\u30FB\u6295\u7A3F\u30FB\u6587\u66F8\u306A\u3069\uFF09\u306E\u4E2D\u592E\u63C3\u3048\u3001\u6700\u5927\u5E45\u4E0A\u9650\u3001\u89D2\u306E\u4E38\u307F\u3001\u9593\u9694\u3092\u6709\u52B9\u306B\u3057\u307E\u3059\u3002",
  "embeds.lineBreakImages": "\u6539\u884C\u76F4\u5F8C\u306E\u72EC\u7ACB\u753B\u50CF\u30EC\u30A4\u30A2\u30A6\u30C8",
  "embeds.lineBreakImagesDesc": "\u6587\u7AE0\u306E\u76F4\u5F8C\u306B\u7A7A\u884C\u306A\u3057\u3067\u6539\u884C\u3057\u5358\u72EC\u3067\u914D\u7F6E\u3055\u308C\u305F 1 \u679A\u306E\u753B\u50CF\u306B\u3082\u3001\u72EC\u7ACB\u753B\u50CF\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\uFF08\u4E2D\u592E\u63C3\u3048\u30FB\u89D2\u306E\u4E38\u307F\u30FB\u6700\u5927\u5E45\u4E0A\u9650\uFF09\u3092\u672C\u6587\u30FBCallout\u30FB\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u3067\u9069\u7528\u3057\u307E\u3059\u3002\u53B3\u5BC6\u306A\u6539\u884C\u304C\u6709\u52B9\u306A\u5834\u5408\u306F Obsidian \u6A19\u6E96\u306E\u30A4\u30F3\u30E9\u30A4\u30F3\u8868\u793A\u3092\u7DAD\u6301\u3057\u307E\u3059\u3002",
  "imageBg.group": "\u900F\u904E\u753B\u50CF\u306E\u80CC\u666F",
  "imageBg.groupDesc": "SVG \u30D5\u30A1\u30A4\u30EB\u3092\u542B\u3080\u900F\u904E\u753B\u50CF\u3092\u81EA\u52D5\u5224\u5B9A\u3057\u3001\u6587\u5B57\u3084\u7DDA\u306A\u3069\u304C\u30C6\u30FC\u30DE\u80CC\u666F\u306B\u6EB6\u3051\u8FBC\u3080\u5834\u5408\u306B\u80CC\u666F\u8272\u3092\u88DC\u3044\u307E\u3059\u3002",
  "imageBg.enabled": "\u900F\u904E\u753B\u50CF\u306E\u81EA\u52D5\u80CC\u666F\u3092\u6709\u52B9\u306B\u3059\u308B",
  "imageBg.enabledDesc": "\u672C\u6587\u3068 Callout \u5185\u306E\u8AAD\u307F\u8FBC\u307F\u6E08\u307F\u753B\u50CF\u306E\u900F\u660E\u5EA6\u3068\u660E\u6697\u3092\u78BA\u8A8D\u3057\u3001\u5FC5\u8981\u306A\u5834\u5408\u306E\u307F\u80CC\u666F\u8272\u3092\u8FFD\u52A0\u3057\u307E\u3059\u3002",
  "imageBg.inlineEnabled": "\u30A4\u30F3\u30E9\u30A4\u30F3\u753B\u50CF\u306E\u81EA\u52D5\u80CC\u666F",
  "imageBg.inlineEnabledDesc": "\u6709\u52B9\u306B\u3059\u308B\u3068\u3001\u672C\u6587\u3084 Callout \u5185\u3067\u6587\u7AE0\u3068\u6DF7\u5728\u3059\u308B\u900F\u904E\u753B\u50CF\u3084\u540C\u3058\u884C\u306B\u4E26\u3076\u900F\u904E\u753B\u50CF\u306B\u3082\u81EA\u52D5\u80CC\u666F\u3092\u9069\u7528\u3057\u307E\u3059\uFF08\u4F59\u767D\u30D5\u30EC\u30FC\u30E0\u306A\u3057\uFF09\u3002\u7121\u52B9\u3067\u3082\u53F3\u30AF\u30EA\u30C3\u30AF\u304B\u3089\u500B\u5225\u6307\u5B9A\u3067\u304D\u307E\u3059\u3002",
  "imageBg.dark": "\u30C0\u30FC\u30AF\u30E2\u30FC\u30C9\u306E\u80CC\u666F\u8272",
  "imageBg.darkDesc": "\u30C0\u30FC\u30AF\u30E2\u30FC\u30C9\u3067\u6697\u3044\u6587\u5B57\u3084\u7DDA\u3092\u542B\u3080\u900F\u904E\u753B\u50CF\u306B\u9069\u7528\u3059\u308B\u80CC\u666F\u8272\u3002",
  "imageBg.light": "\u30E9\u30A4\u30C8\u30E2\u30FC\u30C9\u306E\u80CC\u666F\u8272",
  "imageBg.lightDesc": "\u30E9\u30A4\u30C8\u30E2\u30FC\u30C9\u3067\u660E\u308B\u3044\u6587\u5B57\u3084\u7DDA\u3092\u542B\u3080\u900F\u904E\u753B\u50CF\u306B\u9069\u7528\u3059\u308B\u80CC\u666F\u8272\u3002",
  "imageBg.corsFallback": "CORS \u5236\u9650\u6642\u306E\u5916\u90E8\u753B\u50CF\u30D5\u30A9\u30FC\u30EB\u30D0\u30C3\u30AF",
  "imageBg.corsFallbackDesc": "\u5916\u90E8\u753B\u50CF\u306E\u30D4\u30AF\u30BB\u30EB\u3092\u30AF\u30ED\u30B9\u30AA\u30EA\u30B8\u30F3\u5236\u9650\uFF08CORS\uFF09\u3067\u8AAD\u307F\u53D6\u308C\u306A\u3044\u5834\u5408\u306E\u80CC\u666F\u8A2D\u5B9A\uFF08JPG \u3084 BMP \u306A\u3069\u306E\u4E0D\u900F\u660E\u5F62\u5F0F\u306F\u9664\u5916\uFF09\u3002",
  "imageBg.presetOff": "\u30AA\u30D5",
  "imageBg.presetNeutralGray": "\u30CB\u30E5\u30FC\u30C8\u30E9\u30EB\u30E9\u30A4\u30C8\u30B0\u30EC\u30FC",
  "imageBg.presetCustom": "\u30AB\u30B9\u30BF\u30E0\u30AB\u30E9\u30FC",
  "imageBg.presetAuto": "\u81EA\u52D5\u5224\u5B9A\u306B\u5F93\u3046",
  "imageBg.contextMenu": "\u753B\u50CF\u306E\u80CC\u666F\u8272\u3092\u500B\u5225\u306B\u6307\u5B9A",
  "imageBg.modalTitle": "\u753B\u50CF\u306E\u80CC\u666F\u8272\u3092\u500B\u5225\u306B\u6307\u5B9A",
  "imageBg.modalMode": "\u80CC\u666F\u30E2\u30FC\u30C9",
  "imageBg.modalModeDesc": "\u3053\u306E\u753B\u50CF\u5C02\u7528\u306E\u80CC\u666F\u8272\u3092\u6307\u5B9A\u3059\u308B\u304B\u3001\u81EA\u52D5\u5224\u5B9A\u306B\u623B\u3057\u307E\u3059\u3002",
  "imageBg.modalColor": "\u30AB\u30B9\u30BF\u30E0\u30AB\u30E9\u30FC",
  "imageBg.modalColorDesc": "\u30AB\u30E9\u30FC\u30D4\u30C3\u30AB\u30FC\u3067\u9078\u629E\u3059\u308B\u304B\u300116 \u9032\u6570\u30AB\u30E9\u30FC\u30B3\u30FC\u30C9\uFF08\u4F8B: #dcdfe4\uFF09\u3092\u5165\u529B\u3057\u307E\u3059\u3002",
  "imageBg.modalSwatches": "\u3088\u304F\u4F7F\u3046\u8272",
  "imageBg.modalPreview": "\u30D7\u30EC\u30D3\u30E5\u30FC",
  "imageBg.statusAutoDetected": "\u73FE\u5728\u306E\u72B6\u614B\uFF1A\u81EA\u52D5\u5224\u5B9A\u306B\u3088\u308A\u80CC\u666F\u3092\u9069\u7528\u4E2D",
  "imageBg.statusAutoNone": "\u73FE\u5728\u306E\u72B6\u614B\uFF1A\u81EA\u52D5\u5224\u5B9A\u3067\u306F\u80CC\u666F\u4E0D\u8981",
  "imageBg.statusPending": "\u73FE\u5728\u306E\u72B6\u614B\uFF1A\u753B\u50CF\u306E\u8AAD\u307F\u8FBC\u307F\u5F85\u3061\u306E\u305F\u3081\u672A\u5224\u5B9A",
  "imageBg.statusDisabled": "\u73FE\u5728\u306E\u72B6\u614B\uFF1A\u3053\u306E\u30D3\u30E5\u30FC\u307E\u305F\u306F\u30C6\u30FC\u30DE\u3067\u306F\u81EA\u52D5\u80CC\u666F\u304C\u7121\u52B9",
  "imageBg.statusInlineDisabled": "\u73FE\u5728\u306E\u72B6\u614B\uFF1A\u30A4\u30F3\u30E9\u30A4\u30F3\u753B\u50CF\u306E\u81EA\u52D5\u80CC\u666F\u306F\u7121\u52B9\uFF08\u500B\u5225\u6307\u5B9A\u306F\u5229\u7528\u53EF\u80FD\uFF09",
  "imageBg.statusCors": "\u73FE\u5728\u306E\u72B6\u614B\uFF1A\u5916\u90E8\u753B\u50CF\uFF08CORS \u30D5\u30A9\u30FC\u30EB\u30D0\u30C3\u30AF\u8A2D\u5B9A\u3092\u9069\u7528\u4E2D\uFF09",
  "imageBg.statusCorsOff": "\u73FE\u5728\u306E\u72B6\u614B\uFF1A\u5916\u90E8\u753B\u50CF\uFF08CORS \u30D5\u30A9\u30FC\u30EB\u30D0\u30C3\u30AF\u306F\u7121\u52B9\uFF09",
  "imageBg.statusCorsOpaque": "\u73FE\u5728\u306E\u72B6\u614B\uFF1A\u5916\u90E8\u753B\u50CF\uFF08\u4E0D\u900F\u904E\u5F62\u5F0F\u306E\u305F\u3081\u30D5\u30A9\u30FC\u30EB\u30D0\u30C3\u30AF\u3092\u30B9\u30AD\u30C3\u30D7\u4E2D\uFF09",
  "imageBg.statusOverride": "\u73FE\u5728\u306E\u72B6\u614B\uFF1A\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u80CC\u666F\u3092\u9069\u7528\u4E2D",
  "imageBg.statusHashHint": "\u73FE\u5728\u306E\u72B6\u614B\uFF1A\u30EA\u30F3\u30AF\u672B\u5C3E\u306E\u6307\u5B9A\uFF08#no-bg / #light-bg\uFF09\u3067\u5236\u5FA1\u4E2D",
  "imageBg.statusInvert": "\u73FE\u5728\u306E\u72B6\u614B\uFF1A\u30C0\u30FC\u30AF\u30E2\u30FC\u30C9\u306E\u6A19\u6E96\u53CD\u8EE2\uFF08#invert\uFF09\u304C\u6709\u52B9\u306A\u305F\u3081\u3001\u81EA\u52D5\u80CC\u666F\u3092\u30B9\u30AD\u30C3\u30D7\u4E2D",
  "imageOverrides.name": "\u900F\u904E\u753B\u50CF\u306E\u80CC\u666F\u7BA1\u7406",
  "imageOverrides.description": "\u900F\u904E\u753B\u50CF\u306B\u300C\u81EA\u52D5\u5224\u5B9A\u306B\u5F93\u3046\u300D\u4EE5\u5916\u306E\u80CC\u666F\u8272\u3092\u8A2D\u5B9A\u3059\u308B\u3068\u3001\u30D7\u30E9\u30B0\u30A4\u30F3\u304C\u305D\u306E\u8272\u30C7\u30FC\u30BF\u3092\u8A18\u9332\u3057\u307E\u3059\u3002\u3053\u3053\u3067\u8A18\u9332\u3092\u7BA1\u7406\u3067\u304D\u307E\u3059\u3002",
  "imageOverrides.summaryEmpty": "\u4FDD\u5B58\u6E08\u307F\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u306F\u3042\u308A\u307E\u305B\u3093\u3002\u30CE\u30FC\u30C8\u5185\u306E\u753B\u50CF\u3092\u53F3\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u500B\u5225\u306B\u6307\u5B9A\u3067\u304D\u307E\u3059\u3002",
  "imageOverrides.manage": "\u7BA1\u7406",
  "imageOverrides.modalTitle": "\u900F\u904E\u753B\u50CF\u306E\u80CC\u666F\u7BA1\u7406",
  "imageOverrides.totalCount": "\u5408\u8A08 {count} \u4EF6",
  "imageOverrides.estimatedSize": "\u7D04 {size}",
  "imageOverrides.filterAll": "\u3059\u3079\u3066",
  "imageOverrides.sourceVault": "\u4FDD\u7BA1\u5EAB\u5185",
  "imageOverrides.sourceUrl": "\u5916\u90E8 URL",
  "imageOverrides.sourceData": "\u57CB\u3081\u8FBC\u307F\u30C7\u30FC\u30BF",
  "imageOverrides.sourceOther": "\u305D\u306E\u4ED6",
  "imageOverrides.filterMissing": "\u672A\u691C\u51FA",
  "imageOverrides.checkMissing": "\u30D5\u30A1\u30A4\u30EB\u306E\u6574\u5408\u6027\u3092\u78BA\u8A8D",
  "imageOverrides.checkMissingTooltip": "\u8A18\u9332\u3055\u308C\u3066\u3044\u308B\u30ED\u30FC\u30AB\u30EB\u753B\u50CF\u30D5\u30A1\u30A4\u30EB\u304C\u73FE\u5728\u306E\u4FDD\u7BA1\u5EAB\u306B\u5B58\u5728\u3059\u308B\u304B\u3092\u8ABF\u3079\u307E\u3059\uFF08Web \u753B\u50CF\u306F\u5BFE\u8C61\u5916\uFF09\u3002",
  "imageOverrides.checkNoneMissing": "\u78BA\u8A8D\u5B8C\u4E86\uFF1A\u8A18\u9332\u3055\u308C\u3066\u3044\u308B\u4FDD\u7BA1\u5EAB\u5185\u306E\u753B\u50CF\u306F\u3059\u3079\u3066\u3053\u306E\u30C7\u30D0\u30A4\u30B9\u306B\u5B58\u5728\u3057\u307E\u3059\u3002",
  "imageOverrides.checkFoundMissing": "\u3053\u306E\u30C7\u30D0\u30A4\u30B9\u3067 {count} \u4EF6\u306E\u4FDD\u7BA1\u5EAB\u753B\u50CF\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u8907\u6570\u30C7\u30D0\u30A4\u30B9\u3067\u540C\u671F\u4E2D\u306E\u5834\u5408\u306F\u3001\u6DFB\u4ED8\u30D5\u30A1\u30A4\u30EB\u306E\u540C\u671F\u5B8C\u4E86\u5F8C\u306B\u524A\u9664\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  "imageOverrides.cleanMissing": "\u672A\u691C\u51FA\u3092\u524A\u9664 ({count})",
  "imageOverrides.missingBadge": "\u672A\u691C\u51FA",
  "imageOverrides.removeItem": "\u8A2D\u5B9A\u3092\u524A\u9664\u3057\u3066\u81EA\u52D5\u5224\u5B9A\u306B\u623B\u3059",
  "imageOverrides.showMore": "\u3055\u3089\u306B\u8868\u793A\uFF08\u6B8B\u308A {remaining} \u4EF6\uFF09",
  "imageOverrides.emptyList": "\u3053\u306E\u4E00\u89A7\u306B\u8A18\u9332\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
  "imageOverrides.clearSource": "{source}\u3092\u6D88\u53BB ({count})",
  "imageOverrides.clearAll": "\u3059\u3079\u3066\u6D88\u53BB",
  "imageOverrides.clearAllTitle": "\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u3059\u3079\u3066\u6D88\u53BB\u3057\u307E\u3059\u304B\uFF1F",
  "imageOverrides.clearAllDesc": "\u4FDD\u5B58\u3055\u308C\u3066\u3044\u308B {count} \u4EF6\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u3059\u3079\u3066\u524A\u9664\u3057\u3001\u81EA\u52D5\u5224\u5B9A\u306B\u623B\u3057\u307E\u3059\u3002\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u3068\u8A00\u8A9E\u8A2D\u5B9A\u306B\u306F\u5F71\u97FF\u3057\u307E\u305B\u3093\u3002",
  "imageOverrides.clearSourceTitle": "{source}\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u6D88\u53BB\u3057\u307E\u3059\u304B\uFF1F",
  "imageOverrides.clearSourceDesc": "{source} \u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A {count} \u4EF6\u3092\u524A\u9664\u3057\u307E\u3059\u3002\u4ED6\u306E\u30BD\u30FC\u30B9\u306E\u8A18\u9332\u3084\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u306F\u7DAD\u6301\u3055\u308C\u307E\u3059\u3002",
  "imageOverrides.noticeCleared": "Refined Layout\uFF1A{count} \u4EF6\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u524A\u9664\u3057\u307E\u3057\u305F\u3002",
  "imageOverrides.noticeCleanedWithSkipped": "Refined Layout\uFF1A{removed} \u4EF6\u306E\u672A\u691C\u51FA\u8A18\u9332\u3092\u524A\u9664\u3057\u3001\u3053\u306E\u30C7\u30D0\u30A4\u30B9\u3067\u898B\u3064\u304B\u3063\u305F {skipped} \u4EF6\u306F\u4FDD\u6301\u3057\u307E\u3057\u305F\u3002",
  "actions.save": "\u4FDD\u5B58",
  "mermaid.group": "\u56F3\u306E\u5E45\u306E\u81EA\u52D5\u8ABF\u6574",
  "mermaid.groupDesc": "\u56F3\u306E\u5143\u306E\u7E26\u6A2A\u6BD4\u306B\u57FA\u3065\u3044\u3066\u3001\u7E26\u9577\u306E\u56F3\u3068\u901A\u5E38\u30FB\u6A2A\u9577\u306E\u56F3\u3092\u533A\u5225\u3057\u307E\u3059\uFF08\u5F93\u6765\u7248\u306F viewBox\u3001Obsidian 1.15+ \u306F\u5143\u306E\u5E45\u30FB\u9AD8\u3055\u5C5E\u6027\u3092\u53C2\u7167\uFF09\u3002",
  "mermaid.portraitWidth": "\u7E26\u9577\u306E\u56F3\u306E\u6700\u5927\u5E45",
  "mermaid.portraitWidthDesc": "\u7E26\u9577\u306E\u56F3\u306F\u5143\u306E\u30B5\u30A4\u30BA\u3067\u4E2D\u592E\u306B\u914D\u7F6E\u3057\u3001\u62E1\u5927\u3057\u307E\u305B\u3093\u3002\u672C\u6587\u5E45\u306B\u5BFE\u3059\u308B\u3053\u306E\u5272\u5408\u3092\u8D85\u3048\u308B\u5834\u5408\u306E\u307F\u3001\u7E26\u6A2A\u6BD4\u3092\u4FDD\u3063\u3066\u7E2E\u5C0F\u3057\u307E\u3059\u3002",
  "mermaid.portraitRatio": "\u7E26\u9577\u3068\u5224\u5B9A\u3059\u308B\u7E26\u6A2A\u6BD4",
  "mermaid.portraitRatioDesc": "SVG \u306E\u5143\u306E\u5E45\u3092\u9AD8\u3055\u3067\u5272\u3063\u305F\u5024\u304C\u3001\u3053\u306E\u5024\u4EE5\u4E0B\u306E\u5834\u5408\u306B\u7E26\u9577\u3068\u5224\u5B9A\u3057\u307E\u3059\u3002",
  "mermaid.landscapeWidth": "\u6A2A\u9577\u306E\u56F3\u306E\u6700\u5C0F\u5E45",
  "mermaid.landscapeWidthDesc": "\u901A\u5E38\u30FB\u6A2A\u9577\u306E Mermaid \u56F3\u306E\u6700\u5C0F\u5E45\u3002\u8868\u793A\u9818\u57DF\u304C\u8DB3\u308A\u306A\u3044\u5834\u5408\u306F\u6A2A\u30B9\u30AF\u30ED\u30FC\u30EB\u3067\u304D\u307E\u3059\u3002",
  "mermaid.landscapeWidthDisabledNotice": "Obsidian 1.15 \u4EE5\u964D\u3067\u306F Mermaid \u56F3\u306E\u81EA\u52D5\u8ABF\u6574\u3068\u30BA\u30FC\u30E0\u30FB\u30D1\u30F3\u306B\u6A19\u6E96\u5BFE\u5FDC\u3057\u3066\u3044\u308B\u305F\u3081\u3001\u6A2A\u65B9\u5411\u306E\u6700\u5C0F\u5E45\u3092\u5236\u9650\u3059\u308B\u5FC5\u8981\u304C\u306A\u304F\u306A\u308A\u3001\u3053\u306E\u30D0\u30FC\u30B8\u30E7\u30F3\u3067\u306F\u300C\u6A2A\u9577\u306E\u56F3\u306E\u6700\u5C0F\u5E45\u300D\u306F\u7121\u52B9\u5316\u3055\u308C\u3066\u3044\u307E\u3059\u3002",
  "table.group": "\u672C\u6587\u306E\u8868\u306E\u66F8\u5F0F\u3068\u5916\u89B3",
  "table.fontSize": "\u6587\u5B57\u30B5\u30A4\u30BA",
  "table.fontSizeDesc": "\u898B\u51FA\u3057\u30BB\u30EB\u3068\u672C\u6587\u30BB\u30EB\u5185\u306E\u6587\u5B57\u306E\u5927\u304D\u3055\u3002",
  "table.lineHeight": "\u6587\u5B57\u306E\u884C\u306E\u9AD8\u3055",
  "table.lineHeightDesc": "\u898B\u51FA\u3057\u30BB\u30EB\u3068\u672C\u6587\u30BB\u30EB\u5185\u306E\u884C\u306E\u9AD8\u3055\u3002\u30D5\u30A9\u30F3\u30C8\u30B5\u30A4\u30BA\u306B\u5BFE\u3059\u308B\u500D\u7387\u3067\u6307\u5B9A\u3057\u307E\u3059\u3002",
  "table.emptyLine": "\u7A7A\u884C\u306E\u9AD8\u3055",
  "table.emptyLineDesc": "\u30BB\u30EB\u5185\u306E\u5404\u7A7A\u884C\u306E\u9AD8\u3055\u3002\u6BB5\u843D\u9593\u306E\u4F59\u767D\u3092\u8ABF\u6574\u3057\u307E\u3059\u3002",
  "table.cellPadding": "\u30BB\u30EB\u5185\u306E\u4F59\u767D",
  "table.cellPaddingDesc": "\u8868\u306E\u30BB\u30EB\u5185\u306E\u4F59\u767D\u3002",
  "table.innerBorder": "\u5185\u5074\u306E\u67A0\u7DDA\u306E\u5E45",
  "table.innerBorderDesc": "\u8868\u306E\u5185\u5074\u306E\u67A0\u7DDA\u306E\u5E45\u3002",
  "table.outerBorder": "\u5916\u5074\u306E\u67A0\u7DDA\u306E\u5E45",
  "table.outerBorderDesc": "\u8868\u306E\u5916\u5074\u306E\u67A0\u7DDA\u306E\u5E45\u3002",
  "table.radius": "\u8868\u306E\u89D2\u306E\u4E38\u307F",
  "table.radiusDesc": "\u8868\u5168\u4F53\u306E\u89D2\u306E\u4E38\u307F\u3002",
  "table.top": "\u8868\u306E\u4E0A\u306E\u9593\u9694",
  "table.topDesc": "\u8868\u3068\u305D\u306E\u524D\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "table.bottom": "\u8868\u306E\u4E0B\u306E\u9593\u9694",
  "table.bottomDesc": "\u8868\u3068\u305D\u306E\u5F8C\u306E\u5185\u5BB9\u3068\u306E\u8DDD\u96E2\u3002",
  "code.group": "\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u306E\u66F8\u5F0F\u3068\u9593\u9694",
  "code.lineHeight": "\u30B3\u30FC\u30C9\u306E\u884C\u306E\u9AD8\u3055",
  "code.lineHeightDesc": "\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u884C\u306E\u9AD8\u3055\u3002",
  "code.emptyLine": "\u5185\u90E8\u306E\u7A7A\u884C\u306E\u9593\u9694",
  "code.emptyLineDesc": "\u7DE8\u96C6\u30D3\u30E5\u30FC\u3067\u306E\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u7A7A\u884C\u306E\u9593\u9694\u3002",
  "code.top": "\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u306E\u4E0A\u306E\u9593\u9694",
  "code.topDesc": "\u95B2\u89A7\u30D3\u30E5\u30FC\u3067\u306E\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u306E\u4E0A\u306E\u9593\u9694\u3002",
  "code.bottom": "\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u306E\u4E0B\u306E\u9593\u9694",
  "code.bottomDesc": "\u95B2\u89A7\u30D3\u30E5\u30FC\u3067\u306E\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u306E\u4E0B\u306E\u9593\u9694\u3002",
  "context.body": "\u672C\u6587",
  "context.quote": "\u5F15\u7528\u30D6\u30ED\u30C3\u30AF",
  "gap.group": "{context}\u5185\u306E\u898B\u51FA\u3057\u76F4\u5F8C\u306E\u9593\u9694",
  "gap.emptyLine": "\u898B\u51FA\u3057\u5F8C\u306E\u7A7A\u884C\u306E\u9AD8\u3055",
  "gap.emptyLineDesc": "\u898B\u51FA\u3057\u3068\u898B\u51FA\u3057\u4EE5\u5916\u306E\u8981\u7D20\u306E\u9593\u306B\u3042\u308B\u7A7A\u884C\u306E\u9AD8\u3055\u3002",
  "gap.paragraph": "\u76F4\u5F8C\u306E\u672C\u6587\u3068\u306E\u9593\u9694",
  "gap.paragraphDesc": "\u672C\u6587\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u7A7A\u884C\u306A\u3057\u3067\u672C\u6587\u304C\u7D9A\u304F\u5834\u5408\u306E\u4E0A\u90E8\u306E\u9593\u9694\u8ABF\u6574\u3002",
  "gap.list": "\u76F4\u5F8C\u306E\u30EA\u30B9\u30C8\u3068\u306E\u9593\u9694",
  "gap.listDesc": "\u672C\u6587\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u30EA\u30B9\u30C8\u304C\u7D9A\u304F\u5834\u5408\u306E\u4E0A\u90E8\u306E\u9593\u9694\u8ABF\u6574\u3002",
  "gap.quote": "\u76F4\u5F8C\u306E\u5F15\u7528\u3068\u306E\u9593\u9694",
  "gap.quoteDesc": "\u672C\u6587\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u304C\u7D9A\u304F\u5834\u5408\u306E\u4E0A\u90E8\u306E\u9593\u9694\u8ABF\u6574\u3002",
  "gap.code": "\u76F4\u5F8C\u306E\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u3068\u306E\u9593\u9694",
  "gap.codeDesc": "\u672C\u6587\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u304C\u7D9A\u304F\u5834\u5408\u306E\u4E0A\u90E8\u306E\u9593\u9694\u8ABF\u6574\u3002",
  "gap.table": "\u76F4\u5F8C\u306E\u8868\u3068\u306E\u9593\u9694",
  "gap.tableDesc": "\u672C\u6587\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u8868\u304C\u7D9A\u304F\u5834\u5408\u306E\u4E0A\u90E8\u306E\u9593\u9694\u8ABF\u6574\u3002",
  "gap.image": "\u76F4\u5F8C\u306E\u753B\u50CF\u3068\u306E\u9593\u9694",
  "gap.imageDesc": "\u672C\u6587\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u753B\u50CF\u304C\u7D9A\u304F\u5834\u5408\u306E\u4E0A\u90E8\u306E\u9593\u9694\u8ABF\u6574\u3002",
  "gap.video": "\u76F4\u5F8C\u306E\u30E1\u30C7\u30A3\u30A2\u30AB\u30FC\u30C9\u3068\u306E\u9593\u9694",
  "gap.videoDesc": "\u672C\u6587\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u52D5\u753B\u30FB\u97F3\u58F0\u30FB\u6709\u52B9\u306A\u57CB\u3081\u8FBC\u307F\u30AB\u30FC\u30C9\u304C\u7D9A\u304F\u5834\u5408\u306E\u4E0A\u90E8\u306E\u9593\u9694\u8ABF\u6574\u3002",
  "gap.callout": "\u76F4\u5F8C\u306E Callout \u3068\u306E\u9593\u9694",
  "gap.calloutDesc": "\u672C\u6587\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B Callout \u304C\u7D9A\u304F\u5834\u5408\u306E\u4E0A\u90E8\u306E\u9593\u9694\u8ABF\u6574\u3002",
  "gap.contextEmptyLine": "{context}\u5185\u306E\u898B\u51FA\u3057\u5F8C\u306E\u7A7A\u884C\u306E\u9AD8\u3055\u3002",
  "gap.contextParagraph": "{context}\u5185\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u672C\u6587\u304C\u7D9A\u304F\u5834\u5408\u306E\u9593\u9694\u3002",
  "gap.contextList": "{context}\u5185\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u30EA\u30B9\u30C8\u304C\u7D9A\u304F\u5834\u5408\u306E\u9593\u9694\u3002",
  "gap.contextQuote": "{context}\u5185\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u304C\u7D9A\u304F\u5834\u5408\u306E\u9593\u9694\u3002",
  "gap.contextCode": "{context}\u5185\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u304C\u7D9A\u304F\u5834\u5408\u306E\u9593\u9694\u3002",
  "gap.contextTable": "{context}\u5185\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u8868\u304C\u7D9A\u304F\u5834\u5408\u306E\u9593\u9694\u3002",
  "gap.contextImage": "{context}\u5185\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u753B\u50CF\u304C\u7D9A\u304F\u5834\u5408\u306E\u9593\u9694\u3002",
  "gap.contextVideo": "{context}\u5185\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u30E1\u30C7\u30A3\u30A2\u30AB\u30FC\u30C9\u304C\u7D9A\u304F\u5834\u5408\u306E\u9593\u9694\u3002",
  "gap.contextCallout": "{context}\u5185\u306E\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B Callout \u304C\u7D9A\u304F\u5834\u5408\u306E\u9593\u9694\u3002",
  "unit.ratio": "\u500D",
  "notice.copied": "Refined Layout\uFF1A\u8A2D\u5B9A\u3092\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9\u306B\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F\u3002",
  "notice.copyFailed": "Refined Layout\uFF1A\u30AF\u30EA\u30C3\u30D7\u30DC\u30FC\u30C9\u306B\u81EA\u52D5\u30B3\u30D4\u30FC\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u4E0A\u306E\u30C6\u30AD\u30B9\u30C8\u3092\u624B\u52D5\u3067\u9078\u629E\u3057\u3066\u30B3\u30D4\u30FC\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  "notice.imported": "Refined Layout\uFF1A\u8A2D\u5B9A\u3092\u30A4\u30F3\u30DD\u30FC\u30C8\u3057\u307E\u3057\u305F\u3002",
  "notice.resetAll": "Refined Layout\uFF1A\u4E21\u30D3\u30E5\u30FC\u306E\u8A2D\u5B9A\u3092\u521D\u671F\u5024\u306B\u623B\u3057\u307E\u3057\u305F\u3002",
  "error.emptyInput": "\u8A2D\u5B9A\u306E JSON \u304C\u5165\u529B\u3055\u308C\u3066\u3044\u307E\u305B\u3093",
  "error.readFailed": "\u9078\u629E\u3057\u305F\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u3092\u8AAD\u307F\u53D6\u308C\u307E\u305B\u3093\u3067\u3057\u305F",
  "error.invalidJson": "\u5165\u529B\u5185\u5BB9\u304C\u6709\u52B9\u306A JSON \u3067\u306F\u3042\u308A\u307E\u305B\u3093",
  "error.invalidRoot": "\u8A2D\u5B9A JSON \u306E\u30EB\u30FC\u30C8\u306F\u30AA\u30D6\u30B8\u30A7\u30AF\u30C8\u3067\u3042\u308B\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059",
  "error.unsupportedVersion": "\u8A2D\u5B9A\u306E schemaVersion \u306F 1\u30012\u30013 \u306E\u3044\u305A\u308C\u304B\u3067\u3042\u308B\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059",
  "error.invalidImageBackgroundOverrides": "\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u306F JSON \u30AA\u30D6\u30B8\u30A7\u30AF\u30C8\u3067\u3042\u308B\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059",
  "error.invalidConfig": "\u8A2D\u5B9A\u306E\u5F62\u5F0F\u304C\u7121\u52B9\u3067\u3059"
};

// src/i18n/core.ts
var dictionaries = {
  en,
  "zh-CN": translations,
  "zh-TW": translations2,
  ja: translations3
};
function resolveLocale(language) {
  if (typeof language !== "string") return "en";
  const [base, ...tags] = language.trim().toLowerCase().replace(/_/g, "-").split("-");
  if (base === "ja") return "ja";
  if (base !== "zh") return "en";
  if (tags.includes("hans")) return "zh-CN";
  if (tags.includes("hant")) return "zh-TW";
  if (tags.some((tag) => ["tw", "hk", "mo"].includes(tag))) return "zh-TW";
  return "zh-CN";
}
function detectLocale(readLanguage) {
  try {
    return resolveLocale(readLanguage());
  } catch {
    return "en";
  }
}
function selectLocale(preference, readLanguage) {
  const language = normalizeLanguagePreference(preference);
  return language === "auto" ? detectLocale(readLanguage) : language;
}
function createTranslator(dictionary) {
  return (key, params = {}) => {
    const template = dictionary[key] || en[key];
    return template.replace(/\{(\w+)\}/g, (placeholder, name) => Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : placeholder);
  };
}
function translatorForLocale(locale) {
  return createTranslator(dictionaries[locale]);
}

// src/i18n/index.ts
function getTranslator(preference = "auto") {
  return translatorForLocale(selectLocale(preference, import_obsidian.getLanguage));
}

// src/image-background-modal.ts
var Obsidian2 = __toESM(require("obsidian"), 1);
var import_obsidian2 = require("obsidian");

// src/modal-keyboard-avoidance.ts
var KEYBOARD_THRESHOLD = 80;
var WIDTH_THRESHOLD = 40;
var INSET = "--rl-modal-keyboard-inset";
var TOP_INSET = "--rl-modal-keyboard-top";
var MAX_HEIGHT = "--rl-modal-max-height";
var CONTAINER_CLASS = "rl-image-bg-keyboard-container";
var OPEN_CLASS = "rl-image-bg-keyboard-open";
function computeModalKeyboardLayout({
  baselineHeight,
  innerHeight,
  visualViewport,
  allowFallback = false,
  verticalMarginPx = 24
}) {
  const viewportHeight = visualViewport?.height ?? innerHeight;
  const offsetTop = visualViewport?.offsetTop ?? 0;
  const overlayInset = Math.max(0, Math.round(innerHeight - viewportHeight - offsetTop));
  const overlay = overlayInset >= KEYBOARD_THRESHOLD;
  const visibleHeight = Math.round(overlay ? viewportHeight : Math.min(innerHeight, viewportHeight));
  let keyboardInsetPx = overlay ? overlayInset : 0;
  let availableHeight = visibleHeight;
  const fallback = !overlay && baselineHeight - visibleHeight < KEYBOARD_THRESHOLD;
  if (fallback) {
    if (!allowFallback) return null;
    keyboardInsetPx = Math.round(Math.min(Math.max(visibleHeight * 0.44, 220), Math.max(220, visibleHeight - 220)));
    availableHeight -= keyboardInsetPx;
  }
  return {
    keyboardInsetPx,
    topInsetPx: Math.round(verticalMarginPx / 2) + Math.max(0, Math.round(offsetTop)),
    maxHeightPx: Math.max(180, Math.round(availableHeight - verticalMarginPx)),
    fallback
  };
}
function computeModalScrollTop(scrollTop, viewport, target) {
  const margin = Math.min(12, Math.max(0, (viewport.bottom - viewport.top - (target.bottom - target.top)) / 2));
  const above = target.top - viewport.top - margin;
  const below = target.bottom - viewport.bottom + margin;
  return Math.max(0, scrollTop + (above < 0 ? above : Math.max(0, below)));
}
function attachModalKeyboardAvoidance({
  mobile,
  modalEl,
  scrollEl,
  inputs,
  verticalMarginPx
}) {
  if (!mobile) return () => {
  };
  const win = modalEl.ownerDocument.defaultView;
  const container = modalEl.closest(".modal-container") ?? modalEl.parentElement;
  if (!win || !container) return () => {
  };
  const fields = inputs ?? Array.from(modalEl.querySelectorAll('input[type="text"], input:not([type]), textarea'));
  const viewport = win.visualViewport;
  let baselineWidth = win.innerWidth;
  let baselineHeight = win.innerHeight;
  let focused = null;
  let open = false;
  let allowFallback = false;
  let fallbackTimer;
  let blurTimer;
  let frame;
  const reset = () => {
    container.classList.remove(CONTAINER_CLASS);
    container.style.removeProperty(INSET);
    container.style.removeProperty(TOP_INSET);
    modalEl.classList.remove(OPEN_CLASS);
    modalEl.style.removeProperty(MAX_HEIGHT);
    open = false;
  };
  const reveal = () => {
    frame = void 0;
    if (!focused) return;
    const bounds = scrollEl.getBoundingClientRect();
    const row = focused.closest(".setting-item") ?? focused;
    let target = row.getBoundingClientRect();
    if (target.height > bounds.height) target = focused.getBoundingClientRect();
    const next = computeModalScrollTop(scrollEl.scrollTop, bounds, target);
    if (next !== scrollEl.scrollTop) scrollEl.scrollTop = next;
  };
  const update = () => {
    const { innerWidth, innerHeight } = win;
    if (Math.abs(innerWidth - baselineWidth) >= WIDTH_THRESHOLD || !focused && !open) {
      win.clearTimeout(fallbackTimer);
      allowFallback = false;
      baselineWidth = innerWidth;
      baselineHeight = innerHeight;
      if (!focused && !open) return;
    }
    const layout = computeModalKeyboardLayout({
      baselineHeight,
      innerHeight,
      visualViewport: win.visualViewport,
      allowFallback,
      verticalMarginPx
    });
    if (layout) {
      if (!layout.fallback) {
        win.clearTimeout(fallbackTimer);
        allowFallback = false;
      }
      container.classList.add(CONTAINER_CLASS);
      container.style.setProperty(INSET, `${layout.keyboardInsetPx}px`);
      container.style.setProperty(TOP_INSET, `${layout.topInsetPx}px`);
      modalEl.classList.add(OPEN_CLASS);
      modalEl.style.setProperty(MAX_HEIGHT, `${layout.maxHeightPx}px`);
      open = true;
    } else if (open) {
      reset();
    }
    if (focused && frame === void 0) frame = win.requestAnimationFrame(reveal);
  };
  const focus = (field) => {
    win.clearTimeout(blurTimer);
    win.clearTimeout(fallbackTimer);
    focused = field;
    fallbackTimer = win.setTimeout(() => {
      allowFallback = true;
      update();
    }, 220);
    update();
  };
  const onFocus = (event) => focus(event.currentTarget);
  const onBlur = () => {
    win.clearTimeout(fallbackTimer);
    win.clearTimeout(blurTimer);
    blurTimer = win.setTimeout(() => {
      focused = null;
      allowFallback = false;
      update();
    }, 120);
  };
  for (const field of fields) {
    field.addEventListener("focus", onFocus);
    field.addEventListener("blur", onBlur);
    if (field === modalEl.ownerDocument.activeElement) focus(field);
  }
  win.addEventListener("resize", update);
  viewport?.addEventListener("resize", update);
  viewport?.addEventListener("scroll", update);
  return () => {
    win.clearTimeout(fallbackTimer);
    win.clearTimeout(blurTimer);
    if (frame !== void 0) win.cancelAnimationFrame(frame);
    win.removeEventListener("resize", update);
    viewport?.removeEventListener("resize", update);
    viewport?.removeEventListener("scroll", update);
    for (const field of fields) {
      field.removeEventListener("focus", onFocus);
      field.removeEventListener("blur", onBlur);
    }
    reset();
  };
}

// src/image-background-modal.ts
function resolveImageBackgroundStatusKey(info, moduleEnabled, bgSettings) {
  if (!moduleEnabled) return "imageBg.statusDisabled";
  if (info.override !== null) return "imageBg.statusOverride";
  if (isImageHashHintActive(info.hashHint, info.theme, info.invertEffective)) {
    return info.hashHint === "invert-dark" ? "imageBg.statusInvert" : "imageBg.statusHashHint";
  }
  if (!bgSettings.enabled || bgSettings[info.theme].preset === "off") return "imageBg.statusDisabled";
  if (info.isInline && !bgSettings.inlineEnabled) return "imageBg.statusInlineDisabled";
  if (info.analysisStatus === "pending") return "imageBg.statusPending";
  if (info.analysisStatus === "cors-blocked") {
    if (bgSettings.corsFallback.preset === "off") return "imageBg.statusCorsOff";
    return info.effective.state === "cors" ? "imageBg.statusCors" : "imageBg.statusCorsOpaque";
  }
  return info.effective.state === "detected" ? "imageBg.statusAutoDetected" : "imageBg.statusAutoNone";
}
var SWATCH_COLORS = ["#dcdfe4", "#f2f3f5", "#cbd1da", "#eae4d9", "#2b2f36"];
var ImageBackgroundOverrideModal = class extends import_obsidian2.Modal {
  constructor(app, plugin, img) {
    super(app);
    this.plugin = plugin;
    this.img = img;
  }
  onOpen() {
    const initial = this.plugin.inspectImageBackground(this.img, (ready) => {
      this.cancelPending = void 0;
      if (ready.key !== info.key) return;
      info = ready;
      updateStatus();
      updatePreview();
    });
    if (!initial) {
      this.close();
      return;
    }
    let info = initial;
    this.cancelPending = info.cancelPending;
    const t = getTranslator(this.plugin.settings.language);
    this.modalEl.addClass("rl-image-bg-modal");
    this.setTitle(t("imageBg.modalTitle"));
    let selectedPreset = info.override ? info.override.preset : "auto";
    let customColor = info.override ? normalizeHexColor(info.override.customColor, NEUTRAL_LIGHT_GRAY_HEX) : info.effective.color ?? NEUTRAL_LIGHT_GRAY_HEX;
    const previewSection = this.contentEl.createDiv({ cls: "rl-image-bg-preview-section" });
    const previewHeader = previewSection.createDiv({ cls: "rl-image-bg-preview-header" });
    previewHeader.createSpan({ cls: "rl-image-bg-preview-label", text: t("imageBg.modalPreview") });
    previewHeader.createSpan({ cls: "rl-image-bg-preview-file", text: info.label });
    const previewStage = previewSection.createDiv({ cls: "rl-image-bg-preview-stage" });
    const previewImg = previewStage.createEl("img", {
      cls: "rl-image-bg-preview-img",
      attr: { src: info.previewSrc, alt: info.label }
    });
    const status = previewSection.createDiv({ cls: "rl-image-bg-status" });
    const updateStatus = () => {
      const bgSettings = this.plugin.getImageBackground(info.mode);
      status.setText(t(resolveImageBackgroundStatusKey(info, this.plugin.settings[info.mode].modules.images, bgSettings)));
    };
    updateStatus();
    const updatePreview = () => {
      const effective = selectedPreset === "auto" ? resolveEffectiveImageBackground({
        theme: info.theme,
        isInline: info.isInline,
        moduleEnabled: this.plugin.settings[info.mode].modules.images,
        settings: this.plugin.getImageBackground(info.mode),
        override: null,
        hashHint: info.hashHint,
        invertEffective: info.invertEffective,
        analysisStatus: info.analysisStatus,
        analysis: info.analysis,
        rawSrc: info.previewSrc
      }) : selectedPreset === "off" ? { state: "none", color: null } : {
        state: "override",
        color: selectedPreset === "custom" ? customColor : NEUTRAL_LIGHT_GRAY_HEX
      };
      if (effective.state !== "none" && effective.color) {
        previewImg.style.backgroundColor = effective.color;
        previewImg.toggleClass("rl-image-bg-preview-padded", effective.state !== "cors" && !info.isInline);
      } else {
        previewImg.style.removeProperty("background-color");
        previewImg.removeClass("rl-image-bg-preview-padded");
      }
    };
    const customSection = this.contentEl.createDiv({ cls: "rl-image-bg-custom-section" });
    const syncCustomVisibility = () => {
      customSection.toggleClass("is-hidden", selectedPreset !== "custom");
    };
    new import_obsidian2.Setting(this.contentEl).setName(t("imageBg.modalMode")).setDesc(t("imageBg.modalModeDesc")).addDropdown((dropdown) => {
      dropdown.addOptions({
        auto: t("imageBg.presetAuto"),
        off: t("imageBg.presetOff"),
        "neutral-light-gray": t("imageBg.presetNeutralGray"),
        custom: t("imageBg.presetCustom")
      }).setValue(selectedPreset).onChange((value) => {
        selectedPreset = value;
        syncCustomVisibility();
        updatePreview();
      });
    });
    this.contentEl.appendChild(customSection);
    let colorPicker = null;
    let hexInputEl = null;
    const swatchButtons = /* @__PURE__ */ new Map();
    const syncColorControls = (nextColor, source) => {
      customColor = normalizeHexColor(nextColor, NEUTRAL_LIGHT_GRAY_HEX);
      if (source !== "picker" && colorPicker) {
        colorPicker.setValue(customColor);
      }
      if (source !== "input" && hexInputEl) {
        hexInputEl.value = customColor;
      }
      for (const [hex, btn] of swatchButtons) {
        btn.toggleClass("is-active", hex === customColor);
      }
      updatePreview();
    };
    new import_obsidian2.Setting(customSection).setName(t("imageBg.modalColor")).setDesc(t("imageBg.modalColorDesc")).addText((text) => {
      hexInputEl = text.inputEl;
      text.inputEl.addClass("rl-image-bg-hex-input");
      text.inputEl.maxLength = 7;
      text.inputEl.spellcheck = false;
      text.setValue(customColor);
      text.onChange((raw) => {
        const valid = normalizeHexColor(raw.trim(), "");
        if (valid) {
          syncColorControls(valid, "input");
        }
      });
      text.inputEl.addEventListener("blur", () => {
        text.setValue(customColor);
      });
    }).addColorPicker((picker) => {
      colorPicker = picker;
      picker.setValue(customColor).onChange((value) => {
        syncColorControls(value, "picker");
      });
    });
    const swatchRow = customSection.createDiv({ cls: "rl-image-bg-swatches-row" });
    swatchRow.createSpan({ cls: "rl-image-bg-swatches-label", text: t("imageBg.modalSwatches") });
    const swatchGroup = swatchRow.createDiv({ cls: "rl-image-bg-swatches" });
    for (const hex of SWATCH_COLORS) {
      const btn = swatchGroup.createEl("button", {
        cls: `rl-image-bg-swatch ${hex === customColor ? "is-active" : ""}`,
        attr: { type: "button", "aria-label": hex, title: hex }
      });
      btn.style.backgroundColor = hex;
      btn.addEventListener("click", () => {
        syncColorControls(hex, "swatch");
      });
      swatchButtons.set(hex, btn);
    }
    syncCustomVisibility();
    updatePreview();
    new import_obsidian2.Setting(this.contentEl).setClass("rl-image-bg-modal-footer").addButton((button) => button.setButtonText(t("actions.cancel")).onClick(() => this.close())).addButton((button) => button.setButtonText(t("actions.save")).setCta().onClick(() => {
      if (selectedPreset === "auto") {
        this.plugin.setImageBackgroundOverride(info.key, null);
      } else {
        this.plugin.setImageBackgroundOverride(info.key, {
          preset: selectedPreset,
          customColor
        });
      }
      this.close();
    }));
    const isMobile = (Obsidian2.Platform?.isMobile ?? false) || this.modalEl.ownerDocument.body.classList.contains("is-mobile");
    this.detachKeyboardAvoidance = attachModalKeyboardAvoidance({
      mobile: isMobile,
      modalEl: this.modalEl,
      scrollEl: this.contentEl,
      inputs: hexInputEl ? [hexInputEl] : void 0
    });
  }
  onClose() {
    this.cancelPending?.();
    this.cancelPending = void 0;
    this.detachKeyboardAvoidance?.();
    this.detachKeyboardAvoidance = void 0;
    this.contentEl.empty();
  }
};

// src/image-context-menu.ts
var ImageContextMenu = class {
  constructor(app, plugin) {
    this.app = app;
    this.plugin = plugin;
    this.documents = /* @__PURE__ */ new Set();
    this.annotatedMenus = /* @__PURE__ */ new WeakSet();
    this.onContextMenu = (evt) => {
      const rawTarget = evt.target;
      if (!rawTarget || typeof rawTarget.nodeType !== "number") return;
      const target = rawTarget.nodeType === 1 ? rawTarget : rawTarget.parentElement ?? null;
      if (!target) return;
      const img = target.closest("img") ?? target.closest(".image-embed, .image-wrapper")?.querySelector("img[src]") ?? null;
      if (!img) return;
      const mode = noteImageMode(img);
      if (!mode || !this.plugin.settings[mode].modules.images) return;
      if (typeof import_obsidian3.Menu.forEvent !== "function") return;
      const menu = import_obsidian3.Menu.forEvent(evt);
      if (this.annotatedMenus.has(menu)) return;
      this.annotatedMenus.add(menu);
      const t = getTranslator(this.plugin.settings.language);
      menu.addItem((item) => {
        item.setSection("refined-layout").setTitle(t("imageBg.contextMenu")).setIcon("palette").onClick(() => {
          new ImageBackgroundOverrideModal(this.app, this.plugin, img).open();
        });
      });
      if (!this.plugin.isInlineNoteImage(img)) return;
      const bg = this.plugin.getImageBackground(mode);
      menu.addItem((item) => {
        item.setSection("refined-layout").setTitle(t("imageBg.inlineEnabled")).setChecked(bg.enabled && bg.inlineEnabled).setDisabled(!bg.enabled).onClick(() => {
          const current = this.plugin.getImageBackground(mode);
          if (!current.enabled) return;
          this.plugin.setImageBackgroundInlineEnabled(mode, !current.inlineEnabled);
        });
      });
    };
  }
  start() {
    this.attachDocument(document);
  }
  attachDocument(doc) {
    if (this.documents.has(doc)) return;
    this.documents.add(doc);
    doc.addEventListener("contextmenu", this.onContextMenu, true);
  }
  detachDocument(doc) {
    if (!this.documents.has(doc)) return;
    this.documents.delete(doc);
    doc.removeEventListener("contextmenu", this.onContextMenu, true);
  }
  stop() {
    for (const doc of Array.from(this.documents)) {
      this.detachDocument(doc);
    }
  }
};

// src/i18n/import-error.ts
function formatImportError(error, t) {
  const detail = t(error instanceof SettingsImportError ? `error.${error.code}` : "error.invalidConfig");
  return t("importModal.error", { detail });
}

// src/mermaid.ts
function resolveMermaidConfig(inCallout, modeSettings) {
  return inCallout ? { enabled: modeSettings.modules.callouts, settings: modeSettings.callout.mermaid } : { enabled: modeSettings.modules.mermaid, settings: modeSettings.mermaid };
}
function isPositiveFiniteNumber(value) {
  return Number.isFinite(value) && value > 0;
}
function parsePositiveDimensionAttribute(value) {
  if (value === null) {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed === "") {
    return null;
  }
  const parsed = Number(trimmed);
  return isPositiveFiniteNumber(parsed) ? parsed : null;
}
function readMermaidNaturalDimensions(svg) {
  if (svg.classList.contains("pele")) {
    const width = parsePositiveDimensionAttribute(svg.getAttribute("width"));
    const height = parsePositiveDimensionAttribute(svg.getAttribute("height"));
    return width !== null && height !== null ? { width, height } : null;
  }
  const baseVal = svg.viewBox?.baseVal;
  if (baseVal !== null && baseVal !== void 0 && isPositiveFiniteNumber(baseVal.width) && isPositiveFiniteNumber(baseVal.height)) {
    return { width: baseVal.width, height: baseVal.height };
  }
  return null;
}
function isPortraitMermaid(width, height, portraitAspectRatio) {
  if (!isPositiveFiniteNumber(width) || !isPositiveFiniteNumber(height)) {
    throw new RangeError(`Mermaid viewBox dimensions must be positive finite numbers: ${width} x ${height}`);
  }
  if (!isPositiveFiniteNumber(portraitAspectRatio)) {
    throw new RangeError(`Mermaid portrait aspect ratio must be a positive finite number: ${portraitAspectRatio}`);
  }
  return width / height <= portraitAspectRatio;
}

// src/settings-tab.ts
var import_obsidian7 = require("obsidian");

// src/settings-catalog.ts
function getModeLabels(t) {
  return {
    edit: t("mode.edit"),
    read: t("mode.read")
  };
}
var HEADING_LABELS = {
  h1: "H1",
  h2: "H2",
  h3: "H3",
  h4: "H4",
  h5: "H5",
  h6: "H6"
};
function getSettingsTabs(t) {
  return [
    { id: "body", label: t("tabs.body"), description: t("tabs.bodyDesc"), module: "body", reset: "body" },
    { id: "headings", label: t("tabs.headings"), description: t("tabs.headingsDesc"), module: "headings", reset: "headings" },
    { id: "headingDecoration", label: t("tabs.headingDecoration"), description: t("tabs.headingDecorationDesc"), module: "headings", reset: "headingDecoration" },
    { id: "callout", label: "Callout", description: t("tabs.calloutDesc"), module: "callouts", reset: "callout" },
    { id: "blockquote", label: t("context.blockquote"), description: t("tabs.blockquoteDesc"), module: "blockquotes", reset: "blockquote" },
    { id: "image", label: t("tabs.image"), description: t("tabs.imageDesc"), module: "images", reset: "image" },
    { id: "mermaid", label: t("tabs.mermaid"), description: t("tabs.mermaidDesc"), module: "mermaid", reset: "mermaid" },
    { id: "table", label: t("tabs.table"), description: t("tabs.tableDesc"), module: "tables", reset: "table" },
    { id: "codeBlock", label: t("tabs.codeBlock"), description: t("tabs.codeBlockDesc"), module: "codeBlocks", reset: "codeBlock" },
    { id: "headingGap", label: t("tabs.headingGap"), description: t("tabs.headingGapDesc"), module: "headingGaps", reset: "headingGap" }
  ];
}
function getGroupTabLabel(group) {
  return group.shortLabel ?? group.title;
}
function resolveActiveGroupId(groups, preferredGroupId) {
  if (preferredGroupId !== void 0 && groups.some((group) => group.id === preferredGroupId)) {
    return preferredGroupId;
  }
  return groups[0]?.id ?? null;
}
var SettingsCatalog = class {
  constructor(t, mode, options = {}) {
    this.t = t;
    this.mode = mode;
    this.nativeMermaidZoom = Boolean(options.nativeMermaidZoom);
  }
  build(tab) {
    const panel = [];
    switch (tab.id) {
      case "body":
        this.renderBodySection(panel);
        break;
      case "headings":
        this.renderHeadingsSection(panel);
        break;
      case "headingDecoration":
        this.renderHeadingDecorationSection(panel);
        break;
      case "callout":
        this.renderCalloutSection(panel);
        break;
      case "blockquote":
        this.renderBlockquoteSection(panel);
        break;
      case "image":
        this.renderImageSection(panel);
        break;
      case "mermaid":
        this.renderMermaidSection(panel);
        break;
      case "table":
        this.renderTableSection(panel);
        break;
      case "codeBlock":
        this.renderCodeBlockSection(panel);
        break;
      case "headingGap":
        this.renderHeadingGapSection(panel);
        break;
    }
    return panel;
  }
  addGroup(groups, id, title, options) {
    const fields = [];
    groups.push({ id, title, fields, ...options });
    return fields;
  }
  addHeadingGroup(groups, id, title, shortLabel) {
    const levels = { h1: [], h2: [], h3: [], h4: [], h5: [], h6: [] };
    const group = { id, title, levels };
    if (shortLabel !== void 0) group.shortLabel = shortLabel;
    groups.push(group);
    return levels;
  }
  addNumber(fields, path, name, description, disabled = false) {
    const field = { path, name, description, options: getNumberOptions(this.mode, path) };
    if (disabled) {
      field.disabled = true;
    }
    fields.push(field);
  }
  addToggle(fields, path, name, description) {
    fields.push({ kind: "toggle", path, name, description });
  }
  addImageBackgroundSlot(fields, key, name, description) {
    fields.push({ kind: "imageBackgroundSlot", path: ["imageBackground", key], name, description });
  }
  renderBodySection(container) {
    const content = container;
    const bodyCard = this.addGroup(content, "body", this.t("body.group"));
    this.addNumber(bodyCard, ["body", "lineHeight"], this.t("body.lineHeight"), this.t("body.lineHeightDesc"));
    if (this.mode === "edit") {
      this.addNumber(bodyCard, ["body", "emptyLineHeightEm"], this.t("body.emptyLine"), this.t("body.emptyLineDesc"));
    } else {
      this.addNumber(bodyCard, ["body", "paragraphSpacingEm"], this.t("body.paragraphSpacing"), this.t("body.paragraphSpacingDesc"));
    }
    const listCard = this.addGroup(content, "list", this.t("list.group"), { infoBoxes: [this.t("list.groupDesc")] });
    this.addNumber(listCard, ["body", "listItemStartEm"], this.t("list.itemTop"), this.t("body.listItemTopDesc"));
    this.addNumber(listCard, ["body", "listItemEndEm"], this.t("list.itemBottom"), this.t("body.listItemBottomDesc"));
    this.addNumber(listCard, ["body", "listBlockStartEm"], this.t("list.blockTop"), this.t("body.listBlockTopDesc"));
    this.addNumber(listCard, ["body", "listBlockEndEm"], this.t("list.blockBottom"), this.t("body.listBlockBottomDesc"));
  }
  renderHeadingsSection(container) {
    const content = container;
    if (this.mode === "edit") {
      const firstHeadingCard = this.addGroup(content, "firstLine", this.t("headings.firstLine"));
      this.addNumber(firstHeadingCard, ["headingDecoration", "firstHeadingPaddingTopPx"], this.t("headings.firstTop"), this.t("headings.firstTopDesc"));
    }
    const levels = this.addHeadingGroup(
      content,
      "headings",
      this.t("headings.group"),
      this.t("short.headings")
    );
    for (const level of HEADING_LEVELS) {
      const fieldsContainer = levels[level];
      this.addNumber(fieldsContainer, ["headings", level, "lineHeight"], this.t("headings.lineHeight", { level: HEADING_LABELS[level] }), this.t("headings.lineHeightDesc"));
      this.addNumber(fieldsContainer, ["headings", level, "topEm"], this.t("headings.top", { level: HEADING_LABELS[level] }), this.t("headings.topDesc"));
      this.addNumber(fieldsContainer, ["headings", level, "bottomEm"], this.t("headings.bottom", { level: HEADING_LABELS[level] }), this.t("headings.bottomDesc"));
    }
  }
  renderHeadingDecorationSection(container) {
    const content = container;
    const appearanceCard = this.addGroup(content, "appearance", this.t("decoration.group"), { infoBoxes: [this.t("decoration.groupDesc")] });
    this.addNumber(appearanceCard, ["headingDecoration", "leftPx"], this.t("decoration.left"), this.t("decoration.leftDesc"));
    this.addNumber(appearanceCard, ["headingDecoration", "widthPx"], this.t("decoration.width"), this.t("decoration.widthDesc"));
    this.addNumber(appearanceCard, ["headingDecoration", "radiusPx"], this.t("decoration.radius"), this.t("decoration.radiusDesc"));
    this.addNumber(appearanceCard, ["headingDecoration", "marginRightPx"], this.t("decoration.right"), this.t("decoration.rightDesc"));
    if (this.mode === "edit") {
      this.addNumber(appearanceCard, ["headingDecoration", "firstHeadingDecorOffsetPx"], this.t("decoration.firstOffset"), this.t("decoration.firstOffsetDesc"));
    }
    const levels = this.addHeadingGroup(
      content,
      "levels",
      this.t("decoration.levels"),
      this.t("short.decorationLevels")
    );
    for (const level of HEADING_LEVELS) {
      const fieldsContainer = levels[level];
      this.addNumber(fieldsContainer, ["headings", level, "decorHeightPx"], this.t("decoration.height", { level: HEADING_LABELS[level] }), this.t("decoration.heightDesc"));
      this.addNumber(fieldsContainer, ["headings", level, "decorOffsetPx"], this.t("decoration.offset", { level: HEADING_LABELS[level] }), this.t("decoration.offsetDesc"));
    }
  }
  renderCalloutSection(container) {
    const content = container;
    const appearanceCard = this.addGroup(content, "appearance", this.t("callout.appearance"), {
      shortLabel: this.t("short.calloutAppearance")
    });
    this.addNumber(appearanceCard, ["callout", "radiusPx"], this.t("callout.radius"), this.t("callout.radiusDesc"));
    this.addNumber(appearanceCard, ["callout", "marginTopPx"], this.t("callout.marginTop"), this.t("callout.marginTopDesc"));
    this.addNumber(appearanceCard, ["callout", "marginBottomPx"], this.t("callout.marginBottom"), this.t("callout.marginBottomDesc"));
    this.addNumber(appearanceCard, ["callout", "nestedMarginTopPx"], this.t("callout.nestedMarginTop"), this.t("callout.nestedMarginTopDesc"));
    this.addNumber(appearanceCard, ["callout", "nestedMarginBottomPx"], this.t("callout.nestedMarginBottom"), this.t("callout.nestedMarginBottomDesc"));
    const paddingCard = this.addGroup(content, "padding", this.t("callout.padding"));
    this.addNumber(paddingCard, ["callout", "paddingTopPx"], this.t("callout.paddingTop"), this.t("callout.paddingTopDesc"));
    this.addNumber(paddingCard, ["callout", "paddingBottomPx"], this.t("callout.paddingBottom"), this.t("callout.paddingBottomDesc"));
    this.addNumber(paddingCard, ["callout", "paddingLeftPx"], this.t("callout.paddingLeft"), this.t("callout.paddingLeftDesc"));
    this.addNumber(paddingCard, ["callout", "paddingRightPx"], this.t("callout.paddingRight"), this.t("callout.paddingRightDesc"));
    this.addToggle(paddingCard, ["callout", "stripContentIndent"], this.t("callout.stripContentIndent"), this.t("callout.stripContentIndentDesc"));
    const titleCard = this.addGroup(content, "title", this.t("callout.title"), {
      shortLabel: this.t("short.calloutTitle")
    });
    this.addNumber(titleCard, ["callout", "titleLineHeight"], this.t("callout.titleLineHeight"), this.t("callout.titleLineHeightDesc"));
    this.addNumber(titleCard, ["callout", "titlePaddingTopEm"], this.t("callout.titleTop"), this.t("callout.titleTopDesc"));
    this.addNumber(titleCard, ["callout", "titlePaddingBottomEm"], this.t("callout.titleBottom"), this.t("callout.titleBottomDesc"));
    this.addNumber(titleCard, ["callout", "titlePaddingLeftPx"], this.t("callout.titleLeft"), this.t("callout.titleLeftDesc"));
    this.addNumber(titleCard, ["callout", "titlePaddingRightPx"], this.t("callout.titleRight"), this.t("callout.titleRightDesc"));
    const specialTitleCard = this.addGroup(content, "specialTitle", this.t("callout.specialTitle"), {
      shortLabel: this.t("short.calloutSpecialTitle")
    });
    this.addNumber(specialTitleCard, ["callout", "titleOnlyPaddingTopEm"], this.t("callout.titleOnlyTop"), this.t("callout.titleOnlyTopDesc"));
    this.addNumber(specialTitleCard, ["callout", "titleOnlyPaddingBottomEm"], this.t("callout.titleOnlyBottom"), this.t("callout.titleOnlyBottomDesc"));
    this.addNumber(specialTitleCard, ["callout", "collapsedPaddingTopEm"], this.t("callout.collapsedTop"), this.t("callout.collapsedTopDesc"));
    this.addNumber(specialTitleCard, ["callout", "collapsedPaddingBottomEm"], this.t("callout.collapsedBottom"), this.t("callout.collapsedBottomDesc"));
    const bodyCard = this.addGroup(content, "body", this.t("context.bodyGroup"), {
      shortLabel: this.t("short.calloutBody")
    });
    this.addNumber(bodyCard, ["callout", "paragraphLineHeight"], this.t("context.lineHeight"), this.t("callout.lineHeightDesc"));
    this.addNumber(bodyCard, ["callout", "paragraphSpacingEm"], this.t("context.paragraphSpacing"), this.t("callout.paragraphSpacingDesc"));
    this.addNumber(bodyCard, ["callout", "listItemStartEm"], this.t("list.itemTop"), this.t("callout.listItemTopDesc"));
    this.addNumber(bodyCard, ["callout", "listItemEndEm"], this.t("list.itemBottom"), this.t("callout.listItemBottomDesc"));
    this.addNumber(bodyCard, ["callout", "listBlockStartEm"], this.t("list.blockTop"), this.t("callout.listBlockTopDesc"));
    this.addNumber(bodyCard, ["callout", "listBlockEndEm"], this.t("list.blockBottom"), this.t("callout.listBlockBottomDesc"));
    this.addNumber(bodyCard, ["callout", "lastListEndEm"], this.t("callout.lastList"), this.t("callout.lastListDesc"));
    const hrCard = this.addGroup(content, "hr", this.t("callout.hr"), {
      shortLabel: this.t("short.calloutHr")
    });
    this.addNumber(hrCard, ["callout", "hrMarginTopEm"], this.t("callout.hrMarginTop"), this.t("callout.hrMarginTopDesc"));
    this.addNumber(hrCard, ["callout", "hrMarginBottomEm"], this.t("callout.hrMarginBottom"), this.t("callout.hrMarginBottomDesc"));
    this.renderCalloutEmbedFields(content);
    this.renderCalloutMermaidFields(content);
    const calloutTableCard = this.renderTableFields(
      content,
      "table",
      ["callout", "table"],
      this.t("callout.table"),
      this.t("short.calloutTable")
    );
    this.addNumber(calloutTableCard, ["callout", "lastTableEndPx"], this.t("callout.lastTable"), this.t("callout.lastTableDesc"));
    this.renderContextHeadings(content, "callout", this.mode === "read");
  }
  renderBlockquoteSection(container) {
    const content = container;
    const bodyCard = this.addGroup(content, "body", this.t("context.bodyGroup"), {
      shortLabel: this.t("short.calloutBody")
    });
    this.addNumber(bodyCard, ["blockquote", "paragraphLineHeight"], this.t("context.lineHeight"), this.t("blockquote.lineHeightDesc"));
    this.addNumber(bodyCard, ["blockquote", "paragraphSpacingEm"], this.t("context.paragraphSpacing"), this.t("blockquote.paragraphSpacingDesc"));
    this.addNumber(bodyCard, ["blockquote", "listItemStartEm"], this.t("list.itemTop"), this.t("blockquote.listItemTopDesc"));
    this.addNumber(bodyCard, ["blockquote", "listItemEndEm"], this.t("list.itemBottom"), this.t("blockquote.listItemBottomDesc"));
    this.addNumber(bodyCard, ["blockquote", "listBlockStartEm"], this.t("list.blockTop"), this.t("blockquote.listBlockTopDesc"));
    this.addNumber(bodyCard, ["blockquote", "listBlockEndEm"], this.t("list.blockBottom"), this.t("blockquote.listBlockBottomDesc"));
    this.renderBlockquoteEmbedFields(content);
    this.renderTableFields(
      content,
      "table",
      ["blockquote", "table"],
      this.t("blockquote.table"),
      this.t("short.calloutTable")
    );
    this.renderContextHeadings(content, "blockquote", false);
  }
  renderContextHeadings(container, context, bottomUsesPx) {
    const label = context === "callout" ? "Callout" : this.t("context.blockquote");
    const levels = this.addHeadingGroup(
      container,
      "headings",
      this.t("context.headings", { context: label }),
      this.t("short.headings")
    );
    for (const level of HEADING_LEVELS) {
      const fieldsContainer = levels[level];
      const prefix = [context, "headings", level];
      this.addNumber(fieldsContainer, [...prefix, "lineHeight"], this.t("headings.lineHeight", { level: HEADING_LABELS[level] }), this.t("context.headingLineHeightDesc"));
      this.addNumber(fieldsContainer, [...prefix, "topEm"], this.t("headings.top", { level: HEADING_LABELS[level] }), this.t("context.headingTopDesc"));
      const bottomKey = bottomUsesPx ? "bottomPx" : "bottomEm";
      this.addNumber(fieldsContainer, [...prefix, bottomKey], this.t("headings.bottom", { level: HEADING_LABELS[level] }), this.t("context.headingBottomDesc"));
    }
  }
  renderImageSection(container) {
    const content = container;
    this.renderImageFields(content, ["image"], this.t("image.group"));
    const embedsCard = this.addGroup(content, "embeds", this.t("embeds.group"), { infoBoxes: [this.t("embeds.groupDesc")] });
    this.addToggle(embedsCard, ["embeds", "mediaEnabled"], this.t("embeds.media"), this.t("embeds.mediaDesc"));
    this.addToggle(embedsCard, ["embeds", "genericEnabled"], this.t("embeds.generic"), this.t("embeds.genericDesc"));
    this.addToggle(embedsCard, ["embeds", "lineBreakImagesEnabled"], this.t("embeds.lineBreakImages"), this.t("embeds.lineBreakImagesDesc"));
    const imageBgCard = this.addGroup(content, "imageBackground", this.t("imageBg.group"), { infoBoxes: [this.t("imageBg.groupDesc")] });
    this.addToggle(imageBgCard, ["imageBackground", "enabled"], this.t("imageBg.enabled"), this.t("imageBg.enabledDesc"));
    this.addToggle(imageBgCard, ["imageBackground", "inlineEnabled"], this.t("imageBg.inlineEnabled"), this.t("imageBg.inlineEnabledDesc"));
    this.addImageBackgroundSlot(imageBgCard, "dark", this.t("imageBg.dark"), this.t("imageBg.darkDesc"));
    this.addImageBackgroundSlot(imageBgCard, "light", this.t("imageBg.light"), this.t("imageBg.lightDesc"));
    this.addImageBackgroundSlot(imageBgCard, "corsFallback", this.t("imageBg.corsFallback"), this.t("imageBg.corsFallbackDesc"));
  }
  renderBlockquoteEmbedFields(container) {
    const card = this.addGroup(container, "embeds", this.t("blockquote.image"), {
      shortLabel: this.t("short.calloutEmbeds")
    });
    this.addNumber(card, ["blockquote", "image", "maxWidthPct"], this.t("image.maxWidth"), this.t("image.maxWidthDesc"));
    this.addNumber(card, ["blockquote", "image", "radiusPx"], this.t("image.radius"), this.t("image.radiusDesc"));
    this.addNumber(card, ["blockquote", "embedMarginTopPx"], this.t("callout.embedMarginTop"), this.t("blockquote.embedMarginTopDesc"));
    this.addNumber(card, ["blockquote", "embedMarginBottomPx"], this.t("callout.embedMarginBottom"), this.t("blockquote.embedMarginBottomDesc"));
  }
  renderCalloutEmbedFields(container) {
    const card = this.addGroup(container, "embeds", this.t("callout.image"), {
      shortLabel: this.t("short.calloutEmbeds")
    });
    this.addNumber(card, ["callout", "image", "maxWidthPct"], this.t("image.maxWidth"), this.t("image.maxWidthDesc"));
    this.addNumber(card, ["callout", "image", "radiusPx"], this.t("image.radius"), this.t("image.radiusDesc"));
    this.addNumber(card, ["callout", "embedMarginTopPx"], this.t("callout.embedMarginTop"), this.t("callout.embedMarginTopDesc"));
    this.addNumber(card, ["callout", "embedMarginBottomPx"], this.t("callout.embedMarginBottom"), this.t("callout.embedMarginBottomDesc"));
    this.addNumber(card, ["callout", "lastEmbedEndPx"], this.t("callout.lastEmbed"), this.t("callout.lastEmbedDesc"));
  }
  renderImageFields(container, prefix, label) {
    const card = this.addGroup(container, "size", label, {
      shortLabel: this.t("short.imageSize")
    });
    this.addNumber(card, [...prefix, "maxWidthPct"], this.t("image.maxWidth"), this.t("image.maxWidthDesc"));
    this.addNumber(card, [...prefix, "radiusPx"], this.t("image.radius"), this.t("image.radiusDesc"));
    this.addNumber(card, [...prefix, "marginTopPx"], this.t("image.marginTop"), this.t(this.mode === "edit" ? "image.marginTopEditDesc" : "image.marginTopReadDesc"));
    this.addNumber(card, [...prefix, "marginBottomPx"], this.t("image.marginBottom"), this.t(this.mode === "edit" ? "image.marginBottomEditDesc" : "image.marginBottomReadDesc"));
  }
  addMermaidSizingFields(card, prefix) {
    this.addNumber(card, [...prefix, "portraitMaxWidthPct"], this.t("mermaid.portraitWidth"), this.t("mermaid.portraitWidthDesc"));
    this.addNumber(card, [...prefix, "portraitAspectRatio"], this.t("mermaid.portraitRatio"), this.t("mermaid.portraitRatioDesc"));
    this.addNumber(
      card,
      [...prefix, "landscapeMinWidthPx"],
      this.t("mermaid.landscapeWidth"),
      this.t("mermaid.landscapeWidthDesc"),
      this.nativeMermaidZoom
    );
  }
  renderCalloutMermaidFields(container) {
    const card = this.addGroup(
      container,
      "mermaid",
      this.t("callout.mermaid"),
      {
        shortLabel: this.t("short.calloutMermaid"),
        infoBoxes: [this.t("mermaid.groupDesc")],
        ...this.nativeMermaidZoom ? { footerInfoBoxes: [this.t("mermaid.landscapeWidthDisabledNotice")] } : {}
      }
    );
    this.addMermaidSizingFields(card, ["callout", "mermaid"]);
    this.addNumber(card, ["callout", "mermaid", "marginTopPx"], this.t("callout.mermaidMarginTop"), this.t("callout.mermaidMarginTopDesc"));
    this.addNumber(card, ["callout", "mermaid", "marginBottomPx"], this.t("callout.mermaidMarginBottom"), this.t("callout.mermaidMarginBottomDesc"));
    this.addNumber(card, ["callout", "mermaid", "lastEndPx"], this.t("callout.lastMermaid"), this.t("callout.lastMermaidDesc"));
  }
  renderMermaidSection(container) {
    const content = container;
    const card = this.addGroup(
      content,
      "mermaid",
      this.t("mermaid.group"),
      {
        infoBoxes: [this.t("mermaid.groupDesc")],
        ...this.nativeMermaidZoom ? { footerInfoBoxes: [this.t("mermaid.landscapeWidthDisabledNotice")] } : {}
      }
    );
    this.addMermaidSizingFields(card, ["mermaid"]);
  }
  renderTableSection(container) {
    const content = container;
    this.renderTableFields(content, "table", ["table"], this.t("table.group"));
  }
  renderTableFields(container, id, prefix, label, shortLabel) {
    const card = this.addGroup(
      container,
      id,
      label,
      shortLabel === void 0 ? void 0 : { shortLabel }
    );
    this.addNumber(card, [...prefix, "fontSizePx"], this.t("table.fontSize"), this.t("table.fontSizeDesc"));
    this.addNumber(card, [...prefix, "lineHeight"], this.t("table.lineHeight"), this.t("table.lineHeightDesc"));
    this.addNumber(card, [...prefix, "emptyLineHeightEm"], this.t("table.emptyLine"), this.t("table.emptyLineDesc"));
    this.addNumber(card, [...prefix, "cellPaddingPx"], this.t("table.cellPadding"), this.t("table.cellPaddingDesc"));
    this.addNumber(card, [...prefix, "innerBorderPx"], this.t("table.innerBorder"), this.t("table.innerBorderDesc"));
    this.addNumber(card, [...prefix, "outerBorderPx"], this.t("table.outerBorder"), this.t("table.outerBorderDesc"));
    this.addNumber(card, [...prefix, "radiusPx"], this.t("table.radius"), this.t("table.radiusDesc"));
    this.addNumber(card, [...prefix, "spacingTopPx"], this.t("table.top"), this.t("table.topDesc"));
    this.addNumber(card, [...prefix, "spacingBottomPx"], this.t("table.bottom"), this.t("table.bottomDesc"));
    return card;
  }
  renderCodeBlockSection(container) {
    const content = container;
    const card = this.addGroup(content, "codeBlock", this.t("code.group"));
    this.addNumber(card, ["codeBlock", "lineHeight"], this.t("code.lineHeight"), this.t("code.lineHeightDesc"));
    if (this.mode === "edit") {
      this.addNumber(card, ["codeBlock", "innerSpacingEm"], this.t("code.emptyLine"), this.t("code.emptyLineDesc"));
    } else {
      this.addNumber(card, ["codeBlock", "marginTopEm"], this.t("code.top"), this.t("code.topDesc"));
      this.addNumber(card, ["codeBlock", "marginBottomEm"], this.t("code.bottom"), this.t("code.bottomDesc"));
    }
  }
  renderHeadingGapSection(container) {
    const content = container;
    this.renderHeadingGapGroup(content, "body", this.t("context.body"), this.t("context.body"));
    this.renderHeadingGapGroup(content, "callout", "Callout", "Callout");
    this.renderHeadingGapGroup(content, "blockquote", this.t("context.quote"), this.t("context.blockquote"));
  }
  renderHeadingGapGroup(container, context, label, shortLabel) {
    const card = this.addGroup(
      container,
      `gap-${context}`,
      this.t("gap.group", { context: label }),
      { shortLabel }
    );
    if (context === "body") {
      if (this.mode === "edit") {
        this.addNumber(card, ["headingGap", "body", "emptyLineEm"], this.t("gap.emptyLine"), this.t("gap.emptyLineDesc"));
      }
      const bodyFields = [
        ["paragraphEm", this.t("gap.paragraph"), this.t("gap.paragraphDesc")],
        ["listEm", this.t("gap.list"), this.t("gap.listDesc")],
        ["quoteEm", this.t("gap.quote"), this.t("gap.quoteDesc")],
        ["codeEm", this.t("gap.code"), this.t("gap.codeDesc")],
        ["tableEm", this.t("gap.table"), this.t("gap.tableDesc")],
        ["imageEm", this.t("gap.image"), this.t("gap.imageDesc")],
        ["videoEm", this.t("gap.video"), this.t("gap.videoDesc")],
        ["calloutEm", this.t("gap.callout"), this.t("gap.calloutDesc")]
      ];
      for (const [key, name, description] of bodyFields) {
        this.addNumber(card, ["headingGap", "body", key], name, description);
      }
      return;
    }
    if (this.mode === "edit") {
      this.addNumber(card, ["headingGap", context, "emptyLineEm"], this.t("gap.emptyLine"), this.t("gap.contextEmptyLine", { context: label }));
    }
    const contextFields = [
      ["paragraphPx", this.t("gap.paragraph"), this.t("gap.contextParagraph", { context: label })],
      ["listPx", this.t("gap.list"), this.t("gap.contextList", { context: label })],
      ["quotePx", this.t("gap.quote"), this.t("gap.contextQuote", { context: label })],
      ["codePx", this.t("gap.code"), this.t("gap.contextCode", { context: label })],
      ["tablePx", this.t("gap.table"), this.t("gap.contextTable", { context: label })],
      ["imagePx", this.t("gap.image"), this.t("gap.contextImage", { context: label })],
      ["videoPx", this.t("gap.video"), this.t("gap.contextVideo", { context: label })],
      ["calloutPx", this.t("gap.callout"), this.t("gap.contextCallout", { context: label })]
    ];
    for (const [key, name, description] of contextFields) {
      this.addNumber(card, ["headingGap", context, key], name, description);
    }
  }
};

// src/settings-tabs-ui.ts
var import_obsidian4 = require("obsidian");
var MODIFIER_KEYS = /* @__PURE__ */ new Set(["Shift", "Control", "Alt", "Meta", "CapsLock"]);
var documentModality = /* @__PURE__ */ new WeakMap();
var installedDocs = /* @__PURE__ */ new Map();
function ensureFocusModalityTracking(doc) {
  if (!doc || typeof doc.addEventListener !== "function") {
    return () => {
    };
  }
  const existing = installedDocs.get(doc);
  if (existing) {
    existing.count++;
    let released2 = false;
    return () => {
      if (released2) return;
      released2 = true;
      existing.count--;
      if (existing.count <= 0) {
        existing.teardown();
      }
    };
  }
  documentModality.set(doc, false);
  const markKeyboard = (event) => {
    if (!MODIFIER_KEYS.has(event.key)) {
      documentModality.set(doc, true);
    }
  };
  const markPointer = () => {
    documentModality.set(doc, false);
  };
  doc.addEventListener("keydown", markKeyboard, true);
  doc.addEventListener("pointerdown", markPointer, true);
  doc.addEventListener("mousedown", markPointer, true);
  const teardown = () => {
    doc.removeEventListener?.("keydown", markKeyboard, true);
    doc.removeEventListener?.("pointerdown", markPointer, true);
    doc.removeEventListener?.("mousedown", markPointer, true);
    installedDocs.delete(doc);
    documentModality.delete(doc);
  };
  const entry = { count: 1, teardown };
  installedDocs.set(doc, entry);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    entry.count--;
    if (entry.count <= 0) {
      entry.teardown();
    }
  };
}
function isKeyboardFocus(doc) {
  return doc ? documentModality.get(doc) === true : false;
}
function prefersReducedMotion(win) {
  if (!win || typeof win.matchMedia !== "function") return false;
  try {
    return win.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
function isRtl(el, win) {
  if (!win || typeof win.getComputedStyle !== "function") return false;
  try {
    return win.getComputedStyle(el).direction === "rtl";
  } catch {
    return false;
  }
}
function measureRelativeRect(container, item) {
  if (typeof container.getBoundingClientRect !== "function" || typeof item.getBoundingClientRect !== "function") {
    return null;
  }
  const outer = container.getBoundingClientRect();
  const inner = item.getBoundingClientRect();
  if (!(outer.width > 0 && outer.height > 0 && inner.width > 0 && inner.height > 0)) {
    return null;
  }
  const clientLeft = typeof container.clientLeft === "number" ? container.clientLeft : 0;
  const clientTop = typeof container.clientTop === "number" ? container.clientTop : 0;
  const scrollLeft = typeof container.scrollLeft === "number" ? container.scrollLeft : 0;
  const scrollTop = typeof container.scrollTop === "number" ? container.scrollTop : 0;
  return {
    x: inner.left - outer.left - clientLeft + scrollLeft,
    y: inner.top - outer.top - clientTop + scrollTop,
    width: inner.width,
    height: inner.height
  };
}
function setNodeAttribute(el, name, value) {
  if (typeof el.setAttribute !== "function") return;
  if (value === null) {
    el.removeAttribute?.(name);
  } else {
    el.setAttribute(name, value);
  }
}
function createDomElement(parent, tag, options) {
  return parent.createEl(tag, options);
}
function createLabelStack(parent, label) {
  const stack = createDomElement(parent, "span", { cls: "rl-label-stack" });
  const labelEl = createDomElement(stack, "span", { cls: "rl-label", text: label });
  const ghostEl = createDomElement(stack, "span", {
    cls: "rl-label-ghost",
    text: label,
    attr: { "aria-hidden": "true" }
  });
  return { labelEl, ghostEl };
}
function resolveNavDirection(event, rtl) {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) {
    return null;
  }
  switch (event.key) {
    case "Home":
      return "first";
    case "End":
      return "last";
    case "ArrowLeft":
      return rtl ? "next" : "prev";
    case "ArrowRight":
      return rtl ? "prev" : "next";
    default:
      return null;
  }
}
function scrollChildIntoView(list, item, reduced) {
  if (typeof list.clientWidth !== "number" || typeof list.scrollWidth !== "number") return;
  if (list.scrollWidth <= list.clientWidth + 1) return;
  const rect = measureRelativeRect(list, item);
  if (!rect) return;
  const margin = 36;
  const visibleLeft = list.scrollLeft + margin;
  const visibleRight = list.scrollLeft + list.clientWidth - margin;
  let nextScrollLeft = null;
  if (rect.x < visibleLeft) {
    nextScrollLeft = Math.max(0, rect.x - margin);
  } else if (rect.x + rect.width > visibleRight) {
    nextScrollLeft = Math.min(list.scrollWidth - list.clientWidth, rect.x + rect.width - list.clientWidth + margin);
  }
  if (nextScrollLeft === null) return;
  if (typeof list.scrollTo === "function") {
    list.scrollTo({ left: nextScrollLeft, behavior: reduced ? "auto" : "smooth" });
  } else {
    list.scrollLeft = nextScrollLeft;
  }
}
function updateScrollOverflowState(list, leftBtn, rightBtn) {
  if (typeof list.scrollWidth !== "number" || typeof list.clientWidth !== "number") {
    setNodeAttribute(list, "data-fade-left", null);
    setNodeAttribute(list, "data-fade-right", null);
    leftBtn.hidden = true;
    rightBtn.hidden = true;
    return;
  }
  const maxScroll = Math.max(0, list.scrollWidth - list.clientWidth);
  const canLeft = maxScroll > 1 && list.scrollLeft > 1;
  const canRight = maxScroll > 1 && list.scrollLeft < maxScroll - 1;
  setNodeAttribute(list, "data-fade-left", canLeft ? "true" : null);
  setNodeAttribute(list, "data-fade-right", canRight ? "true" : null);
  leftBtn.hidden = !canLeft;
  rightBtn.hidden = !canRight;
}
function createSegmentedControl(options) {
  const { container, ariaLabel, items, onChange, cls } = options;
  const doc = container.ownerDocument;
  const win = doc?.defaultView ?? null;
  const releaseFocusModality = ensureFocusModalityTracking(doc);
  const root = createDomElement(container, "div", {
    cls: `rl-segmented rl-settings-mode-switch${cls ? ` ${cls}` : ""}`,
    attr: {
      role: "radiogroup",
      "aria-orientation": "horizontal",
      "aria-label": ariaLabel
    }
  });
  const thumb = createDomElement(root, "div", {
    cls: "rl-segmented__thumb",
    attr: { "aria-hidden": "true", "data-animate": "false" }
  });
  let currentValue = options.value;
  let destroyed = false;
  let rafId = null;
  let retryCount = 0;
  const maxRetries = 15;
  const buttons = /* @__PURE__ */ new Map();
  const orderedValues = [];
  const cleanups = [];
  const applyThumb = (animate) => {
    if (destroyed) return false;
    const activeBtn = buttons.get(currentValue);
    const rect = activeBtn ? measureRelativeRect(root, activeBtn) : null;
    if (!rect) {
      setNodeAttribute(root, "data-indicator-ready", "false");
      return false;
    }
    setNodeAttribute(root, "data-indicator-ready", "true");
    const shouldAnimate = animate && !prefersReducedMotion(win);
    setNodeAttribute(thumb, "data-animate", shouldAnimate ? "true" : "false");
    thumb.style.width = `${rect.width}px`;
    thumb.style.transform = `translate3d(${rect.x}px, 0, 0)`;
    return true;
  };
  const queueMeasure = (animate) => {
    if (destroyed) return;
    if (rafId !== null && win && typeof win.cancelAnimationFrame === "function") {
      win.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (win && typeof win.requestAnimationFrame === "function") {
      rafId = win.requestAnimationFrame(() => {
        rafId = null;
        if (!applyThumb(animate) && retryCount < maxRetries) {
          retryCount++;
          queueMeasure(false);
        }
      });
    } else {
      applyThumb(animate);
    }
  };
  const scheduleMeasure = (animate) => {
    retryCount = 0;
    queueMeasure(animate);
  };
  const syncButtons = () => {
    for (const [val, btn] of buttons) {
      const active = val === currentValue;
      setNodeAttribute(btn, "aria-checked", String(active));
      setNodeAttribute(btn, "data-active", active ? "true" : "false");
      btn.tabIndex = active ? 0 : -1;
      if (btn.classList) {
        btn.classList.toggle("rl-settings-mode-active", active);
      }
    }
  };
  for (const item of items) {
    orderedValues.push(item.value);
    const button = createDomElement(root, "button", {
      cls: "rl-segmented__item rl-settings-mode-button",
      attr: {
        type: "button",
        role: "radio",
        "aria-checked": String(item.value === currentValue),
        "data-active": String(item.value === currentValue)
      }
    });
    const content = createDomElement(button, "span", { cls: "rl-segmented__content" });
    createLabelStack(content, item.label);
    buttons.set(item.value, button);
    const onClick = () => {
      if (destroyed || item.value === currentValue) return;
      currentValue = item.value;
      syncButtons();
      applyThumb(true);
      onChange(item.value);
    };
    const onFocus = () => {
      setNodeAttribute(button, "data-focus-visible", isKeyboardFocus(doc) ? "true" : null);
    };
    const onBlur = () => {
      setNodeAttribute(button, "data-focus-visible", null);
    };
    const onKeyDown = (event) => {
      if (destroyed) return;
      const step = resolveNavDirection(event, isRtl(root, win));
      if (step !== null && orderedValues.length > 0) {
        event.preventDefault();
        const idx = orderedValues.indexOf(item.value);
        let nextIdx;
        if (step === "first") nextIdx = 0;
        else if (step === "last") nextIdx = orderedValues.length - 1;
        else if (step === "prev") nextIdx = (idx - 1 + orderedValues.length) % orderedValues.length;
        else nextIdx = (idx + 1) % orderedValues.length;
        const nextVal = orderedValues[nextIdx];
        if (nextVal !== void 0) {
          currentValue = nextVal;
          syncButtons();
          applyThumb(true);
          const targetBtn = buttons.get(nextVal);
          if (targetBtn) {
            setNodeAttribute(targetBtn, "data-focus-visible", "true");
            targetBtn.focus();
          }
          onChange(nextVal);
        }
        return;
      }
      if ((event.key === " " || event.key === "Enter") && (event.ctrlKey || event.metaKey || event.altKey)) {
        event.preventDefault();
      }
    };
    button.addEventListener("click", onClick);
    button.addEventListener("focus", onFocus);
    button.addEventListener("blur", onBlur);
    button.addEventListener("keydown", onKeyDown);
    cleanups.push(() => {
      button.removeEventListener("click", onClick);
      button.removeEventListener("focus", onFocus);
      button.removeEventListener("blur", onBlur);
      button.removeEventListener("keydown", onKeyDown);
    });
  }
  syncButtons();
  scheduleMeasure(false);
  const ResizeObs = win && "ResizeObserver" in win ? win.ResizeObserver : void 0;
  if (typeof ResizeObs === "function") {
    const observer = new ResizeObs(() => applyThumb(false));
    observer.observe(root);
    for (const btn of buttons.values()) observer.observe(btn);
    cleanups.push(() => observer.disconnect());
  }
  void doc?.fonts?.ready?.then(() => {
    if (!destroyed) scheduleMeasure(false);
  });
  return {
    el: root,
    setValue(next, opts) {
      if (destroyed) return;
      const changed = next !== currentValue;
      currentValue = next;
      syncButtons();
      if (!applyThumb(opts?.animate ?? changed)) {
        scheduleMeasure(false);
      }
      if (opts?.focus) {
        buttons.get(next)?.focus();
      }
    },
    remeasure() {
      scheduleMeasure(false);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId !== null && win && typeof win.cancelAnimationFrame === "function") {
        win.cancelAnimationFrame(rafId);
        rafId = null;
      }
      for (const cleanup of cleanups) cleanup();
      cleanups.length = 0;
      releaseFocusModality();
    }
  };
}
function createTabsControl(options) {
  const { container, variant, size, ariaLabel, onChange } = options;
  const doc = container.ownerDocument;
  const win = doc?.defaultView ?? null;
  const releaseFocusModality = ensureFocusModalityTracking(doc);
  const shell = createDomElement(container, "div", {
    cls: "rl-tabs__shell",
    attr: { "data-variant": variant, "data-size": size }
  });
  const list = createDomElement(shell, "div", {
    cls: "rl-tabs__list",
    attr: {
      role: "tablist",
      "aria-orientation": "horizontal",
      "aria-label": ariaLabel,
      "data-variant": variant
    }
  });
  const indicator = createDomElement(list, "div", {
    cls: "rl-tabs__indicator",
    attr: {
      "data-variant": variant,
      "aria-hidden": "true",
      "data-animate": "false"
    }
  });
  const makeScrollBtn = (edge, iconName, label) => {
    const btn = createDomElement(shell, "button", {
      cls: "rl-tabs__scroll-btn",
      attr: {
        type: "button",
        "data-edge": edge,
        "data-variant": variant,
        tabindex: "-1",
        "aria-hidden": "true",
        ...label ? { title: label } : {}
      }
    });
    btn.hidden = true;
    const iconSpan = createDomElement(btn, "span", { cls: "rl-tabs__scroll-btn-icon" });
    (0, import_obsidian4.setIcon)(iconSpan, iconName);
    return btn;
  };
  const leftBtn = makeScrollBtn("left", "chevron-left", options.scrollLeftLabel);
  const rightBtn = makeScrollBtn("right", "chevron-right", options.scrollRightLabel);
  let currentValue = options.value;
  let orderedEntries = [];
  const entriesByValue = /* @__PURE__ */ new Map();
  let destroyed = false;
  let rafId = null;
  let retryCount = 0;
  const maxRetries = 15;
  let resizeObserver = null;
  const applyIndicator = (animate) => {
    if (destroyed) return false;
    const activeEntry = currentValue !== null ? entriesByValue.get(currentValue) : void 0;
    const rect = activeEntry ? measureRelativeRect(list, activeEntry.button) : null;
    if (!rect) {
      setNodeAttribute(list, "data-indicator-ready", "false");
      return false;
    }
    setNodeAttribute(list, "data-indicator-ready", "true");
    const shouldAnimate = animate && !prefersReducedMotion(win);
    setNodeAttribute(indicator, "data-animate", shouldAnimate ? "true" : "false");
    indicator.style.width = `${rect.width}px`;
    if (variant === "soft") {
      indicator.style.height = `${rect.height}px`;
      indicator.style.transform = `translate3d(${rect.x}px, ${rect.y}px, 0)`;
    } else {
      indicator.style.transform = `translate3d(${rect.x}px, 0, 0)`;
    }
    return true;
  };
  const syncOverflow = () => {
    if (destroyed) return;
    updateScrollOverflowState(list, leftBtn, rightBtn);
  };
  const queueMeasure = (animate) => {
    if (destroyed) return;
    if (rafId !== null && win && typeof win.cancelAnimationFrame === "function") {
      win.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (win && typeof win.requestAnimationFrame === "function") {
      rafId = win.requestAnimationFrame(() => {
        rafId = null;
        const measured = applyIndicator(animate);
        syncOverflow();
        if (!measured && retryCount < maxRetries) {
          retryCount++;
          queueMeasure(false);
        }
      });
    } else {
      applyIndicator(animate);
      syncOverflow();
    }
  };
  const scheduleMeasure = (animate) => {
    retryCount = 0;
    queueMeasure(animate);
  };
  const syncTriggers = () => {
    let tabStop = null;
    for (const entry of orderedEntries) {
      if (entry.value === currentValue) {
        tabStop = entry.value;
        break;
      }
    }
    if (tabStop === null && orderedEntries[0] !== void 0) {
      tabStop = orderedEntries[0].value;
    }
    for (const entry of orderedEntries) {
      const active = entry.value === currentValue;
      setNodeAttribute(entry.button, "aria-selected", String(active));
      setNodeAttribute(entry.button, "data-active", active ? "true" : "false");
      entry.button.tabIndex = entry.value === tabStop ? 0 : -1;
    }
  };
  const selectValue = (next, focusButton, scrollVisible) => {
    if (destroyed) return;
    const changed = next !== currentValue;
    currentValue = next;
    syncTriggers();
    applyIndicator(changed);
    const entry = entriesByValue.get(next);
    if (entry) {
      if (scrollVisible) {
        scrollChildIntoView(list, entry.button, prefersReducedMotion(win));
      }
      if (focusButton) {
        setNodeAttribute(entry.button, "data-focus-visible", "true");
        entry.button.focus();
      }
    }
    syncOverflow();
    if (changed) {
      onChange(next);
    }
  };
  const createEntry = (item) => {
    const button = createDomElement(list, "button", {
      cls: "rl-tabs__trigger",
      attr: {
        type: "button",
        role: "tab",
        "data-variant": variant,
        "aria-selected": String(item.value === currentValue),
        "data-active": String(item.value === currentValue),
        ...item.controlsId ? { "aria-controls": item.controlsId } : {},
        ...item.title ? { title: item.title } : {}
      }
    });
    const inner = createDomElement(button, "span", { cls: "rl-tabs__trigger-inner" });
    const { labelEl, ghostEl } = createLabelStack(inner, item.label);
    let badgeEl = null;
    if (item.badge !== void 0) {
      badgeEl = createDomElement(inner, "span", {
        cls: `rl-tabs__badge${item.badgeTone === "danger" ? " is-danger" : ""}`,
        text: item.badge > 999 ? "999+" : String(item.badge),
        attr: { "aria-hidden": "true" }
      });
    }
    const onClick = () => {
      if (destroyed) return;
      selectValue(item.value, false, true);
    };
    const onFocus = () => {
      setNodeAttribute(button, "data-focus-visible", isKeyboardFocus(doc) ? "true" : null);
      scrollChildIntoView(list, button, prefersReducedMotion(win));
    };
    const onBlur = () => {
      setNodeAttribute(button, "data-focus-visible", null);
    };
    const onKeyDown = (event) => {
      if (destroyed) return;
      const step = resolveNavDirection(event, isRtl(list, win));
      if (step !== null && orderedEntries.length > 0) {
        event.preventDefault();
        const idx = orderedEntries.findIndex((entry) => entry.value === item.value);
        let nextIdx;
        if (step === "first") nextIdx = 0;
        else if (step === "last") nextIdx = orderedEntries.length - 1;
        else if (step === "prev") nextIdx = (idx - 1 + orderedEntries.length) % orderedEntries.length;
        else nextIdx = (idx + 1) % orderedEntries.length;
        const nextEntry = orderedEntries[nextIdx];
        if (nextEntry) {
          selectValue(nextEntry.value, true, true);
        }
        return;
      }
      if ((event.key === " " || event.key === "Enter") && (event.ctrlKey || event.metaKey || event.altKey)) {
        event.preventDefault();
      }
    };
    button.addEventListener("click", onClick);
    button.addEventListener("focus", onFocus);
    button.addEventListener("blur", onBlur);
    button.addEventListener("keydown", onKeyDown);
    resizeObserver?.observe(button);
    const dispose = () => {
      button.removeEventListener("click", onClick);
      button.removeEventListener("focus", onFocus);
      button.removeEventListener("blur", onBlur);
      button.removeEventListener("keydown", onKeyDown);
      resizeObserver?.unobserve?.(button);
      button.remove?.();
    };
    return { value: item.value, button, innerEl: inner, labelEl, ghostEl, badgeEl, dispose };
  };
  const renderItems = (items, nextValue) => {
    const nextKeys = new Set(items.map((item) => item.value));
    for (const [val, entry] of [...entriesByValue.entries()]) {
      if (!nextKeys.has(val)) {
        entry.dispose();
        entriesByValue.delete(val);
      }
    }
    const nextOrdered = [];
    for (const item of items) {
      let entry = entriesByValue.get(item.value);
      if (!entry) {
        entry = createEntry(item);
        entriesByValue.set(item.value, entry);
      } else {
        if (entry.labelEl.textContent !== item.label) {
          entry.labelEl.textContent = item.label;
          entry.ghostEl.textContent = item.label;
        }
        if (item.badge !== void 0) {
          const text = item.badge > 999 ? "999+" : String(item.badge);
          if (!entry.badgeEl) {
            entry.badgeEl = createDomElement(entry.innerEl, "span", {
              cls: "rl-tabs__badge",
              text,
              attr: { "aria-hidden": "true" }
            });
          } else if (entry.badgeEl.textContent !== text) {
            entry.badgeEl.textContent = text;
          }
          entry.badgeEl.classList?.toggle("is-danger", item.badgeTone === "danger");
        } else if (entry.badgeEl) {
          entry.badgeEl.remove?.();
          entry.badgeEl = null;
        }
        setNodeAttribute(entry.button, "aria-controls", item.controlsId ?? null);
        setNodeAttribute(entry.button, "title", item.title ?? null);
      }
      list.appendChild?.(entry.button);
      nextOrdered.push(entry);
    }
    orderedEntries = nextOrdered;
    currentValue = nextValue;
    syncTriggers();
    scheduleMeasure(false);
  };
  const scrollByStep = (direction) => {
    if (destroyed || typeof list.clientWidth !== "number") return;
    const step = Math.max(list.clientWidth * 0.65, 120);
    const target = list.scrollLeft + direction * step;
    if (typeof list.scrollTo === "function") {
      list.scrollTo({ left: target, behavior: prefersReducedMotion(win) ? "auto" : "smooth" });
    } else {
      list.scrollLeft = target;
    }
  };
  const onLeftClick = () => scrollByStep(-1);
  const onRightClick = () => scrollByStep(1);
  const onListScroll = () => syncOverflow();
  const onListWheel = (event) => {
    if (destroyed || event.ctrlKey || event.metaKey) return;
    if (typeof list.scrollWidth !== "number" || typeof list.clientWidth !== "number") return;
    if (list.scrollWidth <= list.clientWidth + 1) return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || event.deltaY === 0) return;
    const maxScroll = list.scrollWidth - list.clientWidth;
    const movingRight = event.deltaY > 0;
    const canScroll = movingRight ? list.scrollLeft < maxScroll - 1 : list.scrollLeft > 1;
    if (!canScroll) return;
    event.preventDefault();
    list.scrollLeft += event.deltaY;
    syncOverflow();
  };
  leftBtn.addEventListener("click", onLeftClick);
  rightBtn.addEventListener("click", onRightClick);
  list.addEventListener("scroll", onListScroll, { passive: true });
  list.addEventListener("wheel", onListWheel, { passive: false });
  const ResizeObs = win && "ResizeObserver" in win ? win.ResizeObserver : void 0;
  if (typeof ResizeObs === "function") {
    resizeObserver = new ResizeObs(() => {
      applyIndicator(false);
      syncOverflow();
    });
    resizeObserver.observe(shell);
    resizeObserver.observe(list);
  }
  renderItems(options.items, options.value);
  void doc?.fonts?.ready?.then(() => {
    if (!destroyed) scheduleMeasure(false);
  });
  return {
    el: shell,
    listEl: list,
    setItems(items, value) {
      if (destroyed) return;
      renderItems(items, value);
    },
    setValue(next, opts) {
      if (destroyed) return;
      const changed = next !== currentValue;
      currentValue = next;
      syncTriggers();
      if (!applyIndicator(opts?.animate ?? changed)) {
        scheduleMeasure(false);
      }
      if (next !== null) {
        const entry = entriesByValue.get(next);
        if (entry && opts?.scrollIntoView) {
          scrollChildIntoView(list, entry.button, prefersReducedMotion(win));
        }
        if (entry && opts?.focus) {
          setNodeAttribute(entry.button, "data-focus-visible", "true");
          entry.button.focus();
        }
      }
      syncOverflow();
    },
    setVisible(visible) {
      if (destroyed) return;
      shell.hidden = !visible;
      if (shell.classList) {
        shell.classList.toggle("rl-settings-panel-hidden", !visible);
      }
      if (visible) {
        scheduleMeasure(false);
      }
    },
    focusActive() {
      if (destroyed || currentValue === null) return;
      const entry = entriesByValue.get(currentValue);
      if (entry) {
        setNodeAttribute(entry.button, "data-focus-visible", "true");
        entry.button.focus();
      }
    },
    getScrollLeft() {
      return typeof list.scrollLeft === "number" ? list.scrollLeft : 0;
    },
    setScrollLeft(x) {
      if (typeof list.scrollLeft === "number") {
        list.scrollLeft = x;
        syncOverflow();
      }
    },
    remeasure() {
      scheduleMeasure(false);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId !== null && win && typeof win.cancelAnimationFrame === "function") {
        win.cancelAnimationFrame(rafId);
        rafId = null;
      }
      leftBtn.removeEventListener("click", onLeftClick);
      rightBtn.removeEventListener("click", onRightClick);
      list.removeEventListener("scroll", onListScroll);
      list.removeEventListener("wheel", onListWheel);
      resizeObserver?.disconnect();
      resizeObserver = null;
      for (const entry of orderedEntries) {
        entry.dispose();
      }
      orderedEntries = [];
      entriesByValue.clear();
      releaseFocusModality();
    }
  };
}

// src/settings-transfer-modals.ts
var Obsidian3 = __toESM(require("obsidian"), 1);
var import_obsidian6 = require("obsidian");

// src/image-background-overrides-modal.ts
var import_obsidian5 = require("obsidian");
var PAGE_SIZE = 80;
var SOURCE_LABEL_KEYS = {
  vault: "imageOverrides.sourceVault",
  url: "imageOverrides.sourceUrl",
  data: "imageOverrides.sourceData",
  other: "imageOverrides.sourceOther"
};
function formatByteSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
function setDestructiveCta(button) {
  if ((0, import_obsidian5.requireApiVersion)("1.13.0")) {
    return button.setDestructive().setCta();
  }
  button.buttonEl?.addClass("mod-warning");
  return button;
}
var ConfirmClearOverridesModal = class extends import_obsidian5.Modal {
  constructor(app, titleText, bodyText, cancelLabel, confirmLabel, onConfirm) {
    super(app);
    this.titleText = titleText;
    this.bodyText = bodyText;
    this.cancelLabel = cancelLabel;
    this.confirmLabel = confirmLabel;
    this.onConfirm = onConfirm;
  }
  onOpen() {
    this.setTitle(this.titleText);
    this.setContent(this.bodyText);
    new import_obsidian5.Setting(this.contentEl).addButton((button) => button.setButtonText(this.cancelLabel).onClick(() => this.close())).addButton((button) => setDestructiveCta(button).setButtonText(this.confirmLabel).onClick(() => {
      this.close();
      this.onConfirm();
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var ImageBackgroundOverridesModal = class extends import_obsidian5.Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
    this.activeFilter = "all";
    this.visibleLimit = PAGE_SIZE;
    this.hasCheckedMissing = false;
    this.missingKeys = /* @__PURE__ */ new Set();
    this.checkedVaultKeys = /* @__PURE__ */ new Set();
    this.tabsControl = null;
    this.summarySlot = null;
    this.tabsSlot = null;
    this.bannerSlot = null;
    this.listSlot = null;
    this.footerSlot = null;
  }
  onOpen() {
    this.modalEl.addClass("rl-image-overrides-modal");
    this.contentEl.empty();
    this.summarySlot = this.contentEl.createDiv({ cls: "rl-image-overrides-summary-slot" });
    this.tabsSlot = this.contentEl.createDiv({ cls: "refined-layout-settings rl-image-overrides-tabs" });
    this.bannerSlot = this.contentEl.createDiv({ cls: "rl-image-overrides-banner-slot" });
    this.listSlot = this.contentEl.createDiv({ cls: "rl-image-overrides-list-slot" });
    this.footerSlot = this.contentEl.createDiv({ cls: "rl-image-overrides-footer-slot" });
    const t = getTranslator(this.plugin.settings.language);
    this.tabsControl?.destroy();
    this.tabsControl = createTabsControl({
      container: this.tabsSlot,
      variant: "line",
      size: "sm",
      ariaLabel: t("aria.groups"),
      scrollLeftLabel: t("aria.scrollLeft"),
      scrollRightLabel: t("aria.scrollRight"),
      items: [],
      value: this.activeFilter,
      onChange: (next) => {
        if (this.activeFilter === next) return;
        this.activeFilter = next;
        this.visibleLimit = PAGE_SIZE;
        this.render(false);
      }
    });
    this.unsubscribe?.();
    this.unsubscribe = this.plugin.onSettingsChange(() => {
      if (this.hasCheckedMissing) {
        const currentKeys = new Set(this.plugin.listImageBackgroundOverrides("vault").map((entry) => entry.key));
        let hasNewVaultKey = false;
        for (const key of currentKeys) {
          if (!this.checkedVaultKeys.has(key)) {
            hasNewVaultKey = true;
            break;
          }
        }
        if (hasNewVaultKey) {
          this.hasCheckedMissing = false;
          this.missingKeys.clear();
          this.checkedVaultKeys.clear();
        } else {
          for (const key of [...this.missingKeys]) {
            if (!currentKeys.has(key)) this.missingKeys.delete(key);
          }
          for (const key of [...this.checkedVaultKeys]) {
            if (!currentKeys.has(key)) this.checkedVaultKeys.delete(key);
          }
        }
      }
      this.render();
    });
    this.render(false);
  }
  onClose() {
    this.unsubscribe?.();
    this.unsubscribe = void 0;
    this.tabsControl?.destroy();
    this.tabsControl = null;
    this.summarySlot = null;
    this.tabsSlot = null;
    this.bannerSlot = null;
    this.listSlot = null;
    this.footerSlot = null;
    this.contentEl.empty();
  }
  render(preserveScroll = true) {
    if (!this.summarySlot || !this.tabsSlot || !this.bannerSlot || !this.listSlot || !this.footerSlot) return;
    const prevScrollTop = preserveScroll ? this.listSlot.querySelector(".rl-image-overrides-list")?.scrollTop ?? 0 : 0;
    const t = getTranslator(this.plugin.settings.language);
    const stats = this.plugin.getImageBackgroundOverridesStats();
    if (stats.bySource.vault === 0) {
      this.hasCheckedMissing = false;
      this.missingKeys.clear();
      this.checkedVaultKeys.clear();
    }
    if (this.activeFilter === "missing" && (!this.hasCheckedMissing || this.missingKeys.size === 0)) {
      this.activeFilter = "all";
    } else if (this.activeFilter !== "all" && this.activeFilter !== "missing" && (this.activeFilter === "data" || this.activeFilter === "other") && stats.bySource[this.activeFilter] === 0) {
      this.activeFilter = "all";
    }
    this.setTitle(t("imageOverrides.modalTitle"));
    this.renderSummary(this.summarySlot, stats, t);
    this.syncTabs(stats, t);
    this.renderMissingBanner(this.bannerSlot, t);
    const list = this.renderList(this.listSlot, stats, t);
    if (prevScrollTop > 0) {
      list.scrollTop = prevScrollTop;
    }
    this.renderFooter(this.footerSlot, stats, t);
  }
  renderSummary(container, stats, t) {
    container.empty();
    const bar = container.createDiv({ cls: "rl-image-overrides-summary" });
    const meta = bar.createDiv({ cls: "rl-image-overrides-summary-meta" });
    meta.createSpan({
      cls: "rl-image-overrides-summary-total",
      text: t("imageOverrides.totalCount", { count: String(stats.total) })
    });
    meta.createSpan({
      cls: "rl-image-overrides-size-badge",
      text: t("imageOverrides.estimatedSize", { size: formatByteSize(stats.estimatedBytes) })
    });
    const checkBtn = bar.createEl("button", {
      cls: "rl-image-overrides-check-btn",
      attr: { type: "button" }
    });
    const checkIcon = checkBtn.createSpan({
      cls: "rl-image-overrides-btn-icon",
      attr: { "aria-hidden": "true" }
    });
    (0, import_obsidian5.setIcon)(checkIcon, "search-check");
    checkBtn.createSpan({ text: t("imageOverrides.checkMissing") });
    (0, import_obsidian5.setTooltip)(checkBtn, t("imageOverrides.checkMissingTooltip"));
    if (stats.bySource.vault === 0) {
      checkBtn.disabled = true;
    }
    checkBtn.addEventListener("click", () => {
      if (stats.bySource.vault === 0) return;
      const missing = this.plugin.findMissingVaultImageOverrides();
      this.hasCheckedMissing = true;
      this.missingKeys = new Set(missing.map((entry) => entry.key));
      this.checkedVaultKeys = new Set(this.plugin.listImageBackgroundOverrides("vault").map((entry) => entry.key));
      if (this.missingKeys.size > 0) {
        this.activeFilter = "missing";
        this.visibleLimit = PAGE_SIZE;
        this.render(false);
        return;
      }
      this.render();
    });
  }
  syncTabs(stats, t) {
    if (!this.tabsControl || !this.tabsSlot) return;
    const items = [
      { value: "all", label: t("imageOverrides.filterAll"), badge: stats.total },
      { value: "vault", label: t("imageOverrides.sourceVault"), badge: stats.bySource.vault },
      { value: "url", label: t("imageOverrides.sourceUrl"), badge: stats.bySource.url }
    ];
    if (stats.bySource.data > 0 || this.activeFilter === "data") {
      items.push({ value: "data", label: t("imageOverrides.sourceData"), badge: stats.bySource.data });
    }
    if (stats.bySource.other > 0 || this.activeFilter === "other") {
      items.push({ value: "other", label: t("imageOverrides.sourceOther"), badge: stats.bySource.other });
    }
    if (this.hasCheckedMissing && this.missingKeys.size > 0) {
      items.push({
        value: "missing",
        label: t("imageOverrides.filterMissing"),
        badge: this.missingKeys.size,
        badgeTone: "danger"
      });
    }
    const visible = stats.total > 0 || this.hasCheckedMissing;
    this.tabsSlot.hidden = !visible;
    this.tabsControl.setVisible(visible);
    this.tabsControl.setItems(items, this.activeFilter);
  }
  renderMissingBanner(container, t) {
    container.empty();
    container.hidden = !this.hasCheckedMissing;
    if (!this.hasCheckedMissing) return;
    const count = this.missingKeys.size;
    const banner = container.createDiv({
      cls: `rl-image-overrides-banner${count > 0 ? " is-warning" : " is-ok"}`
    });
    const iconEl = banner.createSpan({
      cls: "rl-image-overrides-banner-icon",
      attr: { "aria-hidden": "true" }
    });
    (0, import_obsidian5.setIcon)(iconEl, count > 0 ? "alert-triangle" : "check-circle-2");
    banner.createDiv({
      cls: "rl-image-overrides-banner-text",
      text: count > 0 ? t("imageOverrides.checkFoundMissing", { count: String(count) }) : t("imageOverrides.checkNoneMissing")
    });
    if (count > 0) {
      const cleanBtn = banner.createEl("button", {
        cls: "rl-image-overrides-danger-soft rl-image-overrides-clean-btn",
        text: t("imageOverrides.cleanMissing", { count: String(count) }),
        attr: { type: "button" }
      });
      cleanBtn.addEventListener("click", () => {
        const result = this.plugin.removeImageBackgroundOverrides([...this.missingKeys], {
          recheckMissingVault: true
        });
        const remaining = this.plugin.findMissingVaultImageOverrides();
        this.missingKeys = new Set(remaining.map((entry) => entry.key));
        this.checkedVaultKeys = new Set(this.plugin.listImageBackgroundOverrides("vault").map((entry) => entry.key));
        if (result.skippedExisting > 0) {
          new import_obsidian5.Notice(t("imageOverrides.noticeCleanedWithSkipped", {
            removed: String(result.removed),
            skipped: String(result.skippedExisting)
          }));
        } else if (result.removed > 0) {
          new import_obsidian5.Notice(t("imageOverrides.noticeCleared", { count: String(result.removed) }));
        }
        this.render();
      });
    }
  }
  filteredEntries() {
    if (this.activeFilter === "all") return this.plugin.listImageBackgroundOverrides();
    if (this.activeFilter === "missing") {
      return this.plugin.listImageBackgroundOverrides("vault").filter((entry) => this.missingKeys.has(entry.key));
    }
    return this.plugin.listImageBackgroundOverrides(this.activeFilter);
  }
  renderList(container, stats, t) {
    container.empty();
    const entries = this.filteredEntries();
    const list = container.createDiv({ cls: "rl-image-overrides-list" });
    if (entries.length === 0) {
      list.createDiv({
        cls: "rl-image-overrides-empty",
        text: stats.total === 0 ? t("imageOverrides.summaryEmpty") : t("imageOverrides.emptyList")
      });
      return list;
    }
    const visible = entries.slice(0, this.visibleLimit);
    for (const entry of visible) {
      this.renderRow(list, entry, t);
    }
    const remaining = entries.length - visible.length;
    if (remaining > 0) {
      const moreWrap = list.createDiv({ cls: "rl-image-overrides-more-wrap" });
      const moreBtn = moreWrap.createEl("button", {
        cls: "rl-image-overrides-more-btn",
        text: t("imageOverrides.showMore", { remaining: String(remaining) }),
        attr: { type: "button" }
      });
      moreBtn.addEventListener("click", () => {
        this.visibleLimit += PAGE_SIZE;
        this.render();
      });
    }
    return list;
  }
  renderRow(list, entry, t) {
    const row = list.createDiv({ cls: "rl-image-overrides-row" });
    const swatch = row.createSpan({ cls: "rl-image-overrides-swatch" });
    swatch.setAttribute("data-rl-override-preset", entry.override.preset);
    if (entry.override.preset === "custom") {
      swatch.style.backgroundColor = entry.override.customColor;
    } else if (entry.override.preset === "neutral-light-gray") {
      swatch.style.backgroundColor = NEUTRAL_LIGHT_GRAY_HEX;
    }
    const info = row.createDiv({ cls: "rl-image-overrides-info" });
    const labelEl = info.createDiv({
      cls: "rl-image-overrides-label",
      text: entry.label,
      attr: { title: entry.label }
    });
    labelEl.setAttribute("data-rl-override-key", entry.key);
    const meta = info.createDiv({ cls: "rl-image-overrides-meta" });
    meta.createSpan({
      cls: "rl-image-overrides-tag",
      text: t(SOURCE_LABEL_KEYS[entry.source])
    });
    const presetText = entry.override.preset === "off" ? t("imageBg.presetOff") : entry.override.preset === "neutral-light-gray" ? t("imageBg.presetNeutralGray") : `${t("imageBg.presetCustom")} \xB7 ${entry.override.customColor}`;
    meta.createSpan({
      cls: "rl-image-overrides-preset",
      text: presetText
    });
    if (this.hasCheckedMissing && this.missingKeys.has(entry.key)) {
      const missingBadge = meta.createSpan({
        cls: "rl-image-overrides-badge-missing"
      });
      const warnIcon = missingBadge.createSpan({
        cls: "rl-image-overrides-badge-icon",
        attr: { "aria-hidden": "true" }
      });
      (0, import_obsidian5.setIcon)(warnIcon, "alert-triangle");
      missingBadge.createSpan({ text: t("imageOverrides.missingBadge") });
    }
    const removeBtn = row.createEl("button", {
      cls: "clickable-icon rl-image-overrides-remove-btn",
      attr: {
        type: "button",
        "aria-label": t("imageOverrides.removeItem"),
        title: t("imageOverrides.removeItem")
      }
    });
    (0, import_obsidian5.setIcon)(removeBtn, "trash-2");
    removeBtn.addEventListener("click", () => {
      this.plugin.removeImageBackgroundOverrides([entry.key]);
    });
  }
  renderFooter(container, stats, t) {
    container.empty();
    const footer = container.createDiv({ cls: "rl-image-overrides-footer" });
    const leftGroup = footer.createDiv({ cls: "rl-image-overrides-footer-left" });
    const rightGroup = footer.createDiv({ cls: "rl-image-overrides-footer-right" });
    const sourceFilter = this.activeFilter !== "all" && this.activeFilter !== "missing" ? this.activeFilter : null;
    const sourceCount = sourceFilter ? stats.bySource[sourceFilter] : 0;
    if (sourceFilter && sourceCount > 0 && sourceCount < stats.total) {
      const sourceName = t(SOURCE_LABEL_KEYS[sourceFilter]);
      const clearSourceBtn = leftGroup.createEl("button", {
        cls: "rl-image-overrides-danger-soft rl-image-overrides-clear-source-btn",
        text: t("imageOverrides.clearSource", {
          source: sourceName,
          count: String(sourceCount)
        }),
        attr: { type: "button" }
      });
      clearSourceBtn.addEventListener("click", () => {
        const snapshotKeys = this.plugin.listImageBackgroundOverrides(sourceFilter).map((entry) => entry.key);
        new ConfirmClearOverridesModal(
          this.app,
          t("imageOverrides.clearSourceTitle", { source: sourceName }),
          t("imageOverrides.clearSourceDesc", {
            source: sourceName,
            count: String(snapshotKeys.length)
          }),
          t("actions.cancel"),
          t("imageOverrides.clearSource", { source: sourceName, count: String(snapshotKeys.length) }),
          () => {
            const { removed } = this.plugin.removeImageBackgroundOverrides(snapshotKeys);
            if (removed > 0) {
              new import_obsidian5.Notice(t("imageOverrides.noticeCleared", { count: String(removed) }));
            }
          }
        ).open();
      });
    }
    if (stats.total > 0) {
      const clearAllBtn = leftGroup.createEl("button", {
        cls: "rl-image-overrides-danger-soft rl-image-overrides-clear-all-btn",
        text: t("imageOverrides.clearAll"),
        attr: { type: "button" }
      });
      clearAllBtn.addEventListener("click", () => {
        const snapshotKeys = this.plugin.listImageBackgroundOverrides().map((entry) => entry.key);
        new ConfirmClearOverridesModal(
          this.app,
          t("imageOverrides.clearAllTitle"),
          t("imageOverrides.clearAllDesc", { count: String(snapshotKeys.length) }),
          t("actions.cancel"),
          t("imageOverrides.clearAll"),
          () => {
            const { removed } = this.plugin.removeImageBackgroundOverrides(snapshotKeys);
            if (removed > 0) {
              new import_obsidian5.Notice(t("imageOverrides.noticeCleared", { count: String(removed) }));
            }
          }
        ).open();
      });
    }
    const closeBtn = rightGroup.createEl("button", {
      cls: "rl-image-overrides-close-btn",
      text: t("actions.close"),
      attr: { type: "button" }
    });
    closeBtn.addEventListener("click", () => this.close());
  }
};

// src/settings-transfer-modals.ts
var COPY_FEEDBACK_MS = 1800;
function isMobileEnvironment(doc) {
  return (Obsidian3.Platform?.isMobile ?? false) || doc.body?.classList?.contains("is-mobile") === true;
}
var ExportSettingsModal = class extends import_obsidian6.Modal {
  constructor(app, plugin) {
    super(app);
    this.plugin = plugin;
    this.closed = false;
    this.copyFeedbackTimer = null;
  }
  onOpen() {
    this.closed = false;
    const t = getTranslator(this.plugin.settings.language);
    let includeOverrides = false;
    let json = this.plugin.getExportSettingsJson({ includeImageBackgroundOverrides: includeOverrides });
    this.modalEl.addClass("rl-settings-transfer-modal", "rl-export-settings-modal");
    this.setTitle(t("exportModal.title"));
    this.contentEl.createEl("p", {
      cls: "rl-settings-transfer-desc",
      text: t("exportModal.description")
    });
    const resolveIncludeDesc = () => {
      if (!includeOverrides) return t("exportModal.includeOverridesDescOff");
      const stats = this.plugin.getImageBackgroundOverridesStats();
      if (stats.total === 0) return t("exportModal.includeOverridesDescOnEmpty");
      return t("exportModal.includeOverridesDescOn", {
        count: String(stats.total),
        size: formatByteSize(stats.estimatedBytes)
      });
    };
    let copyButtonRef = null;
    let copySeq = 0;
    const resetCopyFeedback = () => {
      copySeq++;
      const doc = this.modalEl.ownerDocument ?? document;
      const win = doc.defaultView ?? window;
      if (this.copyFeedbackTimer !== null) {
        win.clearTimeout?.(this.copyFeedbackTimer);
        this.copyFeedbackTimer = null;
      }
      copyButtonRef?.setButtonText(t("exportModal.copy"));
    };
    const optionSetting = new import_obsidian6.Setting(this.contentEl).setClass("rl-settings-transfer-option").setName(t("exportModal.includeOverrides")).setDesc(resolveIncludeDesc()).addToggle((toggle) => toggle.setValue(includeOverrides).onChange((checked) => {
      includeOverrides = checked;
      json = this.plugin.getExportSettingsJson({ includeImageBackgroundOverrides: includeOverrides });
      textarea.value = json;
      optionSetting.setDesc(resolveIncludeDesc());
      resetCopyFeedback();
    }));
    const textarea = this.contentEl.createEl("textarea", {
      cls: "rl-settings-transfer-textarea rl-settings-transfer-textarea-readonly",
      attr: {
        readonly: "readonly",
        spellcheck: "false",
        "aria-label": t("exportModal.title")
      }
    });
    textarea.readOnly = true;
    textarea.value = json;
    const handleCopy = async () => {
      const seq = ++copySeq;
      const doc = this.modalEl.ownerDocument ?? document;
      const result = await copyTextToClipboard(json, doc, textarea);
      if (this.closed || seq !== copySeq) return;
      if (result.status === "copied") {
        new import_obsidian6.Notice(t("notice.copied"));
        if (copyButtonRef) {
          copyButtonRef.setButtonText(t("exportModal.copied"));
          const win = doc.defaultView ?? window;
          if (this.copyFeedbackTimer !== null) {
            win.clearTimeout?.(this.copyFeedbackTimer);
          }
          this.copyFeedbackTimer = win.setTimeout?.(() => {
            this.copyFeedbackTimer = null;
            if (!this.closed) {
              copyButtonRef?.setButtonText(t("exportModal.copy"));
            }
          }, COPY_FEEDBACK_MS) ?? null;
        }
        return;
      }
      textarea.focus?.();
      textarea.select?.();
      textarea.setSelectionRange?.(0, json.length);
      new import_obsidian6.Notice(t("notice.copyFailed"));
    };
    new import_obsidian6.Setting(this.contentEl).setClass("rl-settings-transfer-footer").addButton((button) => button.setButtonText(t("actions.close")).onClick(() => this.close())).addButton((button) => {
      copyButtonRef = button;
      button.setButtonText(t("exportModal.copy")).setCta().onClick(() => {
        void handleCopy();
      });
    });
  }
  onClose() {
    this.closed = true;
    if (this.copyFeedbackTimer !== null) {
      const win = this.modalEl?.ownerDocument?.defaultView ?? window;
      win.clearTimeout?.(this.copyFeedbackTimer);
      this.copyFeedbackTimer = null;
    }
    this.contentEl.empty();
  }
};
var ImportSettingsModal = class extends import_obsidian6.Modal {
  constructor(app, plugin, onImported) {
    super(app);
    this.plugin = plugin;
    this.onImported = onImported;
    this.closed = false;
  }
  onOpen() {
    this.closed = false;
    const t = getTranslator(this.plugin.settings.language);
    const doc = this.modalEl.ownerDocument ?? document;
    const isMobile = isMobileEnvironment(doc);
    this.modalEl.addClass("rl-settings-transfer-modal", "rl-import-settings-modal");
    this.setTitle(t("importModal.title"));
    this.contentEl.createEl("p", {
      cls: "rl-settings-transfer-desc",
      text: t("importModal.description")
    });
    const toolbar = this.contentEl.createDiv({ cls: "rl-settings-transfer-toolbar" });
    const fileButton = toolbar.createEl("button", {
      cls: "rl-settings-transfer-file-btn",
      attr: { type: "button" }
    });
    const fileIcon = fileButton.createSpan({
      cls: "rl-settings-transfer-file-icon",
      attr: { "aria-hidden": "true" }
    });
    (0, import_obsidian6.setIcon)(fileIcon, "file-up");
    fileButton.createSpan({ text: t("importModal.fromFile") });
    const errorEl = this.contentEl.createDiv({
      cls: "rl-settings-transfer-error",
      attr: { role: "alert" }
    });
    errorEl.hidden = true;
    const showError = (message) => {
      errorEl.textContent = message;
      errorEl.hidden = false;
      errorEl.classList?.add("is-visible");
    };
    const clearError = () => {
      errorEl.textContent = "";
      errorEl.hidden = true;
      errorEl.classList?.remove("is-visible");
    };
    const textarea = this.contentEl.createEl("textarea", {
      cls: "rl-settings-transfer-textarea",
      attr: {
        placeholder: t("importModal.placeholder"),
        spellcheck: "false",
        autocorrect: "off",
        autocapitalize: "off",
        autocomplete: "off",
        "aria-label": t("importModal.title")
      }
    });
    textarea.value = "";
    textarea.addEventListener("input", clearError);
    let activeFileInput = null;
    let fileImportSeq = 0;
    fileButton.addEventListener("click", () => {
      activeFileInput?.remove();
      const input = this.contentEl.createEl("input");
      activeFileInput = input;
      input.type = "file";
      input.accept = ".json,application/json";
      input.hidden = true;
      const cleanupInput = () => {
        if (activeFileInput === input) activeFileInput = null;
        input.remove();
      };
      input.addEventListener("cancel", cleanupInput, { once: true });
      input.addEventListener("change", () => {
        const file = input.files?.[0];
        cleanupInput();
        if (file === void 0) return;
        const seq = ++fileImportSeq;
        clearError();
        void this.plugin.importSettingsFile(file, () => !this.closed && seq === fileImportSeq).then((result) => {
          if (this.closed || seq !== fileImportSeq || result.cancelled) return;
          if (result.ok) {
            this.close();
            this.onImported();
          } else {
            showError(result.errorMessage);
          }
        });
      }, { once: true });
      input.click();
    });
    new import_obsidian6.Setting(this.contentEl).setClass("rl-settings-transfer-footer").addButton((button) => button.setButtonText(t("actions.cancel")).onClick(() => this.close())).addButton((button) => button.setButtonText(t("importModal.confirm")).setCta().onClick(() => {
      fileImportSeq++;
      clearError();
      const result = this.plugin.importSettingsJson(textarea.value);
      if (result.ok) {
        this.close();
        this.onImported();
      } else {
        showError(result.errorMessage);
      }
    }));
    this.detachKeyboardAvoidance = attachModalKeyboardAvoidance({
      mobile: isMobile,
      modalEl: this.modalEl,
      scrollEl: this.contentEl,
      inputs: [textarea]
    });
    if (!isMobile) {
      textarea.focus?.();
    }
  }
  onClose() {
    this.closed = true;
    this.detachKeyboardAvoidance?.();
    this.detachKeyboardAvoidance = void 0;
    this.contentEl.empty();
  }
};

// src/settings-tab.ts
function findAncestorByClass(start, className) {
  if (!start) return null;
  if (typeof start.closest === "function") {
    return start.closest(`.${className}`);
  }
  let cursor = start;
  while (cursor) {
    if (cursor.classList?.contains(className)) {
      return cursor;
    }
    cursor = cursor.parentElement;
  }
  return null;
}
var VERIFIED_ICON_PATH = "M8.6 22.5L6.7 19.3L3.1 18.5L3.45 14.8L1 12L3.45 9.2L3.1 5.5L6.7 4.7L8.6 1.5L12 2.95L15.4 1.5L17.3 4.7L20.9 5.5L20.55 9.2L23 12L20.55 14.8L20.9 18.5L17.3 19.3L15.4 22.5L12 21.05L8.6 22.5ZM10.95 15.55L16.6 9.9L15.2 8.45L10.95 12.7L8.8 10.6L7.4 12L10.95 15.55Z";
function renderVerifiedTitle(setting, text) {
  const nameEl = setting.nameEl;
  if (!nameEl || typeof nameEl.createSpan !== "function" || typeof nameEl.createSvg !== "function") {
    setting.setName(text);
    return;
  }
  if (typeof nameEl.empty === "function") {
    nameEl.empty();
  } else {
    nameEl.textContent = "";
  }
  const wrapper = nameEl.createSpan({ cls: "rl-update-notes-title" });
  const iconWrap = wrapper.createSpan({
    cls: "rl-update-notes-verified-icon",
    attr: { "aria-hidden": "true" }
  });
  const svg = iconWrap.createSvg("svg", {
    attr: {
      viewBox: "0 0 24 24",
      width: "18",
      height: "18",
      fill: "currentColor",
      "aria-hidden": "true"
    }
  });
  svg.createSvg("path", { attr: { d: VERIFIED_ICON_PATH } });
  wrapper.createSpan({
    cls: "rl-update-notes-title-text",
    text
  });
}
function renderTitleWithBadge(nameEl, text, badgeText, fallback) {
  if (!nameEl || typeof nameEl.createSpan !== "function") {
    fallback?.();
    return;
  }
  if (typeof nameEl.empty === "function") {
    nameEl.empty();
  } else {
    nameEl.textContent = "";
  }
  const wrapper = nameEl.createSpan({ cls: "rl-settings-title-with-badge" });
  wrapper.createSpan({
    cls: "rl-settings-title-text",
    text
  });
  wrapper.createSpan({
    cls: "rl-badge rl-badge-sm",
    text: badgeText
  });
}
function setElementHidden(el, hidden) {
  if (!el) return;
  el.hidden = hidden;
  if (el.classList) {
    el.classList.toggle("rl-settings-panel-hidden", hidden);
  }
}
var CategoryPageController = class {
  constructor(hostEl, tab, t, groupsByMode, getMode, onModeChange, getPreferredGroupId, onGroupChange, getHeadingLevel, onHeadingChange, getSavedScrollLeft, saveScrollLeft, onRelease) {
    this.hostEl = hostEl;
    this.tab = tab;
    this.t = t;
    this.groupsByMode = groupsByMode;
    this.getMode = getMode;
    this.onModeChange = onModeChange;
    this.getPreferredGroupId = getPreferredGroupId;
    this.onGroupChange = onGroupChange;
    this.getHeadingLevel = getHeadingLevel;
    this.onHeadingChange = onHeadingChange;
    this.getSavedScrollLeft = getSavedScrollLeft;
    this.saveScrollLeft = saveScrollLeft;
    this.onRelease = onRelease;
    this.modeControl = null;
    this.subTabsControl = null;
    this.headingTabsControl = null;
    this.subTabsGroupEl = null;
    this.subWrapEl = null;
    this.headingWrapEl = null;
    this.moduleSync = null;
    this.panels = /* @__PURE__ */ new Map();
    this.fieldSyncs = [];
    this.hasNav = false;
    this.focusInListener = null;
    this.transitionTimer = null;
    this.enterCleanupTimer = null;
    this.destroyed = false;
    if (typeof hostEl.addEventListener === "function") {
      this.focusInListener = (event) => {
        if (this.destroyed) return;
        const target = event.target;
        const panelEl = findAncestorByClass(target, "rl-settings-panel");
        if (!panelEl) return;
        const match = this.panels.get(panelEl)?.panel;
        if (!match) return;
        const currentMode = this.getMode();
        const currentGroups = this.groupsByMode[currentMode];
        const currentGroupId = resolveActiveGroupId(currentGroups, this.getPreferredGroupId(this.tab.id));
        const currentHeading = this.getHeadingLevel(this.tab.id);
        const needsMode = match.mode !== currentMode;
        const needsGroup = match.groupId !== currentGroupId;
        const needsHeading = match.headingLevel !== void 0 && match.headingLevel !== currentHeading;
        if (!needsMode && !needsGroup && !needsHeading) return;
        if (needsMode) this.onModeChange(match.mode);
        if (needsGroup) this.onGroupChange(this.tab.id, match.groupId);
        if (needsHeading && match.headingLevel) this.onHeadingChange(this.tab.id, match.headingLevel);
        this.syncAll(false);
      };
      hostEl.addEventListener("focusin", this.focusInListener);
    }
  }
  matchesTab(tabId) {
    return !this.destroyed && this.tab.id === tabId;
  }
  attachModeControl(container) {
    this.hasNav = true;
    const modes = getModeLabels(this.t);
    this.modeControl?.destroy();
    const control = createSegmentedControl({
      container,
      ariaLabel: this.t("aria.mode"),
      items: [
        { value: "edit", label: modes.edit },
        { value: "read", label: modes.read }
      ],
      value: this.getMode(),
      onChange: (nextMode) => {
        const prevMode = this.getMode();
        this.onModeChange(nextMode);
        const transition = prevMode === nextMode ? "none" : nextMode === "read" ? "mode-right" : "mode-left";
        this.syncAll(true, transition);
      }
    });
    this.modeControl = control;
    this.refreshFieldLabels();
    this.syncAll(false);
    return () => {
      if (this.modeControl === control) {
        this.modeControl = null;
      }
      control.destroy();
      this.checkEmpty();
    };
  }
  attachModuleSync(sync) {
    this.hasNav = true;
    this.moduleSync = sync;
    this.refreshFieldLabels();
    sync();
    return () => {
      if (this.moduleSync === sync) {
        this.moduleSync = null;
      }
      this.checkEmpty();
    };
  }
  attachSubTabs(container, subTabsGroupEl) {
    this.hasNav = true;
    this.subTabsGroupEl = subTabsGroupEl;
    this.subTabsControl?.destroy();
    this.headingTabsControl?.destroy();
    const subWrap = container.createDiv({ cls: "rl-settings-subtabs-row" });
    const headingWrap = container.createDiv({ cls: "rl-settings-heading-tabs-row" });
    this.subWrapEl = subWrap;
    this.headingWrapEl = headingWrap;
    const subTabs = createTabsControl({
      container: subWrap,
      variant: "line",
      size: "md",
      ariaLabel: this.t("aria.groups"),
      scrollLeftLabel: this.t("aria.scrollLeft"),
      scrollRightLabel: this.t("aria.scrollRight"),
      items: this.buildSubTabItems(this.getMode()),
      value: this.resolveGroupId(this.getMode()),
      onChange: (groupId) => {
        this.onGroupChange(this.tab.id, groupId);
        this.syncPanelsAndHeadingTabs(true, "group");
      }
    });
    const headingTabs = createTabsControl({
      container: headingWrap,
      variant: "soft",
      size: "sm",
      ariaLabel: this.t("aria.headingLevel"),
      scrollLeftLabel: this.t("aria.scrollLeft"),
      scrollRightLabel: this.t("aria.scrollRight"),
      items: HEADING_LEVELS.map((level) => ({
        value: level,
        label: HEADING_LABELS[level],
        controlsId: this.findPanelId(this.getMode(), this.resolveGroupId(this.getMode()) ?? "", level)
      })),
      value: this.getHeadingLevel(this.tab.id),
      onChange: (level) => {
        this.onHeadingChange(this.tab.id, level);
        this.syncPanels();
      }
    });
    const savedScroll = this.getSavedScrollLeft(this.tab.id);
    if (savedScroll > 0) {
      subTabs.setScrollLeft(savedScroll);
    }
    const onSubScroll = () => {
      this.saveScrollLeft(this.tab.id, subTabs.getScrollLeft());
    };
    subTabs.listEl.addEventListener?.("scroll", onSubScroll, { passive: true });
    this.subTabsControl = subTabs;
    this.headingTabsControl = headingTabs;
    this.refreshFieldLabels();
    this.syncAll(false);
    return () => {
      this.saveScrollLeft(this.tab.id, subTabs.getScrollLeft());
      subTabs.listEl.removeEventListener?.("scroll", onSubScroll);
      if (this.subTabsControl === subTabs) this.subTabsControl = null;
      if (this.headingTabsControl === headingTabs) this.headingTabsControl = null;
      if (this.subTabsGroupEl === subTabsGroupEl) this.subTabsGroupEl = null;
      if (this.subWrapEl === subWrap) this.subWrapEl = null;
      if (this.headingWrapEl === headingWrap) this.headingWrapEl = null;
      subTabs.destroy();
      headingTabs.destroy();
      this.checkEmpty();
    };
  }
  registerPanel(panel) {
    const existing = this.panels.get(panel.el);
    if (existing) {
      existing.count++;
    } else {
      const expectedId = this.panelDomId(panel.mode, panel.groupId, panel.headingLevel, panel.infoSlot);
      if (!panel.el.id && typeof panel.el.setAttribute === "function") {
        panel.el.setAttribute("id", expectedId);
      }
      if (panel.headingLevel && panel.headingTitle) {
        const headingNameEl = panel.el.querySelector(".setting-item-heading")?.querySelector(".setting-item-name") ?? panel.el.querySelector(".setting-group-heading");
        renderTitleWithBadge(headingNameEl, panel.headingTitle, HEADING_LABELS[panel.headingLevel]);
      }
      this.panels.set(panel.el, { panel, count: 1 });
      this.syncPanels();
    }
    let released = false;
    return () => {
      if (released) return;
      released = true;
      const entry = this.panels.get(panel.el);
      if (!entry) return;
      entry.count--;
      if (entry.count <= 0) {
        this.panels.delete(panel.el);
        this.checkEmpty();
      }
    };
  }
  registerFieldSync(entry) {
    this.fieldSyncs.push(entry);
    entry.sync(!this.hasNav);
    return () => {
      this.fieldSyncs = this.fieldSyncs.filter((item) => item !== entry);
      this.checkEmpty();
    };
  }
  syncModuleRow() {
    this.moduleSync?.();
  }
  syncAll(animate, transition = "none") {
    const mode = this.getMode();
    this.modeControl?.setValue(mode, { animate });
    this.moduleSync?.();
    this.syncSubTabs(mode);
    this.syncPanelsAndHeadingTabs(animate, transition);
    this.refreshFieldLabels();
  }
  resolveGroupId(mode) {
    return resolveActiveGroupId(this.groupsByMode[mode], this.getPreferredGroupId(this.tab.id));
  }
  buildSubTabItems(mode) {
    const headingLevel = this.getHeadingLevel(this.tab.id);
    return this.groupsByMode[mode].map((group) => ({
      value: group.id,
      label: getGroupTabLabel(group),
      title: group.shortLabel ? group.title : void 0,
      controlsId: this.findPanelId(mode, group.id, "levels" in group ? headingLevel : void 0)
    }));
  }
  panelDomId(mode, groupId, headingLevel, infoSlot) {
    const suffix = infoSlot ? `-info-${infoSlot}` : "";
    return headingLevel ? `rl-panel-${this.tab.id}-${mode}-${groupId}-${headingLevel}${suffix}` : `rl-panel-${this.tab.id}-${mode}-${groupId}${suffix}`;
  }
  findPanelId(mode, groupId, headingLevel) {
    for (const { panel } of this.panels.values()) {
      if (!panel.infoSlot && panel.mode === mode && panel.groupId === groupId && panel.headingLevel === headingLevel) {
        return panel.el.id || this.panelDomId(mode, groupId, headingLevel);
      }
    }
    return this.panelDomId(mode, groupId, headingLevel);
  }
  syncSubTabs(mode) {
    if (!this.subTabsControl) return;
    const groups = this.groupsByMode[mode];
    const activeGroupId = this.resolveGroupId(mode);
    const items = this.buildSubTabItems(mode);
    this.subTabsControl.setItems(items, activeGroupId);
    const showSubTabs = groups.length > 1;
    this.subTabsControl.setVisible(showSubTabs);
    setElementHidden(this.subWrapEl, !showSubTabs);
  }
  syncPanelsAndHeadingTabs(animate, transition = "none") {
    const mode = this.getMode();
    const groups = this.groupsByMode[mode];
    const activeGroupId = this.resolveGroupId(mode);
    const activeGroup = groups.find((group) => group.id === activeGroupId) ?? groups[0];
    const isHeadingGroup = Boolean(activeGroup && "levels" in activeGroup);
    const showSubTabs = groups.length > 1;
    if (this.headingTabsControl) {
      const headingLevel = this.getHeadingLevel(this.tab.id);
      this.headingTabsControl.setItems(
        HEADING_LEVELS.map((level) => ({
          value: level,
          label: HEADING_LABELS[level],
          controlsId: this.findPanelId(mode, activeGroup?.id ?? "", level)
        })),
        headingLevel
      );
      this.headingTabsControl.setVisible(isHeadingGroup);
      setElementHidden(this.headingWrapEl, !isHeadingGroup);
      if (isHeadingGroup) {
        this.headingTabsControl.setValue(headingLevel, { animate, scrollIntoView: true });
      }
    }
    setElementHidden(this.subTabsGroupEl, !showSubTabs && !isHeadingGroup);
    this.syncPanels(transition);
  }
  clearTransitionTimers() {
    const win = this.hostEl.ownerDocument?.defaultView;
    if (this.transitionTimer !== null) {
      win?.clearTimeout?.(this.transitionTimer);
      this.transitionTimer = null;
    }
    if (this.enterCleanupTimer !== null) {
      win?.clearTimeout?.(this.enterCleanupTimer);
      this.enterCleanupTimer = null;
    }
    for (const { panel } of this.panels.values()) {
      panel.el.removeAttribute?.("data-rl-transition");
    }
  }
  syncPanels(transition = "none") {
    this.clearTransitionTimers();
    const mode = this.getMode();
    const activeGroupId = this.resolveGroupId(mode);
    const activeGroup = this.groupsByMode[mode].find((group) => group.id === activeGroupId);
    const activeHeading = this.getHeadingLevel(this.tab.id);
    const panels = [...this.panels.values()].map((entry) => entry.panel);
    const targetSet = /* @__PURE__ */ new Set();
    for (const panel of panels) {
      const matchesModeAndGroup = panel.mode === mode && panel.groupId === activeGroupId;
      const matchesHeading = activeGroup && "levels" in activeGroup ? panel.headingLevel === activeHeading : panel.headingLevel === void 0;
      if (matchesModeAndGroup && matchesHeading) {
        targetSet.add(panel.el);
      }
    }
    const win = this.hostEl.ownerDocument?.defaultView;
    const reduced = Boolean(win?.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    const canAnimate = transition !== "none" && !reduced && typeof win?.getComputedStyle === "function" && typeof win?.setTimeout === "function";
    if (!canAnimate) {
      for (const panel of panels) {
        setElementHidden(panel.el, !targetSet.has(panel.el));
      }
      return;
    }
    const exiting = panels.filter((panel) => !panel.el.hidden && !targetSet.has(panel.el));
    if (exiting.length === 0 || targetSet.size === 0) {
      for (const panel of panels) {
        setElementHidden(panel.el, !targetSet.has(panel.el));
      }
      return;
    }
    const exitState = transition === "group" ? "group-exit" : "mode-exit";
    const enterState = transition === "group" ? "group-enter" : transition === "mode-right" ? "mode-enter-right" : "mode-enter-left";
    const exitMs = transition === "group" ? 45 : 65;
    const enterMs = transition === "group" ? 140 : 195;
    for (const panel of exiting) {
      panel.el.setAttribute("data-rl-transition", exitState);
    }
    this.transitionTimer = win.setTimeout(() => {
      this.transitionTimer = null;
      if (this.destroyed) return;
      for (const panel of exiting) {
        panel.el.removeAttribute("data-rl-transition");
        setElementHidden(panel.el, true);
      }
      for (const panel of panels) {
        if (targetSet.has(panel.el)) {
          setElementHidden(panel.el, false);
          panel.el.setAttribute("data-rl-transition", enterState);
        } else {
          setElementHidden(panel.el, true);
        }
      }
      this.enterCleanupTimer = win.setTimeout(() => {
        this.enterCleanupTimer = null;
        if (this.destroyed) return;
        for (const panel of panels) {
          panel.el.removeAttribute("data-rl-transition");
        }
      }, enterMs);
    }, exitMs);
  }
  refreshFieldLabels() {
    const standalone = !this.hasNav;
    for (const entry of this.fieldSyncs) {
      entry.sync(standalone);
    }
  }
  checkEmpty() {
    if (!this.hasNavAlive() && this.panels.size === 0 && this.fieldSyncs.length === 0) {
      this.destroy();
    }
  }
  hasNavAlive() {
    return this.modeControl !== null || this.subTabsControl !== null || this.moduleSync !== null;
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.clearTransitionTimers();
    if (this.focusInListener && typeof this.hostEl.removeEventListener === "function") {
      this.hostEl.removeEventListener("focusin", this.focusInListener);
    }
    this.focusInListener = null;
    this.modeControl?.destroy();
    this.subTabsControl?.destroy();
    this.headingTabsControl?.destroy();
    this.modeControl = null;
    this.subTabsControl = null;
    this.headingTabsControl = null;
    this.panels.clear();
    this.fieldSyncs = [];
    this.onRelease();
  }
};
var RefinedLayoutSettingTab = class extends import_obsidian7.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.t = getTranslator();
    this.mode = "edit";
    this.activeGroupByTab = {};
    this.activeHeadingByTab = {};
    this.tabScrollLeftByTab = {};
    this.legacyPageId = null;
    this.legacyCleanups = [];
    this.mountedControlSyncs = /* @__PURE__ */ new Set();
    this.controllersByHost = /* @__PURE__ */ new WeakMap();
  }
  display() {
    this.renderHome(this.containerEl);
  }
  hide() {
    super.hide?.();
    this.runLegacyCleanups();
  }
  refresh() {
    if ((0, import_obsidian7.requireApiVersion)("1.13.0")) {
      this.update();
    } else {
      this.renderHome(this.containerEl);
    }
  }
  runLegacyCleanups() {
    for (const cleanup of this.legacyCleanups) {
      cleanup();
    }
    this.legacyCleanups = [];
  }
  syncAllMountedControls() {
    for (const sync of this.mountedControlSyncs) {
      sync();
    }
  }
  getOrCreateController(hostEl, tab, t, groupsByMode) {
    const existing = this.controllersByHost.get(hostEl);
    if (existing) {
      if (existing.matchesTab(tab.id)) {
        return existing;
      }
      existing.destroy();
    }
    const controller = new CategoryPageController(
      hostEl,
      tab,
      t,
      groupsByMode,
      () => this.mode,
      (nextMode) => {
        this.mode = nextMode;
      },
      (tabId) => this.activeGroupByTab[tabId],
      (tabId, groupId) => {
        this.activeGroupByTab[tabId] = groupId;
      },
      (tabId) => this.activeHeadingByTab[tabId] ?? "h1",
      (tabId, level) => {
        this.activeHeadingByTab[tabId] = level;
      },
      (tabId) => this.tabScrollLeftByTab[tabId] ?? 0,
      (tabId, x) => {
        this.tabScrollLeftByTab[tabId] = x;
      },
      () => {
        this.controllersByHost.delete(hostEl);
      }
    );
    this.controllersByHost.set(hostEl, controller);
    return controller;
  }
  renderHome(containerEl) {
    this.runLegacyCleanups();
    containerEl.empty();
    containerEl.addClass("refined-layout-settings");
    const items = this.buildLegacyDefinitions();
    const pages = items.flatMap((item) => "items" in item ? item.items ?? [] : []);
    const page = pages.find((item) => "type" in item && item.type === "page" && item.id === this.legacyPageId);
    if (page) {
      new import_obsidian7.Setting(containerEl).setName(page.name).setHeading().addExtraButton((button) => {
        button.setIcon("arrow-left").setTooltip(this.t("actions.back")).onClick(() => {
          this.legacyPageId = null;
          this.refresh();
        });
      });
    }
    this.renderLegacyItems(containerEl, page?.items ?? items);
  }
  // Older hosts use the same two-level definitions, without native navigation.
  renderLegacyItems(container, items) {
    for (const item of items) {
      if ("type" in item) {
        if (item.type === "page") {
          new import_obsidian7.Setting(container).setName(item.name).setDesc(item.desc ?? "").addExtraButton((button) => button.setIcon("chevron-right").setTooltip(item.name).onClick(() => {
            this.legacyPageId = item.id;
            this.refresh();
          }));
        } else if (typeof import_obsidian7.SettingGroup === "function") {
          const group = new import_obsidian7.SettingGroup(container);
          if (item.heading) group.setHeading(item.heading);
          if (item.cls) {
            const classes = item.cls.split(/\s+/).filter(Boolean);
            if (classes.length > 0) group.addClass(...classes);
          }
          for (const child of item.items ?? []) {
            if ("type" in child && child.type === "page") {
              group.addSetting((setting) => {
                setting.setName(child.name).setDesc(child.desc ?? "").addExtraButton((button) => button.setIcon("chevron-right").setTooltip(child.name).onClick(() => {
                  this.legacyPageId = child.id;
                  this.refresh();
                }));
              });
            } else if ("render" in child && child.render) {
              group.addSetting((setting) => {
                setting.setName(child.name).setDesc(child.desc ?? "");
                const cleanup = child.render?.(setting, group);
                if (typeof cleanup === "function") {
                  this.legacyCleanups.push(cleanup);
                }
              });
            }
          }
        } else {
          const groupEl = container.createDiv({ cls: `setting-group ${item.cls ?? ""}` });
          if (item.heading) new import_obsidian7.Setting(groupEl).setName(item.heading).setHeading();
          const fallbackGroup = { listEl: groupEl };
          for (const child of item.items ?? []) {
            if ("type" in child && child.type === "page") {
              new import_obsidian7.Setting(groupEl).setName(child.name).setDesc(child.desc ?? "").addExtraButton((button) => button.setIcon("chevron-right").setTooltip(child.name).onClick(() => {
                this.legacyPageId = child.id;
                this.refresh();
              }));
            } else if ("render" in child && child.render) {
              const setting = new import_obsidian7.Setting(groupEl).setName(child.name).setDesc(child.desc ?? "");
              const cleanup = child.render(setting, fallbackGroup);
              if (typeof cleanup === "function") {
                this.legacyCleanups.push(cleanup);
              }
            }
          }
        }
      } else if ("render" in item && item.render) {
        const setting = new import_obsidian7.Setting(container).setName(item.name).setDesc(item.desc ?? "");
        const cleanup = item.render(setting);
        if (typeof cleanup === "function") {
          this.legacyCleanups.push(cleanup);
        }
      }
    }
  }
  getSettingDefinitions() {
    return this.buildDefinitions();
  }
  buildLegacyDefinitions() {
    return this.buildDefinitions();
  }
  buildDefinitions() {
    this.t = getTranslator(this.plugin.settings.language);
    const t = this.t;
    const modes = getModeLabels(t);
    const nativeMermaidZoom = (0, import_obsidian7.requireApiVersion)("1.15.0");
    const pages = getSettingsTabs(t).map((tab) => {
      const groupsByMode = {
        edit: new SettingsCatalog(t, "edit", { nativeMermaidZoom }).build(tab),
        read: new SettingsCatalog(t, "read", { nativeMermaidZoom }).build(tab)
      };
      const resolveHostController = (setting, group) => {
        const scopeEl = findAncestorByClass(setting.settingEl, "rl-settings-scope") ?? findAncestorByClass(group?.listEl, "rl-settings-scope");
        const hostEl = scopeEl?.parentElement ?? null;
        if (!hostEl) return null;
        return this.getOrCreateController(hostEl, tab, t, groupsByMode);
      };
      const businessGroups = [];
      for (const mode of ["edit", "read"]) {
        for (const catalogGroup of groupsByMode[mode]) {
          const makeNativeGroup = (heading, fields, headingLevel) => ({
            type: "group",
            heading,
            cls: `refined-layout-settings rl-settings-scope rl-settings-native-group rl-settings-panel rl-settings-panel-${mode}`,
            items: fields.map((field) => {
              const searchName = t("search.fieldWithMode", { name: field.name, mode: modes[mode] });
              return {
                name: searchName,
                desc: field.description,
                aliases: [modes[mode], tab.label, catalogGroup.title, field.name, field.path.join(" ")],
                render: (setting, group) => {
                  const controller = resolveHostController(setting, group);
                  const panelEl = findAncestorByClass(group?.listEl, "rl-settings-panel") ?? findAncestorByClass(setting.settingEl, "rl-settings-panel");
                  const isInsidePage = Boolean(controller && panelEl);
                  const cleanups = [];
                  if (controller && panelEl) {
                    cleanups.push(controller.registerPanel({
                      el: panelEl,
                      mode,
                      groupId: catalogGroup.id,
                      headingLevel,
                      headingTitle: headingLevel ? catalogGroup.title : void 0
                    }));
                  }
                  let handle;
                  if (field.kind === "toggle") {
                    handle = this.renderToggle(setting, mode, field, () => {
                      this.syncAllMountedControls();
                    });
                  } else if (field.kind === "imageBackgroundSlot") {
                    handle = this.renderImageBackgroundSlot(setting, mode, field);
                  } else {
                    handle = this.renderNumber(setting, mode, tab, field);
                  }
                  if (handle.cleanup) cleanups.push(handle.cleanup);
                  const syncControl = () => handle.sync();
                  this.mountedControlSyncs.add(syncControl);
                  cleanups.push(() => this.mountedControlSyncs.delete(syncControl));
                  const updateLabel = (standalone) => {
                    setting.setName(standalone ? searchName : field.name);
                  };
                  if (controller && isInsidePage) {
                    cleanups.push(controller.registerFieldSync({
                      sync: (standalone) => updateLabel(standalone)
                    }));
                  } else {
                    updateLabel(true);
                  }
                  return () => {
                    for (const fn of cleanups) fn();
                  };
                }
              };
            })
          });
          const makeInfoBoxGroup = (messages, slot) => ({
            type: "group",
            cls: `refined-layout-settings rl-settings-scope rl-settings-native-group rl-settings-infobox-group rl-settings-infobox-${slot} rl-settings-panel rl-settings-panel-${mode}`,
            items: [{
              name: "",
              searchable: false,
              render: (setting, group) => {
                setting.settingEl.empty();
                setting.settingEl.addClass("refined-layout-settings", "rl-settings-infobox-row");
                for (const message of messages) {
                  this.renderInfoBox(setting.settingEl, message);
                }
                const controller = resolveHostController(setting, group);
                const panelEl = findAncestorByClass(group?.listEl, "rl-settings-panel") ?? findAncestorByClass(setting.settingEl, "rl-settings-panel");
                if (controller && panelEl) {
                  return controller.registerPanel({
                    el: panelEl,
                    mode,
                    groupId: catalogGroup.id,
                    infoSlot: slot
                  });
                }
                return void 0;
              }
            }]
          });
          if (catalogGroup.infoBoxes && catalogGroup.infoBoxes.length > 0) {
            businessGroups.push(makeInfoBoxGroup(catalogGroup.infoBoxes, "top"));
          }
          if ("fields" in catalogGroup) {
            businessGroups.push(makeNativeGroup(catalogGroup.title, catalogGroup.fields));
            if (tab.id === "image" && catalogGroup.id === "imageBackground") {
              businessGroups.push({
                type: "group",
                cls: `refined-layout-settings rl-settings-scope rl-settings-native-group rl-settings-infobox-group rl-settings-overrides-shortcut rl-settings-panel rl-settings-panel-${mode}`,
                items: [{
                  name: t("imageOverrides.name"),
                  desc: t("imageOverrides.description"),
                  searchable: false,
                  render: (setting, group) => {
                    setting.setName(t("imageOverrides.name")).setDesc(t("imageOverrides.description")).addButton((button) => button.setButtonText(t("imageOverrides.manage")).onClick(() => new ImageBackgroundOverridesModal(this.app, this.plugin).open()));
                    const controller = resolveHostController(setting, group);
                    const panelEl = findAncestorByClass(group?.listEl, "rl-settings-panel") ?? findAncestorByClass(setting.settingEl, "rl-settings-panel");
                    if (controller && panelEl) {
                      return controller.registerPanel({
                        el: panelEl,
                        mode,
                        groupId: catalogGroup.id,
                        infoSlot: "bottom"
                      });
                    }
                    return void 0;
                  }
                }]
              });
            }
          } else {
            for (const level of HEADING_LEVELS) {
              businessGroups.push(
                makeNativeGroup(catalogGroup.title, catalogGroup.levels[level], level)
              );
            }
          }
          if (catalogGroup.footerInfoBoxes && catalogGroup.footerInfoBoxes.length > 0) {
            businessGroups.push(makeInfoBoxGroup(catalogGroup.footerInfoBoxes, "bottom"));
          }
        }
      }
      const modeGroup = {
        type: "group",
        cls: "refined-layout-settings rl-settings-scope rl-settings-mode-group",
        items: [{
          name: "",
          searchable: false,
          render: (setting, group) => {
            setting.settingEl.empty();
            setting.settingEl.addClass("refined-layout-settings", "rl-settings-mode-row");
            const controller = resolveHostController(setting, group);
            if (controller) {
              return controller.attachModeControl(setting.settingEl);
            }
            const control = createSegmentedControl({
              container: setting.settingEl,
              ariaLabel: t("aria.mode"),
              items: [
                { value: "edit", label: modes.edit },
                { value: "read", label: modes.read }
              ],
              value: this.mode,
              onChange: (nextMode) => {
                this.mode = nextMode;
                this.refresh();
              }
            });
            return () => control.destroy();
          }
        }]
      };
      const moduleGroup = {
        type: "group",
        cls: "refined-layout-settings rl-settings-scope rl-settings-module-group",
        items: [{
          name: tab.label,
          desc: tab.description,
          searchable: false,
          render: (setting, group) => {
            const controller = resolveHostController(setting, group);
            const syncModule = this.renderModuleRow(
              setting,
              tab,
              () => this.mode,
              () => {
                this.syncAllMountedControls();
                controller?.syncModuleRow();
              }
            );
            const cleanups = [];
            if (controller) {
              cleanups.push(controller.attachModuleSync(syncModule));
            }
            cleanups.push(this.plugin.onSettingsChange(() => {
              this.syncAllMountedControls();
              syncModule();
            }));
            return () => {
              for (const fn of cleanups) fn();
            };
          }
        }]
      };
      const subTabsGroup = {
        type: "group",
        cls: "refined-layout-settings rl-settings-scope rl-settings-subtabs-group",
        items: [{
          name: "",
          searchable: false,
          render: (setting, group) => {
            setting.settingEl.empty();
            setting.settingEl.addClass("refined-layout-settings", "rl-settings-subtabs-row-host");
            const controller = resolveHostController(setting, group);
            const subTabsGroupEl = findAncestorByClass(group?.listEl, "rl-settings-subtabs-group") ?? findAncestorByClass(setting.settingEl, "rl-settings-subtabs-group");
            if (controller) {
              return controller.attachSubTabs(setting.settingEl, subTabsGroupEl);
            }
            return void 0;
          }
        }]
      };
      return {
        id: tab.id,
        type: "page",
        name: tab.label,
        desc: tab.description,
        items: [
          modeGroup,
          moduleGroup,
          subTabsGroup,
          ...businessGroups
        ]
      };
    });
    return [
      {
        type: "group",
        cls: "refined-layout-settings",
        items: [
          { name: t("language.name"), desc: t("language.description"), render: (setting) => {
            this.renderLanguage(setting);
          } },
          {
            name: t("actions.manage"),
            desc: t("actions.manageDesc"),
            aliases: [t("actions.import"), t("actions.export"), t("actions.resetAll")],
            render: (setting) => {
              setting.setClass("rl-settings-config-actions").addButton((button) => button.setButtonText(t("actions.import")).setTooltip(t("actions.importDesc")).onClick(() => new ImportSettingsModal(this.app, this.plugin, () => this.refresh()).open())).addButton((button) => button.setButtonText(t("actions.export")).setTooltip(t("actions.exportDesc")).onClick(() => new ExportSettingsModal(this.app, this.plugin).open())).addButton((button) => setDestructiveButton(button).setButtonText(t("actions.resetAll")).setTooltip(t("actions.resetAllDesc")).onClick(() => this.confirmResetAll()));
            }
          },
          {
            name: t("imageOverrides.name"),
            desc: t("imageOverrides.description"),
            aliases: [t("imageOverrides.manage"), t("imageOverrides.checkMissing"), t("imageOverrides.clearAll")],
            render: (setting) => {
              setting.setName(t("imageOverrides.name")).setDesc(t("imageOverrides.description")).addButton((button) => button.setButtonText(t("imageOverrides.manage")).onClick(() => new ImageBackgroundOverridesModal(this.app, this.plugin).open()));
            }
          },
          {
            name: t("updateNotes.name"),
            desc: t("updateNotes.description"),
            render: (setting) => {
              setting.addButton((button) => button.setButtonText(t("updateNotes.open")).onClick(() => this.plugin.showUpdateNotes()));
              const syncRow = () => {
                const state = this.plugin.getUpdateNotesNoticeState();
                if (state === "updated") {
                  renderVerifiedTitle(setting, t("updateNotes.updatedTitle"));
                  setting.setDesc(t("updateNotes.updatedDescription"));
                  setting.settingEl?.classList?.toggle("rl-update-notes-row-highlight", true);
                } else if (state === "install") {
                  renderVerifiedTitle(setting, t("updateNotes.welcomeTitle"));
                  setting.setDesc(t("updateNotes.welcomeDescription"));
                  setting.settingEl?.classList?.toggle("rl-update-notes-row-highlight", true);
                } else {
                  setting.setName(t("updateNotes.name"));
                  setting.setDesc(t("updateNotes.description"));
                  setting.settingEl?.classList?.toggle("rl-update-notes-row-highlight", false);
                }
                return state;
              };
              const initialState = syncRow();
              if (initialState === "none") {
                return void 0;
              }
              return this.plugin.onUpdateNotesSeenChange(() => {
                syncRow();
              });
            }
          }
        ]
      },
      { type: "group", cls: "refined-layout-settings", items: pages }
    ];
  }
  renderLanguage(setting) {
    setting.setName(this.t("language.name")).setDesc(this.t("language.description")).addDropdown((dropdown) => {
      dropdown.addOptions({
        auto: this.t("language.auto"),
        "zh-CN": "\u7B80\u4F53\u4E2D\u6587",
        "zh-TW": "\u7E41\u9AD4\u4E2D\u6587",
        en: "English",
        ja: "\u65E5\u672C\u8A9E"
      }).setValue(this.plugin.settings.language).onChange((value) => {
        this.plugin.setLanguage(value);
        this.refresh();
        const hostScope = findAncestorByClass(setting.settingEl, "refined-layout-settings") ?? setting.settingEl.doc;
        hostScope?.querySelector(".rl-settings-language")?.focus();
      });
      dropdown.selectEl.addClass("rl-settings-language");
      dropdown.selectEl.setAttribute("aria-label", this.t("language.name"));
    });
  }
  confirmResetAll() {
    new ResetAllModal(this.app, getTranslator(this.plugin.settings.language), () => {
      this.plugin.resetAll();
      this.refresh();
    }).open();
  }
  renderModuleRow(setting, tab, getActiveMode, onMutate) {
    let toggleComponent = null;
    let syncing = false;
    const sync = () => {
      const activeMode = getActiveMode();
      const modeLabel = getModeLabels(this.t)[activeMode];
      setting.setName(tab.label).setDesc(tab.description);
      renderTitleWithBadge(setting.nameEl, tab.label, modeLabel);
      if (toggleComponent) {
        syncing = true;
        toggleComponent.setValue(this.plugin.settings[activeMode].modules[tab.module]);
        syncing = false;
      }
    };
    const initialMode = getActiveMode();
    setting.setName(tab.label).setDesc(tab.description).addToggle((toggle) => {
      toggleComponent = toggle;
      toggle.setValue(this.plugin.settings[initialMode].modules[tab.module]).onChange((value) => {
        if (syncing) return;
        this.plugin.setModule(getActiveMode(), tab.module, value);
        onMutate();
      });
    }).addExtraButton((button) => {
      button.setIcon("reset").setTooltip(this.t("actions.resetSection")).onClick(() => {
        const activeMode = getActiveMode();
        if (tab.reset === "headingDecoration") {
          this.plugin.resetHeadingDecoration(activeMode);
        } else {
          this.plugin.resetSection(activeMode, tab.reset, tab.module);
        }
        onMutate();
      });
    });
    renderTitleWithBadge(setting.nameEl, tab.label, getModeLabels(this.t)[initialMode]);
    return sync;
  }
  renderInfoBox(container, message) {
    const callout = container.createDiv({
      cls: "callout rl-settings-infobox",
      attr: { "data-callout": "info", role: "note" }
    });
    const icon = callout.createDiv({
      cls: "callout-icon",
      attr: { "aria-hidden": "true" }
    });
    (0, import_obsidian7.setIcon)(icon, "lucide-info");
    callout.createDiv({
      cls: "rl-settings-infobox-content",
      text: message
    });
  }
  isNumberDisabled(mode, tab, field) {
    if (Boolean(field.disabled) || !this.plugin.settings[mode].modules[tab.module]) {
      return true;
    }
    const [root, , third] = field.path;
    if (root === "headingGap" && (third === "videoEm" || third === "videoPx")) {
      const { mediaEnabled, genericEnabled } = this.plugin.settings[mode].embeds;
      return !mediaEnabled && !genericEnabled;
    }
    return false;
  }
  renderToggle(setting, mode, field, onMutate) {
    const [section, key] = field.path;
    const isDisabled = () => {
      if (section === "callout") return !this.plugin.settings[mode].modules.callouts;
      if (section === "embeds") return false;
      if (!this.plugin.settings[mode].modules.images) return true;
      return key === "inlineEnabled" && !this.plugin.getImageBackground(mode).enabled;
    };
    let toggleRef = null;
    let syncing = false;
    const readValue = () => {
      if (section === "callout") return this.plugin.getCalloutStripContentIndent(mode);
      if (section === "embeds") return this.plugin.getEmbedEnabled(mode, key);
      return this.plugin.getImageBackground(mode)[key];
    };
    const sync = () => {
      const disabled = isDisabled();
      if (toggleRef) {
        syncing = true;
        toggleRef.setValue(readValue()).setDisabled(disabled);
        syncing = false;
      }
      setting.setDisabled(disabled);
    };
    setting.setName(field.name).setDesc(field.description).addToggle((toggle) => {
      toggleRef = toggle;
      toggle.setValue(readValue()).setDisabled(isDisabled()).onChange((next) => {
        if (syncing || isDisabled()) return;
        if (section === "callout") {
          this.plugin.setCalloutStripContentIndent(mode, next);
        } else if (section === "embeds") {
          this.plugin.setEmbedEnabled(mode, key, next);
        } else if (key === "inlineEnabled") {
          this.plugin.setImageBackgroundInlineEnabled(mode, next);
        } else {
          this.plugin.setImageBackgroundEnabled(mode, next);
        }
        onMutate();
      });
    });
    setting.setDisabled(isDisabled());
    return { sync };
  }
  renderImageBackgroundSlot(setting, mode, field) {
    const slotKey = field.path[1];
    const isDisabled = () => {
      const imageBg = this.plugin.getImageBackground(mode);
      return !this.plugin.settings[mode].modules.images || !imageBg.enabled;
    };
    let dropdownRef = null;
    let hexReadout = null;
    let colorPickerRef = null;
    let colorPickerEl = null;
    let syncing = false;
    const ensureCustomControls = (normalizedColor, disabled) => {
      if (!hexReadout) {
        hexReadout = setting.controlEl.createSpan({ cls: "rl-image-bg-hex", text: normalizedColor });
      }
      if (!colorPickerRef) {
        const beforeLast = setting.controlEl.lastElementChild ?? null;
        setting.addColorPicker((picker) => {
          colorPickerRef = picker;
          picker.setValue(normalizedColor).setDisabled(disabled).onChange((value) => {
            if (syncing || isDisabled()) return;
            const normalized = normalizeHexColor(value, NEUTRAL_LIGHT_GRAY_HEX);
            if (hexReadout) hexReadout.textContent = normalized;
            this.plugin.setImageBackgroundSlot(mode, slotKey, { customColor: normalized });
          });
        });
        const afterLast = setting.controlEl.lastElementChild ?? null;
        if (afterLast && afterLast !== beforeLast && afterLast !== hexReadout) {
          colorPickerEl = afterLast;
        }
      }
    };
    const sync = () => {
      const imageBg = this.plugin.getImageBackground(mode);
      const slot = imageBg[slotKey];
      const disabled = isDisabled();
      const normalizedColor = normalizeHexColor(slot.customColor, NEUTRAL_LIGHT_GRAY_HEX);
      if (dropdownRef) {
        syncing = true;
        dropdownRef.setValue(slot.preset);
        dropdownRef.setDisabled(disabled);
        syncing = false;
      }
      if (slot.preset === "custom") {
        ensureCustomControls(normalizedColor, disabled);
        if (hexReadout) {
          hexReadout.textContent = normalizedColor;
          setElementHidden(hexReadout, false);
          hexReadout.classList?.toggle("is-hidden", false);
        }
        if (colorPickerRef) {
          syncing = true;
          colorPickerRef.setValue(normalizedColor);
          colorPickerRef.setDisabled(disabled);
          syncing = false;
        }
        if (colorPickerEl) {
          setElementHidden(colorPickerEl, false);
          colorPickerEl.classList?.toggle("is-hidden", false);
        }
      } else {
        if (hexReadout) {
          setElementHidden(hexReadout, true);
          hexReadout.classList?.toggle("is-hidden", true);
        }
        if (colorPickerRef) {
          colorPickerRef.setDisabled(true);
        }
        if (colorPickerEl) {
          setElementHidden(colorPickerEl, true);
          colorPickerEl.classList?.toggle("is-hidden", true);
        }
      }
      setting.setDisabled(disabled);
    };
    setting.setName(field.name).setDesc(field.description);
    setting.addDropdown((dropdown) => {
      dropdownRef = dropdown;
      const slot = this.plugin.getImageBackground(mode)[slotKey];
      const disabled = isDisabled();
      dropdown.addOptions({
        off: this.t("imageBg.presetOff"),
        "neutral-light-gray": this.t("imageBg.presetNeutralGray"),
        custom: this.t("imageBg.presetCustom")
      }).setValue(slot.preset).setDisabled(disabled).onChange((value) => {
        if (syncing || isDisabled()) return;
        this.plugin.setImageBackgroundSlot(mode, slotKey, { preset: value });
        sync();
      });
    });
    sync();
    return { sync };
  }
  renderNumber(setting, mode, tab, field) {
    const { path, name, description, options: config } = field;
    const isDisabled = () => this.isNumberDisabled(mode, tab, field);
    let textRef = null;
    let syncing = false;
    let cleanup;
    const sync = () => {
      const disabled = isDisabled();
      if (textRef) {
        syncing = true;
        textRef.setValue(String(this.plugin.getNumber(mode, path)));
        textRef.inputEl.disabled = disabled;
        syncing = false;
      }
      setting.setDisabled(disabled);
    };
    setting.setName(name).setDesc(description);
    setting.addText((text) => {
      textRef = text;
      const disabled = isDisabled();
      text.setValue(String(this.plugin.getNumber(mode, path)));
      text.inputEl.type = "number";
      text.inputEl.step = String(config.step);
      text.inputEl.min = String(config.min);
      text.inputEl.max = String(config.max);
      text.inputEl.addClass("rl-settings-number");
      text.inputEl.disabled = disabled;
      text.onChange((rawValue) => {
        if (syncing || isDisabled()) return;
        const trimmed = rawValue.trim();
        if (trimmed === "") return;
        const parsed = Number(trimmed);
        if (!Number.isFinite(parsed) || parsed < config.min || parsed > config.max) return;
        this.plugin.setNumber(mode, path, parsed);
      });
      const onBlur = () => {
        const rawValue = typeof text.inputEl.value === "string" ? text.inputEl.value.trim() : "";
        const parsed = Number(rawValue);
        if (rawValue === "" || !Number.isFinite(parsed) || parsed < config.min || parsed > config.max) {
          syncing = true;
          text.setValue(String(this.plugin.getNumber(mode, path)));
          syncing = false;
        }
      };
      if (typeof text.inputEl.addEventListener === "function") {
        text.inputEl.addEventListener("blur", onBlur);
        cleanup = () => {
          text.inputEl.removeEventListener?.("blur", onBlur);
        };
      }
    });
    if (config.unit !== "") {
      setting.controlEl.createSpan({ cls: "rl-settings-unit", text: config.unit === "ratio" ? this.t("unit.ratio") : config.unit });
    }
    setting.setDisabled(isDisabled());
    return { sync, cleanup };
  }
};
function setDestructiveButton(button) {
  if ((0, import_obsidian7.requireApiVersion)("1.13.0")) {
    return button.setDestructive().setCta();
  }
  button.buttonEl?.addClass("mod-warning");
  return button;
}
var ResetAllModal = class extends import_obsidian7.Modal {
  constructor(app, t, onConfirm) {
    super(app);
    this.t = t;
    this.onConfirm = onConfirm;
  }
  onOpen() {
    this.setTitle(this.t("resetAll.title"));
    this.setContent(this.t("resetAll.description"));
    new import_obsidian7.Setting(this.contentEl).addButton((button) => button.setButtonText(this.t("actions.cancel")).onClick(() => this.close())).addButton((button) => setDestructiveButton(button).setButtonText(this.t("actions.resetAll")).onClick(() => {
      this.close();
      this.onConfirm();
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/update-notes.ts
var import_obsidian8 = require("obsidian");

// RELEASE_NOTES.md
var RELEASE_NOTES_default = '# Refined Layout \u2014 Release Notes\n\n**English** | [\u7B80\u4F53\u4E2D\u6587](RELEASE_NOTES_zh-CN.md) | [\u7E41\u9AD4\u4E2D\u6587](RELEASE_NOTES_zh-TW.md) | [\u65E5\u672C\u8A9E](RELEASE_NOTES_ja.md)\n\n## 1.2.2\n\n#### Obsidian 1.16 compatibility and embedded content improvements\n\n- Added support for Obsidian 1.16\'s desktop `.webview-frame` / `<webview>` embed hosts and Reading view local images (`.image-embed`), restoring centering, width limits, aspect-ratio scaling, and corner radius for desktop video, music, podcast, and standalone web embeds.\n- Added support for Obsidian 1.16\'s `#invert` image fragment: automatic backdrops are skipped only in dark mode when an `invert(...)` filter is actually active on the rendered image, while uninverted external images and the fullscreen lightbox retain automatic backdrop protection. The per-image background modal now reflects `#invert` status accurately and no longer mislabels opaque cross-origin images as using CORS fallback.\n- Fixed an issue on Obsidian 1.16+ where local `app://` images triggered CORS fallback during Canvas pixel reads by decoding them asynchronously via `vault.readBinary` to restore accurate transparency detection.\n- Separated standalone images from inline images mixed with text or placed side by side on the same line so inline and side-by-side images are no longer centered or stretched. Added **Standalone layout for line-break images** under **Embedded content \u2192 Embed switches** (enabled by default; respects Obsidian\'s native inline flow when strict line breaks are enabled) and **Automatic backdrop for inline images** under **Transparent image background** (disabled by default).\n- Added corner radius support for standalone external images inside lists in Reading view (while keeping them left-aligned). Pure-image table cells across Editing and Reading views (in body, Callouts, and blockquotes) now inherit container corner radius and automatic transparent backdrops, while cells containing text remain inline.\n\n#### New layout controls and scope isolation\n\n- Added a **Blockquote embedded content** group under **Blockquote**, enabling independent Editing and Reading view controls for maximum width, corner radius, top/bottom spacing, and post-heading spacing for images and enabled embed cards inside blockquotes (indexed by native settings search).\n- Added a per-view **Remove content left indent** switch (disabled by default) under **Callout \u2192 Card padding** to reset left padding and margin on `.callout-content` without affecting card padding or vertical spacing.\n- Standardized embedded notes (`.markdown-embed` / `.markdown-embed-content`) to use Reading view layout rules in both Live Preview and Reading view, preventing outer Editing view, table, Callout, or blockquote rules from leaking in.\n- Expanded Dataview style isolation to cover block-level Dataview and DataviewJS queries (including custom `dataviewJsKeyword` code blocks and built-in table/list view containers), while keeping inline queries aligned with their surrounding paragraph.\n\n#### Settings import/export, image background manager, and mobile improvements\n\n- Unified settings import and export across desktop and mobile while separating per-image background records: **Export settings** opens a modal with one-click clipboard copy and exports layout parameters only by default (omitting local image paths and external URLs for safer sharing), with an **Include custom per-image backgrounds** toggle for full backups. **Import settings** opens a modal for pasting JSON while retaining **Import from JSON file**; layout-only imports preserve existing per-image backgrounds in the current vault while full backups replace them, with empty-input, UTF-8 BOM, override-object validation, and inline error messages.\n- Added the **Manage transparent image backgrounds** modal (accessible from the settings home page and **Embedded content \u2192 Transparent image background**) to inspect record counts, source breakdown, and estimated size, run an offline file integrity check for recorded local vault images to clean up missing records, and remove individual entries, clear by source, or clear all records without resetting layout settings.\n- Added support for responding to external `data.json` changes from multi-device sync, and improved settings persistence queueing and batched refreshes when vault images are renamed or deleted.\n- Added dynamic soft-keyboard avoidance and scroll restoration on mobile for the per-image background modal and settings import/export modals (no changes on desktop).\n- Fixed excessive vertical spacing between the description and action buttons in the **Manage settings** row on mobile and narrow viewports.\n\n#### Fixes and upgrade notes\n\n- Fixed an issue in Live Preview where Up/Down arrow navigation across block embeds (such as images and HTML embed cards) could skip following compressed blank lines, and switched top-level direct media vertical spacing in Editing view to `content-box` padding to eliminate CodeMirror 6 height-map drift.\n- Scoped Reading view table selectors to `.markdown-preview-view.markdown-rendered` so they no longer bleed into Live Preview tables, and changed table blank-line observation to incremental per-cell updates to improve editing performance in large tables. Fixed explicit widths on external images in Reading view and CSS selector issues where child combinators were nested inside `:is()` for Callouts and blockquotes.\n- **Tightened lower bounds in Editing view:** To match the direct-media height-map fix, vertical spacing for body images, blockquote embedded content, and heading-to-media gaps in Editing view no longer accept negative values (minimum is now `0`). Saved negative values for those individual fields fall back to their defaults on load.\n\n## 1.2.1\n\n#### Callout Mermaid diagram layout settings\n\n- Added a dedicated **Callout Mermaid diagrams** group under the Callout section, allowing Live Preview Mode and Reading view to independently configure **Portrait maximum width**, **Portrait aspect ratio threshold**, and **Landscape minimum width** for Mermaid diagrams inside Callouts (on Obsidian 1.15+, **Landscape minimum width** is automatically disabled just like the body setting).\n- Added **Inner top spacing** (preserving title bar spacing when the diagram is the first element), **Inner bottom spacing**, and **Last Mermaid diagram bottom spacing** (overriding inner bottom spacing when a Mermaid diagram is the last element in a Callout).\n- On upgrade from earlier versions, Callout Mermaid width and aspect ratio settings automatically inherit your saved body Mermaid values, while vertical margins and last-element bottom spacing use the new defaults.\n\n#### Fixes and improvements\n\n- Fixed an extra bottom margin on the last paragraph inside blockquotes in Reading view.\n- Isolated embedded media re-measurement scheduling across pop-out windows to prevent cross-window interference and improved cleanup on window close.\n- Improved TypeScript compatibility to align with Obsidian plugin review guidelines and simplified redundant CSS selectors without changing layout behavior.\n- Updated the English and Simplified Chinese READMEs with comparison screenshots, layout comparison docs, changelog links, and a contributing guide.\n\n#### Breaking changes\n\n- **Updated default layout values:** Adjusted default typography and spacing values across Live Preview Mode and Reading view (including heading top margins, list and blockquote spacing, Callout padding/margins and heading line height, body and Callout embedded content widths/margins, table font size and line height, and default Callout Mermaid portrait width and aspect ratio threshold). New installations and setting resets use the new defaults directly; upgrades preserve saved valid layout settings and use the new defaults to fill in missing or invalid fields.\n\n## 1.2.0\n\n#### Unified embedded content layout\n\n- Merged the former "Images" section into **Embedded content**, applying shared maximum width, corner radius, and top/bottom spacing to body images, embedded videos, music and audio cards, and other standalone embeds. Removed the image border width option.\n- Added the **Video, audio & local media** switch (enabled by default), supporting local video and audio (`![[video.mp4]]`, `![[audio.mp3]]`, `<video>`, `<audio controls>`), Obsidian external video embeds, and common video, music, and podcast platform `<iframe>` embeds (YouTube, Bilibili, Vimeo, Twitch, Niconico, Spotify, Apple Music, Apple Podcasts, SoundCloud, Bandcamp, NetEase Cloud Music, QQ Music, TIDAL, Deezer, Mixcloud, Audiomack, and more). Web video iframes scale proportionally (defaulting to 16:9); music and podcast cards preserve their native height while respecting platform width caps and inline corner radii; native `<audio controls>` bars keep their default browser styling.\n- Added the **Other standalone embeds** switch (disabled by default) to center and size other standalone web `<iframe>` embeds (maps, calendars, posts, web documents, etc.) with maximum width limits, corner radius, and vertical spacing, while leaving inline mixed content, multi-column layouts, hidden frames, and Obsidian note, PDF, and Canvas embeds untouched.\n- Added **Following media card spacing** under **After headings** for the main body, Callouts, and blockquotes.\n\n#### Transparent image background and per-image overrides\n\n- Added **Transparent image background** under **Embedded content** to detect transparent images (including embedded SVG files) and apply a subtle backdrop when foreground text or lines blend into the current theme background.\n- Supports separate configuration for **Dark mode background**, **Light mode background**, and **CORS-blocked external image fallback** (automatically skipping opaque formats such as JPG and BMP).\n- Supports per-image overrides via **Set image background** in the image context menu (with live preview and quick swatches) or `#no-bg` / `#light-bg` link tags, and syncs backdrops to the native fullscreen lightbox.\n- Automatically migrates or cleans up per-image overrides when vault files are renamed or deleted. **Reset settings** now also clears all custom per-image backgrounds while keeping your interface language choice.\n\n#### Callout inner layout and spacing improvements\n\n- Added dedicated **Nested card top margin** and **Nested card bottom margin** settings for Callouts nested inside another Callout.\n- Added **Horizontal rule top spacing** and **Horizontal rule bottom spacing** for dividers inside Callouts.\n- Expanded Callout images into **Callout embedded content** with shared width, corner radius, and top/bottom spacing controls for images and enabled embed cards, plus dedicated **Last embedded content bottom spacing** and **Last table bottom spacing** options.\n\n#### Settings navigation redesign and inline changelog notice\n\n- Reorganized the settings interface: the home page brings together language, settings management, changelog, and ten unified category entries. **Editing view** and **Reading view** switching now lives at the top of each category page and is shared across categories, paired with compact badges next to headings and horizontally scrollable group and H1\u2013H6 tab bars. Native settings search on Obsidian 1.13+ indexes both views and labels each result with its view.\n- Replaced the automatic update notes popup on install or update with an inline highlight on the **Changelog** row on the settings home page, which clears once you open the changelog.\n- Refined settings callout notice styling, tab indicator transitions, panel switching, and keyboard focus sync.\n\n#### Fixes and improvements\n\n- Improved pop-out window attachment and cleanup for layout variables, table blank lines, embedded media, Mermaid diagrams, transparent image backgrounds, and image context menus.\n- Fixed headings inside blockquotes in Live Preview Mode mistakenly triggering body heading-to-blockquote spacing, fixed Callout blank-line heading gap rules affecting unrelated blank lines and missing post-heading spacing for rendered elements in Live Preview Mode, and fixed missing post-heading spacing for code blocks, tables, images, and Callouts nested inside `blockquote` elements in Reading view.\n- Prevented the image background context menu item from appearing when the Embedded content / Images module is disabled in the active view, fixed status labels in the per-image background modal for pending loads and disabled detection or CORS fallback, improved fragment hint matching (`#no-bg` / `#light-bg`) in the lightbox, and avoided redundant pixel analysis when detection is not needed.\n- Unified numeric bounds validation on load and import, and scoped style refreshes so editing a setting avoids recomputing unrelated modules.\n\n#### Breaking changes and upgrade notes\n\n- **Removed image border width option:** The former image border width setting (`borderPx`) for body and Callout images\u2014along with internal `--rl-*-image-border-px` and `--rl-*-callout-image-border-px` CSS variables\u2014has been removed. Existing configuration files containing `borderPx` still load and import cleanly with that field ignored.\n- **New defaults active on upgrade:**\n  - **Video, audio & local media** is enabled by default for both views. If your Embedded content (formerly Images) module is on, image width, corner radius, and spacing also apply to supported media embeds. Turn off **Video, audio & local media** under **Embedded content** to keep styling limited to ordinary images.\n  - **Automatic transparent image backdrop** is enabled by default (Neutral light gray `#dcdfe4` for dark mode and CORS fallback; off for light mode). Disable it under **Embedded content \u2192 Transparent image background** if you prefer no automatic backdrop.\n- **New Callout spacing behavior:** Callout horizontal rules and Callout embedded content vertical margins now apply plugin defaults when the Callout module is enabled. Nested Callout margins and **Last table bottom spacing** automatically inherit your previously saved Callout outer margins and Callout table bottom spacing on upgrade.\n- **Stricter numeric bounds validation:** Invalid or out-of-range values in saved or manually edited configuration files now fall back individually to defaults (for example, editor-only padding and blank-line fields in Live Preview Mode no longer accept negative values).\n- **Compatibility:** Existing `schemaVersion` 1, 2, and 3 configurations migrate automatically. Configuration files exported from `1.2.0` include new fields that are ignored or unsupported by earlier versions (`1.0.4` and below). Requires Obsidian 1.12.7 or later; native settings search requires Obsidian 1.13 or later.\n\n## 1.0.4\n\n#### Obsidian 1.15 Mermaid compatibility\n\n- Added support for the new Mermaid rendering engine in Obsidian 1.15, preserving portrait diagram centering and maximum width controls while working with native responsive sizing, zoom, and pan.\n- On Obsidian 1.15 and later, "Landscape minimum width" is automatically disabled with an explanatory notice in settings, since Mermaid diagrams now natively resize, zoom, and pan. Earlier Obsidian versions retain this setting as before.\n- Changed the default "Portrait aspect ratio threshold" from `1` to `0.8`. Existing saved values are not overwritten.\n\n#### Other adjustments and fixes\n\n- Changed the default bottom spacing for H5 and H6 headings inside callouts in Reading view from `-4px` and `-2px` to `4px` and `2px`.\n- Fixed an extra divider line above the bottom button in the update notes dialog.\n\n## 1.0.3\n\n#### Added table layout settings\n\nYou can now adjust line height and paragraph spacing inside tables.\n\n#### UI updates\n\n- Updated the layout of the "Manage settings" buttons to be more compact.\n- You can now view the changelog at any time.\n- Updated the update notes dialog and added a "View full changelog" link.\n\n\n## 1.0.2\n\n#### Fixed list line height in Reading view\n\nRegular lists, nested lists, and task lists now follow the body line height setting. Lists inside callouts and blockquotes follow their respective inner body line height settings.\n\n#### Improved the update notes dialog\n\nRedesigned the update notes dialog and improved its text layout.\n\n## 1.0.1\n\n#### Fixed an issue where the cursor skipped some blank lines when moving up or down with the arrow keys.\n\nIn Live Preview Mode, Up/Down now stop at blank lines compressed by the plugin. Shift+Up/Down also extends selections across these lines.\n\n#### Other fixes\n\n- Fixed an issue that prevented settings from being imported.\n- Fixed missing confirmation and completion messages when resetting all settings.\n\n## 1.0.0\n\n#### Fixed an issue where the cursor skipped some blank lines when moving up or down with the arrow keys.\n\nIn Live Preview Mode, Up/Down now stop at blank lines compressed by the plugin. Shift+Up/Down also extends selections across these lines.\n\n## 0.2.0\n\n- **Native settings search:** On Obsidian 1.13 and later, search follows your selection of Live Preview Mode or Reading view and provides direct access to every heading level.\n- **Simpler settings navigation:** The home page brings together global controls, the view switcher, and category links. Each category opens its own detail page with native controls.\n- **Compatibility improvements:** Configuration import and export use native element helpers, and Mermaid diagram detection works more reliably across separate windows.\n\nExisting settings and configuration files remain compatible. The minimum supported Obsidian version is 1.12.7.\n\n## 0.1.0\n\nInitial release.\n\n- **Independent view settings:** Customize Live Preview Mode and Reading view separately, with module switches and layout values for each view. Changes apply immediately and save automatically.\n- **Typography and layout controls:** Adjust line height, spacing, and appearance for body text, lists, headings, callouts, blockquotes, images, tables, and code blocks. Set the gap after headings according to the content that follows.\n- **Mermaid diagram layout:** Control diagram width and centering, with horizontal scrolling for wide diagrams.\n- **Configuration management:** Reset individual sections or all layout settings, and import or export complete configurations as JSON files.\n- **Multilingual settings:** Choose English, Simplified Chinese, Traditional Chinese, or Japanese, or follow Obsidian\u2019s language.\n';

// RELEASE_NOTES_zh-CN.md
var RELEASE_NOTES_zh_CN_default = "# Refined Layout \u66F4\u65B0\u65E5\u5FD7\n\n[English](RELEASE_NOTES.md) | **\u7B80\u4F53\u4E2D\u6587** | [\u7E41\u9AD4\u4E2D\u6587](RELEASE_NOTES_zh-TW.md) | [\u65E5\u672C\u8A9E](RELEASE_NOTES_ja.md)\n\n## 1.2.2\n\n#### Obsidian 1.16 \u517C\u5BB9\u6027\u4E0E\u5D4C\u5165\u5F0F\u5185\u5BB9\u6539\u8FDB\n\n- \u9002\u914D Obsidian 1.16 \u684C\u9762\u7AEF\u4F7F\u7528 `.webview-frame` / `<webview>` \u6E32\u67D3\u7F51\u9875\u5D4C\u5165\u5361\u7247\u7684\u7ED3\u6784\uFF0C\u4EE5\u53CA\u9605\u8BFB\u6A21\u5F0F\u6B63\u6587\u672C\u5730\u56FE\u7247\uFF08`.image-embed`\uFF09\uFF0C\u6062\u590D\u684C\u9762\u7AEF\u89C6\u9891\u3001\u97F3\u4E50\u3001\u64AD\u5BA2\u53CA\u5176\u4ED6\u72EC\u7ACB\u7F51\u9875\u5D4C\u5165\u5361\u7247\u7684\u5C45\u4E2D\u3001\u5BBD\u5EA6\u9650\u5236\u3001\u7B49\u6BD4\u7F29\u653E\u4E0E\u5706\u89D2\u6392\u7248\u3002\n- \u652F\u6301 Obsidian 1.16 \u56FE\u7247 `#invert` \u6807\u8BB0\uFF1A\u4EC5\u5728\u6DF1\u8272\u6A21\u5F0F\u4E0B\u5F53\u524D\u6E32\u67D3\u56FE\u7247\u5B9E\u9645\u751F\u6548\u53CD\u8272\u6EE4\u955C\u65F6\u8DF3\u8FC7\u81EA\u52A8\u57AB\u5E95\uFF1B\u672A\u5B9E\u9645\u53CD\u8272\u7684\u5916\u94FE\u56FE\u7247\u6216\u5168\u5C4F\u770B\u56FE\u5F39\u7A97\uFF08Lightbox\uFF09\u4ECD\u4FDD\u7559\u81EA\u52A8\u57AB\u5E95\u4FDD\u62A4\uFF0C\u5355\u56FE\u80CC\u666F\u5F39\u7A97\u540C\u6B65\u5982\u5B9E\u663E\u793A\u72B6\u6001\uFF08\u5E76\u4FEE\u590D\u8DE8\u57DF\u4E0D\u900F\u660E\u56FE\u7247\u8BEF\u663E\u793A\u56DE\u9000\u72B6\u6001\u7684\u95EE\u9898\uFF09\u3002\n- \u4FEE\u590D Obsidian 1.16 \u53CA\u4EE5\u4E0A\u7248\u672C\u4E2D\u672C\u5730 `app://` \u56FE\u7247\u5728 Canvas \u8BFB\u53D6\u50CF\u7D20\u65F6\u53D7\u8DE8\u6E90\u9650\u5236\u8BEF\u8D70 CORS \u56DE\u9000\u7684\u95EE\u9898\uFF0C\u6539\u7531 `vault.readBinary` \u5F02\u6B65\u89E3\u7801\u6062\u590D\u771F\u5B9E\u900F\u660E\u50CF\u7D20\u68C0\u6D4B\u3002\n- \u533A\u5206\u72EC\u7ACB\u56FE\u7247\u4E0E\u884C\u5185\u6DF7\u6392\u3001\u540C\u884C\u5E76\u6392\u7684\u56FE\u7247\uFF0C\u4E0D\u518D\u5C06\u884C\u5185\u6216\u5E76\u6392\u56FE\u7247\u5F3A\u884C\u5C45\u4E2D\u6216\u62C9\u5BBD\uFF1B\u5728\u300C\u5D4C\u5165\u5F0F\u5185\u5BB9 \u2192 \u5D4C\u5165\u7C7B\u578B\u5F00\u5173\u300D\u65B0\u589E\u300C\u6362\u884C\u540E\u72EC\u7ACB\u56FE\u7247\u6392\u7248\u300D\u5F00\u5173\uFF08\u9ED8\u8BA4\u5F00\u542F\uFF0C\u5F00\u542F\u4E25\u683C\u6362\u884C\u65F6\u5C0A\u91CD Obsidian \u539F\u751F\u884C\u5185\u6392\u7248\uFF09\uFF0C\u5728\u300C\u900F\u660E\u56FE\u7247\u80CC\u666F\u300D\u65B0\u589E\u300C\u884C\u5185\u56FE\u7247\u81EA\u52A8\u57AB\u5E95\u300D\u5F00\u5173\uFF08\u9ED8\u8BA4\u5173\u95ED\uFF09\u3002\n- \u8865\u9F50\u5217\u8868\u72EC\u7ACB\u56FE\u7247\u5728\u9605\u8BFB\u6A21\u5F0F\u4E0B\u7684\u5728\u7EBF\u56FE\u5706\u89D2\uFF08\u4FDD\u6301\u5DE6\u5BF9\u9F50\uFF09\uFF1B\u7EAF\u56FE\u7247\u8868\u683C\u5355\u5143\u683C\uFF08\u8986\u76D6\u7F16\u8F91\u4E0E\u9605\u8BFB\u6A21\u5F0F\u7684\u6B63\u6587\u3001Callout \u548C\u5F15\u7528\u5757\uFF09\u7EE7\u627F\u5BB9\u5668\u5706\u89D2\u5E76\u81EA\u52A8\u53C2\u4E0E\u900F\u660E\u56FE\u57AB\u5E95\uFF0C\u542B\u6587\u5B57\u7684\u5355\u5143\u683C\u4FDD\u6301\u884C\u5185\u6392\u7248\u3002\n\n#### \u65B0\u589E\u6392\u7248\u9009\u9879\u4E0E\u6837\u5F0F\u9694\u79BB\n\n- \u5728\u300C\u5F15\u7528\u5757\u300D\u5206\u7C7B\u65B0\u589E\u300C\u5F15\u7528\u5757\u5185\u90E8\u5D4C\u5165\u5F0F\u5185\u5BB9\u300D\u5206\u7EC4\uFF0C\u652F\u6301\u5728\u7F16\u8F91\u6A21\u5F0F\u548C\u9605\u8BFB\u6A21\u5F0F\u4E0B\u5206\u522B\u8C03\u6574\u5F15\u7528\u5757\u5185\u56FE\u7247\u4E0E\u5DF2\u542F\u7528\u5D4C\u5165\u5361\u7247\u7684\u6700\u5927\u5BBD\u5EA6\u3001\u5706\u89D2\u3001\u4E0A\u4E0B\u95F4\u8DDD\u53CA\u6807\u9898\u540E\u8854\u63A5\u95F4\u8DDD\uFF08\u652F\u6301\u539F\u751F\u8BBE\u7F6E\u641C\u7D22\uFF09\u3002\n- \u5728\u300CCallout \u2192 \u5361\u7247\u5185\u8FB9\u8DDD\u300D\u65B0\u589E\u300C\u5F3A\u5236\u6D88\u9664\u5185\u5BB9\u533A\u5DE6\u4FA7\u7F29\u8FDB\u300D\u5F00\u5173\uFF08\u6309\u6A21\u5F0F\u72EC\u7ACB\u63A7\u5236\uFF0C\u9ED8\u8BA4\u5173\u95ED\uFF09\uFF0C\u4EC5\u6E05\u96F6 `.callout-content` \u5DE6\u4FA7\u5185\u5916\u8FB9\u8DDD\uFF0C\u4E0D\u5F71\u54CD\u5361\u7247\u672C\u8EAB\u7684\u5185\u8FB9\u8DDD\u548C\u4E0A\u4E0B\u95F4\u8DDD\u3002\n- \u7EDF\u4E00\u5D4C\u5165\u7B14\u8BB0\uFF08`.markdown-embed` / `.markdown-embed-content`\uFF09\u5728\u5B9E\u65F6\u9884\u89C8\u4E0E\u9605\u8BFB\u6A21\u5F0F\u4E0B\u7684\u6392\u7248\u89C4\u5219\uFF0C\u5747\u6309\u9605\u8BFB\u6A21\u5F0F\u6837\u5F0F\u6E32\u67D3\uFF0C\u4E0D\u53D7\u5916\u5C42\u7F16\u8F91\u6A21\u5F0F\u3001\u8868\u683C\u3001Callout \u6216\u5F15\u7528\u5757\u89C4\u5219\u5E72\u6270\u3002\n- \u6269\u5C55 Dataview \u6837\u5F0F\u9694\u79BB\u8303\u56F4\uFF1A\u5757\u7EA7 Dataview / DataviewJS \u67E5\u8BE2\uFF08\u5305\u62EC\u81EA\u5B9A\u4E49 `dataviewJsKeyword` \u4EE3\u7801\u5757\u53CA\u5185\u7F6E\u8868\u683C\u3001\u5217\u8868\u89C6\u56FE\u5BB9\u5668\uFF09\u4E0D\u518D\u53D7\u63D2\u4EF6\u6392\u7248\u89C4\u5219\u5E72\u6270\uFF0C\u884C\u5185\u67E5\u8BE2\u4ECD\u968F\u6240\u5728\u6BB5\u843D\u6B63\u5E38\u6392\u7248\u3002\n\n#### \u914D\u7F6E\u5BFC\u5165\u5BFC\u51FA\u3001\u5355\u56FE\u80CC\u666F\u7BA1\u7406\u4E0E\u79FB\u52A8\u7AEF\u4F18\u5316\n\n- \u5168\u5E73\u53F0\u7EDF\u4E00\u914D\u7F6E\u5BFC\u5165\u4E0E\u5BFC\u51FA\u4EA4\u4E92\uFF0C\u5E76\u9694\u79BB\u5355\u56FE\u80CC\u666F\u9690\u79C1\u6570\u636E\uFF1A\u300C\u5BFC\u51FA\u914D\u7F6E\u300D\u6539\u4E3A\u5728\u5F39\u7A97\u4E2D\u5C55\u793A JSON \u6587\u672C\u5E76\u652F\u6301\u4E00\u952E\u590D\u5236\u5230\u526A\u8D34\u677F\uFF0C\u9ED8\u8BA4\u4EC5\u5BFC\u51FA\u6392\u7248\u53C2\u6570\uFF08\u4E0D\u542B\u672C\u5730\u56FE\u7247\u8DEF\u5F84\u4E0E\u5916\u94FE\u5730\u5740\uFF09\uFF0C\u52FE\u9009\u300C\u5305\u542B\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\u300D\u5373\u53EF\u5BFC\u51FA\u5B8C\u6574\u5907\u4EFD\uFF1B\u300C\u5BFC\u5165\u914D\u7F6E\u300D\u6539\u4E3A\u5728\u5F39\u7A97\u4E2D\u7C98\u8D34 JSON \u5BFC\u5165\u5E76\u4FDD\u7559\u300C\u4ECE JSON \u6587\u4EF6\u5BFC\u5165\u300D\u5165\u53E3\uFF0C\u5BFC\u5165\u7EAF\u6392\u7248\u914D\u7F6E\u65F6\u4FDD\u7559\u5F53\u524D\u5E93\u5DF2\u6709\u7684\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\uFF0C\u5BFC\u5165\u5B8C\u6574\u5907\u4EFD\u65F6\u4E00\u5E76\u66FF\u6362\uFF0C\u5E76\u8865\u5145\u7A7A\u8F93\u5165\u3001UTF-8 BOM\u3001\u5355\u56FE\u80CC\u666F\u5B57\u6BB5\u6821\u9A8C\u4E0E\u5185\u8054\u9519\u8BEF\u63D0\u793A\u3002\n- \u65B0\u589E\u300C\u900F\u660E\u56FE\u7247\u80CC\u666F\u7BA1\u7406\u300D\u5F39\u7A97\uFF08\u53EF\u4ECE\u8BBE\u7F6E\u9996\u9875\u6216\u300C\u5D4C\u5165\u5F0F\u5185\u5BB9 \u2192 \u900F\u660E\u56FE\u7247\u80CC\u666F\u300D\u8FDB\u5165\uFF09\uFF1A\u652F\u6301\u67E5\u770B\u5DF2\u4FDD\u5B58\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\u7684\u6570\u91CF\u3001\u6765\u6E90\u5206\u7C7B\u4E0E\u4F30\u7B97\u4F53\u79EF\uFF0C\u6309\u9700\u79BB\u7EBF\u68C0\u67E5\u672C\u673A\u5E93\u5185\u56FE\u7247\u6587\u4EF6\u7684\u5B8C\u6574\u6027\u5E76\u6E05\u7406\u5931\u6548\u8BB0\u5F55\uFF0C\u4EE5\u53CA\u5355\u6761\u79FB\u9664\u3001\u6309\u6765\u6E90\u6E05\u7A7A\u6216\u6E05\u7A7A\u5168\u90E8\u8BB0\u5F55\uFF08\u4E0D\u5F71\u54CD\u6392\u7248\u53C2\u6570\u4E0E\u754C\u9762\u8BED\u8A00\uFF09\u3002\n- \u652F\u6301\u54CD\u5E94\u591A\u8BBE\u5907\u540C\u6B65\u5F15\u8D77\u7684\u5916\u90E8 `data.json` \u53D8\u66F4\uFF0C\u5E76\u4F18\u5316\u914D\u7F6E\u6301\u4E45\u5316\u961F\u5217\u53CA\u5E93\u5185\u56FE\u7247\u91CD\u547D\u540D\uFF0F\u5220\u9664\u65F6\u7684\u6279\u91CF\u5237\u65B0\u903B\u8F91\u3002\n- \u4E3A\u79FB\u52A8\u7AEF\u5355\u56FE\u80CC\u666F\u5F39\u7A97\u4E0E\u914D\u7F6E\u5BFC\u5165\uFF0F\u5BFC\u51FA\u5F39\u7A97\u589E\u52A0\u8F6F\u952E\u76D8\u52A8\u6001\u907F\u8BA9\u4E0E\u6EDA\u52A8\u6062\u590D\u673A\u5236\uFF08\u4E0D\u5F71\u54CD\u684C\u9762\u7AEF\uFF09\u3002\n- \u4FEE\u590D\u79FB\u52A8\u7AEF\u53CA\u7A84\u5C4F\u73AF\u5883\u4E0B\uFF0C\u8BBE\u7F6E\u9875\u300C\u914D\u7F6E\u7BA1\u7406\u300D\u8BF4\u660E\u533A\u4E0E\u64CD\u4F5C\u6309\u94AE\u4E4B\u95F4\u7A7A\u767D\u8FC7\u5927\u7684\u95EE\u9898\uFF0C\u5E76\u7EDF\u4E00\u7B80\u4F53\u4E2D\u6587\u754C\u9762\u76F4\u89D2\u5F15\u53F7\u98CE\u683C\u3002\n\n#### \u95EE\u9898\u4FEE\u590D\u4E0E\u5347\u7EA7\u8BF4\u660E\n\n- \u4FEE\u590D\u5B9E\u65F6\u9884\u89C8\u4E2D\u4E0A\u4E0B\u65B9\u5411\u952E\u7ECF\u8FC7\u56FE\u7247\u3001HTML \u5D4C\u5165\u5361\u7247\u7B49\u5757\u7EA7\u5D4C\u5165\u5185\u5BB9\u65F6\u5BB9\u6613\u8DF3\u8FC7\u7D27\u968F\u5176\u540E\u538B\u7F29\u7A7A\u884C\u7684\u95EE\u9898\uFF0C\u5E76\u5C06\u7F16\u8F91\u6A21\u5F0F\u4E0B\u9876\u5C42\u76F4\u63A5\u5A92\u4F53\u7684\u7EB5\u5411\u95F4\u8DDD\u6539\u4E3A `content-box` \u5185\u8FB9\u8DDD\uFF0C\u6D88\u9664 CodeMirror 6 \u9AD8\u5EA6\u8868\u6F02\u79FB\u3002\n- \u6536\u7D27\u9605\u8BFB\u6A21\u5F0F\u8868\u683C\u9009\u62E9\u5668\u4F5C\u7528\u57DF\u4EE5\u9632\u4E32\u5165\u5B9E\u65F6\u9884\u89C8\u8868\u683C\uFF0C\u5E76\u5C06\u8868\u683C\u7A7A\u884C\u76D1\u542C\u6539\u4E3A\u5355\u5143\u683C\u7EA7\u589E\u91CF\u66F4\u65B0\u4EE5\u4F18\u5316\u8D85\u5927\u8868\u683C\u5C40\u90E8\u7F16\u8F91\u6027\u80FD\uFF1B\u4FEE\u590D\u9605\u8BFB\u6A21\u5F0F\u5916\u94FE\u56FE\u7247\u663E\u5F0F\u5BBD\u5EA6\u5931\u6548\uFF0C\u4EE5\u53CA Callout \u4E0E\u5F15\u7528\u5757\u9009\u62E9\u5668\u4E2D\u5B50\u4EE3\u7EC4\u5408\u7B26\u5D4C\u5957\u5728 `:is()` \u5185\u5BFC\u81F4\u7684\u6837\u5F0F\u5931\u6548\u3002\n- **\u7F16\u8F91\u6A21\u5F0F\u6570\u503C\u4E0B\u9650\u8C03\u6574\uFF1A** \u4E3A\u914D\u5408\u76F4\u63A5\u5A92\u4F53\u9AD8\u5EA6\u8868\u4FEE\u6B63\uFF0C\u7F16\u8F91\u6A21\u5F0F\u4E0B\u7684\u6B63\u6587\u56FE\u7247\u4E0A\u4E0B\u95F4\u8DDD\u3001\u5F15\u7528\u5757\u5185\u5D4C\u5165\u4E0A\u4E0B\u95F4\u8DDD\u53CA\u6B63\u6587\u6807\u9898\u7D27\u90BB\u5A92\u4F53\u5361\u7247\u95F4\u8DDD\u4E0D\u518D\u63A5\u53D7\u8D1F\u503C\uFF08\u4E0B\u9650\u6536\u7D27\u4E3A `0`\uFF09\uFF1B\u82E5\u5DF2\u6709\u914D\u7F6E\u4E2D\u4E0A\u8FF0\u5355\u9879\u4FDD\u5B58\u4E3A\u8D1F\u503C\uFF0C\u52A0\u8F7D\u65F6\u4F1A\u81EA\u52A8\u6309\u5355\u9879\u56DE\u9000\u4E3A\u9ED8\u8BA4\u503C\u3002\n\n## 1.2.1\n\n#### \u65B0\u589E Callout \u5185\u90E8 Mermaid \u56FE\u8868\u6392\u7248\u8BBE\u7F6E\n\n- \u5728 Callout \u5206\u533A\u65B0\u589E\u72EC\u7ACB\u7684\u300CCallout \u5185\u90E8 Mermaid \u56FE\u8868\u300D\u5206\u7EC4\uFF0C\u652F\u6301\u5728\u7F16\u8F91\u6A21\u5F0F\u548C\u9605\u8BFB\u6A21\u5F0F\u4E0B\u5206\u522B\u8C03\u6574 Callout \u5185 Mermaid \u56FE\u8868\u7684\u300C\u7EB5\u5411\u56FE\u6700\u5927\u5BBD\u5EA6\u300D\u3001\u300C\u7EB5\u5411\u5224\u5B9A\u5BBD\u9AD8\u6BD4\u300D\u548C\u300C\u6A2A\u5411\u56FE\u6700\u5C0F\u5BBD\u5EA6\u300D\uFF08Obsidian 1.15 \u53CA\u4EE5\u4E0A\u7248\u672C\u4E2D\u300C\u6A2A\u5411\u56FE\u6700\u5C0F\u5BBD\u5EA6\u300D\u4E0E\u6B63\u6587\u4E00\u81F4\uFF0C\u4F1A\u81EA\u52A8\u505C\u7528\uFF09\u3002\n- \u65B0\u589E\u300C\u5185\u90E8\u4E0A\u95F4\u8DDD\u300D\uFF08\u4F5C\u4E3A Callout \u9996\u4E2A\u5143\u7D20\u65F6\u4FDD\u7559\u6807\u9898\u680F\u8854\u63A5\uFF09\u3001\u300C\u5185\u90E8\u4E0B\u95F4\u8DDD\u300D\u548C\u300C\u672B\u5C3E Mermaid \u56FE\u8868\u4E0B\u95F4\u8DDD\u300D\uFF08\u5F53 Mermaid \u56FE\u8868\u4F4D\u4E8E Callout \u672B\u5C3E\u65F6\u8986\u76D6\u5185\u90E8\u4E0B\u95F4\u8DDD\uFF09\u3002\n- \u4ECE\u65E7\u7248\u672C\u5347\u7EA7\u65F6\uFF0CCallout \u5185\u90E8 Mermaid \u56FE\u8868\u7684\u5BBD\u5EA6\u4E0E\u5BBD\u9AD8\u6BD4\u8BBE\u7F6E\u4F1A\u81EA\u52A8\u7EE7\u627F\u5F53\u524D\u914D\u7F6E\u4E2D\u7684\u6B63\u6587 Mermaid \u53C2\u6570\uFF0C\u4E0A\u4E0B\u95F4\u8DDD\u4E0E\u672B\u5C3E\u4E0B\u95F4\u8DDD\u6309\u9ED8\u8BA4\u503C\u751F\u6548\u3002\n\n#### \u4FEE\u590D\u4E0E\u6539\u8FDB\n\n- \u4FEE\u590D\u9605\u8BFB\u6A21\u5F0F\u4E0B\u5F15\u7528\u5757\u5185\u6700\u540E\u4E00\u4E2A\u6BB5\u843D\u591A\u51FA\u4E0B\u8FB9\u8DDD\u7684\u95EE\u9898\u3002\n- \u9694\u79BB\u72EC\u7ACB\u5F39\u51FA\u7A97\u53E3\uFF08Pop-out Window\uFF09\u4E0B\u5D4C\u5165\u5F0F\u5A92\u4F53\u7684\u91CD\u6D4B\u8C03\u5EA6\uFF0C\u907F\u514D\u591A\u7A97\u53E3\u95F4\u4E92\u76F8\u5F71\u54CD\uFF0C\u5E76\u5B8C\u5584\u7A97\u53E3\u5173\u95ED\u65F6\u7684\u6E05\u7406\u3002\n- \u6309 Obsidian \u63D2\u4EF6\u89C4\u8303\u6539\u8FDB TypeScript \u517C\u5BB9\u6027\u5E76\u7CBE\u7B80\u5197\u4F59 CSS \u9009\u62E9\u5668\uFF0C\u4FDD\u6301\u539F\u6709\u6392\u7248\u6548\u679C\u4E0D\u53D8\u3002\n- \u66F4\u65B0\u4E2D\u82F1\u6587 README\uFF0C\u8865\u5145\u6392\u7248\u6548\u679C\u5BF9\u6BD4\u56FE\u3001\u5BF9\u7167\u6587\u6863\u3001\u66F4\u65B0\u65E5\u5FD7\u5165\u53E3\u94FE\u63A5\u4EE5\u53CA\u8D21\u732E\u6307\u5357\u3002\n\n#### \u7834\u574F\u6027\u66F4\u65B0\n\n- **\u9ED8\u8BA4\u6392\u7248\u53C2\u6570\u53D8\u66F4\uFF1A** \u8C03\u6574\u4E86\u7F16\u8F91\u6A21\u5F0F\u4E0E\u9605\u8BFB\u6A21\u5F0F\u4E0B\u7684\u591A\u9879\u9ED8\u8BA4\u6392\u7248\u53C2\u6570\uFF08\u6D89\u53CA\u6807\u9898\u4E0A\u95F4\u8DDD\u3001\u5217\u8868\u4E0E\u5F15\u7528\u5757\u95F4\u8DDD\u3001Callout \u5185\u5916\u8FB9\u8DDD\u4E0E\u6807\u9898\u884C\u9AD8\u3001\u6B63\u6587\u4E0E Callout \u5D4C\u5165\u5F0F\u5185\u5BB9\u5C3A\u5BF8\u4E0E\u7559\u767D\u3001\u8868\u683C\u5B57\u53F7\u4E0E\u884C\u9AD8\uFF0C\u4EE5\u53CA Callout \u5185\u90E8 Mermaid \u56FE\u8868\u7684\u9ED8\u8BA4\u7EB5\u5411\u5BBD\u5EA6\u4E0E\u5224\u5B9A\u5BBD\u9AD8\u6BD4\uFF09\u3002\u65B0\u5B89\u88C5\u6216\u6267\u884C\u91CD\u7F6E\u914D\u7F6E\u65F6\u5C06\u76F4\u63A5\u91C7\u7528\u65B0\u7684\u9ED8\u8BA4\u503C\uFF1B\u5347\u7EA7\u65F6\u4F1A\u4FDD\u7559\u5DF2\u4FDD\u5B58\u7684\u6709\u6548\u6392\u7248\u53C2\u6570\uFF0C\u5E76\u4F7F\u7528\u65B0\u9ED8\u8BA4\u503C\u8865\u9F50\u7F3A\u5931\u6216\u65E0\u6548\u7684\u8BBE\u7F6E\u9879\u3002\n\n## 1.2.0\n\n#### \u7EDF\u4E00\u5D4C\u5165\u5F0F\u5185\u5BB9\u6392\u7248\n\n- \u5C06\u539F\u5148\u7684\u300C\u56FE\u7247\u300D\u5206\u533A\u6574\u5408\u4E3A\u300C\u5D4C\u5165\u5F0F\u5185\u5BB9\u300D\uFF0C\u6B63\u6587\u56FE\u7247\u3001\u5D4C\u5165\u5F0F\u89C6\u9891\u3001\u97F3\u4E50\u4E0E\u97F3\u9891\u5361\u7247\u4EE5\u53CA\u5176\u4ED6\u72EC\u7ACB\u5D4C\u5165\u5361\u7247\u5171\u7528\u7EDF\u4E00\u7684\u6700\u5927\u5BBD\u5EA6\u3001\u5706\u89D2\u548C\u4E0A\u4E0B\u95F4\u8DDD\u8BBE\u7F6E\uFF0C\u540C\u65F6\u79FB\u9664\u56FE\u7247\u8FB9\u6846\u5BBD\u5EA6\u9009\u9879\u3002\n- \u65B0\u589E\u300C\u97F3\u89C6\u9891\u4E0E\u672C\u5730\u5A92\u4F53\u6392\u7248\u300D\u5F00\u5173\uFF08\u9ED8\u8BA4\u5F00\u542F\uFF09\uFF0C\u652F\u6301\u672C\u5730\u97F3\u89C6\u9891\uFF08`![[video.mp4]]`\u3001`![[audio.mp3]]`\u3001`<video>`\u3001`<audio controls>`\uFF09\u3001Obsidian \u5916\u94FE\u89C6\u9891\uFF0C\u4EE5\u53CA\u5E38\u89C1\u89C6\u9891\u3001\u97F3\u4E50\u4E0E\u64AD\u5BA2\u5E73\u53F0 `<iframe>`\uFF08\u5982 YouTube\u3001Bilibili\u3001Vimeo\u3001Twitch\u3001Niconico\u3001Spotify\u3001Apple Music\u3001Apple Podcasts\u3001SoundCloud\u3001Bandcamp\u3001\u7F51\u6613\u4E91\u97F3\u4E50\u3001QQ \u97F3\u4E50\u3001TIDAL\u3001Deezer\u3001Mixcloud\u3001Audiomack \u7B49\uFF09\u3002\u7F51\u9875\u89C6\u9891\u6309\u5BBD\u9AD8\u6BD4\u81EA\u9002\u5E94\u9AD8\u5EA6\uFF08\u9ED8\u8BA4 16:9\uFF09\uFF1B\u97F3\u4E50\u4E0E\u64AD\u5BA2\u5361\u7247\u4FDD\u7559\u539F\u6709\u9AD8\u5EA6\u5E76\u5C0A\u91CD\u5E73\u53F0\u5BBD\u5EA6\u4E0A\u9650\u4E0E\u5185\u8054\u5706\u89D2\uFF1B\u539F\u751F\u97F3\u9891\u64AD\u653E\u6761\u4FDD\u6301\u6D4F\u89C8\u5668\u9ED8\u8BA4\u5916\u89C2\u3002\n- \u65B0\u589E\u300C\u5176\u4ED6\u72EC\u7ACB\u5D4C\u5165\u5361\u7247\u6392\u7248\u300D\u5F00\u5173\uFF08\u9ED8\u8BA4\u5173\u95ED\uFF09\uFF0C\u5BF9\u72EC\u5360\u4E00\u884C\u7684\u5176\u4ED6\u7F51\u9875 `<iframe>`\uFF08\u5982\u5730\u56FE\u3001\u65E5\u5386\u3001\u63A8\u6587\u3001\u7F51\u9875\u6587\u6863\u7B49\uFF09\u5E94\u7528\u6C34\u5E73\u5C45\u4E2D\u3001\u6700\u5927\u5BBD\u5EA6\u4E0A\u9650\u3001\u5706\u89D2\u4E0E\u4E0A\u4E0B\u7559\u767D\uFF0C\u8DF3\u8FC7\u884C\u5185\u6DF7\u6392\u3001\u591A\u680F\u5E76\u6392\u3001\u9690\u85CF\u6846\u67B6\u53CA Obsidian \u539F\u751F\u7B14\u8BB0\u3001PDF \u548C\u767D\u677F\u5185\u5D4C\u3002\n- \u300C\u6807\u9898\u540E\u9996\u5143\u7D20\u300D\u65B0\u589E\u300C\u7D27\u90BB\u5A92\u4F53\u5361\u7247\u95F4\u8DDD\u300D\uFF0C\u6B63\u6587\u3001Callout \u548C\u5F15\u7528\u5757\u5185\u5747\u53EF\u5355\u72EC\u8C03\u6574\u3002\n\n#### \u900F\u660E\u5E95\u56FE\u7247\u80CC\u666F\u4E0E\u5355\u56FE\u81EA\u5B9A\u4E49\n\n- \u5728\u300C\u5D4C\u5165\u5F0F\u5185\u5BB9\u300D\u5206\u533A\u65B0\u589E\u300C\u900F\u660E\u56FE\u7247\u80CC\u666F\u300D\u529F\u80FD\uFF0C\u81EA\u52A8\u68C0\u6D4B\u5305\u542B SVG \u5728\u5185\u7684\u900F\u660E\u5E95\u56FE\u7247\uFF0C\u5728\u524D\u666F\u6587\u5B57\u6216\u7EBF\u6761\u4E0E\u5F53\u524D\u4E3B\u9898\u80CC\u666F\u63A5\u8FD1\u65F6\u6309\u9700\u8865\u5145\u67D4\u548C\u5E95\u8272\u3002\n- \u652F\u6301\u5206\u522B\u914D\u7F6E\u6DF1\u8272\u6A21\u5F0F\u3001\u6D45\u8272\u6A21\u5F0F\u4EE5\u53CA\u8DE8\u57DF\u5916\u94FE\u56FE\u7247\uFF08CORS\uFF09\u65E0\u6CD5\u8BFB\u53D6\u50CF\u7D20\u65F6\u7684\u56DE\u9000\u80CC\u666F\u8272\uFF08\u81EA\u52A8\u8DF3\u8FC7 JPG\u3001BMP \u7B49\u4E0D\u900F\u660E\u683C\u5F0F\uFF09\u3002\n- \u652F\u6301\u901A\u8FC7\u56FE\u7247\u53F3\u952E\u83DC\u5355\u4E2D\u7684\u300C\u5355\u72EC\u6307\u5B9A\u80CC\u666F\u8272\u300D\uFF08\u542B\u5B9E\u65F6\u9884\u89C8\u4E0E\u5E38\u7528\u8272\u677F\uFF09\uFF0C\u6216\u94FE\u63A5\u672B\u5C3E\u7684 `#no-bg` / `#light-bg` \u6807\u8BB0\u63A7\u5236\u5355\u56FE\u80CC\u666F\uFF0C\u5E76\u540C\u6B65\u5E94\u7528\u5230\u539F\u751F\u5168\u5C4F\u770B\u56FE\u5F39\u7A97\uFF08Lightbox\uFF09\u3002\n- \u4ED3\u5E93\u5185\u56FE\u7247\u91CD\u547D\u540D\u6216\u5220\u9664\u65F6\u4F1A\u81EA\u52A8\u540C\u6B65\u6216\u6E05\u7406\u5BF9\u5E94\u7684\u5355\u56FE\u8986\u76D6\u8BB0\u5F55\uFF1B\u6267\u884C\u300C\u91CD\u7F6E\u914D\u7F6E\u300D\u65F6\u4F1A\u4E00\u5E76\u6E05\u7A7A\u6240\u6709\u5355\u56FE\u81EA\u5B9A\u4E49\u80CC\u666F\uFF0C\u540C\u65F6\u4FDD\u7559\u754C\u9762\u8BED\u8A00\u9009\u62E9\u3002\n\n#### Callout \u5185\u90E8\u6392\u7248\u4E0E\u95F4\u8DDD\u5B8C\u5584\n\n- \u65B0\u589E\u5D4C\u5957 Callout \u7684\u72EC\u7ACB\u300C\u5D4C\u5957\u5361\u7247\u4E0A\u5916\u8FB9\u8DDD\u300D\u4E0E\u300C\u5D4C\u5957\u5361\u7247\u4E0B\u5916\u8FB9\u8DDD\u300D\u3002\n- \u65B0\u589E Callout \u5185\u90E8\u5206\u9694\u7EBF\u7684\u300C\u5206\u9694\u7EBF\u4E0A\u95F4\u8DDD\u300D\u4E0E\u300C\u5206\u9694\u7EBF\u4E0B\u95F4\u8DDD\u300D\u3002\n- \u5C06 Callout \u5185\u90E8\u56FE\u7247\u6269\u5C55\u4E3A\u300CCallout \u5185\u90E8\u5D4C\u5165\u5F0F\u5185\u5BB9\u300D\uFF0C\u7EDF\u4E00\u63A7\u5236\u5185\u90E8\u56FE\u7247\u4E0E\u5DF2\u542F\u7528\u5D4C\u5165\u5361\u7247\u7684\u6700\u5927\u5BBD\u5EA6\u3001\u5706\u89D2\u548C\u4E0A\u4E0B\u95F4\u8DDD\uFF0C\u5E76\u65B0\u589E\u300C\u672B\u5C3E\u5D4C\u5165\u5F0F\u5185\u5BB9\u4E0B\u95F4\u8DDD\u300D\u4E0E\u300C\u672B\u5C3E\u8868\u683C\u4E0B\u95F4\u8DDD\u300D\u3002\n\n#### \u8BBE\u7F6E\u9875\u91CD\u6784\u4E0E\u66F4\u65B0\u65E5\u5FD7\u63D0\u793A\u8C03\u6574\n\n- \u91CD\u6784\u8BBE\u7F6E\u9875\u5BFC\u822A\uFF1A\u9996\u9875\u96C6\u4E2D\u5C55\u793A\u754C\u9762\u8BED\u8A00\u3001\u914D\u7F6E\u7BA1\u7406\u3001\u66F4\u65B0\u65E5\u5FD7\u548C\u5341\u4E2A\u7EDF\u4E00\u5206\u7C7B\u5165\u53E3\uFF1B\u300C\u7F16\u8F91\u6A21\u5F0F\u300D\u4E0E\u300C\u9605\u8BFB\u6A21\u5F0F\u300D\u5207\u6362\u79FB\u81F3\u5404\u5206\u7C7B\u8BE6\u60C5\u9875\u9876\u90E8\u5E76\u5728\u5206\u7C7B\u95F4\u5171\u4EAB\uFF0C\u8BE6\u60C5\u9875\u91C7\u7528\u6807\u9898\u53F3\u4FA7\u7D27\u51D1\u5FBD\u7AE0\u4E0E\u53EF\u6A2A\u5411\u6EDA\u52A8\u7684\u5206\u7EC4\uFF0FH1\u2013H6 \u6807\u7B7E\u680F\uFF1BObsidian 1.13 \u53CA\u4EE5\u4E0A\u7248\u672C\u7684\u539F\u751F\u8BBE\u7F6E\u641C\u7D22\u540C\u65F6\u8986\u76D6\u4E24\u79CD\u6A21\u5F0F\u5E76\u6807\u660E\u6240\u5C5E\u6A21\u5F0F\u3002\n- \u53D6\u6D88\u63D2\u4EF6\u66F4\u65B0\u6216\u9996\u6B21\u5B89\u88C5\u65F6\u7684\u66F4\u65B0\u65E5\u5FD7\u81EA\u52A8\u5F39\u7A97\uFF0C\u6539\u4E3A\u5728\u8BBE\u7F6E\u9875\u9996\u9875\u7684\u300C\u66F4\u65B0\u65E5\u5FD7\u300D\u884C\u5185\u663E\u793A\u9AD8\u4EAE\u63D0\u793A\uFF0C\u624B\u52A8\u6253\u5F00\u67E5\u770B\u540E\u6062\u590D\u5E38\u89C4\u6837\u5F0F\u3002\n- \u4F18\u5316\u8BBE\u7F6E\u9875\u63D0\u793A\u6846\u5E03\u5C40\u4E0E\u6837\u5F0F\uFF0C\u6539\u8FDB\u6807\u7B7E\u6307\u793A\u5668\u52A8\u6548\u3001\u9762\u677F\u5207\u6362\u4E0E\u952E\u76D8\u7126\u70B9\u540C\u6B65\u3002\n\n#### \u95EE\u9898\u4FEE\u590D\u4E0E\u6539\u8FDB\n\n- \u5B8C\u5584\u72EC\u7ACB\u5F39\u51FA\u7A97\u53E3\uFF08Pop-out Window\uFF09\u4E0B\u7684\u6837\u5F0F\u53D8\u91CF\u3001\u8868\u683C\u7A7A\u884C\u3001\u5D4C\u5165\u5F0F\u5A92\u4F53\u3001Mermaid \u56FE\u8868\u3001\u900F\u660E\u56FE\u7247\u80CC\u666F\u4E0E\u53F3\u952E\u83DC\u5355\u6302\u8F7D\u53CA\u5173\u95ED\u6E05\u7406\u3002\n- \u4FEE\u590D\u7F16\u8F91\u6A21\u5F0F\u4E0B\u5F15\u7528\u5757\u5185\u6807\u9898\u8BEF\u89E6\u53D1\u6B63\u6587\u300C\u7D27\u90BB\u5F15\u7528\u5757\u95F4\u8DDD\u300D\u7684\u95EE\u9898\uFF1B\u4FEE\u590D\u7F16\u8F91\u6A21\u5F0F Callout \u5185\u6807\u9898\u540E\u7A7A\u884C\u89C4\u5219\u8BEF\u4F5C\u7528\u5230\u666E\u901A\u7A7A\u884C\u4EE5\u53CA\u6E32\u67D3\u540E\u6807\u9898\u540E\u9996\u5143\u7D20\u95F4\u8DDD\u672A\u751F\u6548\u7684\u95EE\u9898\uFF1B\u4FEE\u590D\u9605\u8BFB\u6A21\u5F0F\u4E0B\u5F15\u7528\u5757\u5D4C\u5957\u7ED3\u6784\u4E2D\u6807\u9898\u540E\u4EE3\u7801\u5757\u3001\u8868\u683C\u3001\u56FE\u7247\u548C Callout \u95F4\u8DDD\u9057\u6F0F\u7684\u95EE\u9898\u3002\n- \u4FEE\u590D\u672A\u542F\u7528\u5F53\u524D\u6A21\u5F0F\u56FE\u7247\u6A21\u5757\u65F6\u4ECD\u663E\u793A\u56FE\u7247\u80CC\u666F\u53F3\u952E\u83DC\u5355\u7684\u95EE\u9898\uFF1B\u4FEE\u590D\u5355\u56FE\u80CC\u666F\u5F39\u7A97\u5728\u56FE\u7247\u672A\u52A0\u8F7D\u5B8C\u6210\u3001\u81EA\u52A8\u57AB\u5E95\u5173\u95ED\u6216 CORS \u56DE\u9000\u5173\u95ED\u65F6\u7684\u72B6\u6001\u63D0\u793A\uFF1B\u4FEE\u590D\u5168\u5C4F\u770B\u56FE\u5F39\u7A97\u4E2D\u7684\u94FE\u63A5\u7247\u6BB5\u6807\u8BB0\uFF08`#no-bg` / `#light-bg`\uFF09\u5339\u914D\uFF0C\u5E76\u51CF\u5C11\u65E0\u9700\u5206\u6790\u65F6\u7684\u91CD\u590D\u50CF\u7D20\u8BFB\u53D6\u3002\n- \u7EDF\u4E00\u52A0\u8F7D\u4E0E\u5BFC\u5165\u914D\u7F6E\u65F6\u7684\u6570\u503C\u8303\u56F4\u6821\u9A8C\uFF0C\u5E76\u7EC6\u5316\u4FEE\u6539\u8BBE\u7F6E\u540E\u7684\u5C40\u90E8\u5237\u65B0\u8303\u56F4\uFF0C\u907F\u514D\u65E0\u5173\u6A21\u5757\u91CD\u590D\u8BA1\u7B97\u3002\n\n#### \u5347\u7EA7\u4E0E\u517C\u5BB9\u6027\u63D0\u9192\n\n- **\u79FB\u9664\u56FE\u7247\u8FB9\u6846\u5BBD\u5EA6\u9009\u9879\uFF1A** \u6B63\u6587\u4E0E Callout \u56FE\u7247\u7684\u8FB9\u6846\u5BBD\u5EA6\u8BBE\u7F6E\uFF08`borderPx`\uFF09\u53CA\u5185\u90E8 CSS \u53D8\u91CF `--rl-*-image-border-px`\u3001`--rl-*-callout-image-border-px` \u5DF2\u79FB\u9664\u3002\u65E7\u914D\u7F6E\u6587\u4EF6\u5305\u542B\u8BE5\u5B57\u6BB5\u65F6\u4ECD\u53EF\u6B63\u5E38\u52A0\u8F7D\u548C\u5BFC\u5165\uFF0C\u4F1A\u81EA\u52A8\u5FFD\u7565\u3002\n- **\u5347\u7EA7\u540E\u9ED8\u8BA4\u542F\u7528\u7684\u65B0\u529F\u80FD\uFF1A**\n  - \u300C\u97F3\u89C6\u9891\u4E0E\u672C\u5730\u5A92\u4F53\u6392\u7248\u300D\u9ED8\u8BA4\u5F00\u542F\u3002\u82E5\u5DF2\u542F\u7528\u300C\u5D4C\u5165\u5F0F\u5185\u5BB9\u300D\uFF08\u539F\u300C\u56FE\u7247\u300D\uFF09\u6A21\u5757\uFF0C\u56FE\u7247\u7684\u6700\u5927\u5BBD\u5EA6\u3001\u5706\u89D2\u548C\u4E0A\u4E0B\u95F4\u8DDD\u4E5F\u4F1A\u5E94\u7528\u5230\u53D7\u652F\u6301\u7684\u5A92\u4F53\u5D4C\u5165\uFF1B\u5982\u53EA\u9700\u8C03\u6574\u666E\u901A\u56FE\u7247\uFF0C\u53EF\u5728\u300C\u5D4C\u5165\u5F0F\u5185\u5BB9\u300D\u5206\u533A\u5173\u95ED\u8BE5\u5F00\u5173\u3002\n  - \u300C\u900F\u660E\u56FE\u7247\u80CC\u666F\u300D\u7684\u81EA\u52A8\u57AB\u5E95\u9ED8\u8BA4\u5F00\u542F\uFF08\u6DF1\u8272\u6A21\u5F0F\u4E0E\u8DE8\u57DF\u5916\u94FE\u56DE\u9000\u9ED8\u8BA4\u4F7F\u7528\u4E2D\u6027\u6D45\u7070 `#dcdfe4`\uFF0C\u6D45\u8272\u6A21\u5F0F\u9ED8\u8BA4\u5173\u95ED\uFF09\uFF1B\u5982\u4E0D\u9700\u8981\uFF0C\u53EF\u5728\u300C\u5D4C\u5165\u5F0F\u5185\u5BB9 \u2192 \u900F\u660E\u56FE\u7247\u80CC\u666F\u300D\u4E2D\u5173\u95ED\u3002\n- **Callout \u65B0\u589E\u95F4\u8DDD\u8BF4\u660E\uFF1A** \u542F\u7528 Callout \u6A21\u5757\u540E\uFF0C\u5185\u90E8\u5206\u9694\u7EBF\u4E0E\u5185\u90E8\u5D4C\u5165\u5F0F\u5185\u5BB9\u4E0A\u4E0B\u95F4\u8DDD\u5C06\u6309\u65B0\u9ED8\u8BA4\u503C\u751F\u6548\uFF1B\u300C\u5D4C\u5957\u5361\u7247\u4E0A\uFF0F\u4E0B\u5916\u8FB9\u8DDD\u300D\u4E0E\u300C\u672B\u5C3E\u8868\u683C\u4E0B\u95F4\u8DDD\u300D\u5347\u7EA7\u65F6\u4F1A\u81EA\u52A8\u7EE7\u627F\u4F60\u539F\u5148\u4FDD\u5B58\u7684 Callout \u5916\u8FB9\u8DDD\u548C Callout \u8868\u683C\u4E0B\u95F4\u8DDD\u3002\n- **\u66F4\u4E25\u683C\u7684\u6570\u503C\u8FB9\u754C\u6821\u9A8C\uFF1A** \u914D\u7F6E\u4E2D\u7684\u8D8A\u754C\u6216\u65E0\u6548\u6570\u503C\u4F1A\u5728\u52A0\u8F7D\u4E0E\u5BFC\u5165\u65F6\u6309\u5355\u9879\u56DE\u9000\u4E3A\u9ED8\u8BA4\u503C\uFF08\u4F8B\u5982\u7F16\u8F91\u6A21\u5F0F\u4E0B\u4EC5\u4F5C\u7528\u4E8E\u5185\u8FB9\u8DDD\u6216\u7A7A\u884C\u7684\u5B57\u6BB5\u4E0D\u518D\u63A5\u53D7\u8D1F\u503C\uFF09\u3002\n- **\u914D\u7F6E\u4E0E\u7248\u672C\u517C\u5BB9\uFF1A** \u65E7\u7248\uFF08schemaVersion 1\u30012\u30013\uFF09\u914D\u7F6E\u4E0E JSON \u6587\u4EF6\u53EF\u81EA\u52A8\u8FC1\u79FB\u517C\u5BB9\uFF1B\u4F46\u4ECE `1.2.0` \u5BFC\u51FA\u7684 JSON \u5305\u542B\u65B0\u589E\u5B57\u6BB5\uFF0C\u65E7\u7248\u672C\uFF08`1.0.4` \u53CA\u66F4\u65E9\u7248\u672C\uFF09\u65E0\u6CD5\u8BC6\u522B\u3002\u6700\u4F4E\u652F\u6301\u7684 Obsidian \u7248\u672C\u4E3A `1.12.7`\uFF0C\u539F\u751F\u8BBE\u7F6E\u641C\u7D22\u9700\u8981 Obsidian `1.13` \u53CA\u4EE5\u4E0A\u7248\u672C\u3002\n\n## 1.0.4\n\n#### \u517C\u5BB9 Obsidian 1.15 \u7684 Mermaid \u56FE\u8868\n\n- \u9002\u914D Obsidian 1.15 \u65B0\u7248 Mermaid \u6E32\u67D3\u5F15\u64CE\uFF0C\u5728\u4FDD\u7559\u7EB5\u5411\u56FE\u5C45\u4E2D\u4E0E\u6700\u5927\u5BBD\u5EA6\u63A7\u5236\u7684\u540C\u65F6\uFF0C\u517C\u5BB9\u539F\u751F\u7684\u56FE\u8868\u81EA\u9002\u5E94\u3001\u7F29\u653E\u4E0E\u5E73\u79FB\u3002\n- Obsidian 1.15 \u53CA\u4EE5\u4E0A\u7248\u672C\u5DF2\u539F\u751F\u652F\u6301\u56FE\u8868\u81EA\u9002\u5E94\u4E0E\u7F29\u653E\u5E73\u79FB\uFF0C\u8BBE\u7F6E\u9875\u4E2D\u7684\u300C\u6A2A\u5411\u56FE\u6700\u5C0F\u5BBD\u5EA6\u300D\u5728\u8BE5\u7248\u672C\u8D77\u81EA\u52A8\u505C\u7528\u5E76\u663E\u793A\u8BF4\u660E\u63D0\u793A\uFF1B1.15 \u4EE5\u4E0B\u7248\u672C\u4ECD\u53EF\u6B63\u5E38\u8C03\u6574\u3002\n- \u5C06\u300C\u7EB5\u5411\u5224\u5B9A\u5BBD\u9AD8\u6BD4\u300D\u7684\u9ED8\u8BA4\u503C\u4ECE `1` \u8C03\u6574\u4E3A `0.8`\uFF0C\u5DF2\u6709\u914D\u7F6E\u4E2D\u7684\u6570\u503C\u4E0D\u4F1A\u88AB\u8986\u76D6\u3002\n\n#### \u5176\u4ED6\u8C03\u6574\u4E0E\u4FEE\u590D\n\n- \u5C06\u9605\u8BFB\u6A21\u5F0F\u4E0B Callout \u5185\u90E8\u4E94\u7EA7\u3001\u516D\u7EA7\u6807\u9898\uFF08H5\u3001H6\uFF09\u5E95\u90E8\u95F4\u8DDD\u7684\u9ED8\u8BA4\u503C\u4ECE `-4px`\u3001`-2px` \u8C03\u6574\u4E3A `4px`\u3001`2px`\u3002\n- \u4FEE\u590D\u4E86\u66F4\u65B0\u8BF4\u660E\u5F39\u7A97\u5E95\u90E8\u6309\u94AE\u4E0A\u65B9\u51FA\u73B0\u591A\u4F59\u5206\u5272\u7EBF\u7684\u95EE\u9898\u3002\n\n## 1.0.3\n\n#### \u589E\u52A0\u8868\u683C\u5E03\u5C40\u8BBE\u7F6E\n\n\u73B0\u5728\u8868\u683C\u5185\u53EF\u4EE5\u8C03\u6574\u884C\u9AD8\u548C\u6BB5\u95F4\u8DDD\u3002\n\n#### UI \u66F4\u65B0\n\n- \u66F4\u6539\u4E86\u914D\u7F6E\u7BA1\u7406\u6309\u94AE\u7684\u5E03\u5C40\uFF0C\u73B0\u5728\u66F4\u4E3A\u7D27\u51D1\u3002\n- \u73B0\u5728\u53EF\u4EE5\u968F\u65F6\u67E5\u770B\u66F4\u65B0\u65E5\u5FD7\u3002\n- \u66F4\u6539\u4E86\u66F4\u65B0\u8BF4\u660E\u5F39\u7A97\uFF0C\u589E\u52A0\u4E86\u300C\u67E5\u770B\u5B8C\u6574\u65E5\u5FD7\u300D\u7684\u94FE\u63A5\u3002\n\n\n## 1.0.2\n\n#### \u4FEE\u590D\u9605\u8BFB\u6A21\u5F0F\u4E0B\u7684\u5217\u8868\u884C\u9AD8\n\n\u666E\u901A\u5217\u8868\u3001\u5D4C\u5957\u5217\u8868\u548C\u4EFB\u52A1\u5217\u8868\u73B0\u5728\u4F1A\u8DDF\u968F\u6B63\u6587\u884C\u9AD8\u8BBE\u7F6E\u3002Callout \u548C\u5F15\u7528\u5757\u5185\u7684\u5217\u8868\u5219\u8DDF\u968F\u5404\u81EA\u7684\u5185\u90E8\u6B63\u6587\u884C\u9AD8\u8BBE\u7F6E\u3002\n\n#### \u4F18\u5316\u66F4\u65B0\u8BF4\u660E\u5F39\u7A97\n\n\u91CD\u65B0\u8BBE\u8BA1\u4E86\u66F4\u65B0\u8BF4\u660E\u5F39\u7A97\uFF0C\u6539\u5584\u4E86\u5F39\u7A97\u5185\u7684\u6587\u5B57\u6392\u7248\u3002\n\n## 1.0.1\n\n#### \u4FEE\u590D\u4E86\u4F7F\u7528\u65B9\u5411\u952E\u4E0A\u4E0B\u5BFC\u822A\u8F93\u5165\u5149\u6807\u65F6\uFF0C\u5149\u6807\u4F1A\u8DF3\u8FC7\u90E8\u5206\u7A7A\u884C\u7684\u95EE\u9898\u3002\n\n\u7F16\u8F91\u6A21\u5F0F\u4E2D\u7684\u4E0A\u3001\u4E0B\u65B9\u5411\u952E\u73B0\u5728\u53EF\u4EE5\u9010\u884C\u505C\u7559\u5728\u88AB\u63D2\u4EF6\u538B\u7F29\u7684\u7A7A\u884C\u4E0A\uFF0C\u4E5F\u652F\u6301\u4F7F\u7528 Shift + \u2191/\u2193 \u8DE8\u8D8A\u8FD9\u4E9B\u7A7A\u884C\u6269\u5C55\u9009\u533A\u3002\n\n#### \u5176\u4ED6\u4FEE\u590D\n\n- \u4FEE\u590D\u4E86\u5BFC\u5165\u914D\u7F6E\u65E0\u6CD5\u4F7F\u7528\u7684\u95EE\u9898\u3002\n- \u4FEE\u590D\u4E86\u91CD\u7F6E\u914D\u7F6E\u6CA1\u6709\u4EFB\u4F55\u63D0\u793A\u7684\u95EE\u9898\u3002\n\n## 1.0.0\n\n#### \u4FEE\u590D\u4E86\u4F7F\u7528\u65B9\u5411\u952E\u4E0A\u4E0B\u5BFC\u822A\u8F93\u5165\u5149\u6807\u65F6\uFF0C\u5149\u6807\u4F1A\u8DF3\u8FC7\u90E8\u5206\u7A7A\u884C\u7684\u95EE\u9898\u3002\n\u7F16\u8F91\u6A21\u5F0F\u4E2D\u7684\u4E0A\u3001\u4E0B\u65B9\u5411\u952E\u73B0\u5728\u53EF\u4EE5\u9010\u884C\u505C\u7559\u5728\u88AB\u63D2\u4EF6\u538B\u7F29\u7684\u7A7A\u884C\u4E0A\uFF0C\u4E5F\u652F\u6301\u4F7F\u7528 Shift + \u2191/\u2193 \u8DE8\u8D8A\u8FD9\u4E9B\u7A7A\u884C\u6269\u5C55\u9009\u533A\u3002\n\n## 0.2.0\n\n- **\u539F\u751F\u8BBE\u7F6E\u641C\u7D22\uFF1A** Obsidian 1.13 \u53CA\u4EE5\u4E0A\u7248\u672C\u652F\u6301\u641C\u7D22\u5F53\u524D\u7F16\u8F91\u6216\u9605\u8BFB\u6A21\u5F0F\u7684\u8BBE\u7F6E\uFF0C\u5E76\u53EF\u76F4\u63A5\u5B9A\u4F4D\u5404\u7EA7\u6807\u9898\u9009\u9879\u3002\n- **\u66F4\u7B80\u6D01\u7684\u8BBE\u7F6E\u5BFC\u822A\uFF1A** \u9996\u9875\u96C6\u4E2D\u63D0\u4F9B\u5168\u5C40\u914D\u7F6E\u3001\u6A21\u5F0F\u5207\u6362\u548C\u5206\u7C7B\u5165\u53E3\uFF0C\u5404\u5206\u7C7B\u5728\u72EC\u7ACB\u7684\u8BE6\u60C5\u9875\u4E2D\u4F7F\u7528\u539F\u751F\u63A7\u4EF6\u5C55\u793A\u3002\n- **\u517C\u5BB9\u6027\u6539\u8FDB\uFF1A** \u914D\u7F6E\u5BFC\u5165\u3001\u5BFC\u51FA\u91C7\u7528\u539F\u751F\u5143\u7D20\u521B\u5EFA\u65B9\u6CD5\uFF0C\u6539\u5584\u72EC\u7ACB\u7A97\u53E3\u4E2D\u7684 Mermaid \u56FE\u8868\u8BC6\u522B\u3002\n\n\u5DF2\u6709\u8BBE\u7F6E\u548C\u914D\u7F6E\u6587\u4EF6\u4FDD\u6301\u517C\u5BB9\uFF0C\u6700\u4F4E\u652F\u6301\u7684 Obsidian \u7248\u672C\u4E3A 1.12.7\u3002\n\n## 0.1.0\n\n\u9996\u6B21\u53D1\u5E03\u3002\n\n- **\u4E24\u79CD\u6A21\u5F0F\u72EC\u7ACB\u914D\u7F6E\uFF1A** \u5B9E\u65F6\u9884\u89C8\u4E0E\u9605\u8BFB\u6A21\u5F0F\u5206\u522B\u62E5\u6709\u6A21\u5757\u5F00\u5173\u548C\u6392\u7248\u53C2\u6570\uFF0C\u4FEE\u6539\u5373\u65F6\u751F\u6548\u5E76\u81EA\u52A8\u4FDD\u5B58\u3002\n- **\u6B63\u6587\u4E0E\u5185\u5BB9\u6392\u7248\uFF1A** \u8C03\u6574\u6B63\u6587\u3001\u5217\u8868\u3001\u6807\u9898\u3001Callout\uFF08\u63D0\u793A\u5757\uFF09\u3001\u5F15\u7528\u5757\u3001\u56FE\u7247\u3001\u8868\u683C\u548C\u4EE3\u7801\u5757\u7684\u884C\u9AD8\u3001\u95F4\u8DDD\u4E0E\u5916\u89C2\uFF0C\u5E76\u6309\u6807\u9898\u540E\u7D27\u63A5\u7684\u5185\u5BB9\u7C7B\u578B\u8BBE\u7F6E\u8854\u63A5\u95F4\u8DDD\u3002\n- **Mermaid \u56FE\u8868\u5E03\u5C40\uFF1A** \u63A7\u5236\u56FE\u8868\u5BBD\u5EA6\u4E0E\u5C45\u4E2D\uFF0C\u4E3A\u8F83\u5BBD\u7684\u56FE\u8868\u63D0\u4F9B\u6A2A\u5411\u6EDA\u52A8\u3002\n- **\u914D\u7F6E\u7BA1\u7406\uFF1A** \u652F\u6301\u6309\u533A\u57DF\u6216\u5168\u90E8\u6062\u590D\u9ED8\u8BA4\u6392\u7248\uFF0C\u4EE5\u53CA\u901A\u8FC7 JSON \u6587\u4EF6\u5BFC\u5165\u3001\u5BFC\u51FA\u5B8C\u6574\u914D\u7F6E\u3002\n- **\u591A\u8BED\u8A00\u8BBE\u7F6E\uFF1A** \u652F\u6301\u7B80\u4F53\u4E2D\u6587\u3001\u7E41\u4F53\u4E2D\u6587\u3001\u82F1\u6587\u3001\u65E5\u6587\uFF0C\u4E5F\u53EF\u8DDF\u968F Obsidian \u7684\u8BED\u8A00\u3002\n";

// RELEASE_NOTES_zh-TW.md
var RELEASE_NOTES_zh_TW_default = "# Refined Layout \u66F4\u65B0\u65E5\u8A8C\n\n[English](RELEASE_NOTES.md) | [\u7B80\u4F53\u4E2D\u6587](RELEASE_NOTES_zh-CN.md) | **\u7E41\u9AD4\u4E2D\u6587** | [\u65E5\u672C\u8A9E](RELEASE_NOTES_ja.md)\n\n## 1.2.2\n\n#### Obsidian 1.16 \u76F8\u5BB9\u6027\u8207\u5D4C\u5165\u5F0F\u5167\u5BB9\u6539\u5584\n\n- \u652F\u63F4 Obsidian 1.16 \u684C\u9762\u7AEF\u4F7F\u7528 `.webview-frame` / `<webview>` \u7B97\u7E6A\u7DB2\u9801\u5D4C\u5165\u5361\u7247\u7684\u7D50\u69CB\uFF0C\u4EE5\u53CA\u95B1\u8B80\u6A21\u5F0F\u5167\u6587\u672C\u5730\u5716\u7247\uFF08`.image-embed`\uFF09\uFF0C\u6062\u5FA9\u684C\u9762\u7AEF\u5F71\u7247\u3001\u97F3\u6A02\u3001Podcast \u8207\u5176\u4ED6\u7368\u7ACB\u7DB2\u9801\u5D4C\u5165\u5361\u7247\u7684\u7F6E\u4E2D\u3001\u5BEC\u5EA6\u9650\u5236\u3001\u7B49\u6BD4\u7E2E\u653E\u8207\u5713\u89D2\u6392\u7248\u3002\n- \u652F\u63F4 Obsidian 1.16 \u5716\u7247 `#invert` \u6A19\u8A18\uFF1A\u50C5\u5728\u6DF1\u8272\u6A21\u5F0F\u4E0B\u76EE\u524D\u986F\u793A\u5716\u7247\u5BE6\u969B\u5957\u7528\u53CD\u8272\u6FFE\u93E1\u6642\u7565\u904E\u81EA\u52D5\u588A\u5E95\uFF1B\u672A\u5BE6\u969B\u53CD\u8272\u7684\u5916\u9023\u5716\u7247\u6216\u5168\u87A2\u5E55\u6AA2\u8996\u5716\u7247\u8996\u7A97\uFF08Lightbox\uFF09\u4ECD\u4FDD\u7559\u81EA\u52D5\u588A\u5E95\u4FDD\u8B77\uFF0C\u55AE\u5716\u80CC\u666F\u8996\u7A97\u540C\u6B65\u5982\u5BE6\u986F\u793A\u72C0\u614B\uFF08\u4E26\u4FEE\u6B63\u8DE8\u7DB2\u57DF\u4E0D\u900F\u660E\u5716\u7247\u8AA4\u986F\u793A\u56DE\u9000\u72C0\u614B\u7684\u554F\u984C\uFF09\u3002\n- \u4FEE\u6B63 Obsidian 1.16 \u53CA\u4EE5\u4E0A\u7248\u672C\u4E2D\u672C\u5730 `app://` \u5716\u7247\u65BC Canvas \u8B80\u53D6\u50CF\u7D20\u6642\u56E0\u8DE8\u4F86\u6E90\u9650\u5236\u8AA4\u8D70 CORS \u56DE\u9000\u7684\u554F\u984C\uFF0C\u6539\u7531 `vault.readBinary` \u975E\u540C\u6B65\u89E3\u78BC\u6062\u5FA9\u771F\u5BE6\u900F\u660E\u50CF\u7D20\u5075\u6E2C\u3002\n- \u5340\u5206\u7368\u7ACB\u5716\u7247\u8207\u884C\u5167\u6DF7\u6392\u3001\u540C\u884C\u4E26\u6392\u7684\u5716\u7247\uFF0C\u4E0D\u518D\u5C07\u884C\u5167\u6216\u4E26\u6392\u5716\u7247\u5F37\u884C\u7F6E\u4E2D\u6216\u62C9\u5BEC\uFF1B\u65BC\u300C\u5D4C\u5165\u5F0F\u5167\u5BB9 \u2192 \u5D4C\u5165\u985E\u578B\u958B\u95DC\u300D\u65B0\u589E\u300C\u63DB\u884C\u5F8C\u7368\u7ACB\u5716\u7247\u6392\u7248\u300D\u958B\u95DC\uFF08\u9810\u8A2D\u958B\u555F\uFF0C\u958B\u555F\u56B4\u683C\u63DB\u884C\u6642\u5C0A\u91CD Obsidian \u539F\u751F\u884C\u5167\u6392\u7248\uFF09\uFF0C\u65BC\u300C\u900F\u660E\u5716\u7247\u80CC\u666F\u300D\u65B0\u589E\u300C\u884C\u5167\u5716\u7247\u81EA\u52D5\u588A\u5E95\u300D\u958B\u95DC\uFF08\u9810\u8A2D\u95DC\u9589\uFF09\u3002\n- \u88DC\u9F4A\u6E05\u55AE\u7368\u7ACB\u5716\u7247\u5728\u95B1\u8B80\u6A21\u5F0F\u4E0B\u7684\u7DDA\u4E0A\u5716\u7247\u5713\u89D2\uFF08\u7DAD\u6301\u9760\u5DE6\u5C0D\u9F4A\uFF09\uFF1B\u7D14\u5716\u7247\u8868\u683C\u5132\u5B58\u683C\uFF08\u6DB5\u84CB\u7DE8\u8F2F\u8207\u95B1\u8B80\u6A21\u5F0F\u7684\u5167\u6587\u3001Callout \u8207\u5F15\u7528\u5340\u584A\uFF09\u7E7C\u627F\u5BB9\u5668\u5713\u89D2\u4E26\u81EA\u52D5\u53C3\u8207\u900F\u660E\u5716\u588A\u5E95\uFF0C\u542B\u6587\u5B57\u7684\u5132\u5B58\u683C\u7DAD\u6301\u884C\u5167\u6392\u7248\u3002\n\n#### \u65B0\u589E\u6392\u7248\u9078\u9805\u8207\u6A23\u5F0F\u9694\u96E2\n\n- \u5728\u300C\u5F15\u7528\u5340\u584A\u300D\u5206\u985E\u65B0\u589E\u300C\u5F15\u7528\u5340\u584A\u5167\u90E8\u5D4C\u5165\u5F0F\u5167\u5BB9\u300D\u5206\u7D44\uFF0C\u652F\u63F4\u5728\u7DE8\u8F2F\u6A21\u5F0F\u8207\u95B1\u8B80\u6A21\u5F0F\u4E0B\u5206\u5225\u8ABF\u6574\u5F15\u7528\u5340\u584A\u5167\u5716\u7247\u8207\u5DF2\u555F\u7528\u5D4C\u5165\u5361\u7247\u7684\u6700\u5927\u5BEC\u5EA6\u3001\u5713\u89D2\u3001\u4E0A\u4E0B\u9593\u8DDD\u53CA\u6A19\u984C\u5F8C\u929C\u63A5\u9593\u8DDD\uFF08\u652F\u63F4\u539F\u751F\u8A2D\u5B9A\u641C\u5C0B\uFF09\u3002\n- \u5728\u300CCallout \u2192 \u5361\u7247\u5167\u8DDD\u300D\u65B0\u589E\u300C\u5F37\u5236\u6D88\u9664\u5167\u5BB9\u5340\u5DE6\u5074\u7E2E\u6392\u300D\u958B\u95DC\uFF08\u4F9D\u6A21\u5F0F\u7368\u7ACB\u63A7\u5236\uFF0C\u9810\u8A2D\u95DC\u9589\uFF09\uFF0C\u50C5\u5C07 `.callout-content` \u5DE6\u5074\u5167\u5916\u8DDD\u6B78\u96F6\uFF0C\u4E0D\u5F71\u97FF\u5361\u7247\u672C\u8EAB\u7684\u5167\u8DDD\u8207\u4E0A\u4E0B\u9593\u8DDD\u3002\n- \u7D71\u4E00\u5D4C\u5165\u7B46\u8A18\uFF08`.markdown-embed` / `.markdown-embed-content`\uFF09\u5728\u5373\u6642\u9810\u89BD\u8207\u95B1\u8B80\u6A21\u5F0F\u4E0B\u7684\u6392\u7248\u898F\u5247\uFF0C\u5747\u4F9D\u95B1\u8B80\u6A21\u5F0F\u6A23\u5F0F\u986F\u793A\uFF0C\u4E0D\u53D7\u5916\u5C64\u7DE8\u8F2F\u6A21\u5F0F\u3001\u8868\u683C\u3001Callout \u6216\u5F15\u7528\u5340\u584A\u898F\u5247\u5E72\u64FE\u3002\n- \u64F4\u5927 Dataview \u6A23\u5F0F\u9694\u96E2\u7BC4\u570D\uFF1A\u5340\u584A\u7D1A Dataview / DataviewJS \u67E5\u8A62\uFF08\u5305\u542B\u81EA\u8A02 `dataviewJsKeyword` \u7A0B\u5F0F\u78BC\u5340\u584A\u53CA\u5167\u5EFA\u8868\u683C\u3001\u6E05\u55AE\u6AA2\u8996\u5BB9\u5668\uFF09\u4E0D\u518D\u53D7\u5916\u639B\u7A0B\u5F0F\u6392\u7248\u898F\u5247\u5E72\u64FE\uFF0C\u884C\u5167\u67E5\u8A62\u4ECD\u96A8\u6240\u5728\u6BB5\u843D\u6B63\u5E38\u6392\u7248\u3002\n\n#### \u8A2D\u5B9A\u532F\u5165\u532F\u51FA\u3001\u55AE\u5716\u80CC\u666F\u7BA1\u7406\u8207\u884C\u52D5\u7AEF\u6700\u4F73\u5316\n\n- \u5168\u5E73\u53F0\u7D71\u4E00\u8A2D\u5B9A\u532F\u5165\u8207\u532F\u51FA\u4E92\u52D5\uFF0C\u4E26\u9694\u96E2\u55AE\u5716\u80CC\u666F\u96B1\u79C1\u8CC7\u6599\uFF1A\u300C\u532F\u51FA\u8A2D\u5B9A\u300D\u6539\u70BA\u5728\u8996\u7A97\u4E2D\u986F\u793A JSON \u6587\u5B57\u4E26\u652F\u63F4\u4E00\u9375\u8907\u88FD\u5230\u526A\u8CBC\u7C3F\uFF0C\u9810\u8A2D\u50C5\u532F\u51FA\u6392\u7248\u53C3\u6578\uFF08\u4E0D\u542B\u672C\u6A5F\u5716\u7247\u8DEF\u5F91\u8207\u5916\u93C8\u7DB2\u5740\uFF09\uFF0C\u52FE\u9078\u300C\u5305\u542B\u55AE\u5716\u81EA\u8A02\u80CC\u666F\u300D\u5373\u53EF\u532F\u51FA\u5B8C\u6574\u5099\u4EFD\uFF1B\u300C\u532F\u5165\u8A2D\u5B9A\u300D\u6539\u70BA\u5728\u8996\u7A97\u4E2D\u8CBC\u4E0A JSON \u532F\u5165\u4E26\u4FDD\u7559\u300C\u5F9E JSON \u6A94\u6848\u532F\u5165\u300D\u5165\u53E3\uFF0C\u532F\u5165\u7D14\u6392\u7248\u8A2D\u5B9A\u6642\u4FDD\u7559\u76EE\u524D\u5EAB\u65E2\u6709\u7684\u55AE\u5716\u81EA\u8A02\u80CC\u666F\uFF0C\u532F\u5165\u5B8C\u6574\u5099\u4EFD\u6642\u4E00\u4F75\u53D6\u4EE3\uFF0C\u4E26\u88DC\u5145\u7A7A\u8F38\u5165\u3001UTF-8 BOM\u3001\u55AE\u5716\u80CC\u666F\u6B04\u4F4D\u9A57\u8B49\u8207\u884C\u5167\u932F\u8AA4\u63D0\u793A\u3002\n- \u65B0\u589E\u300C\u900F\u660E\u5716\u7247\u80CC\u666F\u7BA1\u7406\u300D\u8996\u7A97\uFF08\u53EF\u5F9E\u8A2D\u5B9A\u9996\u9801\u6216\u300C\u5D4C\u5165\u5F0F\u5167\u5BB9 \u2192 \u900F\u660E\u5716\u7247\u80CC\u666F\u300D\u958B\u555F\uFF09\uFF1A\u652F\u63F4\u6AA2\u8996\u5DF2\u5132\u5B58\u55AE\u5716\u81EA\u8A02\u80CC\u666F\u7684\u6578\u91CF\u3001\u4F86\u6E90\u5206\u985E\u8207\u4F30\u7B97\u9AD4\u7A4D\uFF0C\u4F9D\u9700\u6C42\u96E2\u7DDA\u6AA2\u67E5\u672C\u6A5F\u5EAB\u5167\u5716\u7247\u6A94\u6848\u7684\u5B8C\u6574\u6027\u4E26\u6E05\u7406\u5931\u6548\u7D00\u9304\uFF0C\u4EE5\u53CA\u55AE\u7B46\u79FB\u9664\u3001\u4F9D\u4F86\u6E90\u6E05\u7A7A\u6216\u6E05\u7A7A\u5168\u90E8\u7D00\u9304\uFF08\u4E0D\u5F71\u97FF\u6392\u7248\u53C3\u6578\u8207\u4ECB\u9762\u8A9E\u8A00\uFF09\u3002\n- \u652F\u63F4\u56DE\u61C9\u591A\u88DD\u7F6E\u540C\u6B65\u5F15\u8D77\u7684\u5916\u90E8 `data.json` \u8B8A\u66F4\uFF0C\u4E26\u6700\u4F73\u5316\u8A2D\u5B9A\u5BEB\u5165\u6392\u7A0B\u53CA\u5EAB\u5167\u5716\u7247\u91CD\u65B0\u547D\u540D\uFF0F\u522A\u9664\u6642\u7684\u6279\u6B21\u91CD\u65B0\u6574\u7406\u908F\u8F2F\u3002\n- \u70BA\u884C\u52D5\u7AEF\u55AE\u5716\u80CC\u666F\u8996\u7A97\u8207\u8A2D\u5B9A\u532F\u5165\uFF0F\u532F\u51FA\u8996\u7A97\u65B0\u589E\u865B\u64EC\u9375\u76E4\u52D5\u614B\u907F\u8B93\u8207\u6372\u52D5\u9084\u539F\u6A5F\u5236\uFF08\u4E0D\u5F71\u97FF\u684C\u9762\u7AEF\uFF09\u3002\n- \u4FEE\u6B63\u884C\u52D5\u7AEF\u8207\u7A84\u87A2\u5E55\u74B0\u5883\u4E0B\uFF0C\u8A2D\u5B9A\u9801\u300C\u8A2D\u5B9A\u7BA1\u7406\u300D\u8AAA\u660E\u5340\u8207\u64CD\u4F5C\u6309\u9215\u4E4B\u9593\u7A7A\u767D\u904E\u5927\u7684\u554F\u984C\u3002\n\n#### \u554F\u984C\u4FEE\u6B63\u8207\u5347\u7D1A\u8AAA\u660E\n\n- \u4FEE\u6B63\u5373\u6642\u9810\u89BD\u4E2D\u4E0A\u4E0B\u65B9\u5411\u9375\u7D93\u904E\u5716\u7247\u3001HTML \u5D4C\u5165\u5361\u7247\u7B49\u5340\u584A\u7D1A\u5D4C\u5165\u5167\u5BB9\u6642\u5BB9\u6613\u8DF3\u904E\u7DCA\u96A8\u5176\u5F8C\u58D3\u7E2E\u7A7A\u767D\u884C\u7684\u554F\u984C\uFF0C\u4E26\u5C07\u7DE8\u8F2F\u6A21\u5F0F\u4E0B\u9802\u5C64\u76F4\u63A5\u5A92\u9AD4\u7684\u7E31\u5411\u9593\u8DDD\u6539\u70BA `content-box` \u5167\u8DDD\uFF0C\u6D88\u9664 CodeMirror 6 \u9AD8\u5EA6\u8868\u504F\u79FB\u3002\n- \u6536\u7DCA\u95B1\u8B80\u6A21\u5F0F\u8868\u683C\u9078\u64C7\u5668\u4F5C\u7528\u57DF\u4EE5\u907F\u514D\u4E32\u5165\u5373\u6642\u9810\u89BD\u8868\u683C\uFF0C\u4E26\u5C07\u8868\u683C\u7A7A\u767D\u884C\u76E3\u807D\u6539\u70BA\u5132\u5B58\u683C\u7D1A\u589E\u91CF\u66F4\u65B0\u4EE5\u6539\u5584\u5927\u578B\u8868\u683C\u5C40\u90E8\u7DE8\u8F2F\u6548\u80FD\uFF1B\u4FEE\u6B63\u95B1\u8B80\u6A21\u5F0F\u5916\u9023\u5716\u7247\u986F\u5F0F\u5BEC\u5EA6\u5931\u6548\uFF0C\u4EE5\u53CA Callout \u8207\u5F15\u7528\u5340\u584A\u9078\u64C7\u5668\u4E2D\u5B50\u4EE3\u7D44\u5408\u7B26\u5DE2\u72C0\u7F6E\u65BC `:is()` \u5167\u5C0E\u81F4\u7684\u6A23\u5F0F\u5931\u6548\u3002\n- **\u7DE8\u8F2F\u6A21\u5F0F\u6578\u503C\u4E0B\u9650\u8ABF\u6574\uFF1A** \u70BA\u914D\u5408\u76F4\u63A5\u5A92\u9AD4\u9AD8\u5EA6\u8868\u4FEE\u6B63\uFF0C\u7DE8\u8F2F\u6A21\u5F0F\u4E0B\u7684\u5167\u6587\u5716\u7247\u4E0A\u4E0B\u9593\u8DDD\u3001\u5F15\u7528\u5340\u584A\u5167\u5D4C\u5165\u4E0A\u4E0B\u9593\u8DDD\u53CA\u5167\u6587\u6A19\u984C\u7DCA\u9130\u5A92\u9AD4\u5361\u7247\u9593\u8DDD\u4E0D\u518D\u63A5\u53D7\u8CA0\u503C\uFF08\u4E0B\u9650\u6536\u7DCA\u70BA `0`\uFF09\uFF1B\u82E5\u65E2\u6709\u8A2D\u5B9A\u4E2D\u4E0A\u8FF0\u55AE\u9805\u5132\u5B58\u70BA\u8CA0\u503C\uFF0C\u8F09\u5165\u6642\u6703\u81EA\u52D5\u4F9D\u55AE\u9805\u9084\u539F\u70BA\u9810\u8A2D\u503C\u3002\n\n## 1.2.1\n\n#### \u65B0\u589E Callout \u5167\u90E8 Mermaid \u5716\u8868\u6392\u7248\u8A2D\u5B9A\n\n- \u5728 Callout \u5206\u5340\u65B0\u589E\u7368\u7ACB\u7684\u300CCallout \u5167\u90E8 Mermaid \u5716\u8868\u300D\u5206\u7D44\uFF0C\u652F\u63F4\u5728\u7DE8\u8F2F\u6A21\u5F0F\u8207\u95B1\u8B80\u6A21\u5F0F\u4E0B\u5206\u5225\u8ABF\u6574 Callout \u5167 Mermaid \u5716\u8868\u7684\u300C\u76F4\u5411\u5716\u6700\u5927\u5BEC\u5EA6\u300D\u3001\u300C\u76F4\u5411\u5224\u5B9A\u5BEC\u9AD8\u6BD4\u300D\u8207\u300C\u6A6B\u5411\u5716\u6700\u5C0F\u5BEC\u5EA6\u300D\uFF08Obsidian 1.15 \u53CA\u4EE5\u4E0A\u7248\u672C\u4E2D\u300C\u6A6B\u5411\u5716\u6700\u5C0F\u5BEC\u5EA6\u300D\u8207\u5167\u6587\u4E00\u81F4\uFF0C\u6703\u81EA\u52D5\u505C\u7528\uFF09\u3002\n- \u65B0\u589E\u300C\u5167\u90E8\u4E0A\u9593\u8DDD\u300D\uFF08\u4F5C\u70BA Callout \u9996\u500B\u5143\u7D20\u6642\u4FDD\u7559\u6A19\u984C\u5217\u929C\u63A5\uFF09\u3001\u300C\u5167\u90E8\u4E0B\u9593\u8DDD\u300D\u8207\u300C\u672B\u5C3E Mermaid \u5716\u8868\u4E0B\u9593\u8DDD\u300D\uFF08\u7576 Mermaid \u5716\u8868\u4F4D\u65BC Callout \u672B\u5C3E\u6642\u8986\u5BEB\u5167\u90E8\u4E0B\u9593\u8DDD\uFF09\u3002\n- \u5F9E\u820A\u7248\u672C\u5347\u7D1A\u6642\uFF0CCallout \u5167\u90E8 Mermaid \u5716\u8868\u7684\u5BEC\u5EA6\u8207\u5BEC\u9AD8\u6BD4\u8A2D\u5B9A\u6703\u81EA\u52D5\u7E7C\u627F\u76EE\u524D\u8A2D\u5B9A\u4E2D\u7684\u5167\u6587 Mermaid \u53C3\u6578\uFF0C\u4E0A\u4E0B\u9593\u8DDD\u8207\u672B\u5C3E\u4E0B\u9593\u8DDD\u4F9D\u9810\u8A2D\u503C\u751F\u6548\u3002\n\n#### \u4FEE\u6B63\u8207\u6539\u5584\n\n- \u4FEE\u6B63\u95B1\u8B80\u6A21\u5F0F\u4E0B\u5F15\u7528\u5340\u584A\u5167\u6700\u5F8C\u4E00\u500B\u6BB5\u843D\u591A\u51FA\u4E0B\u908A\u8DDD\u7684\u554F\u984C\u3002\n- \u9694\u96E2\u7368\u7ACB\u5F48\u51FA\u8996\u7A97\uFF08Pop-out Window\uFF09\u4E0B\u5D4C\u5165\u5A92\u9AD4\u7684\u91CD\u65B0\u91CF\u6E2C\u6392\u7A0B\uFF0C\u907F\u514D\u591A\u8996\u7A97\u9593\u4E92\u76F8\u5F71\u97FF\uFF0C\u4E26\u5B8C\u5584\u8996\u7A97\u95DC\u9589\u6642\u7684\u6E05\u7406\u3002\n- \u4F9D Obsidian \u5916\u639B\u7A0B\u5F0F\u898F\u7BC4\u6539\u5584 TypeScript \u76F8\u5BB9\u6027\u4E26\u7CBE\u7C21\u591A\u9918 CSS \u9078\u64C7\u5668\uFF0C\u7DAD\u6301\u539F\u6709\u6392\u7248\u6548\u679C\u4E0D\u8B8A\u3002\n- \u66F4\u65B0\u4E2D\u82F1\u6587 README\uFF0C\u88DC\u5145\u6392\u7248\u6548\u679C\u5C0D\u6BD4\u5716\u3001\u5C0D\u7167\u6587\u4EF6\u3001\u66F4\u65B0\u65E5\u8A8C\u5165\u53E3\u9023\u7D50\u8207\u8CA2\u737B\u6307\u5357\u3002\n\n#### \u7834\u58DE\u6027\u66F4\u65B0\n\n- **\u9810\u8A2D\u6392\u7248\u53C3\u6578\u8B8A\u66F4\uFF1A** \u8ABF\u6574\u4E86\u7DE8\u8F2F\u6A21\u5F0F\u8207\u95B1\u8B80\u6A21\u5F0F\u4E0B\u7684\u591A\u9805\u9810\u8A2D\u6392\u7248\u53C3\u6578\uFF08\u6DB5\u84CB\u6A19\u984C\u4E0A\u9593\u8DDD\u3001\u6E05\u55AE\u8207\u5F15\u7528\u5340\u584A\u9593\u8DDD\u3001Callout \u5167\u5916\u908A\u8DDD\u8207\u6A19\u984C\u884C\u9AD8\u3001\u5167\u6587\u8207 Callout \u5D4C\u5165\u5F0F\u5167\u5BB9\u5C3A\u5BF8\u8207\u7559\u767D\u3001\u8868\u683C\u5B57\u865F\u8207\u884C\u9AD8\uFF0C\u4EE5\u53CA Callout \u5167\u90E8 Mermaid \u5716\u8868\u7684\u9810\u8A2D\u76F4\u5411\u5BEC\u5EA6\u8207\u5224\u5B9A\u5BEC\u9AD8\u6BD4\uFF09\u3002\u65B0\u5B89\u88DD\u6216\u57F7\u884C\u91CD\u8A2D\u8A2D\u5B9A\u6642\u5C07\u76F4\u63A5\u5957\u7528\u65B0\u7684\u9810\u8A2D\u503C\uFF1B\u5347\u7D1A\u6642\u6703\u4FDD\u7559\u5DF2\u5132\u5B58\u7684\u6709\u6548\u6392\u7248\u53C3\u6578\uFF0C\u4E26\u4EE5\u65B0\u9810\u8A2D\u503C\u88DC\u9F4A\u7F3A\u5931\u6216\u7121\u6548\u7684\u8A2D\u5B9A\u9805\u76EE\u3002\n\n## 1.2.0\n\n#### \u7D71\u4E00\u5D4C\u5165\u5F0F\u5167\u5BB9\u6392\u7248\n\n- \u5C07\u539F\u6709\u7684\u300C\u5716\u7247\u300D\u5206\u5340\u6574\u5408\u70BA\u300C\u5D4C\u5165\u5F0F\u5167\u5BB9\u300D\uFF0C\u5167\u6587\u5716\u7247\u3001\u5D4C\u5165\u5F71\u7247\u3001\u97F3\u6A02\u8207\u97F3\u8A0A\u5361\u7247\u4EE5\u53CA\u5176\u4ED6\u7368\u7ACB\u5D4C\u5165\u5361\u7247\u5171\u7528\u7D71\u4E00\u7684\u6700\u5927\u5BEC\u5EA6\u3001\u5713\u89D2\u8207\u4E0A\u4E0B\u9593\u8DDD\u8A2D\u5B9A\uFF0C\u540C\u6642\u79FB\u9664\u5716\u7247\u908A\u6846\u5BEC\u5EA6\u9078\u9805\u3002\n- \u65B0\u589E\u300C\u5F71\u97F3\u8207\u672C\u5730\u5A92\u9AD4\u6392\u7248\u300D\u958B\u95DC\uFF08\u9810\u8A2D\u958B\u555F\uFF09\uFF0C\u652F\u63F4\u672C\u5730\u5F71\u97F3\uFF08`![[video.mp4]]`\u3001`![[audio.mp3]]`\u3001`<video>`\u3001`<audio controls>`\uFF09\u3001Obsidian \u5916\u9023\u5F71\u7247\uFF0C\u4EE5\u53CA\u5E38\u898B\u5F71\u7247\u3001\u97F3\u6A02\u8207 Podcast \u5E73\u53F0 `<iframe>`\uFF08\u5982 YouTube\u3001Bilibili\u3001Vimeo\u3001Twitch\u3001Niconico\u3001Spotify\u3001Apple Music\u3001Apple Podcasts\u3001SoundCloud\u3001Bandcamp\u3001\u7DB2\u6613\u96F2\u97F3\u6A02\u3001QQ \u97F3\u6A02\u3001TIDAL\u3001Deezer\u3001Mixcloud\u3001Audiomack \u7B49\uFF09\u3002\u7DB2\u9801\u5F71\u7247\u4F9D\u5BEC\u9AD8\u6BD4\u81EA\u9069\u61C9\u9AD8\u5EA6\uFF08\u9810\u8A2D 16:9\uFF09\uFF1B\u97F3\u6A02\u8207 Podcast \u5361\u7247\u4FDD\u7559\u539F\u6709\u9AD8\u5EA6\uFF0C\u4E26\u5C0A\u91CD\u5E73\u53F0\u5BEC\u5EA6\u4E0A\u9650\u8207\u884C\u5167\u5713\u89D2\uFF1B\u539F\u751F\u97F3\u8A0A\u64AD\u653E\u689D\u7DAD\u6301\u700F\u89BD\u5668\u9810\u8A2D\u5916\u89C0\u3002\n- \u65B0\u589E\u300C\u5176\u4ED6\u7368\u7ACB\u5D4C\u5165\u5361\u7247\u6392\u7248\u300D\u958B\u95DC\uFF08\u9810\u8A2D\u95DC\u9589\uFF09\uFF0C\u5C0D\u7368\u5360\u4E00\u884C\u7684\u5176\u4ED6\u7DB2\u9801 `<iframe>`\uFF08\u5982\u5730\u5716\u3001\u65E5\u66C6\u3001\u8CBC\u6587\u3001\u7DB2\u9801\u6587\u4EF6\u7B49\uFF09\u5957\u7528\u6C34\u5E73\u7F6E\u4E2D\u3001\u6700\u5927\u5BEC\u5EA6\u4E0A\u9650\u3001\u5713\u89D2\u8207\u4E0A\u4E0B\u7559\u767D\uFF0C\u8DF3\u904E\u884C\u5167\u6DF7\u6392\u3001\u591A\u6B04\u4E26\u6392\u3001\u96B1\u85CF\u6846\u67B6\u4EE5\u53CA Obsidian \u539F\u751F\u7B46\u8A18\u3001PDF \u8207\u767D\u677F\u5167\u5D4C\u3002\n- \u300C\u6A19\u984C\u5F8C\u9996\u500B\u5143\u7D20\u300D\u65B0\u589E\u300C\u7DCA\u9130\u5A92\u9AD4\u5361\u7247\u9593\u8DDD\u300D\uFF0C\u5167\u6587\u3001Callout \u8207\u5F15\u7528\u5340\u584A\u5167\u7686\u53EF\u55AE\u7368\u8ABF\u6574\u3002\n\n#### \u900F\u660E\u5E95\u5716\u7247\u80CC\u666F\u8207\u55AE\u5716\u81EA\u8A02\n\n- \u5728\u300C\u5D4C\u5165\u5F0F\u5167\u5BB9\u300D\u5206\u5340\u65B0\u589E\u300C\u900F\u660E\u5716\u7247\u80CC\u666F\u300D\u529F\u80FD\uFF0C\u81EA\u52D5\u5075\u6E2C\u5305\u542B SVG \u5728\u5167\u7684\u900F\u660E\u5E95\u5716\u7247\uFF0C\u5728\u524D\u666F\u6587\u5B57\u6216\u7DDA\u689D\u8207\u76EE\u524D\u4E3B\u984C\u80CC\u666F\u63A5\u8FD1\u6642\u4F9D\u9700\u6C42\u88DC\u5145\u67D4\u548C\u5E95\u8272\u3002\n- \u652F\u63F4\u5206\u5225\u8A2D\u5B9A\u6DF1\u8272\u6A21\u5F0F\u3001\u6DFA\u8272\u6A21\u5F0F\uFF0C\u4EE5\u53CA\u8DE8\u7DB2\u57DF\u5916\u9023\u5716\u7247\uFF08CORS\uFF09\u7121\u6CD5\u8B80\u53D6\u50CF\u7D20\u6642\u7684\u56DE\u9000\u80CC\u666F\u8272\uFF08\u81EA\u52D5\u6392\u9664 JPG\u3001BMP \u7B49\u4E0D\u900F\u660E\u683C\u5F0F\uFF09\u3002\n- \u652F\u63F4\u900F\u904E\u5716\u7247\u53F3\u9375\u9078\u55AE\u4E2D\u7684\u300C\u55AE\u7368\u6307\u5B9A\u80CC\u666F\u8272\u300D\uFF08\u9644\u5373\u6642\u9810\u89BD\u8207\u5E38\u7528\u8272\u7968\uFF09\uFF0C\u6216\u9023\u7D50\u672B\u5C3E\u7684 `#no-bg` / `#light-bg` \u6A19\u8A18\u63A7\u5236\u55AE\u5716\u80CC\u666F\uFF0C\u4E26\u540C\u6B65\u5957\u7528\u81F3\u539F\u751F\u5168\u87A2\u5E55\u6AA2\u8996\u5716\u7247\u8996\u7A97\uFF08Lightbox\uFF09\u3002\n- \u5132\u5B58\u5EAB\u5167\u7684\u5716\u7247\u91CD\u65B0\u547D\u540D\u6216\u522A\u9664\u6642\uFF0C\u6703\u81EA\u52D5\u540C\u6B65\u6216\u6E05\u7406\u5C0D\u61C9\u7684\u55AE\u5716\u8986\u5BEB\u7D00\u9304\uFF1B\u57F7\u884C\u300C\u91CD\u8A2D\u8A2D\u5B9A\u300D\u6642\u6703\u4E00\u4F75\u6E05\u9664\u6240\u6709\u55AE\u5716\u81EA\u8A02\u80CC\u666F\uFF0C\u4E26\u4FDD\u7559\u4ECB\u9762\u8A9E\u8A00\u9078\u64C7\u3002\n\n#### Callout \u5167\u90E8\u6392\u7248\u8207\u9593\u8DDD\u5B8C\u5584\n\n- \u65B0\u589E\u5DE2\u72C0 Callout \u7684\u7368\u7ACB\u300C\u5DE2\u72C0\u5361\u7247\u4E0A\u5916\u8DDD\u300D\u8207\u300C\u5DE2\u72C0\u5361\u7247\u4E0B\u5916\u8DDD\u300D\u3002\n- \u65B0\u589E Callout \u5167\u90E8\u5206\u9694\u7DDA\u7684\u300C\u5206\u9694\u7DDA\u4E0A\u9593\u8DDD\u300D\u8207\u300C\u5206\u9694\u7DDA\u4E0B\u9593\u8DDD\u300D\u3002\n- \u5C07 Callout \u5167\u90E8\u5716\u7247\u64F4\u5145\u70BA\u300CCallout \u5167\u90E8\u5D4C\u5165\u5F0F\u5167\u5BB9\u300D\uFF0C\u7D71\u4E00\u63A7\u5236\u5167\u90E8\u5716\u7247\u8207\u5DF2\u555F\u7528\u5D4C\u5165\u5361\u7247\u7684\u6700\u5927\u5BEC\u5EA6\u3001\u5713\u89D2\u8207\u4E0A\u4E0B\u9593\u8DDD\uFF0C\u4E26\u65B0\u589E\u300C\u672B\u5C3E\u5D4C\u5165\u5F0F\u5167\u5BB9\u4E0B\u9593\u8DDD\u300D\u8207\u300C\u672B\u5C3E\u8868\u683C\u4E0B\u9593\u8DDD\u300D\u3002\n\n#### \u8A2D\u5B9A\u9801\u91CD\u69CB\u8207\u66F4\u65B0\u65E5\u8A8C\u63D0\u793A\u8ABF\u6574\n\n- \u91CD\u69CB\u8A2D\u5B9A\u9801\u5C0E\u89BD\uFF1A\u9996\u9801\u96C6\u4E2D\u5448\u73FE\u4ECB\u9762\u8A9E\u8A00\u3001\u8A2D\u5B9A\u7BA1\u7406\u3001\u66F4\u65B0\u65E5\u8A8C\u8207\u5341\u500B\u7D71\u4E00\u5206\u985E\u5165\u53E3\uFF1B\u300C\u7DE8\u8F2F\u6A21\u5F0F\u300D\u8207\u300C\u95B1\u8B80\u6A21\u5F0F\u300D\u5207\u63DB\u79FB\u81F3\u5404\u5206\u985E\u8A73\u7D30\u9801\u9762\u9802\u90E8\u4E26\u5728\u5206\u985E\u9593\u5171\u4EAB\uFF0C\u8A73\u7D30\u9801\u9762\u63A1\u7528\u6A19\u984C\u53F3\u5074\u7DCA\u6E4A\u5FBD\u7AE0\u8207\u53EF\u6C34\u5E73\u6372\u52D5\u7684\u5206\u7D44\uFF0FH1\u2013H6 \u5206\u9801\u5217\uFF1BObsidian 1.13 \u53CA\u4EE5\u4E0A\u7248\u672C\u7684\u539F\u751F\u8A2D\u5B9A\u641C\u5C0B\u540C\u6642\u6DB5\u84CB\u5169\u7A2E\u6A21\u5F0F\u4E26\u6A19\u793A\u6240\u5C6C\u6A21\u5F0F\u3002\n- \u53D6\u6D88\u5916\u639B\u7A0B\u5F0F\u66F4\u65B0\u6216\u9996\u6B21\u5B89\u88DD\u6642\u7684\u66F4\u65B0\u65E5\u8A8C\u81EA\u52D5\u5F48\u51FA\u8996\u7A97\uFF0C\u6539\u70BA\u5728\u8A2D\u5B9A\u9801\u9996\u9801\u7684\u300C\u66F4\u65B0\u65E5\u8A8C\u300D\u5217\u986F\u793A\u9192\u76EE\u63D0\u793A\uFF0C\u624B\u52D5\u958B\u555F\u6AA2\u8996\u5F8C\u9084\u539F\u70BA\u4E00\u822C\u6A23\u5F0F\u3002\n- \u6539\u5584\u8A2D\u5B9A\u9801\u63D0\u793A\u6846\u7248\u9762\u8207\u6A23\u5F0F\uFF0C\u4EE5\u53CA\u5206\u9801\u6307\u793A\u5668\u52D5\u6548\u3001\u9762\u677F\u5207\u63DB\u8207\u9375\u76E4\u7126\u9EDE\u540C\u6B65\u3002\n\n#### \u554F\u984C\u4FEE\u6B63\u8207\u6539\u5584\n\n- \u5B8C\u5584\u7368\u7ACB\u5F48\u51FA\u8996\u7A97\uFF08Pop-out Window\uFF09\u4E0B\u7684\u6A23\u5F0F\u8B8A\u6578\u3001\u8868\u683C\u7A7A\u767D\u884C\u3001\u5D4C\u5165\u5A92\u9AD4\u3001Mermaid \u5716\u8868\u3001\u900F\u660E\u5716\u7247\u80CC\u666F\u8207\u53F3\u9375\u9078\u55AE\u639B\u8F09\u53CA\u95DC\u9589\u6E05\u7406\u3002\n- \u4FEE\u6B63\u7DE8\u8F2F\u6A21\u5F0F\u4E0B\u5F15\u7528\u5340\u584A\u5167\u6A19\u984C\u8AA4\u89F8\u767C\u5167\u6587\u300C\u7DCA\u9130\u5F15\u7528\u5340\u584A\u9593\u8DDD\u300D\u7684\u554F\u984C\uFF1B\u4FEE\u6B63\u7DE8\u8F2F\u6A21\u5F0F Callout \u5167\u6A19\u984C\u5F8C\u7A7A\u767D\u884C\u898F\u5247\u8AA4\u5957\u7528\u5230\u4E00\u822C\u7A7A\u767D\u884C\uFF0C\u4EE5\u53CA\u6E32\u67D3\u5F8C\u6A19\u984C\u5F8C\u9996\u500B\u5143\u7D20\u9593\u8DDD\u672A\u751F\u6548\u7684\u554F\u984C\uFF1B\u4FEE\u6B63\u95B1\u8B80\u6A21\u5F0F\u4E0B\u5F15\u7528\u5340\u584A\u5DE2\u72C0\u7D50\u69CB\u4E2D\u6A19\u984C\u5F8C\u7A0B\u5F0F\u78BC\u5340\u584A\u3001\u8868\u683C\u3001\u5716\u7247\u8207 Callout \u9593\u8DDD\u907A\u6F0F\u7684\u554F\u984C\u3002\n- \u4FEE\u6B63\u672A\u555F\u7528\u76EE\u524D\u6A21\u5F0F\u5716\u7247\u6A21\u7D44\u6642\u4ECD\u986F\u793A\u5716\u7247\u80CC\u666F\u53F3\u9375\u9078\u55AE\u7684\u554F\u984C\uFF1B\u4FEE\u6B63\u55AE\u5716\u80CC\u666F\u8996\u7A97\u5728\u5716\u7247\u5C1A\u672A\u8F09\u5165\u5B8C\u6210\u3001\u81EA\u52D5\u588A\u5E95\u95DC\u9589\u6216 CORS \u56DE\u9000\u95DC\u9589\u6642\u7684\u72C0\u614B\u63D0\u793A\uFF1B\u4FEE\u6B63\u5168\u87A2\u5E55\u6AA2\u8996\u5716\u7247\u8996\u7A97\u4E2D\u7684\u9023\u7D50\u7247\u6BB5\u6A19\u8A18\uFF08`#no-bg` / `#light-bg`\uFF09\u6BD4\u5C0D\uFF0C\u4E26\u6E1B\u5C11\u7121\u9700\u5206\u6790\u6642\u7684\u91CD\u8907\u50CF\u7D20\u8B80\u53D6\u3002\n- \u7D71\u4E00\u8F09\u5165\u8207\u532F\u5165\u8A2D\u5B9A\u6642\u7684\u6578\u503C\u7BC4\u570D\u9A57\u8B49\uFF0C\u4E26\u7D30\u5316\u4FEE\u6539\u8A2D\u5B9A\u5F8C\u7684\u5C40\u90E8\u91CD\u65B0\u6574\u7406\u7BC4\u570D\uFF0C\u907F\u514D\u7121\u95DC\u6A21\u7D44\u91CD\u8907\u8A08\u7B97\u3002\n\n#### \u5347\u7D1A\u8207\u76F8\u5BB9\u6027\u63D0\u9192\n\n- **\u79FB\u9664\u5716\u7247\u908A\u6846\u5BEC\u5EA6\u9078\u9805\uFF1A** \u5167\u6587\u8207 Callout \u5716\u7247\u7684\u908A\u6846\u5BEC\u5EA6\u8A2D\u5B9A\uFF08`borderPx`\uFF09\u53CA\u5167\u90E8 CSS \u8B8A\u6578 `--rl-*-image-border-px`\u3001`--rl-*-callout-image-border-px` \u5DF2\u79FB\u9664\u3002\u820A\u8A2D\u5B9A\u6A94\u82E5\u5305\u542B\u8A72\u6B04\u4F4D\u4ECD\u53EF\u6B63\u5E38\u8F09\u5165\u8207\u532F\u5165\uFF0C\u6703\u81EA\u52D5\u5FFD\u7565\u3002\n- **\u5347\u7D1A\u5F8C\u9810\u8A2D\u555F\u7528\u7684\u65B0\u529F\u80FD\uFF1A**\n  - \u300C\u5F71\u97F3\u8207\u672C\u5730\u5A92\u9AD4\u6392\u7248\u300D\u9810\u8A2D\u958B\u555F\u3002\u82E5\u5DF2\u555F\u7528\u300C\u5D4C\u5165\u5F0F\u5167\u5BB9\u300D\uFF08\u539F\u300C\u5716\u7247\u300D\uFF09\u6A21\u7D44\uFF0C\u5716\u7247\u7684\u6700\u5927\u5BEC\u5EA6\u3001\u5713\u89D2\u8207\u4E0A\u4E0B\u9593\u8DDD\u4E5F\u6703\u5957\u7528\u5230\u652F\u63F4\u7684\u5A92\u9AD4\u5D4C\u5165\uFF1B\u82E5\u53EA\u9700\u8ABF\u6574\u4E00\u822C\u5716\u7247\uFF0C\u53EF\u5728\u300C\u5D4C\u5165\u5F0F\u5167\u5BB9\u300D\u5206\u5340\u95DC\u9589\u8A72\u958B\u95DC\u3002\n  - \u300C\u900F\u660E\u5716\u7247\u80CC\u666F\u300D\u7684\u81EA\u52D5\u588A\u5E95\u9810\u8A2D\u958B\u555F\uFF08\u6DF1\u8272\u6A21\u5F0F\u8207\u8DE8\u7DB2\u57DF\u5916\u9023\u56DE\u9000\u9810\u8A2D\u4F7F\u7528\u4E2D\u6027\u6DFA\u7070 `#dcdfe4`\uFF0C\u6DFA\u8272\u6A21\u5F0F\u9810\u8A2D\u95DC\u9589\uFF09\uFF1B\u82E5\u4E0D\u9700\u8981\uFF0C\u53EF\u5728\u300C\u5D4C\u5165\u5F0F\u5167\u5BB9 \u2192 \u900F\u660E\u5716\u7247\u80CC\u666F\u300D\u4E2D\u95DC\u9589\u3002\n- **Callout \u65B0\u589E\u9593\u8DDD\u8AAA\u660E\uFF1A** \u555F\u7528 Callout \u6A21\u7D44\u5F8C\uFF0C\u5167\u90E8\u5206\u9694\u7DDA\u8207\u5167\u90E8\u5D4C\u5165\u5F0F\u5167\u5BB9\u4E0A\u4E0B\u9593\u8DDD\u5C07\u4F9D\u65B0\u9810\u8A2D\u503C\u751F\u6548\uFF1B\u300C\u5DE2\u72C0\u5361\u7247\u4E0A\uFF0F\u4E0B\u5916\u8DDD\u300D\u8207\u300C\u672B\u5C3E\u8868\u683C\u4E0B\u9593\u8DDD\u300D\u5347\u7D1A\u6642\u6703\u81EA\u52D5\u7E7C\u627F\u539F\u5148\u5132\u5B58\u7684 Callout \u5916\u8DDD\u8207 Callout \u8868\u683C\u4E0B\u9593\u8DDD\u3002\n- **\u66F4\u56B4\u683C\u7684\u6578\u503C\u908A\u754C\u9A57\u8B49\uFF1A** \u8A2D\u5B9A\u4E2D\u7684\u8D8A\u754C\u6216\u7121\u6548\u6578\u503C\u6703\u5728\u8F09\u5165\u8207\u532F\u5165\u6642\u4F9D\u55AE\u9805\u9084\u539F\u70BA\u9810\u8A2D\u503C\uFF08\u4F8B\u5982\u7DE8\u8F2F\u6A21\u5F0F\u4E0B\u50C5\u4F5C\u7528\u65BC\u5167\u8DDD\u6216\u7A7A\u767D\u884C\u7684\u6B04\u4F4D\u4E0D\u518D\u63A5\u53D7\u8CA0\u503C\uFF09\u3002\n- **\u8A2D\u5B9A\u8207\u7248\u672C\u76F8\u5BB9\uFF1A** \u65E2\u6709\u8A2D\u5B9A\uFF08schemaVersion 1\u30012\u30013\uFF09\u8207 JSON \u6A94\u6848\u53EF\u81EA\u52D5\u79FB\u8F49\u76F8\u5BB9\uFF1B\u4F46\u5F9E `1.2.0` \u532F\u51FA\u7684 JSON \u5305\u542B\u65B0\u589E\u6B04\u4F4D\uFF0C\u820A\u7248\u672C\uFF08`1.0.4` \u53CA\u66F4\u65E9\u7248\u672C\uFF09\u7121\u6CD5\u8FA8\u8B58\u3002\u6700\u4F4E\u652F\u63F4\u7684 Obsidian \u7248\u672C\u70BA `1.12.7`\uFF0C\u539F\u751F\u8A2D\u5B9A\u641C\u5C0B\u9700\u8981 Obsidian `1.13` \u53CA\u4EE5\u4E0A\u7248\u672C\u3002\n\n## 1.0.4\n\n#### \u76F8\u5BB9 Obsidian 1.15 \u7684 Mermaid \u5716\u8868\n\n- \u652F\u63F4 Obsidian 1.15 \u65B0\u7248 Mermaid \u6E32\u67D3\u5F15\u64CE\uFF0C\u5728\u4FDD\u7559\u76F4\u5411\u5716\u7F6E\u4E2D\u8207\u6700\u5927\u5BEC\u5EA6\u63A7\u5236\u7684\u540C\u6642\uFF0C\u76F8\u5BB9\u539F\u751F\u7684\u5716\u8868\u81EA\u9069\u61C9\u3001\u7E2E\u653E\u8207\u5E73\u79FB\u3002\n- Obsidian 1.15 \u53CA\u4EE5\u4E0A\u7248\u672C\u5DF2\u539F\u751F\u652F\u63F4\u5716\u8868\u81EA\u9069\u61C9\u8207\u7E2E\u653E\u5E73\u79FB\uFF0C\u8A2D\u5B9A\u9801\u4E2D\u7684\u300C\u6A6B\u5411\u5716\u6700\u5C0F\u5BEC\u5EA6\u300D\u5728\u8A72\u7248\u672C\u8D77\u81EA\u52D5\u505C\u7528\u4E26\u986F\u793A\u8AAA\u660E\u63D0\u793A\uFF1B1.15 \u4EE5\u4E0B\u7248\u672C\u4ECD\u53EF\u6B63\u5E38\u8ABF\u6574\u3002\n- \u5C07\u300C\u76F4\u5411\u5224\u5B9A\u5BEC\u9AD8\u6BD4\u300D\u7684\u9810\u8A2D\u503C\u5F9E `1` \u8ABF\u6574\u70BA `0.8`\uFF0C\u65E2\u6709\u8A2D\u5B9A\u4E2D\u7684\u6578\u503C\u4E0D\u6703\u88AB\u8986\u84CB\u3002\n\n#### \u5176\u4ED6\u8ABF\u6574\u8207\u4FEE\u6B63\n\n- \u5C07\u95B1\u8B80\u6A21\u5F0F\u4E0B Callout \u5167\u90E8\u4E94\u7D1A\u3001\u516D\u7D1A\u6A19\u984C\uFF08H5\u3001H6\uFF09\u5E95\u90E8\u9593\u8DDD\u7684\u9810\u8A2D\u503C\u5F9E `-4px`\u3001`-2px` \u8ABF\u6574\u70BA `4px`\u3001`2px`\u3002\n- \u4FEE\u6B63\u66F4\u65B0\u8AAA\u660E\u5F48\u51FA\u8996\u7A97\u5E95\u90E8\u6309\u9215\u4E0A\u65B9\u51FA\u73FE\u591A\u9918\u5206\u9694\u7DDA\u7684\u554F\u984C\u3002\n\n## 1.0.3\n\n#### \u65B0\u589E\u8868\u683C\u6392\u7248\u8A2D\u5B9A\n\n\u73FE\u5728\u8868\u683C\u5167\u53EF\u4EE5\u8ABF\u6574\u884C\u9AD8\u8207\u6BB5\u843D\u9593\u8DDD\u3002\n\n#### UI \u66F4\u65B0\n\n- \u66F4\u6539\u4E86\u300C\u8A2D\u5B9A\u7BA1\u7406\u300D\u6309\u9215\u7684\u7248\u9762\u914D\u7F6E\uFF0C\u73FE\u5728\u66F4\u70BA\u7DCA\u6E4A\u3002\n- \u73FE\u5728\u53EF\u4EE5\u96A8\u6642\u6AA2\u8996\u66F4\u65B0\u65E5\u8A8C\u3002\n- \u66F4\u6539\u4E86\u66F4\u65B0\u8AAA\u660E\u5F48\u51FA\u8996\u7A97\uFF0C\u589E\u52A0\u4E86\u300C\u6AA2\u8996\u5B8C\u6574\u65E5\u8A8C\u300D\u7684\u9023\u7D50\u3002\n\n\n## 1.0.2\n\n#### \u4FEE\u6B63\u95B1\u8B80\u6A21\u5F0F\u4E0B\u7684\u6E05\u55AE\u884C\u9AD8\n\n\u4E00\u822C\u6E05\u55AE\u3001\u5DE2\u72C0\u6E05\u55AE\u8207\u4EFB\u52D9\u6E05\u55AE\u73FE\u5728\u6703\u8DDF\u96A8\u300C\u5167\u6587\u884C\u9AD8\u300D\u8A2D\u5B9A\u3002Callout \u8207\u5F15\u7528\u5340\u584A\u5167\u7684\u6E05\u55AE\u5247\u6703\u8DDF\u96A8\u5404\u81EA\u7684\u300C\u5167\u90E8\u5167\u6587\u884C\u9AD8\u300D\u8A2D\u5B9A\u3002\n\n#### \u6539\u5584\u66F4\u65B0\u8AAA\u660E\u5F48\u51FA\u8996\u7A97\n\n\u91CD\u65B0\u8A2D\u8A08\u66F4\u65B0\u8AAA\u660E\u5F48\u51FA\u8996\u7A97\uFF0C\u6539\u5584\u8996\u7A97\u5167\u7684\u6587\u5B57\u6392\u7248\u3002\n\n## 1.0.1\n\n#### \u4FEE\u6B63\u4F7F\u7528\u65B9\u5411\u9375\u4E0A\u4E0B\u79FB\u52D5\u8F38\u5165\u6E38\u6A19\u6642\uFF0C\u6E38\u6A19\u6703\u8DF3\u904E\u90E8\u5206\u7A7A\u767D\u884C\u7684\u554F\u984C\u3002\n\n\u7DE8\u8F2F\u6A21\u5F0F\u4E2D\u7684\u4E0A\u3001\u4E0B\u65B9\u5411\u9375\u73FE\u5728\u53EF\u4EE5\u9010\u884C\u505C\u7559\u5728\u88AB\u5916\u639B\u7A0B\u5F0F\u58D3\u7E2E\u7684\u7A7A\u767D\u884C\u4E0A\uFF0C\u4E5F\u652F\u63F4\u4F7F\u7528 Shift + \u2191/\u2193 \u8DE8\u8D8A\u9019\u4E9B\u7A7A\u767D\u884C\u64F4\u5927\u9078\u53D6\u7BC4\u570D\u3002\n\n#### \u5176\u4ED6\u4FEE\u6B63\n\n- \u4FEE\u6B63\u7121\u6CD5\u532F\u5165\u8A2D\u5B9A\u7684\u554F\u984C\u3002\n- \u4FEE\u6B63\u91CD\u8A2D\u8A2D\u5B9A\u6642\u6C92\u6709\u986F\u793A\u4EFB\u4F55\u63D0\u793A\u7684\u554F\u984C\u3002\n\n## 1.0.0\n\n#### \u4FEE\u6B63\u4F7F\u7528\u65B9\u5411\u9375\u4E0A\u4E0B\u79FB\u52D5\u8F38\u5165\u6E38\u6A19\u6642\uFF0C\u6E38\u6A19\u6703\u8DF3\u904E\u90E8\u5206\u7A7A\u767D\u884C\u7684\u554F\u984C\u3002\n\n\u7DE8\u8F2F\u6A21\u5F0F\u4E2D\u7684\u4E0A\u3001\u4E0B\u65B9\u5411\u9375\u73FE\u5728\u53EF\u4EE5\u9010\u884C\u505C\u7559\u5728\u88AB\u5916\u639B\u7A0B\u5F0F\u58D3\u7E2E\u7684\u7A7A\u767D\u884C\u4E0A\uFF0C\u4E5F\u652F\u63F4\u4F7F\u7528 Shift + \u2191/\u2193 \u8DE8\u8D8A\u9019\u4E9B\u7A7A\u767D\u884C\u64F4\u5927\u9078\u53D6\u7BC4\u570D\u3002\n\n## 0.2.0\n\n- **\u539F\u751F\u8A2D\u5B9A\u641C\u5C0B\uFF1A** Obsidian 1.13 \u53CA\u4EE5\u4E0A\u7248\u672C\u652F\u63F4\u641C\u5C0B\u76EE\u524D\u7DE8\u8F2F\u6216\u95B1\u8B80\u6A21\u5F0F\u7684\u8A2D\u5B9A\uFF0C\u4E26\u53EF\u76F4\u63A5\u5B9A\u4F4D\u5404\u5C64\u7D1A\u6A19\u984C\u9078\u9805\u3002\n- **\u66F4\u7C21\u6F54\u7684\u8A2D\u5B9A\u5C0E\u89BD\uFF1A** \u9996\u9801\u96C6\u4E2D\u63D0\u4F9B\u5168\u57DF\u8A2D\u5B9A\u3001\u6A21\u5F0F\u5207\u63DB\u8207\u5206\u985E\u5165\u53E3\uFF0C\u5404\u5206\u985E\u5728\u7368\u7ACB\u7684\u8A73\u7D30\u9801\u9762\u4E2D\u4F7F\u7528\u539F\u751F\u63A7\u5236\u9805\u5448\u73FE\u3002\n- **\u76F8\u5BB9\u6027\u6539\u9032\uFF1A** \u8A2D\u5B9A\u532F\u5165\u3001\u532F\u51FA\u63A1\u7528\u539F\u751F\u5143\u7D20\u5EFA\u7ACB\u65B9\u6CD5\uFF0C\u6539\u5584\u7368\u7ACB\u8996\u7A97\u4E2D\u7684 Mermaid \u5716\u8868\u8B58\u5225\u3002\n\n\u65E2\u6709\u8A2D\u5B9A\u8207\u8A2D\u5B9A\u6A94\u4FDD\u6301\u76F8\u5BB9\uFF0C\u6700\u4F4E\u652F\u63F4\u7684 Obsidian \u7248\u672C\u70BA 1.12.7\u3002\n\n## 0.1.0\n\n\u9996\u6B21\u767C\u5E03\u3002\n\n- **\u5169\u7A2E\u6A21\u5F0F\u7368\u7ACB\u8A2D\u5B9A\uFF1A** \u5373\u6642\u9810\u89BD\u8207\u95B1\u8B80\u6A21\u5F0F\u5404\u81EA\u64C1\u6709\u6A21\u7D44\u958B\u95DC\u8207\u6392\u7248\u53C3\u6578\uFF0C\u4FEE\u6539\u5F8C\u7ACB\u5373\u751F\u6548\u4E26\u81EA\u52D5\u5132\u5B58\u3002\n- **\u5167\u6587\u8207\u5167\u5BB9\u6392\u7248\uFF1A** \u8ABF\u6574\u5167\u6587\u3001\u6E05\u55AE\u3001\u6A19\u984C\u3001Callout\uFF08\u63D0\u793A\u5340\u584A\uFF09\u3001\u5F15\u7528\u5340\u584A\u3001\u5716\u7247\u3001\u8868\u683C\u8207\u7A0B\u5F0F\u78BC\u5340\u584A\u7684\u884C\u9AD8\u3001\u9593\u8DDD\u8207\u5916\u89C0\uFF0C\u4E26\u4F9D\u6A19\u984C\u5F8C\u7DCA\u63A5\u7684\u5167\u5BB9\u985E\u578B\u8A2D\u5B9A\u929C\u63A5\u9593\u8DDD\u3002\n- **Mermaid \u5716\u8868\u7248\u9762\u914D\u7F6E\uFF1A** \u63A7\u5236\u5716\u8868\u5BEC\u5EA6\u8207\u7F6E\u4E2D\u986F\u793A\uFF0C\u70BA\u8F03\u5BEC\u7684\u5716\u8868\u63D0\u4F9B\u6C34\u5E73\u6372\u52D5\u3002\n- **\u8A2D\u5B9A\u7BA1\u7406\uFF1A** \u652F\u63F4\u6309\u5206\u5340\u6216\u5168\u90E8\u9084\u539F\u9810\u8A2D\u6392\u7248\uFF0C\u4EE5\u53CA\u900F\u904E JSON \u6A94\u6848\u532F\u5165\u3001\u532F\u51FA\u5B8C\u6574\u8A2D\u5B9A\u3002\n- **\u591A\u8A9E\u8A00\u8A2D\u5B9A\uFF1A** \u652F\u63F4\u7E41\u9AD4\u4E2D\u6587\u3001\u7C21\u9AD4\u4E2D\u6587\u3001\u82F1\u6587\u3001\u65E5\u6587\uFF0C\u4E5F\u53EF\u8DDF\u96A8 Obsidian \u7684\u4ECB\u9762\u8A9E\u8A00\u3002\n";

// RELEASE_NOTES_ja.md
var RELEASE_NOTES_ja_default = "# Refined Layout \u30EA\u30EA\u30FC\u30B9\u30CE\u30FC\u30C8\n\n[English](RELEASE_NOTES.md) | [\u7B80\u4F53\u4E2D\u6587](RELEASE_NOTES_zh-CN.md) | [\u7E41\u9AD4\u4E2D\u6587](RELEASE_NOTES_zh-TW.md) | **\u65E5\u672C\u8A9E**\n\n## 1.2.2\n\n#### Obsidian 1.16 \u3078\u306E\u5BFE\u5FDC\u3068\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u6539\u5584\n\n- Obsidian 1.16 \u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u7248\u306E `.webview-frame` / `<webview>` \u57CB\u3081\u8FBC\u307F\u30DB\u30B9\u30C8\u304A\u3088\u3073\u95B2\u89A7\u30D3\u30E5\u30FC\u306E\u672C\u6587\u30ED\u30FC\u30AB\u30EB\u753B\u50CF\uFF08`.image-embed`\uFF09\u306B\u5BFE\u5FDC\u3057\u3001\u52D5\u753B\u30FB\u97F3\u697D\u30FB\u30DD\u30C3\u30C9\u30AD\u30E3\u30B9\u30C8\u3084\u72EC\u7ACB Web \u57CB\u3081\u8FBC\u307F\u30AB\u30FC\u30C9\u306E\u4E2D\u592E\u63C3\u3048\u3001\u6700\u5927\u5E45\u4E0A\u9650\u3001\u7E26\u6A2A\u6BD4\u306E\u7DAD\u6301\u3001\u89D2\u306E\u4E38\u307F\u3092\u5FA9\u5143\u3057\u307E\u3057\u305F\u3002\n- Obsidian 1.16 \u306E\u753B\u50CF `#invert` \u6307\u5B9A\u306B\u5BFE\u5FDC\u3057\u307E\u3057\u305F\u3002\u30C0\u30FC\u30AF\u30E2\u30FC\u30C9\u3067\u63CF\u753B\u4E2D\u306E\u753B\u50CF\u306B\u5B9F\u969B\u306B\u53CD\u8EE2\u30D5\u30A3\u30EB\u30BF\u30FC\uFF08`invert(...)`\uFF09\u304C\u9069\u7528\u3055\u308C\u3066\u3044\u308B\u5834\u5408\u306E\u307F\u81EA\u52D5\u80CC\u666F\u3092\u30B9\u30AD\u30C3\u30D7\u3057\u3001\u672A\u53CD\u8EE2\u306E\u5916\u90E8\u753B\u50CF\u3084\u30D5\u30EB\u30B9\u30AF\u30EA\u30FC\u30F3\u753B\u50CF\u8868\u793A\uFF08Lightbox\uFF09\u3067\u306F\u5F15\u304D\u7D9A\u304D\u81EA\u52D5\u80CC\u666F\u3092\u9069\u7528\u3057\u307E\u3059\u3002\u3042\u308F\u305B\u3066\u500B\u5225\u80CC\u666F\u30C0\u30A4\u30A2\u30ED\u30B0\u3067\u306E `#invert` \u72B6\u614B\u8868\u793A\u3068\u3001\u4E0D\u900F\u904E\u5F62\u5F0F\u306E\u5916\u90E8\u753B\u50CF\u306B\u5BFE\u3059\u308B CORS \u30D5\u30A9\u30FC\u30EB\u30D0\u30C3\u30AF\u8AA4\u8868\u793A\u3092\u4FEE\u6B63\u3057\u307E\u3057\u305F\u3002\n- Obsidian 1.16 \u4EE5\u964D\u3067\u30ED\u30FC\u30AB\u30EB\u306E `app://` \u753B\u50CF\u304C Canvas \u306E\u30AF\u30ED\u30B9\u30AA\u30EA\u30B8\u30F3\u5236\u9650\u306B\u3088\u308A\u8AA4\u3063\u3066 CORS \u30D5\u30A9\u30FC\u30EB\u30D0\u30C3\u30AF\u3078\u56DE\u3063\u3066\u3044\u305F\u554F\u984C\u3092\u4FEE\u6B63\u3057\u3001`vault.readBinary` \u306B\u3088\u308B\u975E\u540C\u671F\u30C7\u30B3\u30FC\u30C9\u3067\u6B63\u78BA\u306A\u900F\u904E\u30D4\u30AF\u30BB\u30EB\u5224\u5B9A\u3092\u884C\u3046\u3088\u3046\u306B\u3057\u307E\u3057\u305F\u3002\n- \u5358\u72EC\u914D\u7F6E\u306E\u753B\u50CF\u3068\u3001\u6587\u7AE0\u3068\u6DF7\u5728\u3059\u308B\u30A4\u30F3\u30E9\u30A4\u30F3\u753B\u50CF\u3084\u540C\u3058\u884C\u306B\u4E26\u3076\u753B\u50CF\u3092\u533A\u5225\u3057\u3001\u30A4\u30F3\u30E9\u30A4\u30F3\u30FB\u6A2A\u4E26\u3073\u753B\u50CF\u304C\u5F37\u5236\u7684\u306B\u4E2D\u592E\u63C3\u3048\u3084\u62E1\u5927\u3055\u308C\u306A\u3044\u3088\u3046\u306B\u3057\u307E\u3057\u305F\u3002\u300C\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4 \u2192 \u57CB\u3081\u8FBC\u307F\u306E\u5207\u308A\u66FF\u3048\u300D\u306B\u300C\u6539\u884C\u76F4\u5F8C\u306E\u72EC\u7ACB\u753B\u50CF\u30EC\u30A4\u30A2\u30A6\u30C8\u300D\uFF08\u521D\u671F\u72B6\u614B\u30AA\u30F3\u3001\u53B3\u5BC6\u306A\u6539\u884C\u304C\u6709\u52B9\u306A\u5834\u5408\u306F Obsidian \u6A19\u6E96\u306E\u30A4\u30F3\u30E9\u30A4\u30F3\u8868\u793A\u3092\u7DAD\u6301\uFF09\u3092\u3001\u300C\u900F\u904E\u753B\u50CF\u306E\u80CC\u666F\u300D\u306B\u300C\u30A4\u30F3\u30E9\u30A4\u30F3\u753B\u50CF\u306E\u81EA\u52D5\u80CC\u666F\u300D\uFF08\u521D\u671F\u72B6\u614B\u30AA\u30D5\uFF09\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002\n- \u95B2\u89A7\u30D3\u30E5\u30FC\u306E\u30EA\u30B9\u30C8\u5185\u306B\u3042\u308B\u5358\u72EC\u306E\u5916\u90E8\u753B\u50CF\u306B\u3082\u89D2\u306E\u4E38\u307F\u3092\u9069\u7528\u3057\u307E\u3057\u305F\uFF08\u5DE6\u63C3\u3048\u3092\u7DAD\u6301\uFF09\u3002\u753B\u50CF\u306E\u307F\u306E\u8868\u30BB\u30EB\uFF08\u7DE8\u96C6\u30FB\u95B2\u89A7\u30D3\u30E5\u30FC\u306E\u672C\u6587\u30FBCallout\u30FB\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\uFF09\u3067\u306F\u30B3\u30F3\u30C6\u30CA\u306E\u89D2\u306E\u4E38\u307F\u3068\u900F\u904E\u753B\u50CF\u306E\u81EA\u52D5\u80CC\u666F\u3092\u9069\u7528\u3057\u3001\u6587\u5B57\u3092\u542B\u3080\u30BB\u30EB\u306F\u30A4\u30F3\u30E9\u30A4\u30F3\u6271\u3044\u3092\u7DAD\u6301\u3057\u307E\u3059\u3002\n\n#### \u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u306E\u8FFD\u52A0\u3068\u30B9\u30BF\u30A4\u30EB\u5206\u96E2\u306E\u62E1\u5145\n\n- \u300C\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u300D\u30AB\u30C6\u30B4\u30EA\u30FC\u306B\u300C\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u300D\u30B0\u30EB\u30FC\u30D7\u3092\u8FFD\u52A0\u3057\u3001\u7DE8\u96C6\u30D3\u30E5\u30FC\u3068\u95B2\u89A7\u30D3\u30E5\u30FC\u305D\u308C\u305E\u308C\u3067\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u753B\u50CF\u30FB\u6709\u52B9\u5316\u3057\u305F\u57CB\u3081\u8FBC\u307F\u30AB\u30FC\u30C9\u306E\u6700\u5927\u5E45\u3001\u89D2\u306E\u4E38\u307F\u3001\u4E0A\u4E0B\u9593\u9694\u3001\u898B\u51FA\u3057\u76F4\u5F8C\u306E\u9593\u9694\u3092\u8ABF\u6574\u3067\u304D\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u305F\uFF08\u30CD\u30A4\u30C6\u30A3\u30D6\u8A2D\u5B9A\u691C\u7D22\u306B\u3082\u5BFE\u5FDC\uFF09\u3002\n- \u300CCallout \u2192 \u30AB\u30FC\u30C9\u306E\u5185\u5074\u4F59\u767D\u300D\u306B\u300C\u672C\u6587\u30A8\u30EA\u30A2\u306E\u5DE6\u30A4\u30F3\u30C7\u30F3\u30C8\u3092\u5F37\u5236\u89E3\u9664\u300D\u5207\u308A\u66FF\u3048\uFF08\u30D3\u30E5\u30FC\u3054\u3068\u306B\u72EC\u7ACB\u3001\u521D\u671F\u72B6\u614B\u30AA\u30D5\uFF09\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002\u30AB\u30FC\u30C9\u81EA\u4F53\u306E\u5185\u5074\u4F59\u767D\u3084\u4E0A\u4E0B\u9593\u9694\u306B\u306F\u89E6\u308C\u305A\u3001`.callout-content` \u306E\u5DE6\u5074\u306E\u4F59\u767D\u306E\u307F\u3092 0 \u306B\u30EA\u30BB\u30C3\u30C8\u3057\u307E\u3059\u3002\n- \u57CB\u3081\u8FBC\u307F\u30CE\u30FC\u30C8\uFF08`.markdown-embed` / `.markdown-embed-content`\uFF09\u3092\u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC\u30FB\u95B2\u89A7\u30D3\u30E5\u30FC\u306E\u4E21\u65B9\u3067\u95B2\u89A7\u30D3\u30E5\u30FC\u306E\u66F8\u5F0F\u306B\u7D71\u4E00\u3057\u3001\u5916\u5074\u306E\u7DE8\u96C6\u30D3\u30E5\u30FC\u30FB\u8868\u30FBCallout\u30FB\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u306E\u30EB\u30FC\u30EB\u304C\u5E72\u6E09\u3057\u306A\u3044\u3088\u3046\u306B\u3057\u307E\u3057\u305F\u3002\n- Dataview \u306E\u30B9\u30BF\u30A4\u30EB\u5206\u96E2\u3092\u62E1\u5145\u3057\u3001\u30D6\u30ED\u30C3\u30AF\u30EC\u30D9\u30EB\u306E Dataview / DataviewJS \u30AF\u30A8\u30EA\uFF08\u30AB\u30B9\u30BF\u30E0\u306E `dataviewJsKeyword` \u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u3084\u6A19\u6E96\u306E\u8868\u30FB\u30EA\u30B9\u30C8\u30D3\u30E5\u30FC\u30B3\u30F3\u30C6\u30CA\u3092\u542B\u3080\uFF09\u306B\u30D7\u30E9\u30B0\u30A4\u30F3\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u304C\u5F71\u97FF\u3057\u306A\u3044\u3088\u3046\u306B\u3057\u307E\u3057\u305F\u3002\u30A4\u30F3\u30E9\u30A4\u30F3\u30AF\u30A8\u30EA\u306F\u5468\u56F2\u306E\u6BB5\u843D\u306B\u5408\u308F\u305B\u3066\u8868\u793A\u3055\u308C\u307E\u3059\u3002\n\n#### \u8A2D\u5B9A\u306E\u30A4\u30F3\u30DD\u30FC\u30C8\u30FB\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u3001\u500B\u5225\u80CC\u666F\u7BA1\u7406\u3001\u30E2\u30D0\u30A4\u30EB\u64CD\u4F5C\u306E\u6539\u5584\n\n- \u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u30FB\u30E2\u30D0\u30A4\u30EB\u5171\u901A\u306E\u30C0\u30A4\u30A2\u30ED\u30B0\u64CD\u4F5C\u306B\u7D71\u4E00\u3057\u3001\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u80CC\u666F\u30C7\u30FC\u30BF\u306E\u6271\u3044\u3092\u5206\u96E2\u3057\u307E\u3057\u305F\u3002\u300C\u8A2D\u5B9A\u3092\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u300D\u306F\u30EF\u30F3\u30AF\u30EA\u30C3\u30AF\u30B3\u30D4\u30FC\u5BFE\u5FDC\u306E\u30E2\u30FC\u30C0\u30EB\u3068\u306A\u308A\u3001\u65E2\u5B9A\u3067\u306F\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u306E\u307F\u3092\u51FA\u529B\uFF08\u30ED\u30FC\u30AB\u30EB\u753B\u50CF\u30D1\u30B9\u3084\u5916\u90E8 URL \u3092\u9664\u5916\uFF09\u3057\u3001\u300C\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u542B\u3081\u308B\u300D\u3092\u30AA\u30F3\u306B\u3059\u308B\u3068\u5B8C\u5168\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7\u3092\u51FA\u529B\u3067\u304D\u307E\u3059\u3002\u300C\u8A2D\u5B9A\u3092\u30A4\u30F3\u30DD\u30FC\u30C8\u300D\u306F JSON \u306E\u8CBC\u308A\u4ED8\u3051\u3068\u300CJSON \u30D5\u30A1\u30A4\u30EB\u304B\u3089\u8AAD\u307F\u8FBC\u3080\u300D\u306B\u5BFE\u5FDC\u3057\u3001\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u306E\u307F\u306E\u30A4\u30F3\u30DD\u30FC\u30C8\u3067\u306F\u73FE\u5728\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3092\u4FDD\u6301\u3001\u5B8C\u5168\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7\u3067\u306F\u7F6E\u304D\u63DB\u3048\u307E\u3059\uFF08\u7A7A\u5165\u529B\u30FBUTF-8 BOM\u30FB\u500B\u5225\u80CC\u666F\u30AA\u30D6\u30B8\u30A7\u30AF\u30C8\u691C\u8A3C\u304A\u3088\u3073\u30A4\u30F3\u30E9\u30A4\u30F3\u30A8\u30E9\u30FC\u8868\u793A\u3092\u8FFD\u52A0\uFF09\u3002\n- \u300C\u900F\u904E\u753B\u50CF\u306E\u80CC\u666F\u7BA1\u7406\u300D\u30E2\u30FC\u30C0\u30EB\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\uFF08\u8A2D\u5B9A\u30DB\u30FC\u30E0\u753B\u9762\u307E\u305F\u306F\u300C\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4 \u2192 \u900F\u904E\u753B\u50CF\u306E\u80CC\u666F\u300D\u304B\u3089\u958B\u3051\u307E\u3059\uFF09\u3002\u4FDD\u5B58\u6E08\u307F\u306E\u500B\u5225\u80CC\u666F\u4EF6\u6570\u30FB\u30BD\u30FC\u30B9\u5225\u5185\u8A33\u30FB\u63A8\u5B9A\u30B5\u30A4\u30BA\u3092\u78BA\u8A8D\u3067\u304D\u3001\u4FDD\u7BA1\u5EAB\u5185\u30ED\u30FC\u30AB\u30EB\u753B\u50CF\u30D5\u30A1\u30A4\u30EB\u306E\u6574\u5408\u6027\u3092\u30AA\u30D5\u30E9\u30A4\u30F3\u3067\u8ABF\u3079\u3066\u672A\u691C\u51FA\u8A18\u9332\u3092\u524A\u9664\u3067\u304D\u308B\u307B\u304B\u3001\u500B\u5225\u524A\u9664\u30FB\u30BD\u30FC\u30B9\u5225\u6D88\u53BB\u30FB\u4E00\u62EC\u6D88\u53BB\uFF08\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u3068\u8A00\u8A9E\u306F\u7DAD\u6301\uFF09\u306B\u5BFE\u5FDC\u3057\u307E\u3059\u3002\n- \u8907\u6570\u30C7\u30D0\u30A4\u30B9\u540C\u671F\u306B\u3088\u308B\u5916\u90E8\u304B\u3089\u306E `data.json` \u5909\u66F4\u3092\u81EA\u52D5\u3067\u53CD\u6620\u3067\u304D\u308B\u3088\u3046\u306B\u3057\u3001\u8A2D\u5B9A\u306E\u4FDD\u5B58\u30AD\u30E5\u30FC\u51E6\u7406\u304A\u3088\u3073\u753B\u50CF\u30D5\u30A1\u30A4\u30EB\u306E\u30EA\u30CD\u30FC\u30E0\u30FB\u524A\u9664\u6642\u306E\u66F4\u65B0\u51E6\u7406\u3092\u6539\u5584\u3057\u307E\u3057\u305F\u3002\n- \u30E2\u30D0\u30A4\u30EB\u7248\u306B\u304A\u3044\u3066\u3001\u500B\u5225\u80CC\u666F\u30C0\u30A4\u30A2\u30ED\u30B0\u304A\u3088\u3073\u8A2D\u5B9A\u306E\u30A4\u30F3\u30DD\u30FC\u30C8\u30FB\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u30C0\u30A4\u30A2\u30ED\u30B0\u3067\u30BD\u30D5\u30C8\u30A6\u30A7\u30A2\u30AD\u30FC\u30DC\u30FC\u30C9\u3092\u52D5\u7684\u306B\u56DE\u907F\u3057\u3001\u30AD\u30FC\u30DC\u30FC\u30C9\u7D42\u4E86\u5F8C\u306B\u30B9\u30AF\u30ED\u30FC\u30EB\u4F4D\u7F6E\u3092\u5FA9\u5143\u3059\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u305F\uFF08\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u7248\u306B\u306F\u5F71\u97FF\u3057\u307E\u305B\u3093\uFF09\u3002\n- \u30E2\u30D0\u30A4\u30EB\u3084\u72ED\u3044\u753B\u9762\u3067\u3001\u8A2D\u5B9A\u753B\u9762\u306E\u300C\u8A2D\u5B9A\u306E\u7BA1\u7406\u300D\u306E\u8AAC\u660E\u6587\u3068\u64CD\u4F5C\u30DC\u30BF\u30F3\u306E\u9593\u306B\u904E\u5EA6\u306A\u4F59\u767D\u304C\u751F\u3058\u308B\u554F\u984C\u3092\u4FEE\u6B63\u3057\u307E\u3057\u305F\u3002\n\n#### \u4FEE\u6B63\u3068\u30A2\u30C3\u30D7\u30B0\u30EC\u30FC\u30C9\u6642\u306E\u6CE8\u610F\u70B9\n\n- \u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC\u3067\u753B\u50CF\u3084 HTML \u57CB\u3081\u8FBC\u307F\u30AB\u30FC\u30C9\u306A\u3069\u306E\u30D6\u30ED\u30C3\u30AF\u57CB\u3081\u8FBC\u307F\u3092\u4E0A\u4E0B\u306E\u77E2\u5370\u30AD\u30FC\u3067\u901A\u904E\u3059\u308B\u969B\u3001\u76F4\u5F8C\u306E\u5727\u7E2E\u3055\u308C\u305F\u7A7A\u884C\u3092\u30B9\u30AD\u30C3\u30D7\u3057\u3084\u3059\u3044\u554F\u984C\u3092\u4FEE\u6B63\u3057\u307E\u3057\u305F\u3002\u307E\u305F\u3001\u7DE8\u96C6\u30D3\u30E5\u30FC\u306E\u30C8\u30C3\u30D7\u30EC\u30D9\u30EB\u76F4\u63A5\u30E1\u30C7\u30A3\u30A2\u306E\u4E0A\u4E0B\u9593\u9694\u3092 `content-box` \u306E\u30D1\u30C7\u30A3\u30F3\u30B0\u3078\u5909\u66F4\u3057\u3001CodeMirror 6 \u306E\u9AD8\u3055\u8A08\u6E2C\u305A\u308C\u3092\u89E3\u6D88\u3057\u307E\u3057\u305F\u3002\n- \u95B2\u89A7\u30D3\u30E5\u30FC\u306E\u8868\u30B9\u30BF\u30A4\u30EB\u304C\u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC\u306E\u8868\u3078\u6F0F\u308C\u51FA\u306A\u3044\u3088\u3046\u306B\u30BB\u30EC\u30AF\u30BF\u30FC\u7BC4\u56F2\u3092\u7D5E\u308A\u8FBC\u307F\u3001\u8868\u5185\u306E\u7A7A\u884C\u76E3\u8996\u3092\u30BB\u30EB\u5358\u4F4D\u306E\u5DEE\u5206\u66F4\u65B0\u3078\u5909\u66F4\u3057\u3066\u5927\u304D\u306A\u8868\u306E\u90E8\u5206\u7DE8\u96C6\u30D1\u30D5\u30A9\u30FC\u30DE\u30F3\u30B9\u3092\u6539\u5584\u3057\u307E\u3057\u305F\u3002\u3042\u308F\u305B\u3066\u95B2\u89A7\u30D3\u30E5\u30FC\u306E\u5916\u90E8\u753B\u50CF\u3067\u660E\u793A\u7684\u306A\u5E45\u6307\u5B9A\u304C\u52B9\u304B\u306A\u3044\u554F\u984C\u3001\u304A\u3088\u3073 Callout\u30FB\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u3067\u5B50\u7D50\u5408\u5B50\u304C `:is()` \u306E\u4E2D\u306B\u5165\u3063\u3066\u3044\u305F\u3053\u3068\u3067\u30B9\u30BF\u30A4\u30EB\u304C\u52B9\u304B\u306A\u3044\u554F\u984C\u3092\u4FEE\u6B63\u3057\u307E\u3057\u305F\u3002\n- **\u7DE8\u96C6\u30D3\u30E5\u30FC\u306B\u304A\u3051\u308B\u6570\u5024\u4E0B\u9650\u306E\u5909\u66F4\uFF1A** \u76F4\u63A5\u30E1\u30C7\u30A3\u30A2\u306E\u9AD8\u3055\u8A08\u6E2C\u4FEE\u6B63\u306B\u3068\u3082\u306A\u3044\u3001\u7DE8\u96C6\u30D3\u30E5\u30FC\u306E\u672C\u6587\u753B\u50CF\u306E\u4E0A\u4E0B\u9593\u9694\u3001\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u57CB\u3081\u8FBC\u307F\u306E\u4E0A\u4E0B\u9593\u9694\u3001\u304A\u3088\u3073\u672C\u6587\u306E\u898B\u51FA\u3057\u76F4\u5F8C\u306E\u30E1\u30C7\u30A3\u30A2\u30AB\u30FC\u30C9\u9593\u9694\u3067\u306F\u8CA0\u306E\u5024\u3092\u53D7\u3051\u4ED8\u3051\u306A\u304F\u306A\u308A\u307E\u3057\u305F\uFF08\u4E0B\u9650\u3092 `0` \u306B\u5909\u66F4\uFF09\u3002\u65E2\u5B58\u8A2D\u5B9A\u3067\u3053\u308C\u3089\u306E\u9805\u76EE\u306B\u8CA0\u306E\u5024\u304C\u4FDD\u5B58\u3055\u308C\u3066\u3044\u308B\u5834\u5408\u306F\u3001\u8AAD\u307F\u8FBC\u307F\u6642\u306B\u8A72\u5F53\u9805\u76EE\u306E\u307F\u521D\u671F\u5024\u3078\u623B\u308A\u307E\u3059\u3002\n\n## 1.2.1\n\n#### Callout \u5185\u306E Mermaid \u56F3\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u3092\u8FFD\u52A0\n\n- Callout \u30AB\u30C6\u30B4\u30EA\u30FC\u306B\u72EC\u7ACB\u3057\u305F\u300CCallout \u5185\u306E Mermaid \u56F3\u300D\u30B0\u30EB\u30FC\u30D7\u3092\u8FFD\u52A0\u3057\u3001\u7DE8\u96C6\u30D3\u30E5\u30FC\u3068\u95B2\u89A7\u30D3\u30E5\u30FC\u305D\u308C\u305E\u308C\u3067 Callout \u5185\u306E Mermaid \u56F3\u306E\u300C\u7E26\u9577\u306E\u56F3\u306E\u6700\u5927\u5E45\u300D\u300C\u7E26\u9577\u3068\u5224\u5B9A\u3059\u308B\u7E26\u6A2A\u6BD4\u300D\u300C\u6A2A\u9577\u306E\u56F3\u306E\u6700\u5C0F\u5E45\u300D\u3092\u500B\u5225\u306B\u8ABF\u6574\u3067\u304D\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u305F\uFF08Obsidian 1.15 \u4EE5\u964D\u3067\u306F\u672C\u6587\u8A2D\u5B9A\u3068\u540C\u69D8\u306B\u300C\u6A2A\u9577\u306E\u56F3\u306E\u6700\u5C0F\u5E45\u300D\u306F\u81EA\u52D5\u7684\u306B\u7121\u52B9\u5316\u3055\u308C\u307E\u3059\uFF09\u3002\n- \u300C\u5185\u90E8\u306E\u4E0A\u306E\u9593\u9694\u300D\uFF08\u5148\u982D\u8981\u7D20\u306E\u5834\u5408\u306F\u30BF\u30A4\u30C8\u30EB\u30D0\u30FC\u3068\u306E\u4F59\u767D\u3092\u7DAD\u6301\uFF09\u3001\u300C\u5185\u90E8\u306E\u4E0B\u306E\u9593\u9694\u300D\u3001\u300C\u672B\u5C3E\u306E Mermaid \u56F3\u306E\u4E0B\u306E\u9593\u9694\u300D\uFF08Mermaid \u56F3\u304C Callout \u306E\u672B\u5C3E\u306B\u3042\u308B\u5834\u5408\u306B\u5185\u90E8\u306E\u4E0B\u306E\u9593\u9694\u3092\u4E0A\u66F8\u304D\uFF09\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002\n- \u65E7\u30D0\u30FC\u30B8\u30E7\u30F3\u304B\u3089\u306E\u30A2\u30C3\u30D7\u30B0\u30EC\u30FC\u30C9\u6642\u3001Callout \u5185\u306E Mermaid \u56F3\u306E\u5E45\u30FB\u7E26\u6A2A\u6BD4\u8A2D\u5B9A\u306F\u4FDD\u5B58\u6E08\u307F\u306E\u672C\u6587 Mermaid \u8A2D\u5B9A\u3092\u81EA\u52D5\u7684\u306B\u5F15\u304D\u7D99\u304E\u3001\u4E0A\u4E0B\u306E\u9593\u9694\u3068\u672B\u5C3E\u306E\u4E0B\u306E\u9593\u9694\u306B\u306F\u65B0\u3057\u3044\u521D\u671F\u5024\u304C\u9069\u7528\u3055\u308C\u307E\u3059\u3002\n\n#### \u4FEE\u6B63\u3068\u6539\u5584\n\n- \u95B2\u89A7\u30D3\u30E5\u30FC\u306E\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u3067\u3001\u6700\u5F8C\u306E\u6BB5\u843D\u306B\u4F59\u5206\u306A\u4E0B\u30DE\u30FC\u30B8\u30F3\u304C\u4ED8\u304F\u554F\u984C\u3092\u4FEE\u6B63\u3057\u307E\u3057\u305F\u3002\n- \u5225\u30A6\u30A3\u30F3\u30C9\u30A6\uFF08\u30DD\u30C3\u30D7\u30A2\u30A6\u30C8\u30A6\u30A3\u30F3\u30C9\u30A6\uFF09\u3067\u306E\u57CB\u3081\u8FBC\u307F\u30E1\u30C7\u30A3\u30A2\u306E\u518D\u8A08\u6E2C\u30B9\u30B1\u30B8\u30E5\u30FC\u30EB\u3092\u30A6\u30A3\u30F3\u30C9\u30A6\u3054\u3068\u306B\u5206\u96E2\u3057\u3001\u8907\u6570\u30A6\u30A3\u30F3\u30C9\u30A6\u9593\u3067\u306E\u5E72\u6E09\u3092\u9632\u304E\u3064\u3064\u3001\u30A6\u30A3\u30F3\u30C9\u30A6\u3092\u9589\u3058\u308B\u969B\u306E\u30AF\u30EA\u30FC\u30F3\u30A2\u30C3\u30D7\u3092\u6539\u5584\u3057\u307E\u3057\u305F\u3002\n- Obsidian \u306E\u30D7\u30E9\u30B0\u30A4\u30F3\u5BE9\u67FB\u30AC\u30A4\u30C9\u30E9\u30A4\u30F3\u306B\u6CBF\u3063\u3066 TypeScript \u306E\u4E92\u63DB\u6027\u3092\u6539\u5584\u3057\u3001\u8868\u793A\u7D50\u679C\u3092\u5909\u3048\u305A\u306B\u5197\u9577\u306A CSS \u30BB\u30EC\u30AF\u30BF\u30FC\u3092\u6574\u7406\u3057\u307E\u3057\u305F\u3002\n- \u82F1\u8A9E\u30FB\u7C21\u4F53\u5B57\u4E2D\u56FD\u8A9E\u306E README \u3092\u66F4\u65B0\u3057\u3001\u30EC\u30A4\u30A2\u30A6\u30C8\u6BD4\u8F03\u753B\u50CF\u30FB\u5BFE\u7167\u30C9\u30AD\u30E5\u30E1\u30F3\u30C8\u30FB\u66F4\u65B0\u5C65\u6B74\u3078\u306E\u30EA\u30F3\u30AF\u304A\u3088\u3073\u30B3\u30F3\u30C8\u30EA\u30D3\u30E5\u30FC\u30B7\u30E7\u30F3\u30AC\u30A4\u30C9\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002\n\n#### \u7834\u58CA\u7684\u5909\u66F4\n\n- **\u30C7\u30D5\u30A9\u30EB\u30C8\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u5024\u3092\u5909\u66F4\uFF1A** \u7DE8\u96C6\u30D3\u30E5\u30FC\u304A\u3088\u3073\u95B2\u89A7\u30D3\u30E5\u30FC\u306B\u304A\u3051\u308B\u8907\u6570\u306E\u521D\u671F\u8A2D\u5B9A\u5024\u3092\u8ABF\u6574\u3057\u307E\u3057\u305F\uFF08\u898B\u51FA\u3057\u306E\u4E0A\u306E\u9593\u9694\u3001\u30EA\u30B9\u30C8\u30FB\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u306E\u9593\u9694\u3001Callout \u306E\u5185\u5916\u4F59\u767D\u3068\u898B\u51FA\u3057\u884C\u9AD8\u3001\u672C\u6587\u304A\u3088\u3073 Callout \u5185\u306E\u57CB\u3081\u8FBC\u307F\u30B5\u30A4\u30BA\u3068\u4F59\u767D\u3001\u8868\u306E\u6587\u5B57\u30B5\u30A4\u30BA\u3068\u884C\u9AD8\u3001Callout \u5185\u306E Mermaid \u56F3\u306E\u65E2\u5B9A\u7E26\u9577\u5E45\u30FB\u7E26\u9577\u5224\u5B9A\u7E26\u6A2A\u6BD4\u306A\u3069\uFF09\u3002\u65B0\u898F\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u6642\u307E\u305F\u306F\u8A2D\u5B9A\u306E\u30EA\u30BB\u30C3\u30C8\u6642\u306F\u65B0\u3057\u3044\u521D\u671F\u5024\u304C\u9069\u7528\u3055\u308C\u307E\u3059\u3002\u30A2\u30C3\u30D7\u30B0\u30EC\u30FC\u30C9\u6642\u306F\u4FDD\u5B58\u6E08\u307F\u306E\u6709\u52B9\u306A\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u3092\u7DAD\u6301\u3057\u3001\u4E0D\u8DB3\u307E\u305F\u306F\u7121\u52B9\u306A\u9805\u76EE\u306E\u307F\u65B0\u3057\u3044\u521D\u671F\u5024\u3067\u88DC\u5B8C\u3057\u307E\u3059\u3002\n\n## 1.2.0\n\n#### \u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u3092\u7D71\u5408\n\n- \u3053\u308C\u307E\u3067\u306E\u300C\u753B\u50CF\u300D\u30AB\u30C6\u30B4\u30EA\u30FC\u3092\u300C\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u300D\u306B\u7D71\u5408\u3057\u3001\u672C\u6587\u306E\u753B\u50CF\u3001\u52D5\u753B\u3001\u97F3\u697D\u30FB\u97F3\u58F0\u30AB\u30FC\u30C9\u3001\u305D\u306E\u4ED6\u306E\u72EC\u7ACB Web \u57CB\u3081\u8FBC\u307F\u3067\u6700\u5927\u5E45\u30FB\u89D2\u306E\u4E38\u307F\u30FB\u4E0A\u4E0B\u9593\u9694\u3092\u5171\u901A\u8A2D\u5B9A\u3067\u304D\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u305F\u3002\u3042\u308F\u305B\u3066\u753B\u50CF\u306E\u67A0\u7DDA\u5E45\u30AA\u30D7\u30B7\u30E7\u30F3\u3092\u524A\u9664\u3057\u307E\u3057\u305F\u3002\n- \u300C\u52D5\u753B\u30FB\u97F3\u58F0\u30FB\u30ED\u30FC\u30AB\u30EB\u30E1\u30C7\u30A3\u30A2\u300D\u306E\u5207\u308A\u66FF\u3048\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\uFF08\u521D\u671F\u72B6\u614B\u3067\u30AA\u30F3\uFF09\u3002\u30ED\u30FC\u30AB\u30EB\u306E\u52D5\u753B\u30FB\u97F3\u58F0\uFF08`![[video.mp4]]`\u3001`![[audio.mp3]]`\u3001`<video>`\u3001`<audio controls>`\uFF09\u3001Obsidian \u306E\u5916\u90E8\u52D5\u753B\u57CB\u3081\u8FBC\u307F\u3001\u4E3B\u8981\u306A\u52D5\u753B\u30FB\u97F3\u697D\u30FB\u30DD\u30C3\u30C9\u30AD\u30E3\u30B9\u30C8\u30B5\u30FC\u30D3\u30B9\u306E `<iframe>`\uFF08YouTube\u3001Bilibili\u3001Vimeo\u3001Twitch\u3001Niconico\u3001Spotify\u3001Apple Music\u3001Apple Podcasts\u3001SoundCloud\u3001Bandcamp\u3001NetEase Cloud Music\u3001QQ Music\u3001TIDAL\u3001Deezer\u3001Mixcloud\u3001Audiomack \u306A\u3069\uFF09\u306B\u5BFE\u5FDC\u3057\u307E\u3059\u3002Web \u52D5\u753B\u306F\u7E26\u6A2A\u6BD4\u306B\u5408\u308F\u305B\u3066\u9AD8\u3055\u3092\u81EA\u52D5\u8ABF\u6574\u3057\uFF08\u65E2\u5B9A\u306F 16:9\uFF09\u3001\u97F3\u697D\u30FB\u30DD\u30C3\u30C9\u30AD\u30E3\u30B9\u30C8\u30AB\u30FC\u30C9\u306F\u5143\u306E\u9AD8\u3055\u3084\u30D7\u30E9\u30C3\u30C8\u30D5\u30A9\u30FC\u30E0\u5074\u306E\u6700\u5927\u5E45\u30FB\u30A4\u30F3\u30E9\u30A4\u30F3\u89D2\u4E38\u3092\u5C0A\u91CD\u3057\u307E\u3059\u3002\u6A19\u6E96\u306E\u97F3\u58F0\u518D\u751F\u30D0\u30FC\u306F\u30D6\u30E9\u30A6\u30B6\u30FC\u65E2\u5B9A\u306E\u5916\u89B3\u3092\u7DAD\u6301\u3057\u307E\u3059\u3002\n- \u300C\u305D\u306E\u4ED6\u306E\u72EC\u7ACB\u57CB\u3081\u8FBC\u307F\u306E\u66F8\u5F0F\u300D\u306E\u5207\u308A\u66FF\u3048\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\uFF08\u521D\u671F\u72B6\u614B\u3067\u30AA\u30D5\uFF09\u3002\u5358\u72EC\u884C\u306E\u305D\u306E\u4ED6 Web `<iframe>`\uFF08\u5730\u56F3\u3001\u30AB\u30EC\u30F3\u30C0\u30FC\u3001\u6295\u7A3F\u3001Web \u6587\u66F8\u306A\u3069\uFF09\u306B\u4E2D\u592E\u63C3\u3048\u3001\u6700\u5927\u5E45\u4E0A\u9650\u3001\u89D2\u306E\u4E38\u307F\u3001\u4E0A\u4E0B\u4F59\u767D\u3092\u9069\u7528\u3057\u307E\u3059\u3002\u30A4\u30F3\u30E9\u30A4\u30F3\u6DF7\u5728\u3001\u8907\u6570\u5217\u306E\u6A2A\u4E26\u3073\u3001\u975E\u8868\u793A\u30D5\u30EC\u30FC\u30E0\u3001Obsidian \u6A19\u6E96\u306E\u30CE\u30FC\u30C8\u30FBPDF\u30FBCanvas \u57CB\u3081\u8FBC\u307F\u306F\u5BFE\u8C61\u5916\u3068\u3057\u307E\u3059\u3002\n- \u300C\u898B\u51FA\u3057\u76F4\u5F8C\u306E\u9593\u9694\u300D\u306B\u300C\u76F4\u5F8C\u306E\u30E1\u30C7\u30A3\u30A2\u30AB\u30FC\u30C9\u3068\u306E\u9593\u9694\u300D\u3092\u8FFD\u52A0\u3057\u3001\u672C\u6587\u30FBCallout\u30FB\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u3054\u3068\u306B\u8ABF\u6574\u3067\u304D\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u305F\u3002\n\n#### \u900F\u904E\u753B\u50CF\u306E\u81EA\u52D5\u80CC\u666F\u3068\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u6307\u5B9A\n\n- \u300C\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u300D\u306B\u300C\u900F\u904E\u753B\u50CF\u306E\u80CC\u666F\u300D\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002SVG \u30D5\u30A1\u30A4\u30EB\u3092\u542B\u3080\u900F\u904E\u753B\u50CF\u3092\u81EA\u52D5\u5224\u5B9A\u3057\u3001\u6587\u5B57\u3084\u7DDA\u304C\u73FE\u5728\u306E\u30C6\u30FC\u30DE\u80CC\u666F\u306B\u6EB6\u3051\u8FBC\u3080\u5834\u5408\u306B\u63A7\u3048\u3081\u306A\u80CC\u666F\u8272\u3092\u88DC\u3044\u307E\u3059\u3002\n- \u300C\u30C0\u30FC\u30AF\u30E2\u30FC\u30C9\u306E\u80CC\u666F\u8272\u300D\u300C\u30E9\u30A4\u30C8\u30E2\u30FC\u30C9\u306E\u80CC\u666F\u8272\u300D\u3001\u304A\u3088\u3073\u30AF\u30ED\u30B9\u30AA\u30EA\u30B8\u30F3\u5236\u9650\uFF08CORS\uFF09\u306B\u3088\u308A\u30D4\u30AF\u30BB\u30EB\u3092\u8AAD\u307F\u53D6\u308C\u306A\u3044\u5916\u90E8\u753B\u50CF\u5411\u3051\u306E\u300CCORS \u5236\u9650\u6642\u306E\u5916\u90E8\u753B\u50CF\u30D5\u30A9\u30FC\u30EB\u30D0\u30C3\u30AF\u300D\uFF08JPG\u30FBBMP \u306A\u3069\u306E\u4E0D\u900F\u660E\u5F62\u5F0F\u306F\u81EA\u52D5\u9664\u5916\uFF09\u3092\u500B\u5225\u306B\u8A2D\u5B9A\u3067\u304D\u307E\u3059\u3002\n- \u753B\u50CF\u306E\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u304B\u3089\u300C\u753B\u50CF\u306E\u80CC\u666F\u8272\u3092\u500B\u5225\u306B\u6307\u5B9A\u300D\uFF08\u30D7\u30EC\u30D3\u30E5\u30FC\u3068\u3088\u304F\u4F7F\u3046\u8272\u4ED8\u304D\uFF09\u3092\u9078\u3079\u308B\u307B\u304B\u3001\u30EA\u30F3\u30AF\u672B\u5C3E\u306E `#no-bg` / `#light-bg` \u306B\u3088\u308B\u500B\u5225\u5236\u5FA1\u306B\u3082\u5BFE\u5FDC\u3057\u3001\u6A19\u6E96\u306E\u30D5\u30EB\u30B9\u30AF\u30EA\u30FC\u30F3\u753B\u50CF\u8868\u793A\uFF08Lightbox\uFF09\u306B\u3082\u540C\u671F\u3055\u308C\u307E\u3059\u3002\n- \u4FDD\u7BA1\u5EAB\u5185\u306E\u753B\u50CF\u30D5\u30A1\u30A4\u30EB\u3092\u30EA\u30CD\u30FC\u30E0\u307E\u305F\u306F\u524A\u9664\u3059\u308B\u3068\u3001\u5BFE\u5FDC\u3059\u308B\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3082\u81EA\u52D5\u7684\u306B\u8FFD\u5F93\u307E\u305F\u306F\u524A\u9664\u3055\u308C\u307E\u3059\u3002\u300C\u8A2D\u5B9A\u3092\u30EA\u30BB\u30C3\u30C8\u300D\u3092\u5B9F\u884C\u3059\u308B\u3068\u3001\u753B\u50CF\u3054\u3068\u306E\u500B\u5225\u80CC\u666F\u8A2D\u5B9A\u3082\u3042\u308F\u305B\u3066\u6D88\u53BB\u3055\u308C\u307E\u3059\uFF08\u8868\u793A\u8A00\u8A9E\u306E\u9078\u629E\u306F\u7DAD\u6301\u3055\u308C\u307E\u3059\uFF09\u3002\n\n#### Callout \u5185\u90E8\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u3068\u9593\u9694\u3092\u62E1\u5145\n\n- \u5225\u306E Callout \u5185\u306B\u5165\u308C\u5B50\u306B\u306A\u3063\u305F\u30AB\u30FC\u30C9\u5411\u3051\u306B\u300C\u5165\u308C\u5B50\u30AB\u30FC\u30C9\u306E\u4E0A\u306E\u5916\u5074\u4F59\u767D\u300D\u300C\u5165\u308C\u5B50\u30AB\u30FC\u30C9\u306E\u4E0B\u306E\u5916\u5074\u4F59\u767D\u300D\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002\n- Callout \u5185\u306E\u6C34\u5E73\u7DDA\u5411\u3051\u306B\u300C\u6C34\u5E73\u7DDA\u306E\u4E0A\u306E\u9593\u9694\u300D\u300C\u6C34\u5E73\u7DDA\u306E\u4E0B\u306E\u9593\u9694\u300D\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002\n- Callout \u5185\u306E\u753B\u50CF\u8A2D\u5B9A\u3092\u300CCallout \u5185\u306E\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u300D\u3078\u62E1\u5F35\u3057\u3001\u753B\u50CF\u3068\u6709\u52B9\u5316\u3055\u308C\u305F\u57CB\u3081\u8FBC\u307F\u30AB\u30FC\u30C9\u306E\u6700\u5927\u5E45\u30FB\u89D2\u306E\u4E38\u307F\u30FB\u4E0A\u4E0B\u9593\u9694\u3092\u7D71\u4E00\u7BA1\u7406\u3067\u304D\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u305F\u3002\u3042\u308F\u305B\u3066\u300C\u672B\u5C3E\u306E\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u4E0B\u306E\u9593\u9694\u300D\u300C\u672B\u5C3E\u306E\u8868\u306E\u4E0B\u306E\u9593\u9694\u300D\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002\n\n#### \u8A2D\u5B9A\u753B\u9762\u306E\u518D\u69CB\u6210\u3068\u66F4\u65B0\u5C65\u6B74\u306E\u6848\u5185\u65B9\u6CD5\u3092\u5909\u66F4\n\n- \u8A2D\u5B9A\u753B\u9762\u306E\u30CA\u30D3\u30B2\u30FC\u30B7\u30E7\u30F3\u3092\u898B\u76F4\u3057\u307E\u3057\u305F\u3002\u30DB\u30FC\u30E0\u753B\u9762\u306B\u8868\u793A\u8A00\u8A9E\u3001\u8A2D\u5B9A\u306E\u7BA1\u7406\u3001\u66F4\u65B0\u5C65\u6B74\u3001\u304A\u3088\u3073 10 \u500B\u306E\u7D71\u5408\u30AB\u30C6\u30B4\u30EA\u30FC\u3092\u96C6\u7D04\u3057\u3001\u300C\u7DE8\u96C6\u30D3\u30E5\u30FC\u300D\u300C\u95B2\u89A7\u30D3\u30E5\u30FC\u300D\u306E\u5207\u308A\u66FF\u3048\u306F\u5404\u30AB\u30C6\u30B4\u30EA\u30FC\u8A73\u7D30\u30DA\u30FC\u30B8\u306E\u4E0A\u90E8\u3078\u79FB\u52D5\u3057\u3066\u30AB\u30C6\u30B4\u30EA\u30FC\u9593\u3067\u5171\u6709\u3059\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u305F\u3002\u8A73\u7D30\u30DA\u30FC\u30B8\u306B\u306F\u898B\u51FA\u3057\u53F3\u5074\u306E\u30B3\u30F3\u30D1\u30AF\u30C8\u306A\u30D0\u30C3\u30B8\u3068\u6A2A\u30B9\u30AF\u30ED\u30FC\u30EB\u53EF\u80FD\u306A\u30B0\u30EB\u30FC\u30D7\uFF0FH1\u2013H6 \u30BF\u30D6\u30D0\u30FC\u3092\u5099\u3048\u3001Obsidian 1.13 \u4EE5\u964D\u306E\u30CD\u30A4\u30C6\u30A3\u30D6\u8A2D\u5B9A\u691C\u7D22\u3067\u306F\u4E21\u30D3\u30E5\u30FC\u306E\u8A2D\u5B9A\u3092\u5BFE\u8C61\u306B\u30D3\u30E5\u30FC\u540D\u4ED8\u304D\u3067\u8868\u793A\u3057\u307E\u3059\u3002\n- \u521D\u56DE\u30A4\u30F3\u30B9\u30C8\u30FC\u30EB\u3084\u66F4\u65B0\u6642\u306B\u66F4\u65B0\u5185\u5BB9\u30C0\u30A4\u30A2\u30ED\u30B0\u3092\u81EA\u52D5\u3067\u958B\u304F\u6319\u52D5\u3092\u3084\u3081\u3001\u8A2D\u5B9A\u30DB\u30FC\u30E0\u753B\u9762\u306E\u300C\u66F4\u65B0\u5C65\u6B74\u300D\u884C\u306B\u5F37\u8ABF\u8868\u793A\u306E\u6848\u5185\u3092\u51FA\u3059\u65B9\u5F0F\u3078\u5909\u66F4\u3057\u307E\u3057\u305F\u3002\u66F4\u65B0\u5C65\u6B74\u3092\u958B\u304F\u3068\u901A\u5E38\u306E\u8868\u793A\u306B\u623B\u308A\u307E\u3059\u3002\n- \u8A2D\u5B9A\u753B\u9762\u306E\u6848\u5185\u30DC\u30C3\u30AF\u30B9\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u3068\u5916\u89B3\u3001\u30BF\u30D6\u30A4\u30F3\u30B8\u30B1\u30FC\u30BF\u30FC\u306E\u30A2\u30CB\u30E1\u30FC\u30B7\u30E7\u30F3\u3001\u30D1\u30CD\u30EB\u5207\u308A\u66FF\u3048\u3001\u30AD\u30FC\u30DC\u30FC\u30C9\u30D5\u30A9\u30FC\u30AB\u30B9\u540C\u671F\u3092\u6539\u5584\u3057\u307E\u3057\u305F\u3002\n\n#### \u4FEE\u6B63\u3068\u6539\u5584\n\n- \u5225\u30A6\u30A3\u30F3\u30C9\u30A6\uFF08\u30DD\u30C3\u30D7\u30A2\u30A6\u30C8\u30A6\u30A3\u30F3\u30C9\u30A6\uFF09\u3067\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u5909\u6570\u3001\u8868\u306E\u7A7A\u884C\u3001\u57CB\u3081\u8FBC\u307F\u30E1\u30C7\u30A3\u30A2\u3001Mermaid \u56F3\u3001\u900F\u904E\u753B\u50CF\u80CC\u666F\u3001\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u306E\u9069\u7528\u3068\u7D42\u4E86\u6642\u30AF\u30EA\u30FC\u30F3\u30A2\u30C3\u30D7\u3092\u6539\u5584\u3057\u307E\u3057\u305F\u3002\n- \u7DE8\u96C6\u30D3\u30E5\u30FC\u306E\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u898B\u51FA\u3057\u3067\u672C\u6587\u5074\u306E\u300C\u76F4\u5F8C\u306E\u5F15\u7528\u3068\u306E\u9593\u9694\u300D\u304C\u8AA4\u3063\u3066\u9069\u7528\u3055\u308C\u308B\u554F\u984C\u3001\u7DE8\u96C6\u30D3\u30E5\u30FC\u306E Callout \u5185\u3067\u898B\u51FA\u3057\u5F8C\u306E\u7A7A\u884C\u30EB\u30FC\u30EB\u304C\u901A\u5E38\u306E\u7A7A\u884C\u306B\u5F71\u97FF\u3059\u308B\u554F\u984C\u304A\u3088\u3073\u63CF\u753B\u6E08\u307F\u8981\u7D20\u306E\u898B\u51FA\u3057\u76F4\u5F8C\u306E\u9593\u9694\u304C\u52B9\u304B\u306A\u3044\u554F\u984C\u3001\u95B2\u89A7\u30D3\u30E5\u30FC\u306E\u5165\u308C\u5B50\u69CB\u9020\u306E\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u3067\u898B\u51FA\u3057\u76F4\u5F8C\u306E\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u30FB\u8868\u30FB\u753B\u50CF\u30FBCallout \u306E\u9593\u9694\u304C\u629C\u3051\u308B\u554F\u984C\u3092\u4FEE\u6B63\u3057\u307E\u3057\u305F\u3002\n- \u73FE\u5728\u306E\u30D3\u30E5\u30FC\u3067\u753B\u50CF\u30E2\u30B8\u30E5\u30FC\u30EB\u304C\u7121\u52B9\u306A\u5834\u5408\u306B\u80CC\u666F\u6307\u5B9A\u306E\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u304C\u8868\u793A\u3055\u308C\u306A\u3044\u3088\u3046\u306B\u4FEE\u6B63\u3057\u307E\u3057\u305F\u3002\u307E\u305F\u3001\u500B\u5225\u80CC\u666F\u30E2\u30FC\u30C0\u30EB\u306B\u304A\u3051\u308B\u8AAD\u307F\u8FBC\u307F\u4E2D\u30FB\u81EA\u52D5\u80CC\u666F\u7121\u52B9\u30FBCORS \u30D5\u30A9\u30FC\u30EB\u30D0\u30C3\u30AF\u7121\u52B9\u6642\u306E\u72B6\u614B\u8868\u793A\u3092\u4FEE\u6B63\u3057\u3001\u30D5\u30EB\u30B9\u30AF\u30EA\u30FC\u30F3\u8868\u793A\uFF08Lightbox\uFF09\u3067\u306E `#no-bg` / `#light-bg` \u5224\u5B9A\u7CBE\u5EA6\u3068\u4E0D\u8981\u306A\u30D4\u30AF\u30BB\u30EB\u89E3\u6790\u306E\u6291\u5236\u3092\u6539\u5584\u3057\u307E\u3057\u305F\u3002\n- \u8A2D\u5B9A\u306E\u8AAD\u307F\u8FBC\u307F\u30FB\u30A4\u30F3\u30DD\u30FC\u30C8\u6642\u306E\u6570\u5024\u7BC4\u56F2\u691C\u8A3C\u3092\u7D71\u4E00\u3057\u3001\u8A2D\u5B9A\u5909\u66F4\u6642\u306E\u518D\u53CD\u6620\u7BC4\u56F2\u3092\u7D5E\u308B\u3053\u3068\u3067\u7121\u95A2\u4FC2\u306A\u30E2\u30B8\u30E5\u30FC\u30EB\u306E\u518D\u8A08\u7B97\u3092\u6291\u3048\u307E\u3057\u305F\u3002\n\n#### \u30A2\u30C3\u30D7\u30B0\u30EC\u30FC\u30C9\u3068\u4E92\u63DB\u6027\u306B\u95A2\u3059\u308B\u6CE8\u610F\n\n- **\u753B\u50CF\u306E\u67A0\u7DDA\u5E45\u30AA\u30D7\u30B7\u30E7\u30F3\u3092\u524A\u9664\uFF1A** \u672C\u6587\u304A\u3088\u3073 Callout \u5185\u306E\u753B\u50CF\u306E\u67A0\u7DDA\u5E45\u8A2D\u5B9A\uFF08`borderPx`\uFF09\u3068\u5185\u90E8 CSS \u5909\u6570 `--rl-*-image-border-px`\u3001`--rl-*-callout-image-border-px` \u3092\u524A\u9664\u3057\u307E\u3057\u305F\u3002\u65E7\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u306B `borderPx` \u304C\u542B\u307E\u308C\u3066\u3044\u3066\u3082\u30A8\u30E9\u30FC\u306B\u306F\u306A\u3089\u305A\u3001\u81EA\u52D5\u7684\u306B\u7121\u8996\u3055\u308C\u307E\u3059\u3002\n- **\u30A2\u30C3\u30D7\u30B0\u30EC\u30FC\u30C9\u5F8C\u306B\u521D\u671F\u72B6\u614B\u3067\u6709\u52B9\u306B\u306A\u308B\u65B0\u6A5F\u80FD\uFF1A**\n  - \u300C\u52D5\u753B\u30FB\u97F3\u58F0\u30FB\u30ED\u30FC\u30AB\u30EB\u30E1\u30C7\u30A3\u30A2\u300D\u306F\u4E21\u30D3\u30E5\u30FC\u3067\u521D\u671F\u72B6\u614B\u30AA\u30F3\u306B\u306A\u308A\u307E\u3059\u3002\u300C\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u300D\uFF08\u65E7\u300C\u753B\u50CF\u300D\uFF09\u30E2\u30B8\u30E5\u30FC\u30EB\u304C\u6709\u52B9\u306A\u5834\u5408\u3001\u753B\u50CF\u306E\u6700\u5927\u5E45\u30FB\u89D2\u306E\u4E38\u307F\u30FB\u4E0A\u4E0B\u9593\u9694\u304C\u5BFE\u5FDC\u30E1\u30C7\u30A3\u30A2\u57CB\u3081\u8FBC\u307F\u306B\u3082\u9069\u7528\u3055\u308C\u307E\u3059\u3002\u901A\u5E38\u306E\u753B\u50CF\u306E\u307F\u3092\u5BFE\u8C61\u306B\u3057\u305F\u3044\u5834\u5408\u306F\u300C\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u300D\u304B\u3089\u30AA\u30D5\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002\n  - \u300C\u900F\u904E\u753B\u50CF\u306E\u80CC\u666F\u300D\u306E\u81EA\u52D5\u80CC\u666F\u306F\u521D\u671F\u72B6\u614B\u30AA\u30F3\u306B\u306A\u308A\u307E\u3059\uFF08\u30C0\u30FC\u30AF\u30E2\u30FC\u30C9\u304A\u3088\u3073 CORS \u30D5\u30A9\u30FC\u30EB\u30D0\u30C3\u30AF\u306F\u30CB\u30E5\u30FC\u30C8\u30E9\u30EB\u30E9\u30A4\u30C8\u30B0\u30EC\u30FC `#dcdfe4`\u3001\u30E9\u30A4\u30C8\u30E2\u30FC\u30C9\u306F\u30AA\u30D5\uFF09\u3002\u4E0D\u8981\u306A\u5834\u5408\u306F\u300C\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4 \u2192 \u900F\u904E\u753B\u50CF\u306E\u80CC\u666F\u300D\u304B\u3089\u30AA\u30D5\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002\n- **Callout \u306E\u65B0\u3057\u3044\u9593\u9694\u30EB\u30FC\u30EB\uFF1A** Callout \u30E2\u30B8\u30E5\u30FC\u30EB\u304C\u6709\u52B9\u306A\u5834\u5408\u3001Callout \u5185\u306E\u6C34\u5E73\u7DDA\u304A\u3088\u3073\u57CB\u3081\u8FBC\u307F\u30B3\u30F3\u30C6\u30F3\u30C4\u306E\u4E0A\u4E0B\u9593\u9694\u306B\u65B0\u3057\u3044\u521D\u671F\u5024\u304C\u9069\u7528\u3055\u308C\u307E\u3059\u3002\u5165\u308C\u5B50\u30AB\u30FC\u30C9\u306E\u5916\u5074\u4F59\u767D\u3068\u300C\u672B\u5C3E\u306E\u8868\u306E\u4E0B\u306E\u9593\u9694\u300D\u306F\u3001\u30A2\u30C3\u30D7\u30B0\u30EC\u30FC\u30C9\u6642\u306B\u65E2\u5B58\u306E Callout \u5916\u5074\u4F59\u767D\u30FBCallout \u5185\u306E\u8868\u306E\u4E0B\u306E\u9593\u9694\u3092\u5F15\u304D\u7D99\u304E\u307E\u3059\u3002\n- **\u6570\u5024\u7BC4\u56F2\u691C\u8A3C\u306E\u53B3\u683C\u5316\uFF1A** \u4FDD\u5B58\u6E08\u307F\u307E\u305F\u306F\u624B\u52D5\u7DE8\u96C6\u3057\u305F\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u306B\u7BC4\u56F2\u5916\u30FB\u7121\u52B9\u306A\u6570\u5024\u304C\u3042\u308B\u5834\u5408\u3001\u9805\u76EE\u3054\u3068\u306B\u521D\u671F\u5024\u3078\u30D5\u30A9\u30FC\u30EB\u30D0\u30C3\u30AF\u3057\u307E\u3059\uFF08\u7DE8\u96C6\u30D3\u30E5\u30FC\u3067\u5185\u5074\u4F59\u767D\u3084\u7A7A\u884C\u306E\u9AD8\u3055\u3092\u5236\u5FA1\u3059\u308B\u9805\u76EE\u3067\u306F\u8CA0\u306E\u5024\u3092\u53D7\u3051\u4ED8\u3051\u306A\u304F\u306A\u308A\u307E\u3057\u305F\uFF09\u3002\n- **\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u3068\u5BFE\u5FDC\u30D0\u30FC\u30B8\u30E7\u30F3\uFF1A** \u65E2\u5B58\u306E\u8A2D\u5B9A\uFF08schemaVersion 1\u30FB2\u30FB3\uFF09\u306F\u81EA\u52D5\u7684\u306B\u79FB\u884C\u3055\u308C\u307E\u3059\u304C\u3001`1.2.0` \u304B\u3089\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u3057\u305F JSON \u306B\u306F\u65E7\u30D0\u30FC\u30B8\u30E7\u30F3\uFF08`1.0.4` \u4EE5\u524D\uFF09\u304C\u8A8D\u8B58\u3057\u306A\u3044\u65B0\u9805\u76EE\u304C\u542B\u307E\u308C\u307E\u3059\u3002\u5BFE\u5FDC\u3059\u308B Obsidian \u306E\u6700\u5C0F\u30D0\u30FC\u30B8\u30E7\u30F3\u306F `1.12.7`\u3001\u30CD\u30A4\u30C6\u30A3\u30D6\u8A2D\u5B9A\u691C\u7D22\u306F `1.13` \u4EE5\u964D\u304C\u5FC5\u8981\u3067\u3059\u3002\n\n## 1.0.4\n\n#### Obsidian 1.15 \u306E Mermaid \u56F3\u3078\u306E\u5BFE\u5FDC\n\n- Obsidian 1.15 \u306E\u65B0\u3057\u3044 Mermaid \u63CF\u753B\u30A8\u30F3\u30B8\u30F3\u306B\u5BFE\u5FDC\u3057\u3001\u7E26\u9577\u306E\u56F3\u306E\u4E2D\u592E\u914D\u7F6E\u3068\u6700\u5927\u5E45\u306E\u8ABF\u6574\u3092\u7DAD\u6301\u3057\u305F\u307E\u307E\u3001\u6A19\u6E96\u306E\u81EA\u52D5\u8ABF\u6574\u304A\u3088\u3073\u30BA\u30FC\u30E0\u30FB\u30D1\u30F3\u3068\u4F75\u7528\u3067\u304D\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3057\u305F\u3002\n- Obsidian 1.15 \u4EE5\u964D\u3067\u306F Mermaid \u56F3\u306E\u81EA\u52D5\u8ABF\u6574\u3068\u30BA\u30FC\u30E0\u30FB\u30D1\u30F3\u306B\u6A19\u6E96\u5BFE\u5FDC\u3057\u3066\u3044\u308B\u305F\u3081\u3001\u8A2D\u5B9A\u753B\u9762\u306E\u300C\u6A2A\u9577\u306E\u56F3\u306E\u6700\u5C0F\u5E45\u300D\u3092\u81EA\u52D5\u7684\u306B\u7121\u52B9\u5316\u3057\u3001\u6848\u5185\u3092\u8868\u793A\u3059\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u305F\u30021.15 \u672A\u6E80\u306E\u30D0\u30FC\u30B8\u30E7\u30F3\u3067\u306F\u5F93\u6765\u3069\u304A\u308A\u8ABF\u6574\u3067\u304D\u307E\u3059\u3002\n- \u300C\u7E26\u9577\u3068\u5224\u5B9A\u3059\u308B\u7E26\u6A2A\u6BD4\u300D\u306E\u521D\u671F\u5024\u3092 `1` \u304B\u3089 `0.8` \u306B\u5909\u66F4\u3057\u307E\u3057\u305F\u3002\u4FDD\u5B58\u6E08\u307F\u306E\u8A2D\u5B9A\u5024\u306F\u4E0A\u66F8\u304D\u3055\u308C\u307E\u305B\u3093\u3002\n\n#### \u305D\u306E\u4ED6\u306E\u8ABF\u6574\u3068\u4FEE\u6B63\n\n- \u95B2\u89A7\u30D3\u30E5\u30FC\u306B\u304A\u3051\u308B Callout \u5185\u306E H5\u30FBH6 \u898B\u51FA\u3057\u306E\u4E0B\u306E\u9593\u9694\u306E\u521D\u671F\u5024\u3092 `-4px`\u30FB`-2px` \u304B\u3089 `4px`\u30FB`2px` \u306B\u5909\u66F4\u3057\u307E\u3057\u305F\u3002\n- \u66F4\u65B0\u5185\u5BB9\u30C0\u30A4\u30A2\u30ED\u30B0\u306E\u4E0B\u90E8\u30DC\u30BF\u30F3\u306E\u4E0A\u306B\u4F59\u5206\u306A\u533A\u5207\u308A\u7DDA\u304C\u8868\u793A\u3055\u308C\u308B\u554F\u984C\u3092\u4FEE\u6B63\u3057\u307E\u3057\u305F\u3002\n\n## 1.0.3\n\n#### \u8868\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u3092\u8FFD\u52A0\n\n\u8868\u5185\u306E\u884C\u306E\u9AD8\u3055\u3068\u6BB5\u843D\u9593\u9694\u3092\u8ABF\u6574\u3067\u304D\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3057\u305F\u3002\n\n#### UI \u306E\u66F4\u65B0\n\n- \u300C\u8A2D\u5B9A\u306E\u7BA1\u7406\u300D\u30DC\u30BF\u30F3\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u3092\u5909\u66F4\u3057\u3001\u3088\u308A\u30B3\u30F3\u30D1\u30AF\u30C8\u306B\u3057\u307E\u3057\u305F\u3002\n- \u3044\u3064\u3067\u3082\u66F4\u65B0\u5C65\u6B74\u3092\u898B\u3089\u308C\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3057\u305F\u3002\n- \u66F4\u65B0\u5185\u5BB9\u30C0\u30A4\u30A2\u30ED\u30B0\u3092\u5909\u66F4\u3057\u3001\u300C\u3059\u3079\u3066\u306E\u66F4\u65B0\u5C65\u6B74\u3092\u898B\u308B\u300D\u30EA\u30F3\u30AF\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F\u3002\n\n\n## 1.0.2\n\n#### \u95B2\u89A7\u30D3\u30E5\u30FC\u3067\u306E\u30EA\u30B9\u30C8\u306E\u884C\u306E\u9AD8\u3055\u3092\u4FEE\u6B63\n\n\u901A\u5E38\u306E\u30EA\u30B9\u30C8\u3001\u5165\u308C\u5B50\u306E\u30EA\u30B9\u30C8\u3001\u30BF\u30B9\u30AF\u30EA\u30B9\u30C8\u306B\u300C\u672C\u6587\u306E\u884C\u306E\u9AD8\u3055\u300D\u306E\u8A2D\u5B9A\u304C\u9069\u7528\u3055\u308C\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3057\u305F\u3002Callout \u3084\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u5185\u306E\u30EA\u30B9\u30C8\u306B\u306F\u3001\u305D\u308C\u305E\u308C\u306E\u300C\u5185\u90E8\u306E\u672C\u6587\u306E\u884C\u306E\u9AD8\u3055\u300D\u306E\u8A2D\u5B9A\u304C\u9069\u7528\u3055\u308C\u307E\u3059\u3002\n\n#### \u66F4\u65B0\u5185\u5BB9\u30C0\u30A4\u30A2\u30ED\u30B0\u306E\u6539\u5584\n\n\u66F4\u65B0\u5185\u5BB9\u30C0\u30A4\u30A2\u30ED\u30B0\u306E\u30C7\u30B6\u30A4\u30F3\u3092\u898B\u76F4\u3057\u3001\u30C0\u30A4\u30A2\u30ED\u30B0\u5185\u306E\u30C6\u30AD\u30B9\u30C8\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u3092\u6539\u5584\u3057\u307E\u3057\u305F\u3002\n\n## 1.0.1\n\n#### \u4E0A\u4E0B\u306E\u77E2\u5370\u30AD\u30FC\u3067\u30AB\u30FC\u30BD\u30EB\u3092\u79FB\u52D5\u3059\u308B\u969B\u3001\u4E00\u90E8\u306E\u7A7A\u884C\u304C\u30B9\u30AD\u30C3\u30D7\u3055\u308C\u308B\u554F\u984C\u3092\u4FEE\u6B63\n\n\u7DE8\u96C6\u30D3\u30E5\u30FC\uFF08\u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC\uFF09\u3067\u3001\u30D7\u30E9\u30B0\u30A4\u30F3\u306B\u3088\u3063\u3066\u9AD8\u3055\u304C\u8A70\u3081\u3089\u308C\u305F\u7A7A\u884C\u306B\u3082\u4E0A\u4E0B\u306E\u77E2\u5370\u30AD\u30FC\u30671\u884C\u305A\u3064\u6B62\u307E\u308C\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3057\u305F\u3002Shift + \u2191/\u2193 \u3067\u3053\u308C\u3089\u306E\u7A7A\u884C\u3092\u307E\u305F\u3044\u3067\u9078\u629E\u7BC4\u56F2\u3092\u5E83\u3052\u308B\u64CD\u4F5C\u306B\u3082\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u3059\u3002\n\n#### \u305D\u306E\u4ED6\u306E\u4FEE\u6B63\n\n- \u8A2D\u5B9A\u306E\u30A4\u30F3\u30DD\u30FC\u30C8\u304C\u6A5F\u80FD\u3057\u306A\u3044\u554F\u984C\u3092\u4FEE\u6B63\u3057\u307E\u3057\u305F\u3002\n- \u8A2D\u5B9A\u306E\u30EA\u30BB\u30C3\u30C8\u6642\u306B\u78BA\u8A8D\u3084\u5B8C\u4E86\u306E\u30E1\u30C3\u30BB\u30FC\u30B8\u304C\u8868\u793A\u3055\u308C\u306A\u3044\u554F\u984C\u3092\u4FEE\u6B63\u3057\u307E\u3057\u305F\u3002\n\n## 1.0.0\n\n#### \u4E0A\u4E0B\u306E\u77E2\u5370\u30AD\u30FC\u3067\u30AB\u30FC\u30BD\u30EB\u3092\u79FB\u52D5\u3059\u308B\u969B\u3001\u4E00\u90E8\u306E\u7A7A\u884C\u304C\u30B9\u30AD\u30C3\u30D7\u3055\u308C\u308B\u554F\u984C\u3092\u4FEE\u6B63\n\n\u7DE8\u96C6\u30D3\u30E5\u30FC\uFF08\u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC\uFF09\u3067\u3001\u30D7\u30E9\u30B0\u30A4\u30F3\u306B\u3088\u3063\u3066\u9AD8\u3055\u304C\u8A70\u3081\u3089\u308C\u305F\u7A7A\u884C\u306B\u3082\u4E0A\u4E0B\u306E\u77E2\u5370\u30AD\u30FC\u30671\u884C\u305A\u3064\u6B62\u307E\u308C\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3057\u305F\u3002Shift + \u2191/\u2193 \u3067\u3053\u308C\u3089\u306E\u7A7A\u884C\u3092\u307E\u305F\u3044\u3067\u9078\u629E\u7BC4\u56F2\u3092\u5E83\u3052\u308B\u64CD\u4F5C\u306B\u3082\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u3059\u3002\n\n## 0.2.0\n\n- **\u30CD\u30A4\u30C6\u30A3\u30D6\u306E\u8A2D\u5B9A\u691C\u7D22\u306B\u5BFE\u5FDC\uFF1A** Obsidian 1.13 \u4EE5\u964D\u3067\u3001\u9078\u629E\u4E2D\u306E\u7DE8\u96C6\u30D3\u30E5\u30FC\u307E\u305F\u306F\u95B2\u89A7\u30D3\u30E5\u30FC\u306E\u8A2D\u5B9A\u3092\u691C\u7D22\u3067\u304D\u3001\u5404\u898B\u51FA\u3057\u30EC\u30D9\u30EB\uFF08H1\u2013H6\uFF09\u306E\u9805\u76EE\u3078\u76F4\u63A5\u79FB\u52D5\u3067\u304D\u308B\u3088\u3046\u306B\u306A\u308A\u307E\u3057\u305F\u3002\n- **\u3088\u308A\u30B7\u30F3\u30D7\u30EB\u306A\u8A2D\u5B9A\u30CA\u30D3\u30B2\u30FC\u30B7\u30E7\u30F3\uFF1A** \u8A2D\u5B9A\u306E\u30DB\u30FC\u30E0\u753B\u9762\u306B\u5168\u4F53\u8A2D\u5B9A\u3001\u30D3\u30E5\u30FC\u306E\u5207\u308A\u66FF\u3048\u3001\u5404\u30AB\u30C6\u30B4\u30EA\u30FC\u3078\u306E\u5165\u308A\u53E3\u3092\u96C6\u7D04\u3057\u3001\u30AB\u30C6\u30B4\u30EA\u30FC\u3054\u3068\u306E\u8A73\u7D30\u30DA\u30FC\u30B8\u3092\u30CD\u30A4\u30C6\u30A3\u30D6\u306E\u30B3\u30F3\u30C8\u30ED\u30FC\u30EB\u3067\u8868\u793A\u3059\u308B\u3088\u3046\u306B\u3057\u307E\u3057\u305F\u3002\n- **\u4E92\u63DB\u6027\u306E\u6539\u5584\uFF1A** \u8A2D\u5B9A\u306E\u30A4\u30F3\u30DD\u30FC\u30C8\u30FB\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u306B\u30CD\u30A4\u30C6\u30A3\u30D6\u306E\u8981\u7D20\u751F\u6210\u30E1\u30BD\u30C3\u30C9\u3092\u4F7F\u7528\u3057\u3001\u5225\u30A6\u30A3\u30F3\u30C9\u30A6\u3067\u306E Mermaid \u56F3\u306E\u691C\u51FA\u3092\u6539\u5584\u3057\u307E\u3057\u305F\u3002\n\n\u65E2\u5B58\u306E\u8A2D\u5B9A\u304A\u3088\u3073\u8A2D\u5B9A\u30D5\u30A1\u30A4\u30EB\u3068\u306E\u4E92\u63DB\u6027\u306F\u7DAD\u6301\u3055\u308C\u3066\u3044\u307E\u3059\u3002\u5BFE\u5FDC\u3059\u308B Obsidian \u306E\u6700\u5C0F\u30D0\u30FC\u30B8\u30E7\u30F3\u306F 1.12.7 \u3067\u3059\u3002\n\n## 0.1.0\n\n\u521D\u56DE\u30EA\u30EA\u30FC\u30B9\u3002\n\n- **2\u3064\u306E\u30D3\u30E5\u30FC\u3092\u500B\u5225\u306B\u8A2D\u5B9A\uFF1A** \u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC\uFF08\u7DE8\u96C6\u30D3\u30E5\u30FC\uFF09\u3068\u95B2\u89A7\u30D3\u30E5\u30FC\u306E\u305D\u308C\u305E\u308C\u306B\u30E2\u30B8\u30E5\u30FC\u30EB\u306E\u5207\u308A\u66FF\u3048\u3068\u30EC\u30A4\u30A2\u30A6\u30C8\u8A2D\u5B9A\u3092\u7528\u610F\u3057\u307E\u3057\u305F\u3002\u5909\u66F4\u306F\u3059\u3050\u306B\u53CD\u6620\u3055\u308C\u3001\u81EA\u52D5\u7684\u306B\u4FDD\u5B58\u3055\u308C\u307E\u3059\u3002\n- **\u672C\u6587\u3068\u5404\u8981\u7D20\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\u8ABF\u6574\uFF1A** \u672C\u6587\u3001\u30EA\u30B9\u30C8\u3001\u898B\u51FA\u3057\u3001Callout\u3001\u5F15\u7528\u30D6\u30ED\u30C3\u30AF\u3001\u753B\u50CF\u3001\u8868\u3001\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u306E\u884C\u306E\u9AD8\u3055\u3001\u9593\u9694\u3001\u5916\u89B3\u3092\u8ABF\u6574\u3067\u304D\u307E\u3059\u3002\u898B\u51FA\u3057\u306E\u76F4\u5F8C\u306B\u7D9A\u304F\u8981\u7D20\u306E\u7A2E\u985E\u306B\u5FDC\u3058\u305F\u9593\u9694\u8ABF\u6574\u306B\u3082\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u3059\u3002\n- **Mermaid \u56F3\u306E\u30EC\u30A4\u30A2\u30A6\u30C8\uFF1A** \u56F3\u306E\u5E45\u3068\u4E2D\u592E\u914D\u7F6E\u3092\u8ABF\u6574\u3057\u3001\u6A2A\u5E45\u306E\u5E83\u3044\u56F3\u3067\u306F\u6A2A\u30B9\u30AF\u30ED\u30FC\u30EB\u3067\u304D\u308B\u3088\u3046\u306B\u3057\u307E\u3059\u3002\n- **\u8A2D\u5B9A\u306E\u7BA1\u7406\uFF1A** \u30AB\u30C6\u30B4\u30EA\u30FC\u3054\u3068\u3001\u307E\u305F\u306F\u3059\u3079\u3066\u306E\u8A2D\u5B9A\u3092\u521D\u671F\u5024\u306B\u623B\u3059\u3053\u3068\u304C\u3067\u304D\u3001JSON \u30D5\u30A1\u30A4\u30EB\u306B\u3088\u308B\u8A2D\u5B9A\u306E\u30A4\u30F3\u30DD\u30FC\u30C8\u30FB\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8\u306B\u3082\u5BFE\u5FDC\u3057\u3066\u3044\u307E\u3059\u3002\n- **\u591A\u8A00\u8A9E\u5BFE\u5FDC\uFF1A** \u65E5\u672C\u8A9E\u3001\u82F1\u8A9E\u3001\u7C21\u4F53\u5B57\u4E2D\u56FD\u8A9E\u3001\u7E41\u4F53\u5B57\u4E2D\u56FD\u8A9E\u306B\u5BFE\u5FDC\u3057\u3001Obsidian \u306E\u8868\u793A\u8A00\u8A9E\u306B\u5408\u308F\u305B\u308B\u3053\u3068\u3082\u3067\u304D\u307E\u3059\u3002\n";

// src/update-notes.ts
var localizedNotes = {
  en: {
    markdown: RELEASE_NOTES_default,
    title: "Update Notes",
    heading: "What's new",
    close: "Got it",
    fullLogLabel: "View full changelog",
    file: "RELEASE_NOTES.md"
  },
  "zh-CN": {
    markdown: RELEASE_NOTES_zh_CN_default,
    title: "\u66F4\u65B0\u8BF4\u660E",
    heading: "\u66F4\u65B0\u8BF4\u660E",
    close: "\u77E5\u9053\u4E86",
    fullLogLabel: "\u67E5\u770B\u5B8C\u6574\u65E5\u5FD7",
    file: "RELEASE_NOTES_zh-CN.md"
  },
  "zh-TW": {
    markdown: RELEASE_NOTES_zh_TW_default,
    title: "\u66F4\u65B0\u8AAA\u660E",
    heading: "\u66F4\u65B0\u8AAA\u660E",
    close: "\u77E5\u9053\u4E86",
    fullLogLabel: "\u6AA2\u8996\u5B8C\u6574\u65E5\u8A8C",
    file: "RELEASE_NOTES_zh-TW.md"
  },
  ja: {
    markdown: RELEASE_NOTES_ja_default,
    title: "\u66F4\u65B0\u5185\u5BB9",
    heading: "\u66F4\u65B0\u5185\u5BB9",
    close: "\u9589\u3058\u308B",
    fullLogLabel: "\u3059\u3079\u3066\u306E\u66F4\u65B0\u5C65\u6B74\u3092\u898B\u308B",
    file: "RELEASE_NOTES_ja.md"
  }
};
function shouldShowUpdateNotes(lastSeen, currentId) {
  return lastSeen !== currentId;
}
function resolveUpdateNotesNoticeState(hadExistingData, lastSeen, currentId) {
  if (!currentId || !shouldShowUpdateNotes(lastSeen, currentId)) return "none";
  return hadExistingData ? "updated" : "install";
}
function extractVersionNotes(markdown, version) {
  const lines = markdown.split(/\r?\n/);
  let collecting = false;
  let fence;
  const content = [];
  for (const line of lines) {
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!fence) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length && line.trim() === marker) fence = void 0;
    }
    const heading = !fence && /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      if (collecting) break;
      collecting = heading[1] === version;
      continue;
    }
    if (collecting) content.push(line);
  }
  return content.join("\n").trim();
}
function getUpdateNotes(preference, version, readLanguage = import_obsidian8.getLanguage) {
  const locale = selectLocale(preference, readLanguage);
  const notes = localizedNotes[locale];
  const markdown = extractVersionNotes(notes.markdown, version);
  if (!markdown) return null;
  return {
    id: version,
    title: `Refined Layout ${version} ${notes.title}`,
    heading: notes.heading,
    markdown,
    close: notes.close,
    fullLogLabel: notes.fullLogLabel,
    fullLogUrl: `https://github.com/Floratina/Obsidian-Refined-Layout/blob/main/${notes.file}`
  };
}
var UpdateNotesModal = class extends import_obsidian8.Modal {
  constructor(app, notes, onShown, onClosed) {
    super(app);
    this.notes = notes;
    this.onShown = onShown;
    this.onClosed = onClosed;
    this.renderComponent = new import_obsidian8.Component();
  }
  async onOpen() {
    this.modalEl.addClass("rl-update-notes-modal");
    this.modalEl.setAttribute("aria-label", this.notes.title);
    this.setTitle(this.notes.heading);
    const scroll = this.contentEl.createDiv({ cls: "rl-update-notes-scroll" });
    const version = scroll.createDiv({ cls: "rl-update-notes-version" });
    version.createSpan({ text: "Refined Layout" });
    version.createSpan({ cls: "rl-update-notes-version-number", text: `v${this.notes.id}` });
    const markdown = scroll.createDiv({ cls: "rl-update-notes-markdown" });
    const footer = this.contentEl.createDiv({ cls: "rl-update-notes-footer" });
    footer.createEl("a", {
      cls: "external-link rl-update-notes-link",
      text: this.notes.fullLogLabel,
      href: this.notes.fullLogUrl,
      attr: { target: "_blank", rel: "noopener noreferrer" }
    });
    footer.createEl("button", {
      cls: "mod-cta",
      text: this.notes.close,
      attr: { type: "button" }
    }).addEventListener("click", () => this.close());
    this.renderComponent.load();
    try {
      await import_obsidian8.MarkdownRenderer.render(this.app, this.notes.markdown, markdown, "", this.renderComponent);
      if (!this.containerEl.isConnected) return;
      this.onShown();
    } catch (error) {
      console.error("[Refined Layout] Failed to render update notes.", error);
      this.close();
    }
  }
  onClose() {
    this.renderComponent.unload();
    this.contentEl.empty();
    this.onClosed();
  }
};

// src/table-typography.ts
var CONTEXT_ATTRIBUTE = "data-rl-table-context";
var TABLE_ATTRIBUTE = "data-rl-table-typography";
var BLANK_CLASS = "rl-table-blank-line";
var EXCLUDED4 = `.canvas-wrapper, .canvas-node, .canvas-embed, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}`;
var BREAK_EXCLUDED = `pre, code, svg, math, .math, .MathJax, ${DATAVIEW_BLOCK_SELECTOR}`;
function updateAttribute(table, name, value) {
  if (table.getAttribute(name) === value) return false;
  if (value === null) table.removeAttribute(name);
  else table.setAttribute(name, value);
  return true;
}
function previousContent(node) {
  let previous = node.previousSibling;
  while (previous && (previous.nodeType === Node.COMMENT_NODE || previous.nodeType === Node.TEXT_NODE && /^[\t\r\n ]*$/.test(previous.textContent ?? ""))) {
    previous = previous.previousSibling;
  }
  return previous;
}
function followsBreak(node) {
  const previous = previousContent(node);
  return previous?.nodeType === Node.ELEMENT_NODE && previous.matches(`br, span.${BLANK_CLASS}`);
}
function ownWrite(record, writes) {
  if (!writes.size || record.type !== "childList") return false;
  const { addedNodes, removedNodes, target } = record;
  const child = writes.get(target);
  if (child && addedNodes.length + removedNodes.length === 1) {
    return (child.wrapping ? addedNodes : removedNodes)[0] === child.br;
  }
  if (addedNodes.length !== 1 || removedNodes.length !== 1) return false;
  const added = addedNodes[0];
  const removed = removedNodes[0];
  const wrap = writes.get(added);
  const unwrap2 = writes.get(removed);
  return wrap?.wrapping === true && wrap.br === removed || unwrap2?.wrapping === false && unwrap2.br === added;
}
function unwrap(element) {
  element.replaceWith(...Array.from(element.childNodes));
}
var TableTypography = class {
  constructor(getSettings) {
    this.getSettings = getSettings;
    this.observers = /* @__PURE__ */ new Map();
  }
  start() {
    this.attachDocument(document);
  }
  attachDocument(doc) {
    if (this.observers.has(doc)) return;
    const writes = /* @__PURE__ */ new Map();
    const observer = new MutationObserver((records) => {
      const dirty = /* @__PURE__ */ new Map();
      const collect = (element) => {
        if (element.matches("table")) dirty.set(element, null);
        if (element.childElementCount) {
          for (const nested of element.querySelectorAll("table")) dirty.set(nested, null);
          if (element.matches(NOTE_EMBED) && !element.closest("table")) {
            for (const blank of element.querySelectorAll(`span.${BLANK_CLASS}:not(table *)`)) unwrap(blank);
          }
        }
      };
      for (const record of records) {
        if (ownWrite(record, writes)) continue;
        if (record.type === "attributes") {
          const root = record.target;
          if (!noteScopeChanged(root, record.oldValue) && !dataviewScopeChanged(root, record.oldValue)) continue;
          collect(root);
        }
        for (const node of record.addedNodes) {
          if (node.nodeType === Node.ELEMENT_NODE) collect(node);
        }
        const target = record.type === "characterData" ? record.target.parentElement : record.target;
        const table = target?.closest("table");
        if (!target || !table || dirty.get(table) === null) continue;
        const editor = target.closest(".cm-editor");
        if (editor && table.contains(editor)) continue;
        const cell = target.closest("th, td");
        if (!cell || !table.contains(cell)) {
          dirty.set(table, null);
          continue;
        }
        const cells = dirty.get(table) ?? /* @__PURE__ */ new Set();
        cells.add(cell);
        dirty.set(table, cells);
      }
      writes.clear();
      for (const [table, cells] of dirty) {
        if (doc.body.contains(table)) this.updateTable(table, writes, cells);
      }
    });
    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ["class"],
      attributeOldValue: true
    });
    this.observers.set(doc, { observer, writes });
    for (const table of doc.querySelectorAll("table")) this.updateTable(table, writes, null);
  }
  refresh(doc) {
    if (!doc) {
      for (const attached of this.observers.keys()) this.refresh(attached);
      return;
    }
    const state = this.observers.get(doc);
    if (!state) return;
    for (const table of doc.querySelectorAll("table")) this.updateTable(table, state.writes);
  }
  stop() {
    for (const doc of this.observers.keys()) this.detachDocument(doc);
  }
  detachDocument(doc) {
    const observer = this.observers.get(doc)?.observer;
    if (!observer) return;
    observer.disconnect();
    this.observers.delete(doc);
    for (const table of doc.querySelectorAll(`table[${CONTEXT_ATTRIBUTE}], table[${TABLE_ATTRIBUTE}]`)) {
      table.removeAttribute(CONTEXT_ATTRIBUTE);
      table.removeAttribute(TABLE_ATTRIBUTE);
    }
    for (const blank of doc.querySelectorAll(`span.${BLANK_CLASS}`)) unwrap(blank);
  }
  // undefined: settings refresh; null: new or restructured table; set: local edits.
  updateTable(table, writes, cells) {
    const embed = table.closest(NOTE_EMBED);
    const mode = table.closest(EXCLUDED4) ? null : noteMode(table, embed);
    let owner = null;
    let enabled = false;
    if (mode !== null) {
      const context = closestInNote(table, ".callout, .cm-callout", embed) ? "callout" : closestInNote(table, "blockquote, .el-blockquote", embed) ? "blockquote" : null;
      const module2 = context === "callout" ? "callouts" : context === "blockquote" ? "blockquotes" : "tables";
      owner = `${mode}-${context ? `${context}-table` : "table"}`;
      enabled = this.getSettings()[mode].modules[module2];
    }
    const contextChanged = updateAttribute(table, CONTEXT_ATTRIBUTE, owner);
    const typographyChanged = updateAttribute(table, TABLE_ATTRIBUTE, enabled ? owner : null);
    if (contextChanged || typographyChanged || cells === null) {
      this.updateContent(table, table, enabled, writes);
    } else if (cells) {
      for (const cell of cells) this.updateContent(table, cell, enabled, writes);
    }
  }
  updateContent(table, root, enabled, writes) {
    for (const blank of root.querySelectorAll(`span.${BLANK_CLASS}`)) {
      if (blank.closest("table") !== table) continue;
      if (enabled && followsBreak(blank) && this.isRenderedContent(table, blank)) continue;
      const br = blank.firstChild;
      if (br && br === blank.lastChild && br.nodeName === "BR") writes.set(blank, { br, wrapping: false });
      unwrap(blank);
    }
    if (!enabled) return;
    for (const br of root.querySelectorAll("br")) {
      if (br.parentElement?.classList.contains(BLANK_CLASS) || !this.isRenderedContent(table, br) || !followsBreak(br)) continue;
      const blank = br.ownerDocument.defaultView?.createSpan?.({ cls: BLANK_CLASS }) ?? createSpan({ cls: BLANK_CLASS });
      writes.set(blank, { br, wrapping: true });
      br.replaceWith(blank);
      blank.appendChild(br);
    }
  }
  isRenderedContent(table, element) {
    if (element.closest("table") !== table || !element.closest("th, td") || element.closest(BREAK_EXCLUDED)) return false;
    const embed = element.closest(NOTE_EMBED);
    if (embed && table.contains(embed)) return false;
    const editor = element.closest(".cm-editor");
    return !editor || !table.contains(editor);
  }
};

// src/video-embed.ts
var VIDEO_EMBED_ATTRIBUTE = "data-rl-video-embed";
var VIDEO_ASPECT_RATIO_PROPERTY = "--rl-video-aspect-ratio";
var NOTE_VIEWS = `${EDIT_VIEW}, ${READ_VIEW}`;
var EXCLUDED5 = `.canvas-wrapper, .canvas-node, .canvas-embed, ${NOTE_EMBED}, .pdf-embed, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}, .cm-table-widget, table`;
var KIND = "data-rl-embed-kind";
var SIZED = "data-rl-embed-sized";
var AUDIO = "data-rl-audio-embed";
var WRAPPER = "data-rl-embed-wrapper";
var AUTHOR_MAX = "--rl-embed-author-max-width";
var AUTHOR_CAP = "data-rl-embed-author-cap";
var ORIGINAL = "--rl-embed-original-width";
var NUMERIC_DIMENSION = /^\d+(?:\.\d+)?(?:px)?$/i;
var DIRECT_VIDEO_EXTENSION = /\.(?:mp4|webm|mov|m4v|ogv)$/;
var GOOGLE_DRIVE_PREVIEW = /^\/file\/d\/[^/]+\/preview(?:\/|$)/;
var MIN_ASPECT_RATIO = 0.25;
var MAX_ASPECT_RATIO = 4;
function hostIs(host, domain) {
  return host === domain || host.endsWith(`.${domain}`);
}
function parseSource(rawSrc) {
  const trimmed = rawSrc.trim();
  if (!/^(?:https?:)?\/\/[^/\s\\]/i.test(trimmed)) return null;
  try {
    return new URL(trimmed, "https://example.invalid");
  } catch {
    return null;
  }
}
function isVideoUrl(url) {
  const host = url.hostname;
  const path = url.pathname.toLowerCase();
  if (DIRECT_VIDEO_EXTENSION.test(path)) {
    return true;
  }
  if (hostIs(host, "obsidian.md")) {
    return path === "/youtube" || path.startsWith("/youtube/") || path === "/vimeo" || path.startsWith("/vimeo/") || path === "/video" || path.startsWith("/video/");
  }
  if (hostIs(host, "youtube.com")) {
    return path.startsWith("/embed/") || path === "/watch" || path.startsWith("/watch/") || path.startsWith("/shorts/");
  }
  if (hostIs(host, "youtube-nocookie.com")) {
    return path.startsWith("/embed/") || path.startsWith("/shorts/");
  }
  if (hostIs(host, "youtu.be")) {
    return path.length > 1;
  }
  if (host === "player.bilibili.com") {
    return true;
  }
  if (hostIs(host, "bilibili.com")) {
    return path.includes("player.html") || path.startsWith("/blackboard/");
  }
  if (hostIs(host, "b23.tv")) {
    return path.length > 1;
  }
  if (host === "player.vimeo.com") {
    return true;
  }
  if (hostIs(host, "vimeo.com")) {
    return path.startsWith("/video/");
  }
  if (host === "player.twitch.tv" || host === "clips.twitch.tv") {
    return true;
  }
  if (host === "geo.dailymotion.com" || hostIs(host, "dai.ly")) {
    return true;
  }
  if (hostIs(host, "dailymotion.com")) {
    return path.startsWith("/embed/");
  }
  if (hostIs(host, "loom.com")) {
    return path.startsWith("/embed/");
  }
  if (host === "v.qq.com") {
    return path.startsWith("/txp/iframe/") || path.startsWith("/iframe/");
  }
  if (host === "player.youku.com") {
    return true;
  }
  if (hostIs(host, "youku.com")) {
    return path.startsWith("/embed/");
  }
  if (host === "open.iqiyi.com") {
    return true;
  }
  if (hostIs(host, "ixigua.com")) {
    return path.startsWith("/iframe/");
  }
  if (hostIs(host, "acfun.cn")) {
    return path.startsWith("/player/");
  }
  if (host === "embed.nicovideo.jp") {
    return true;
  }
  if (hostIs(host, "tiktok.com")) {
    return path.startsWith("/embed/") || path.startsWith("/player/");
  }
  if (host === "open.douyin.com") {
    return true;
  }
  if (hostIs(host, "douyin.com")) {
    return path.includes("/player/") || path.includes("/embed/");
  }
  if (host === "embed.ted.com" || host === "fast.wistia.net" || host === "fast.wistia.com" || host === "play.vidyard.com" || host === "iframe.mediadelivery.net" || host === "iframe.videodelivery.net" || hostIs(host, "cloudflarestream.com")) {
    return true;
  }
  if (hostIs(host, "streamable.com")) {
    return path.startsWith("/e/") || path.startsWith("/o/") || path.startsWith("/t/");
  }
  if (hostIs(host, "odysee.com")) {
    return path.startsWith("/$/embed/");
  }
  if (hostIs(host, "rumble.com")) {
    return path.startsWith("/embed/");
  }
  if (hostIs(host, "rutube.ru")) {
    return path.startsWith("/play/embed/");
  }
  if (host === "drive.google.com") {
    return GOOGLE_DRIVE_PREVIEW.test(path);
  }
  if (path.startsWith("/videos/embed/")) {
    return true;
  }
  return false;
}
function audioKind(url) {
  const { hostname, pathname: path, searchParams: params } = url;
  const responsive = "responsive-audio";
  switch (hostname) {
    case "open.spotify.com":
      if (/^\/embed\/?$/.test(path)) {
        return /^spotify:(?:track|album|playlist|artist|show|episode):[A-Za-z0-9]+$/.test(params.get("uri") ?? "") ? responsive : null;
      }
      return /^\/(?:embed(?:-legacy)?\/(?:track|album|playlist|artist|show|episode)|embed-podcast\/(?:episode|show))\/[A-Za-z0-9]+\/?$/.test(path) ? responsive : null;
    case "embed.music.apple.com":
      return /^\/(?:[A-Za-z]{2}\/)?(?:album|playlist|song|station|music-video)\/[^/]+(?:\/[^/]+)?\/?$/.test(path) ? responsive : null;
    case "embed.podcasts.apple.com":
      return /^\/(?:[A-Za-z]{2}\/)?podcast\/[^/]+(?:\/[^/]+)?\/?$/.test(path) ? responsive : null;
    case "w.soundcloud.com":
      return /^\/player\/?$/.test(path) && params.get("url")?.trim() ? responsive : null;
    case "bandcamp.com":
    case "www.bandcamp.com":
      return /^\/EmbeddedPlayer\/(?:[^/]+\/)*(?:album|track)=\d+(?:\/|$)/.test(path) ? "fixed-audio" : null;
    case "music.163.com":
      return /^\/outchain\/player\/?$/.test(path) && /^[1-9]\d*$/.test(params.get("id") ?? "") && /^\d+$/.test(params.get("type") ?? "") ? "fixed-audio" : null;
    case "i.y.qq.com":
      return /^\/n2\/m\/outchain\/player\/(?:[^/]+\/)*[^/]+\/?$/.test(path) && ["songid", "mid", "id"].some((key) => /^[A-Za-z0-9]+$/.test(params.get(key) ?? "")) ? "fixed-audio" : null;
    case "embed.tidal.com":
      return /^\/(?:tracks|albums|playlists|mix|videos)\/[\w-]+\/?$/.test(path) ? responsive : null;
    case "widget.deezer.com":
      return /^\/widget\/(?:dark|light|auto)\/(?:track|album|playlist|artist|episode|podcast)\/\d+\/?$/.test(path) ? responsive : null;
    case "www.mixcloud.com":
    case "player-widget.mixcloud.com":
      return /^\/widget\/iframe\/?$/.test(path) && params.get("feed")?.trim() ? responsive : null;
    case "audiomack.com":
    case "www.audiomack.com":
      return /^\/embed\/(?:song|album|playlist)\/[^/]+(?:\/[^/]+)*\/?$/.test(path) ? responsive : null;
    case "podcasters.spotify.com":
    case "anchor.fm":
      return /^\/(?:[^/]+\/)*embed\/episodes\/[^/]+\/?$/.test(path) ? responsive : null;
    case "player.simplecast.com":
      return /^\/[\w-]+\/?$/.test(path) ? responsive : null;
    case "share.transistor.fm":
      return /^\/e\/[\w-]+\/?$/.test(path) ? responsive : null;
    case "embed.acast.com":
      return /^\/[^/]+/.test(path) ? responsive : null;
    case "www.podbean.com":
      return /^\/player-v2\/[\w-]+\/?$/.test(path) || path === "/player-v2/" && ["i", "id", "episode", "podcast"].some((key) => /^[\w-]+$/.test(params.get(key) ?? "")) ? responsive : null;
    case "widget.spreaker.com":
      return /^\/player\/?$/.test(path) && ["episode_id", "show_id"].some((key) => /^\d+$/.test(params.get(key) ?? "")) ? responsive : null;
    case "html5-player.libsyn.com":
      return /^\/embed\/episode\/id\/\d+(?:\/|$)/.test(path) ? responsive : null;
    case "playlist.megaphone.fm":
      return params.get("e")?.trim() || params.get("p")?.trim() ? responsive : null;
    case "omny.fm":
      return /^\/shows\/(?:[^/]+\/)+embed\/?$/.test(path) ? responsive : null;
    default:
      return null;
  }
}
function classifyUrl(url) {
  return audioKind(url) ?? (isVideoUrl(url) ? "video" : null);
}
function frameSource(host) {
  if (host.tagName === "WEBVIEW") return null;
  if (host.tagName === "IFRAME" || !host.classList?.contains("webview-frame")) return host;
  let guest = null;
  for (const child of host.children ?? []) {
    if (child.tagName !== "WEBVIEW") continue;
    if (guest) return null;
    guest = child;
  }
  return guest;
}
function frameDimension(host, key) {
  return host.style?.getPropertyValue?.(`--frame-${key}`)?.trim() || null;
}
function positiveLength(raw, pattern) {
  const value = raw?.trim().toLowerCase();
  if (!value || !pattern.test(value)) return null;
  const number = Number.parseFloat(value);
  if (!Number.isFinite(number) || number <= 0) return null;
  return `${number}${value.match(/[a-z%]+$/)?.[0] ?? "px"}`;
}
function readIframeAuthorMaxWidth(iframe) {
  return positiveLength(iframe.style.maxWidth, /^(?:\d*\.)?\d+(?:px|%|em|rem|ch|vw|vh|vmin|vmax)$/);
}
function hasCustomAuthorCap(iframe, parsed = readIframeAuthorMaxWidth(iframe)) {
  const raw = iframe.style.maxWidth.trim();
  return parsed === null && raw !== "" && raw.toLowerCase() !== "none";
}
function readIframeOriginalWidth(iframe) {
  return positiveLength(iframe.style.width, /^(?:\d*\.)?\d+px$/) ?? positiveLength(iframe.getAttribute("width"), NUMERIC_DIMENSION) ?? positiveLength(frameDimension(iframe, "width"), NUMERIC_DIMENSION);
}
function resolveBandcampKind(iframe) {
  const width = iframe.style.width || iframe.getAttribute("width") || frameDimension(iframe, "width");
  return positiveLength(width, /^(?:\d*\.)?\d+%$/) ? "responsive-audio" : "fixed-audio";
}
function readIframeAspectRatio(iframe) {
  let rawWidth = iframe.getAttribute("width")?.trim();
  let rawHeight = iframe.getAttribute("height")?.trim();
  if (!rawWidth || !rawHeight) {
    const host = iframe;
    rawWidth = frameDimension(host, "width") ?? void 0;
    rawHeight = frameDimension(host, "height") ?? void 0;
  }
  if (!rawWidth || !rawHeight || !NUMERIC_DIMENSION.test(rawWidth) || !NUMERIC_DIMENSION.test(rawHeight)) {
    return null;
  }
  const width = Number.parseFloat(rawWidth);
  const height = Number.parseFloat(rawHeight);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return null;
  }
  const ratio = width / height;
  if (ratio < MIN_ASPECT_RATIO || ratio > MAX_ASPECT_RATIO) {
    return null;
  }
  return `${width} / ${height}`;
}
var FRAME_HOST = "iframe, .webview-frame:not(webview)";
var FRAME_TARGETS = `${FRAME_HOST}, [${VIDEO_EMBED_ATTRIBUTE}], [${KIND}]`;
var LOCAL_VIDEO = "video, .video-embed";
var TARGETS = `${FRAME_TARGETS}, ${LOCAL_VIDEO}, audio, .audio-embed, [${AUDIO}], [${WRAPPER}]`;
var BLOCKS = ".cm-line, .cm-html-embed, .el-p, .el-iframe, .el-audio, .el-div, .audio-embed, .video-embed, .callout-content > p, blockquote, blockquote > p";
var QUOTE_LINE = ".cm-content > .cm-line.HyperMD-quote:not(.HyperMD-list-line, .HyperMD-header, .HyperMD-codeblock)";
var READ_QUOTE = ".markdown-preview-section > .el-blockquote blockquote";
var QUOTE_BLOCK = "p, div, blockquote, h1, h2, h3, h4, h5, h6, ol, ul, pre, hr, table, iframe, video, audio, .video-embed, .audio-embed, .webview-frame";
var QUOTE_WRAPPER = ":is(blockquote, .cm-line.HyperMD-quote, .cm-line.HyperMD-quote > .cm-html-embed) > div:not(.webview-frame, .cm-html-embed, .audio-embed, .video-embed)";
var MULTI_BLOCK = ".cm-content, .callout-content";
var EDIT_LINE = ".cm-content > .cm-line:not(.HyperMD-header, .HyperMD-list-line, .HyperMD-quote, .HyperMD-codeblock)";
var INLINE_HTML = `${EDIT_LINE} > .cm-html-embed`;
var EXCLUDED_CLASSES = new Set(EXCLUDED5.split(", ").filter((selector) => selector.includes(".")).map((selector) => selector.slice(selector.indexOf(".") + 1)));
var HIDDEN = '[hidden], [aria-hidden="true"]';
var MEDIA_WRAPPER = ".cm-html-embed > div:not(.webview-frame), .el-div > div:not(.webview-frame)";
var BLOCK_HTML = ".cm-content > div.cm-html-embed.cm-embed-block";
var ACTION_CLASS = /(?:^|\s)(?:embed-actions|embed-action|edit-block-button|clickable-icon)(?:\s|$)/;
function ignorableNode(node) {
  return node.nodeType === Node.COMMENT_NODE || node.nodeType === Node.TEXT_NODE && !node.textContent?.trim();
}
function isIconOnlyControl(button) {
  if (button.matches("iframe, webview, .webview-frame, audio, video, img, p")) return false;
  for (const node of button.childNodes) {
    if (ignorableNode(node)) continue;
    if (node.nodeType !== Node.ELEMENT_NODE || node.tagName.toLowerCase() !== "svg") return false;
  }
  return true;
}
function isBlockEmbedChrome(parent, el) {
  if (!parent.matches(BLOCK_HTML) || !parent.closest(EDIT_VIEW)) return false;
  if (!el.matches("div.embed-actions")) return el.matches(".edit-block-button") && isIconOnlyControl(el);
  for (const node of el.childNodes) {
    if (ignorableNode(node)) continue;
    if (node.nodeType !== Node.ELEMENT_NODE) return false;
    const button = node;
    if (!button.matches(".embed-action, .edit-block-button, .clickable-icon") || !isIconOnlyControl(button)) return false;
  }
  return true;
}
function onlyContent(parent, child, allowBuffers = true) {
  let prefix = parent.matches(QUOTE_LINE);
  for (const node of parent.childNodes) {
    if (node === child) {
      prefix = false;
      continue;
    }
    if (ignorableNode(node)) continue;
    if (node.nodeType !== Node.ELEMENT_NODE) return false;
    const sibling = node;
    if (allowBuffers && sibling.matches('img.cm-widgetBuffer[aria-hidden="true"]')) continue;
    if (prefix && sibling.matches("span.cm-formatting-quote") && /^[>\s]+$/.test(sibling.textContent ?? "") && !sibling.querySelector("img, iframe, webview, video, audio, .webview-frame")) continue;
    if (isBlockEmbedChrome(parent, sibling)) continue;
    return false;
  }
  return true;
}
function plainWrapper(element) {
  for (let i = 0; i < element.style.length; i++) {
    if (/^(?:width|height|padding|border|background|position|display)(?:-|$)/.test(element.style.item(i))) return false;
  }
  const style = getComputedStyle(element);
  return style.display === "block" && style.position === "static";
}
var ZERO_SIZE = /^(?:0+(?:\.0+)?|\.0+)(?:[a-z]+|%)?$/i;
function explicitlyHidden(element) {
  if (element.matches(HIDDEN) || element.style.display === "none" || element.style.visibility === "hidden") return true;
  for (const key of ["width", "height"]) {
    if (ZERO_SIZE.test(element.style[key]) || ZERO_SIZE.test(element.getAttribute(key)?.trim() ?? "")) return true;
  }
  return false;
}
function visiblePlayer(element) {
  if (explicitlyHidden(element) || ZERO_SIZE.test(frameDimension(element, "width") ?? "") || ZERO_SIZE.test(frameDimension(element, "height") ?? "")) return false;
  const collapsed = element.closest(".callout.is-collapsed");
  const hidden = element.parentElement?.closest(HIDDEN);
  if (hidden && !(collapsed && collapsed.contains(hidden))) return false;
  const style = getComputedStyle(element);
  if (style.position === "absolute" || style.position === "fixed" || style.cssFloat !== "none") return false;
  return !!collapsed || style.display !== "none" && style.visibility !== "hidden";
}
function ordinaryLayout(element) {
  return !/^(?:inline-)?(?:flex|grid)$/.test(getComputedStyle(element).display);
}
function independentInlineHtml(html, child) {
  const line = html.parentElement;
  return !!line && html.matches(INLINE_HTML) && onlyContent(html, child, false) && onlyContent(line, html) && ordinaryLayout(line) && ordinaryLayout(html);
}
function mediaWrapper(wrapper, frame, edit) {
  const html = wrapper.parentElement;
  if (!html || !wrapper.matches("div") || wrapper.classList.contains("webview-frame") || !onlyContent(wrapper, frame, false)) return false;
  const standalone = html.matches(edit ? ".cm-content > .cm-html-embed" : ".markdown-preview-section > .el-div");
  return (standalone ? onlyContent(html, wrapper, false) : edit && independentInlineHtml(html, wrapper)) && plainWrapper(wrapper);
}
function quoteSlot(element, edit) {
  if (element.closest("li, .callout, .cm-callout")) return false;
  let content = element;
  let parent = content.parentElement;
  if (parent?.matches(QUOTE_WRAPPER)) {
    if (!onlyContent(parent, content, false) || !plainWrapper(parent)) return false;
    content = parent;
    parent = content.parentElement;
  } else if (parent?.matches("p")) {
    if (!onlyContent(parent, content, false) || !ordinaryLayout(parent)) return false;
    content = parent;
    parent = content.parentElement;
  }
  if (edit && parent?.matches(".cm-html-embed")) {
    if (!onlyContent(parent, content, false) || !ordinaryLayout(parent)) return false;
    content = parent;
    parent = content.parentElement;
  }
  if (!parent || !ordinaryLayout(parent)) return false;
  if (edit) return parent.matches(QUOTE_LINE) && onlyContent(parent, content);
  if (!parent.matches(READ_QUOTE)) return false;
  if (content !== element) return true;
  for (const sibling of parent.childNodes) {
    if (sibling === content || ignorableNode(sibling)) continue;
    if (sibling.nodeType !== Node.ELEMENT_NODE || !sibling.matches(QUOTE_BLOCK)) return false;
  }
  return true;
}
function supportedSlot(element, kind, isFrame) {
  const parent = element.parentElement;
  if (!parent) return false;
  const edit = element.closest(NOTE_VIEWS)?.matches(EDIT_VIEW) === true;
  if (element.closest("li, .HyperMD-list-line")) return false;
  if (element.closest("blockquote, .cm-line.HyperMD-quote")) return quoteSlot(element, edit) && visiblePlayer(element);
  const outer = parent.parentElement;
  if (parent.matches(MEDIA_WRAPPER)) {
    if (kind === "generic" || !isFrame && !element.matches("audio[controls]")) return false;
    if (!mediaWrapper(parent, element, edit)) return false;
  } else if (edit && parent.matches(".cm-line > .cm-html-embed")) {
    return independentInlineHtml(parent, element) && visiblePlayer(element);
  } else if (edit && parent.matches("p") && outer?.matches(".cm-line > .cm-html-embed")) {
    if (!onlyContent(parent, element, false) || !independentInlineHtml(outer, parent)) return false;
  } else {
    const slot = edit ? `.cm-content, ${EDIT_LINE}, .cm-content > .cm-html-embed, .cm-content > .cm-html-embed > p` : isFrame ? ".markdown-preview-section > .el-p > p, .markdown-preview-section > .el-iframe" : ".markdown-preview-section > .el-p > p, .markdown-preview-section > .el-audio";
    if (!parent.matches(slot) && !parent.matches(".callout-content, .callout-content > p") && !(kind === "video" && !edit && parent.matches(".markdown-preview-section > .el-div"))) return false;
    if (parent.matches(MULTI_BLOCK)) {
      for (const node of parent.childNodes) {
        if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return false;
      }
    } else if (!onlyContent(parent, element) || parent.matches("p") && outer?.matches(".cm-html-embed, .el-p") && !onlyContent(outer, parent)) return false;
  }
  return visiblePlayer(element) && ordinaryLayout(parent);
}
function classifyFrame(host, source) {
  if (source === host && source.getAttribute("srcdoc") !== null) return null;
  const url = parseSource(source.getAttribute("src") ?? "");
  if (!url) return null;
  const kind = classifyUrl(url) ?? "generic";
  if (kind === "fixed-audio" && (url.hostname === "bandcamp.com" || url.hostname === "www.bandcamp.com")) {
    return resolveBandcampKind(host);
  }
  return kind;
}
function frameKind(host) {
  const source = frameSource(host);
  if (!source) return null;
  const kind = classifyFrame(host, source);
  if (!kind) return null;
  if (source !== host) {
    if (explicitlyHidden(source)) return null;
    if (!host.closest(".callout.is-collapsed")) {
      const style = getComputedStyle(source);
      if (style.display === "none" || style.visibility === "hidden") return null;
    }
  }
  return supportedSlot(host, kind, true) ? kind : null;
}
function quoteVideo(element) {
  if (!element.closest("blockquote, .cm-line.HyperMD-quote")) return false;
  const wrapped = element.matches(".video-embed");
  if (!wrapped && element.closest(".video-embed")) return false;
  const player = wrapped ? element.querySelector("video") : element;
  return !!player && supportedSlot(element, "video", false) && (!wrapped || visiblePlayer(player));
}
function nativePlayer(element) {
  const wrapped = element.matches(".audio-embed");
  if (!wrapped && element.closest(".audio-embed")) return false;
  const player = wrapped ? element.querySelector("audio[controls]") : element;
  return !!player?.matches("audio[controls]") && supportedSlot(element, "responsive-audio", false) && (!wrapped || visiblePlayer(player));
}
function attribute(element, name, value) {
  if (element.getAttribute(name) === value) return false;
  if (value === null) element.removeAttribute(name);
  else element.setAttribute(name, value);
  return true;
}
function property(element, name, value) {
  if (element.style.getPropertyValue(name) === (value ?? "")) return false;
  if (value === null) element.style.removeProperty(name);
  else element.style.setProperty(name, value);
  return true;
}
function markFrame(element, kind) {
  let changed = attribute(element, VIDEO_EMBED_ATTRIBUTE, kind === "video" ? "" : null);
  changed = attribute(element, KIND, kind === "video" ? null : kind) || changed;
  changed = property(element, VIDEO_ASPECT_RATIO_PROPERTY, kind === "video" ? readIframeAspectRatio(element) : null) || changed;
  const capped = kind !== null && kind !== "video";
  const maxWidth = capped ? readIframeAuthorMaxWidth(element) : null;
  changed = property(element, AUTHOR_MAX, maxWidth) || changed;
  changed = attribute(element, AUTHOR_CAP, capped && hasCustomAuthorCap(element, maxWidth) ? "custom" : null) || changed;
  const width = kind === "fixed-audio" ? readIframeOriginalWidth(element) : null;
  changed = attribute(element, SIZED, width ? "fixed" : null) || changed;
  return property(element, ORIGINAL, width) || changed;
}
var VideoEmbedClassifier = class {
  constructor(requestMeasure) {
    this.requestMeasure = requestMeasure;
    this.observers = /* @__PURE__ */ new Map();
    this.measureFrames = /* @__PURE__ */ new Map();
  }
  start() {
    this.attachDocument(document);
  }
  attachDocument(doc) {
    if (this.observers.has(doc)) return;
    const observer = new MutationObserver((records) => {
      const targets = /* @__PURE__ */ new Set();
      const blocks = /* @__PURE__ */ new Set();
      const collect = (node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const element = node;
        if (element.matches(TARGETS)) targets.add(element);
        for (const child of element.querySelectorAll(TARGETS)) targets.add(child);
      };
      for (const record of records) {
        const target = record.type === "characterData" ? record.target.parentElement : record.target;
        if (!target) continue;
        if (target.tagName === "WEBVIEW" && target.parentElement?.classList.contains("webview-frame")) {
          targets.add(target.parentElement);
        }
        if (record.type === "childList" && target.classList.contains("webview-frame")) targets.add(target);
        if (record.attributeName === "class") {
          if (!target.closest(NOTE_VIEWS)) {
            if (record.oldValue?.split(/\s+/).some((name) => name === "markdown-source-view" || name === "mod-cm6" || name === "markdown-rendered" || name === "markdown-preview-view")) blocks.add(target);
            continue;
          }
          const quote = target.closest("blockquote, .cm-line.HyperMD-quote");
          if (quote) blocks.add(quote);
          const host = target.parentElement?.closest(".cm-html-embed");
          if (host && (target.matches(".cm-html-embed > div") || ACTION_CLASS.test(target.classList.value) || ACTION_CLASS.test(record.oldValue ?? ""))) blocks.add(host);
          if (target.matches(TARGETS) || target.matches(".el-div > div")) {
            blocks.add(target.closest(".audio-embed") ?? target);
          } else if ((target.matches(`${EXCLUDED5}, ${NOTE_VIEWS}, .cm-line, .callout, .cm-callout, .callout-content, .el-blockquote, .markdown-preview-section, .cm-content, .cm-line > .cm-html-embed, .cm-html-embed > p, ${BLOCK_HTML}`) || record.oldValue?.split(/\s+/).some((name) => EXCLUDED_CLASSES.has(name) || name === "cm-html-embed" || name === "cm-line" || name === "callout" || name === "cm-callout" || name === "el-blockquote" || name === "cm-content" || name === "markdown-preview-section" || name === "cm-embed-block" && target.matches(".cm-content > .cm-html-embed"))) && target.querySelector(TARGETS)) {
            blocks.add(target);
          }
          continue;
        }
        if (record.type === "attributes") {
          if (target.matches(QUOTE_WRAPPER)) blocks.add(target);
          if (target.matches(TARGETS)) {
            blocks.add(target.closest(".audio-embed, .video-embed") ?? target);
            continue;
          }
          if ((record.attributeName === "aria-hidden" || record.attributeName === "hidden") && target.closest(NOTE_VIEWS)) {
            blocks.add(target);
          }
        }
        if (record.type === "childList") {
          for (const node of record.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) blocks.add(node);
          }
          for (const node of record.removedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) blocks.add(node);
          }
        }
        if (target.matches(MULTI_BLOCK)) {
          for (const child of target.querySelectorAll(`:scope > :is(${FRAME_HOST}, audio, .audio-embed)`)) targets.add(child);
        } else {
          const block = target.closest(BLOCKS);
          if (block && (record.type !== "characterData" || block.querySelector(TARGETS))) blocks.add(block);
        }
      }
      for (const block of blocks) collect(block);
      if (targets.size) this.update(doc, targets);
    });
    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeOldValue: true,
      attributeFilter: ["src", "srcdoc", "width", "height", "hidden", "aria-hidden", "controls", "style", "class"]
    });
    this.observers.set(doc, observer);
    this.refresh(doc);
  }
  refresh(doc) {
    if (!doc) {
      for (const attached of this.observers.keys()) this.refresh(attached);
      return;
    }
    if (this.observers.has(doc)) this.update(doc, doc.querySelectorAll(TARGETS));
  }
  update(doc, targets) {
    let measure = false;
    const wrappers = /* @__PURE__ */ new Set();
    for (const element of targets) {
      if (element.hasAttribute(WRAPPER)) wrappers.add(element);
      const view = element.isConnected && element.closest(NOTE_VIEWS);
      const eligible = view && !element.closest(EXCLUDED5);
      let changed = false;
      const localVideo = element.matches(LOCAL_VIDEO);
      const frame = !localVideo && element.matches(FRAME_TARGETS);
      if (localVideo) {
        changed = attribute(element, VIDEO_EMBED_ATTRIBUTE, eligible && quoteVideo(element) ? "" : null);
      } else if (frame) {
        const kind = eligible && element.matches(FRAME_HOST) ? frameKind(element) : null;
        changed = markFrame(element, kind);
      } else if (element.matches(`audio, .audio-embed, [${AUDIO}]`)) {
        changed = attribute(element, AUDIO, eligible && nativePlayer(element) ? "" : null);
      }
      const parent = element.parentElement;
      if (parent?.matches(QUOTE_WRAPPER) || (frame || element.tagName === "AUDIO") && parent?.matches(MEDIA_WRAPPER)) wrappers.add(parent);
      if (changed && view && view.matches(EDIT_VIEW)) measure = true;
    }
    for (const wrapper of wrappers) {
      const mediaNode = wrapper.querySelector(`:scope > :is([${VIDEO_EMBED_ATTRIBUTE}], [${KIND}], [${AUDIO}])`);
      let value = null;
      if (mediaNode) {
        const generic = mediaNode.getAttribute(KIND) === "generic";
        const edit = !!wrapper.closest(EDIT_VIEW);
        if (wrapper.matches(QUOTE_WRAPPER) && quoteSlot(mediaNode, edit)) value = generic ? "generic" : "media";
        else if (!generic && mediaWrapper(wrapper, mediaNode, edit)) value = "media";
      }
      if (attribute(wrapper, WRAPPER, value) && wrapper.closest(EDIT_VIEW)) measure = true;
    }
    if (measure && this.requestMeasure && !this.measureFrames.has(doc)) {
      const win = doc.defaultView ?? window;
      const id = win.requestAnimationFrame(() => {
        this.measureFrames.delete(doc);
        this.requestMeasure?.();
      });
      this.measureFrames.set(doc, { win, id });
    }
  }
  cancelMeasure(doc) {
    if (doc) {
      const frame = this.measureFrames.get(doc);
      if (!frame) return;
      frame.win.cancelAnimationFrame(frame.id);
      this.measureFrames.delete(doc);
      return;
    }
    for (const frame of this.measureFrames.values()) frame.win.cancelAnimationFrame(frame.id);
    this.measureFrames.clear();
  }
  stop() {
    for (const doc of this.observers.keys()) this.detachDocument(doc);
    this.cancelMeasure();
  }
  detachDocument(doc) {
    this.cancelMeasure(doc);
    const observer = this.observers.get(doc);
    if (!observer) return;
    observer.disconnect();
    this.observers.delete(doc);
    for (const element of doc.querySelectorAll(TARGETS)) {
      if (element.matches(LOCAL_VIDEO)) element.removeAttribute(VIDEO_EMBED_ATTRIBUTE);
      else if (element.matches(FRAME_TARGETS)) markFrame(element, null);
      attribute(element, AUDIO, null);
      attribute(element, WRAPPER, null);
    }
  }
};

// src/main.ts
var ROOT_CLASS = "refined-layout-enabled";
var MERMAID_PORTRAIT_CLASS = "rl-mermaid-portrait";
var MERMAID_NATURAL_WIDTH_PROPERTY = "--rl-mermaid-natural-width";
var MERMAID_SVG_SELECTOR = ".mermaid > svg";
var MERMAID_BYPASS_SELECTOR = `${DATAVIEW_BLOCK_SELECTOR}, .canvas-wrapper, .canvas-node`;
function readNestedNumber(source, path) {
  let cursor = source;
  for (const key of path) {
    if (typeof cursor !== "object" || cursor === null || !(key in cursor)) {
      throw new Error(`Unknown settings path: ${path.join(".")}`);
    }
    cursor = cursor[key];
  }
  if (typeof cursor !== "number") {
    throw new Error(`Settings path is not numeric: ${path.join(".")}`);
  }
  return cursor;
}
function writeNestedNumber(source, path, value) {
  let cursor = source;
  for (const key of path.slice(0, -1)) {
    const next = cursor[key];
    if (typeof next !== "object" || next === null) {
      throw new Error(`Unknown settings path: ${path.join(".")}`);
    }
    cursor = next;
  }
  const lastKey = path[path.length - 1];
  if (lastKey === void 0 || typeof cursor[lastKey] !== "number") {
    throw new Error(`Settings path is not numeric: ${path.join(".")}`);
  }
  cursor[lastKey] = value;
}
var RefinedLayoutPlugin = class extends import_obsidian9.Plugin {
  constructor() {
    super(...arguments);
    this.settings = cloneDefaultSettings();
    this.attachedDocuments = /* @__PURE__ */ new Set();
    this.appliedStyles = /* @__PURE__ */ new Map();
    this.blockObservers = /* @__PURE__ */ new Map();
    this.saveTimer = null;
    this.invalidMermaidSvgs = /* @__PURE__ */ new WeakSet();
    this.blankLineNavigation = createBlankLineNavigation();
    this.tableTypography = new TableTypography(() => this.settings);
    this.videoEmbeds = new VideoEmbedClassifier(() => this.blankLineNavigation.requestMeasure());
    this.imageEditor = createImageLayoutExtension(() => this.settings);
    this.imageLayout = new ImageLayoutClassifier(
      () => this.blankLineNavigation.requestMeasure(),
      () => this.settings,
      this.imageEditor.refresh
    );
    this.imageBackgrounds = new ImageBackgroundController(this.app, () => this.settings, () => this.blankLineNavigation.requestMeasure());
    this.imageContextMenu = new ImageContextMenu(this.app, this);
    this.hadPersistedDataOnLoad = false;
    this.updateNotesSeenListeners = /* @__PURE__ */ new Set();
    this.saveQueue = Promise.resolve();
    this.saveInFlight = false;
    this.saveDirty = false;
    this.settingsGeneration = 0;
    this.settingsListeners = /* @__PURE__ */ new Set();
    this.moveRefreshPending = false;
    this.moveRefreshDirty = false;
    this.unloaded = false;
    this.updateNotesModal = null;
  }
  async onload() {
    const data = await this.loadData();
    this.hadPersistedDataOnLoad = data !== null && typeof data === "object" && !Array.isArray(data) && Object.keys(data).length > 0;
    this.settings = mergeSettings(data);
    if (data && typeof data === "object" && "lastSeenUpdateNotesId" in data && typeof data.lastSeenUpdateNotesId === "string") {
      this.lastSeenUpdateNotesId = data.lastSeenUpdateNotesId;
    }
    this.registerEditorExtension(this.blankLineNavigation.extension);
    this.registerEditorExtension(this.imageEditor.extension);
    if (typeof window !== "undefined" && window.document?.body) this.attachDocument(window.document);
    this.app.workspace.iterateAllLeaves?.((leaf) => {
      const doc = leaf.view?.containerEl?.ownerDocument;
      if (doc?.body) this.attachDocument(doc);
    });
    const refreshImages = () => this.imageBackgrounds.refresh();
    this.registerEvent(this.app.workspace.on("css-change", refreshImages));
    this.registerEvent(this.app.workspace.on("active-leaf-change", refreshImages));
    this.registerEvent(this.app.workspace.on("layout-change", refreshImages));
    this.registerEvent(this.app.workspace.on("window-open", (_win, win) => this.attachDocument(win.document)));
    this.registerEvent(this.app.workspace.on("window-close", (_win, win) => this.detachDocument(win.document)));
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => this.moveOverrides(file, oldPath, file.path)));
    this.registerEvent(this.app.vault.on("delete", (file) => this.moveOverrides(file, file.path)));
    this.addSettingTab(new RefinedLayoutSettingTab(this.app, this));
  }
  onunload() {
    this.unloaded = true;
    this.settingsListeners.clear();
    this.moveRefreshDirty = false;
    this.updateNotesSeenListeners.clear();
    this.updateNotesModal?.close();
    this.updateNotesModal = null;
    for (const doc of this.attachedDocuments) this.detachDocument(doc);
    this.tableTypography.stop();
    this.videoEmbeds.stop();
    this.imageLayout.stop();
    this.imageBackgrounds.stop();
    this.imageContextMenu.stop();
    if (this.saveTimer !== null) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
      void this.savePluginData();
    }
    this.blankLineNavigation.requestMeasure();
  }
  onSettingsChange(listener) {
    this.settingsListeners.add(listener);
    return () => {
      this.settingsListeners.delete(listener);
    };
  }
  notifySettingsChange() {
    for (const listener of [...this.settingsListeners]) listener();
  }
  async onExternalSettingsChange() {
    if (this.unloaded || this.saveTimer !== null || this.saveInFlight || this.saveDirty) return;
    const generation = ++this.settingsGeneration;
    let data;
    try {
      data = await this.loadData();
    } catch (error) {
      console.error("[Refined Layout] Failed to reload plugin data.", error);
      return;
    }
    if (this.unloaded || generation !== this.settingsGeneration) return;
    this.settings = mergeSettings(data);
    const seenId = data && typeof data === "object" && "lastSeenUpdateNotesId" in data && typeof data.lastSeenUpdateNotesId === "string" ? data.lastSeenUpdateNotesId : void 0;
    if (this.lastSeenUpdateNotesId !== seenId) {
      this.lastSeenUpdateNotesId = seenId;
      for (const listener of [...this.updateNotesSeenListeners]) listener();
    }
    this.applySettings(true);
    this.notifySettingsChange();
  }
  getUpdateNotesNoticeState() {
    const notes = getUpdateNotes(this.settings.language, this.manifest.version);
    return resolveUpdateNotesNoticeState(this.hadPersistedDataOnLoad, this.lastSeenUpdateNotesId, notes?.id ?? null);
  }
  onUpdateNotesSeenChange(listener) {
    this.updateNotesSeenListeners.add(listener);
    return () => {
      this.updateNotesSeenListeners.delete(listener);
    };
  }
  showUpdateNotes() {
    if (this.unloaded || this.updateNotesModal) return;
    const notes = getUpdateNotes(this.settings.language, this.manifest.version);
    if (!notes) return;
    this.updateNotesModal = new UpdateNotesModal(this.app, notes, () => {
      if (this.unloaded || this.lastSeenUpdateNotesId === notes.id) return;
      this.lastSeenUpdateNotesId = notes.id;
      void this.savePluginData();
      const listeners = [...this.updateNotesSeenListeners];
      this.updateNotesSeenListeners.clear();
      for (const listener of listeners) {
        listener();
      }
    }, () => {
      this.updateNotesModal = null;
    });
    this.updateNotesModal.open();
  }
  savePluginData() {
    this.settingsGeneration++;
    if (this.saveInFlight) {
      this.saveDirty = true;
      return this.saveQueue;
    }
    this.saveInFlight = true;
    this.saveQueue = this.flushPluginData();
    return this.saveQueue;
  }
  async flushPluginData() {
    try {
      do {
        this.saveDirty = false;
        const { imageBackgroundOverrides, ...layout } = this.settings;
        try {
          await this.saveData({
            ...structuredClone(layout),
            imageBackgroundOverrides: compactImageBackgroundOverrides(imageBackgroundOverrides),
            lastSeenUpdateNotesId: this.lastSeenUpdateNotesId
          });
        } catch (error) {
          console.error("[Refined Layout] Failed to save plugin data.", error);
        }
      } while (this.saveDirty);
    } finally {
      this.saveInFlight = false;
    }
  }
  getNumber(mode, path) {
    return readNestedNumber(this.settings[mode], path);
  }
  setNumber(mode, path, value) {
    if (this.getNumber(mode, path) === value) return;
    writeNestedNumber(this.settings[mode], path, value);
    this.applyAndScheduleSave(path[path.length - 1] === "portraitAspectRatio" ? "all" : "layout");
  }
  getCalloutStripContentIndent(mode) {
    return this.settings[mode].callout.stripContentIndent;
  }
  setCalloutStripContentIndent(mode, enabled) {
    if (this.settings[mode].callout.stripContentIndent === enabled) return;
    this.settings[mode].callout.stripContentIndent = enabled;
    this.applyAndScheduleSave();
  }
  getEmbedEnabled(mode, key) {
    return this.settings[mode].embeds[key];
  }
  setEmbedEnabled(mode, key, enabled) {
    if (this.settings[mode].embeds[key] === enabled) return;
    this.settings[mode].embeds[key] = enabled;
    this.applyAndScheduleSave();
  }
  getImageBackground(mode) {
    return this.settings[mode].imageBackground;
  }
  setImageBackgroundEnabled(mode, enabled) {
    this.settings[mode].imageBackground.enabled = enabled;
    this.applyAndScheduleSave("images");
  }
  setImageBackgroundInlineEnabled(mode, enabled) {
    if (this.settings[mode].imageBackground.inlineEnabled === enabled) return;
    this.settings[mode].imageBackground.inlineEnabled = enabled;
    this.applyAndScheduleSave("images");
  }
  setImageBackgroundSlot(mode, slot, patch) {
    const background = this.settings[mode].imageBackground;
    background[slot] = normalizeImageBackgroundSlot(patch, background[slot]);
    this.applyAndScheduleSave("images");
  }
  getImageBackgroundOverridesStats() {
    return getImageBackgroundOverridesStats(this.settings.imageBackgroundOverrides);
  }
  listImageBackgroundOverrides(source) {
    return listImageBackgroundOverrides(this.settings.imageBackgroundOverrides, source);
  }
  findMissingVaultImageOverrides() {
    return findMissingVaultOverrides(this.settings.imageBackgroundOverrides, (path) => Boolean(this.app?.vault?.getFileByPath?.(path)));
  }
  removeImageBackgroundOverrides(keys, options) {
    const overrides = this.settings.imageBackgroundOverrides;
    let removed = 0;
    let skippedExisting = 0;
    for (const key of new Set(keys)) {
      if (!Object.prototype.hasOwnProperty.call(overrides, key)) continue;
      if (options?.recheckMissingVault && key.startsWith("vault:") && this.app?.vault?.getFileByPath?.(key.slice("vault:".length))) {
        skippedExisting++;
        continue;
      }
      delete overrides[key];
      removed++;
    }
    if (removed) this.applyOverrideChanges();
    return { removed, skippedExisting };
  }
  clearImageBackgroundOverrides(source) {
    const overrides = this.settings.imageBackgroundOverrides;
    let removed = 0;
    for (const key of Object.keys(overrides)) {
      if (source && classifyImageOverrideSource(key) !== source) continue;
      delete overrides[key];
      removed++;
    }
    if (removed) this.applyOverrideChanges();
    return removed;
  }
  applyOverrideChanges() {
    this.applyAndScheduleSave("images");
    this.notifySettingsChange();
  }
  moveOverrides(file, oldPath, newPath) {
    if (oldPath === newPath) return;
    const overrides = this.settings.imageBackgroundOverrides;
    const oldKey = `vault:${oldPath}`;
    const { TFile, TFolder } = Obsidian4;
    const folder = "children" in file && Array.isArray(file.children) || TFolder && file instanceof TFolder;
    if (!folder && ("extension" in file && typeof file.extension === "string" || TFile && file instanceof TFile)) {
      if (!Object.prototype.hasOwnProperty.call(overrides, oldKey)) return;
      if (newPath !== void 0) overrides[`vault:${newPath}`] = overrides[oldKey];
      delete overrides[oldKey];
    } else {
      const prefix = `${oldKey}/`;
      let changed = false;
      for (const key of Object.keys(overrides)) {
        if (key !== oldKey && !key.startsWith(prefix)) continue;
        if (newPath !== void 0) overrides[`vault:${newPath}${key.slice(oldKey.length)}`] = overrides[key];
        delete overrides[key];
        changed = true;
      }
      if (!changed) return;
    }
    if (this.moveRefreshPending) {
      this.moveRefreshDirty = true;
      return;
    }
    this.moveRefreshPending = true;
    queueMicrotask(() => {
      this.moveRefreshPending = false;
      if (!this.moveRefreshDirty || this.unloaded) return;
      this.moveRefreshDirty = false;
      this.applyOverrideChanges();
    });
    this.applyOverrideChanges();
  }
  setImageBackgroundOverride(key, override) {
    if (!key.trim()) return;
    const overrides = this.settings.imageBackgroundOverrides;
    if (override === null) {
      if (!Object.prototype.hasOwnProperty.call(overrides, key)) return;
      delete overrides[key];
    } else {
      const value = normalizeImageBackgroundSlot(override, { preset: "off", customColor: NEUTRAL_LIGHT_GRAY_HEX });
      const current = overrides[key];
      if (current?.preset === value.preset && current.customColor === value.customColor) return;
      Object.defineProperty(overrides, key, { value, enumerable: true, writable: true, configurable: true });
    }
    this.applyOverrideChanges();
  }
  inspectImageBackground(img, onReady) {
    return this.imageBackgrounds.inspectImage(img, onReady);
  }
  isEligibleNoteImage(element) {
    return this.imageBackgrounds.isEligibleNoteImage(element);
  }
  isInlineNoteImage(element) {
    return this.isEligibleNoteImage(element) && isInlineNoteImage(element);
  }
  setModule(mode, module2, enabled) {
    if (this.settings[mode].modules[module2] === enabled) return;
    this.settings[mode].modules[module2] = enabled;
    this.applyAndScheduleSave(module2 === "mermaid" || module2 === "callouts" ? "all" : "layout");
  }
  setLanguage(language) {
    this.settings.language = normalizeLanguagePreference(language);
    this.applyAndScheduleSave("save-only");
  }
  resetSection(mode, section, module2) {
    const defaults = cloneDefaultSettings();
    this.settings[mode].modules[module2] = defaults[mode].modules[module2];
    if (section === "headings") {
      for (const level of HEADING_LEVELS) {
        this.settings[mode].headings[level].lineHeight = defaults[mode].headings[level].lineHeight;
        this.settings[mode].headings[level].topEm = defaults[mode].headings[level].topEm;
        this.settings[mode].headings[level].bottomEm = defaults[mode].headings[level].bottomEm;
      }
      this.settings[mode].headingDecoration.firstHeadingPaddingTopPx = defaults[mode].headingDecoration.firstHeadingPaddingTopPx;
    } else if (section === "image") {
      this.settings[mode].image = defaults[mode].image;
      this.settings[mode].embeds = defaults[mode].embeds;
      this.settings[mode].imageBackground = structuredClone(defaults[mode].imageBackground);
    } else {
      this.settings[mode][section] = structuredClone(defaults[mode][section]);
    }
    this.applyAndScheduleSave(section === "mermaid" || section === "callout" ? "all" : "layout");
  }
  resetHeadingDecoration(mode) {
    const defaults = cloneDefaultSettings();
    const firstHeadingPaddingTopPx = this.settings[mode].headingDecoration.firstHeadingPaddingTopPx;
    this.settings[mode].headingDecoration = structuredClone(defaults[mode].headingDecoration);
    this.settings[mode].headingDecoration.firstHeadingPaddingTopPx = firstHeadingPaddingTopPx;
    for (const level of HEADING_LEVELS) {
      this.settings[mode].headings[level].decorHeightPx = defaults[mode].headings[level].decorHeightPx;
      this.settings[mode].headings[level].decorOffsetPx = defaults[mode].headings[level].decorOffsetPx;
    }
    this.applyAndScheduleSave();
  }
  resetAll() {
    const language = this.settings.language;
    this.settings = cloneDefaultSettings();
    this.settings.language = language;
    this.applyAndScheduleSave("all");
    this.notifySettingsChange();
    new import_obsidian9.Notice(getTranslator(language)("notice.resetAll"));
  }
  getExportSettingsJson(options) {
    return serializeSettings(this.settings, options);
  }
  importSettingsJson(json) {
    let parsed;
    try {
      parsed = parseSettingsImportJson(json);
    } catch (error) {
      console.error("[Refined Layout] Invalid settings JSON.", error);
      return { ok: false, errorMessage: formatImportError(error, getTranslator(this.settings.language)) };
    }
    if (!parsed.hasImageBackgroundOverrides) {
      parsed.settings.imageBackgroundOverrides = this.settings.imageBackgroundOverrides;
    }
    this.settings = parsed.settings;
    this.applyAndScheduleSave("all");
    this.notifySettingsChange();
    new import_obsidian9.Notice(getTranslator(this.settings.language)("notice.imported"));
    return { ok: true };
  }
  async importSettingsFile(file, shouldApply) {
    let json;
    try {
      json = await file.text();
    } catch (error) {
      if (shouldApply && !shouldApply()) return { ok: false, cancelled: true, errorMessage: "" };
      console.error("[Refined Layout] Failed to read settings file.", error);
      return {
        ok: false,
        errorMessage: formatImportError(new SettingsImportError("readFailed", error), getTranslator(this.settings.language))
      };
    }
    if (shouldApply && !shouldApply()) return { ok: false, cancelled: true, errorMessage: "" };
    return this.importSettingsJson(json);
  }
  applyAndScheduleSave(scope = "layout") {
    this.settingsGeneration++;
    if (scope === "images") this.imageBackgrounds.refresh();
    else if (scope !== "save-only") this.applySettings(scope === "all");
    if (this.saveTimer !== null) {
      window.clearTimeout(this.saveTimer);
    }
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = null;
      void this.savePluginData();
    }, 150);
  }
  attachDocument(doc) {
    if (this.attachedDocuments.has(doc)) return;
    this.attachedDocuments.add(doc);
    this.applyStyles(doc, this.currentStyles());
    this.startBlockObserver(doc);
    this.tableTypography.attachDocument(doc);
    this.videoEmbeds.attachDocument(doc);
    this.imageLayout.attachDocument(doc);
    this.imageBackgrounds.attachDocument(doc);
    this.imageContextMenu.attachDocument(doc);
    this.blankLineNavigation.requestMeasure();
  }
  detachDocument(doc) {
    if (!this.attachedDocuments.delete(doc)) return;
    this.blockObservers.get(doc)?.disconnect();
    this.blockObservers.delete(doc);
    this.tableTypography.detachDocument(doc);
    this.videoEmbeds.detachDocument(doc);
    this.imageLayout.detachDocument(doc);
    this.imageBackgrounds.detachDocument(doc);
    this.imageContextMenu.detachDocument(doc);
    clearCustomDataviewBlocks(doc);
    this.clearAppliedStyles(doc);
  }
  currentStyles() {
    const classes = /* @__PURE__ */ new Set([ROOT_CLASS]);
    for (const mode of MODE_KEYS) {
      const { modules, embeds, image, callout, blockquote } = this.settings[mode];
      for (const module2 of MODULE_KEYS) {
        if (modules[module2]) classes.add(`rl-${mode}-${toKebabCase(module2)}`);
      }
      if (embeds.mediaEnabled) classes.add(`rl-${mode}-media`);
      if (embeds.genericEnabled) classes.add(`rl-${mode}-generic-embeds`);
      if (image.radiusPx > 0) classes.add(`rl-${mode}-image-radius`);
      if (callout.stripContentIndent) classes.add(`rl-${mode}-callout-strip-indent`);
      if (callout.image.radiusPx > 0) classes.add(`rl-${mode}-callout-image-radius`);
      if (blockquote.image.radiusPx > 0) classes.add(`rl-${mode}-blockquote-image-radius`);
    }
    return { classes, variables: collectActiveCssVariables(this.settings) };
  }
  applyStyles(doc, next) {
    const previous = this.appliedStyles.get(doc);
    const { classList, style } = doc.body;
    if (previous) {
      for (const name of previous.classes) if (!next.classes.has(name)) classList.remove(name);
      for (const key of previous.variables.keys()) if (!next.variables.has(key)) style.removeProperty(key);
    }
    for (const name of next.classes) if (!previous?.classes.has(name)) classList.add(name);
    for (const [key, value] of next.variables) {
      if (previous?.variables.get(key) !== value) style.setProperty(key, value);
    }
    this.appliedStyles.set(doc, next);
  }
  applySettings(refreshMermaid) {
    const styles = this.currentStyles();
    for (const doc of this.attachedDocuments) {
      this.applyStyles(doc, styles);
      if (refreshMermaid) this.refreshMermaidClassifications(doc);
    }
    this.tableTypography.refresh();
    this.videoEmbeds.refresh();
    this.imageEditor.refresh();
    this.imageLayout.refresh();
    this.imageBackgrounds.refresh();
    this.blankLineNavigation.requestMeasure();
  }
  startBlockObserver(doc) {
    let appliedCustomClass = customDataviewClass();
    if (appliedCustomClass) markCustomDataviewBlocks(doc, appliedCustomClass);
    const observer = new MutationObserver((records) => {
      const keywordClass = customDataviewClass();
      if (keywordClass !== appliedCustomClass) {
        if (appliedCustomClass) clearCustomDataviewBlocks(doc);
        if (keywordClass) markCustomDataviewBlocks(doc, keywordClass);
        appliedCustomClass = keywordClass;
        this.refreshMermaidClassifications(doc);
      }
      for (const record of records) {
        if (record.attributeName === "class") {
          const root = record.target;
          if (keywordClass || record.oldValue?.includes(CUSTOM_DATAVIEW_BLOCK)) updateCustomDataviewBlock(root, keywordClass);
          if (noteScopeChanged(root, record.oldValue) || dataviewScopeChanged(root, record.oldValue)) {
            this.refreshMermaidClassifications(root);
          }
          continue;
        }
        if (record.type === "attributes") {
          const svg = record.target;
          if (svg.matches(MERMAID_SVG_SELECTOR) && !(record.attributeName === "viewBox" && svg.classList.contains("pele"))) {
            this.classifyMermaid(svg);
          }
          continue;
        }
        for (const node of record.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          const element = node;
          if (keywordClass) {
            updateCustomDataviewBlock(element, keywordClass);
            markCustomDataviewBlocks(element, keywordClass);
          }
          if (element.matches(MERMAID_SVG_SELECTOR)) this.classifyMermaid(element);
          this.refreshMermaidClassifications(element);
        }
      }
    });
    this.blockObservers.set(doc, observer);
    observer.observe(doc.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeOldValue: true,
      attributeFilter: ["viewBox", "width", "height", "class"]
    });
    this.refreshMermaidClassifications(doc);
  }
  refreshMermaidClassifications(root) {
    for (const svg of root.querySelectorAll(MERMAID_SVG_SELECTOR)) {
      this.classifyMermaid(svg);
    }
  }
  classifyMermaid(svg) {
    const container = svg.parentElement;
    if (container === null || !container.classList.contains("mermaid")) {
      throw new Error("Mermaid SVG is missing its .mermaid parent container");
    }
    const embed = container.closest(NOTE_EMBED);
    const mode = noteMode(container, embed);
    if (mode === null || container.closest(MERMAID_BYPASS_SELECTOR) !== null) {
      container.classList.remove(MERMAID_PORTRAIT_CLASS);
      svg.style.removeProperty(MERMAID_NATURAL_WIDTH_PROPERTY);
      return;
    }
    const inCallout = closestInNote(container, ".callout, .cm-callout", embed) !== null;
    const config = resolveMermaidConfig(inCallout, this.settings[mode]);
    if (!config.enabled) {
      container.classList.remove(MERMAID_PORTRAIT_CLASS);
      svg.style.removeProperty(MERMAID_NATURAL_WIDTH_PROPERTY);
      return;
    }
    const dimensions = readMermaidNaturalDimensions(svg);
    const portraitAspectRatio = config.settings.portraitAspectRatio;
    if (dimensions === null || !isPositiveFiniteNumber(portraitAspectRatio)) {
      container.classList.remove(MERMAID_PORTRAIT_CLASS);
      svg.style.removeProperty(MERMAID_NATURAL_WIDTH_PROPERTY);
      if (!this.invalidMermaidSvgs.has(svg)) {
        console.error(
          "[Refined Layout] Mermaid SVG has invalid natural dimensions or portrait aspect-ratio setting; diagram left unclassified.",
          { dimensions, portraitAspectRatio, svg }
        );
        this.invalidMermaidSvgs.add(svg);
      }
      return;
    }
    const { width, height } = dimensions;
    this.invalidMermaidSvgs.delete(svg);
    svg.style.setProperty(MERMAID_NATURAL_WIDTH_PROPERTY, `${width}px`);
    container.classList.toggle(
      MERMAID_PORTRAIT_CLASS,
      isPortraitMermaid(width, height, portraitAspectRatio)
    );
  }
  clearAppliedStyles(doc) {
    const styles = this.appliedStyles.get(doc);
    if (!styles) return;
    this.appliedStyles.delete(doc);
    for (const name of styles.classes) doc.body.classList.remove(name);
    for (const key of styles.variables.keys()) doc.body.style.removeProperty(key);
    for (const svg of doc.querySelectorAll(MERMAID_SVG_SELECTOR)) {
      svg.style.removeProperty(MERMAID_NATURAL_WIDTH_PROPERTY);
    }
    for (const container of doc.querySelectorAll(`.mermaid.${MERMAID_PORTRAIT_CLASS}`)) {
      container.classList.remove(MERMAID_PORTRAIT_CLASS);
    }
  }
};
