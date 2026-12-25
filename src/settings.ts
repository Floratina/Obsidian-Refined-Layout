import { normalizeLanguagePreference, type LanguagePreference } from "./i18n/language";

export const MODE_KEYS = ["edit", "read"] as const;
export type ModeKey = (typeof MODE_KEYS)[number];

export const MODULE_KEYS = [
  "body",
  "headings",
  "callouts",
  "blockquotes",
  "images",
  "mermaid",
  "tables",
  "codeBlocks",
  "headingGaps",
] as const;
export type ModuleKey = (typeof MODULE_KEYS)[number];

export const HEADING_LEVELS = ["h1", "h2", "h3", "h4", "h5", "h6"] as const;
export type HeadingLevel = (typeof HEADING_LEVELS)[number];

export interface ModuleSettings {
  body: boolean;
  headings: boolean;
  callouts: boolean;
  blockquotes: boolean;
  images: boolean;
  mermaid: boolean;
  tables: boolean;
  codeBlocks: boolean;
  headingGaps: boolean;
}

export interface BodySettings {
  lineHeight: number;
  paragraphSpacingEm: number;
  emptyLineHeightEm: number;
  listItemStartEm: number;
  listItemEndEm: number;
  listBlockStartEm: number;
  listBlockEndEm: number;
}

export interface HeadingSettings {
  lineHeight: number;
  topEm: number;
  bottomEm: number;
  decorHeightPx: number;
  decorOffsetPx: number;
}

export interface ContextHeadingSettings {
  lineHeight: number;
  topEm: number;
  bottomEm: number;
  bottomPx: number;
}

export interface HeadingDecorationSettings {
  leftPx: number;
  widthPx: number;
  radiusPx: number;
  marginRightPx: number;
  firstHeadingPaddingTopPx: number;
  firstHeadingDecorOffsetPx: number;
}

export interface TableSettings {
  fontSizePx: number;
  lineHeight: number;
  emptyLineHeightEm: number;
  cellPaddingPx: number;
  innerBorderPx: number;
  outerBorderPx: number;
  radiusPx: number;
  spacingTopPx: number;
  spacingBottomPx: number;
}

export interface CalloutSettings {
  radiusPx: number;
  paddingTopPx: number;
  paddingBottomPx: number;
  paddingLeftPx: number;
  paddingRightPx: number;
  stripContentIndent: boolean;
  marginTopPx: number;
  marginBottomPx: number;
  nestedMarginTopPx: number;
  nestedMarginBottomPx: number;
  titleLineHeight: number;
  titlePaddingTopEm: number;
  titlePaddingBottomEm: number;
  titlePaddingLeftPx: number;
  titlePaddingRightPx: number;
  titleOnlyPaddingTopEm: number;
  titleOnlyPaddingBottomEm: number;
  collapsedPaddingTopEm: number;
  collapsedPaddingBottomEm: number;
  paragraphLineHeight: number;
  paragraphSpacingEm: number;
  listItemStartEm: number;
  listItemEndEm: number;
  listBlockStartEm: number;
  listBlockEndEm: number;
  lastListEndEm: number;
  hrMarginTopEm: number;
  hrMarginBottomEm: number;
  embedMarginTopPx: number;
  embedMarginBottomPx: number;
  lastEmbedEndPx: number;
  lastTableEndPx: number;
  headings: Record<HeadingLevel, ContextHeadingSettings>;
  image: ImageSettings;
  mermaid: CalloutMermaidSettings;
  table: TableSettings;
}

export interface BlockquoteSettings {
  image: ImageSettings;
  embedMarginTopPx: number;
  embedMarginBottomPx: number;
  paragraphLineHeight: number;
  paragraphSpacingEm: number;
  listItemStartEm: number;
  listItemEndEm: number;
  listBlockStartEm: number;
  listBlockEndEm: number;
  headings: Record<HeadingLevel, ContextHeadingSettings>;
  table: TableSettings;
}

export interface ImageSettings {
  maxWidthPct: number;
  radiusPx: number;
}

export interface BodyImageSettings extends ImageSettings {
  marginTopPx: number;
  marginBottomPx: number;
}

export interface EmbedSettings {
  mediaEnabled: boolean;
  genericEnabled: boolean;
  lineBreakImagesEnabled: boolean;
}

export interface MermaidSettings {
  portraitMaxWidthPct: number;
  portraitAspectRatio: number;
  landscapeMinWidthPx: number;
}

export interface CalloutMermaidSettings extends MermaidSettings {
  marginTopPx: number;
  marginBottomPx: number;
  lastEndPx: number;
}

export interface CodeBlockSettings {
  lineHeight: number;
  innerSpacingEm: number;
  marginTopEm: number;
  marginBottomEm: number;
}

export interface BodyHeadingGapSettings {
  emptyLineEm: number;
  paragraphEm: number;
  listEm: number;
  quoteEm: number;
  codeEm: number;
  tableEm: number;
  imageEm: number;
  videoEm: number;
  calloutEm: number;
}

export interface ContextHeadingGapSettings {
  emptyLineEm: number;
  paragraphPx: number;
  listPx: number;
  quotePx: number;
  codePx: number;
  tablePx: number;
  imagePx: number;
  videoPx: number;
  calloutPx: number;
}

export interface HeadingGapSettings {
  body: BodyHeadingGapSettings;
  callout: ContextHeadingGapSettings;
  blockquote: ContextHeadingGapSettings;
}

export const IMAGE_BACKGROUND_PRESETS = ["off", "neutral-light-gray", "custom"] as const;
export type ImageBackgroundPreset = (typeof IMAGE_BACKGROUND_PRESETS)[number];
export const NEUTRAL_LIGHT_GRAY_HEX = "#dcdfe4";

export interface ImageBackgroundSlotSettings {
  preset: ImageBackgroundPreset;
  customColor: string;
}

export interface ImageBackgroundOverride {
  preset: ImageBackgroundPreset;
  customColor: string;
}

export interface PersistedImageBackgroundOverride {
  preset: ImageBackgroundPreset;
  customColor?: string;
}

export function compactImageBackgroundOverrides(
  overrides: Record<string, ImageBackgroundOverride>,
): Record<string, PersistedImageBackgroundOverride> {
  const compact: Record<string, PersistedImageBackgroundOverride> = {};
  for (const key of Object.keys(overrides)) {
    const { preset, customColor } = overrides[key]!;
    const color = normalizeHexColor(customColor, NEUTRAL_LIGHT_GRAY_HEX);
    // A non-default color is remembered even while another preset is active.
    Object.defineProperty(compact, key, {
      value: color === NEUTRAL_LIGHT_GRAY_HEX ? { preset } : { preset, customColor: color },
      enumerable: true, writable: true, configurable: true,
    });
  }
  return compact;
}

export interface ImageBackgroundSettings {
  enabled: boolean;
  inlineEnabled: boolean;
  dark: ImageBackgroundSlotSettings;
  light: ImageBackgroundSlotSettings;
  corsFallback: ImageBackgroundSlotSettings;
}

function defaultImageBackground(): ImageBackgroundSettings {
  return {
    enabled: true,
    inlineEnabled: false,
    dark: { preset: "neutral-light-gray", customColor: NEUTRAL_LIGHT_GRAY_HEX },
    light: { preset: "off", customColor: NEUTRAL_LIGHT_GRAY_HEX },
    corsFallback: { preset: "neutral-light-gray", customColor: NEUTRAL_LIGHT_GRAY_HEX },
  };
}

function isPreset(value: unknown): value is ImageBackgroundPreset {
  return IMAGE_BACKGROUND_PRESETS.some(preset => preset === value);
}

export function normalizeImageBackgroundPreset(value: unknown, fallback: ImageBackgroundPreset): ImageBackgroundPreset {
  return isPreset(value) ? value : fallback;
}

export function normalizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== "string" || !/^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(value)) return fallback;
  const color = value.toLowerCase();
  return color.length === 4 ? color.replace(/[a-f\d]/g, "$&$&") : color;
}

export function normalizeImageBackgroundSlot(candidate: unknown, defaults: ImageBackgroundSlotSettings): ImageBackgroundSlotSettings {
  const slot = candidate as Partial<ImageBackgroundSlotSettings> | null;
  return {
    preset: normalizeImageBackgroundPreset(slot?.preset, defaults.preset),
    customColor: normalizeHexColor(slot?.customColor, defaults.customColor),
  };
}

export function normalizeImageBackgroundSettings(candidate: unknown, defaults: ImageBackgroundSettings): ImageBackgroundSettings {
  const source = (candidate ?? {}) as Partial<ImageBackgroundSettings>;
  return {
    enabled: typeof source.enabled === "boolean" ? source.enabled : defaults.enabled,
    inlineEnabled: typeof source.inlineEnabled === "boolean" ? source.inlineEnabled : defaults.inlineEnabled,
    dark: normalizeImageBackgroundSlot(source.dark, defaults.dark),
    light: normalizeImageBackgroundSlot(source.light, defaults.light),
    corsFallback: normalizeImageBackgroundSlot(source.corsFallback, defaults.corsFallback),
  };
}

export function normalizeImageBackgroundOverrides(candidate: unknown): Record<string, ImageBackgroundOverride> {
  const overrides: Record<string, ImageBackgroundOverride> = {};
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return overrides;
  for (const [key, value] of Object.entries(candidate as Record<string, unknown>)) {
    if (!key.trim() || !value || typeof value !== "object" || !("preset" in value) || !isPreset(value.preset)) continue;
    Object.defineProperty(overrides, key, {
      value: { preset: value.preset, customColor: normalizeHexColor("customColor" in value ? value.customColor : null, NEUTRAL_LIGHT_GRAY_HEX) },
      enumerable: true, writable: true, configurable: true,
    });
  }
  return overrides;
}

export interface ModeSettings {
  modules: ModuleSettings;
  body: BodySettings;
  headings: Record<HeadingLevel, HeadingSettings>;
  headingDecoration: HeadingDecorationSettings;
  callout: CalloutSettings;
  blockquote: BlockquoteSettings;
  image: BodyImageSettings;
  imageBackground: ImageBackgroundSettings;
  embeds: EmbedSettings;
  mermaid: MermaidSettings;
  table: TableSettings;
  codeBlock: CodeBlockSettings;
  headingGap: HeadingGapSettings;
}

export interface RefinedLayoutSettings {
  schemaVersion: 3;
  imageBackgroundOverrides: Record<string, ImageBackgroundOverride>;
  language: LanguagePreference;
  edit: ModeSettings;
  read: ModeSettings;
}

const EDIT_TABLE: TableSettings = {
  fontSizePx: 16,
  lineHeight: 1.3,
  emptyLineHeightEm: 0.45,
  cellPaddingPx: 0.6,
  innerBorderPx: 1,
  outerBorderPx: 2,
  radiusPx: 8,
  spacingTopPx: 3.2,
  spacingBottomPx: 6,
};

const READ_TABLE: TableSettings = {
  fontSizePx: 16,
  lineHeight: 1.3,
  emptyLineHeightEm: 0.45,
  cellPaddingPx: 6,
  innerBorderPx: 1,
  outerBorderPx: 2,
  radiusPx: 8,
  spacingTopPx: 4,
  spacingBottomPx: 6,
};

const EDIT_IMAGE: ImageSettings = { maxWidthPct: 85, radiusPx: 8 };
const READ_IMAGE: ImageSettings = { maxWidthPct: 85, radiusPx: 8 };

const EDIT_HEADINGS: Record<HeadingLevel, HeadingSettings> = {
  h1: { lineHeight: 1.4, topEm: 0.4, bottomEm: 0.004, decorHeightPx: 20, decorOffsetPx: 0 },
  h2: { lineHeight: 1.4, topEm: 0.4, bottomEm: 0.004, decorHeightPx: 19.5, decorOffsetPx: 0 },
  h3: { lineHeight: 1.4, topEm: 0.25, bottomEm: 0.004, decorHeightPx: 19, decorOffsetPx: 0 },
  h4: { lineHeight: 1.4, topEm: 0.15, bottomEm: 0.004, decorHeightPx: 18.5, decorOffsetPx: 0 },
  h5: { lineHeight: 1.38, topEm: 0.25, bottomEm: 0.0035, decorHeightPx: 17, decorOffsetPx: 0 },
  h6: { lineHeight: 1.36, topEm: 0.25, bottomEm: 0.1625, decorHeightPx: 16, decorOffsetPx: 0.5 },
};

const READ_HEADINGS: Record<HeadingLevel, HeadingSettings> = {
  h1: { lineHeight: 1.47, topEm: 0.6, bottomEm: 0.32, decorHeightPx: 20, decorOffsetPx: 0 },
  h2: { lineHeight: 1.47, topEm: 0.6, bottomEm: 0.32, decorHeightPx: 19.5, decorOffsetPx: 0 },
  h3: { lineHeight: 1.47, topEm: 0.6, bottomEm: 0.32, decorHeightPx: 19, decorOffsetPx: 0 },
  h4: { lineHeight: 1.47, topEm: 0.6, bottomEm: 0.32, decorHeightPx: 18.5, decorOffsetPx: 0 },
  h5: { lineHeight: 1.449, topEm: 0.7, bottomEm: 0.28, decorHeightPx: 17, decorOffsetPx: 0 },
  h6: { lineHeight: 1.428, topEm: 0.7, bottomEm: 0.28, decorHeightPx: 16, decorOffsetPx: 0.5 },
};

const EDIT_CALLOUT_HEADINGS: Record<HeadingLevel, ContextHeadingSettings> = {
  h1: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.4, bottomPx: 0 },
  h2: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.4, bottomPx: 0 },
  h3: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.4, bottomPx: 0 },
  h4: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.4, bottomPx: 0 },
  h5: { lineHeight: 1.3524, topEm: 0.35, bottomEm: 0.35, bottomPx: 0 },
  h6: { lineHeight: 1.3328, topEm: 0.35, bottomEm: 0.35, bottomPx: 0 },
};

const READ_CALLOUT_HEADINGS: Record<HeadingLevel, ContextHeadingSettings> = {
  h1: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0, bottomPx: 4 },
  h2: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0, bottomPx: 1 },
  h3: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0, bottomPx: 5 },
  h4: { lineHeight: 1.1, topEm: 0.05, bottomEm: 0, bottomPx: 6 },
  h5: { lineHeight: 1.1, topEm: 0.35, bottomEm: 0, bottomPx: 4 },
  h6: { lineHeight: 1.1, topEm: 0.35, bottomEm: 0, bottomPx: 2 },
};

const EDIT_BLOCKQUOTE_HEADINGS: Record<HeadingLevel, ContextHeadingSettings> = {
  h1: { lineHeight: 1.4, topEm: 0.4, bottomEm: 0.004, bottomPx: 0 },
  h2: { lineHeight: 1.4, topEm: 0.4, bottomEm: 0.004, bottomPx: 0 },
  h3: { lineHeight: 1.4, topEm: 0.4, bottomEm: 0.004, bottomPx: 0 },
  h4: { lineHeight: 1.4, topEm: 0.4, bottomEm: 0.004, bottomPx: 0 },
  h5: { lineHeight: 1.38, topEm: 0.35, bottomEm: 0.0035, bottomPx: 0 },
  h6: { lineHeight: 1.36, topEm: 0.35, bottomEm: 0.0035, bottomPx: 0 },
};

const READ_BLOCKQUOTE_HEADINGS: Record<HeadingLevel, ContextHeadingSettings> = {
  h1: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.24, bottomPx: 0 },
  h2: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.24, bottomPx: 0 },
  h3: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.24, bottomPx: 0 },
  h4: { lineHeight: 1.372, topEm: 0.4, bottomEm: 0.2, bottomPx: 0 },
  h5: { lineHeight: 1.3524, topEm: 0.35, bottomEm: 0.175, bottomPx: 0 },
  h6: { lineHeight: 1.3328, topEm: 0.35, bottomEm: 0.14, bottomPx: 0 },
};

const DEFAULT_MERMAID: MermaidSettings = {
  portraitMaxWidthPct: 55,
  portraitAspectRatio: 0.8,
  landscapeMinWidthPx: 450,
};

const ALL_MODULES: ModuleSettings = {
  body: true,
  headings: true,
  callouts: true,
  blockquotes: true,
  images: true,
  mermaid: true,
  tables: true,
  codeBlocks: true,
  headingGaps: true,
};

export const DEFAULT_SETTINGS: RefinedLayoutSettings = {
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
      listBlockEndEm: 0.15,
    },
    headings: EDIT_HEADINGS,
    headingDecoration: {
      leftPx: -8,
      widthPx: 2,
      radiusPx: 1,
      marginRightPx: 0,
      firstHeadingPaddingTopPx: 7.5,
      firstHeadingDecorOffsetPx: 0.5,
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
        lastEndPx: 6,
      },
      headings: EDIT_CALLOUT_HEADINGS,
      image: { ...EDIT_IMAGE },
      table: { ...EDIT_TABLE, cellPaddingPx: 8 },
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
      table: { ...EDIT_TABLE },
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
      marginBottomEm: 0,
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
        calloutEm: 0.3,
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
        calloutPx: 0,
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
        calloutPx: 0,
      },
    },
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
      listBlockEndEm: 1,
    },
    headings: READ_HEADINGS,
    headingDecoration: {
      leftPx: -8,
      widthPx: 2,
      radiusPx: 1,
      marginRightPx: 0,
      firstHeadingPaddingTopPx: 0,
      firstHeadingDecorOffsetPx: 0,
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
        lastEndPx: 6,
      },
      headings: READ_CALLOUT_HEADINGS,
      image: { ...READ_IMAGE, maxWidthPct: 69 },
      table: { ...READ_TABLE, spacingBottomPx: 10 },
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
      table: { ...READ_TABLE },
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
      marginBottomEm: 0.5,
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
        calloutEm: 0,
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
        calloutPx: 0,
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
        calloutPx: 0,
      },
    },
  },
};

export interface NumberOptions {
  unit?: "" | "em" | "px" | "%" | "ratio";
  min?: number;
  max?: number;
  step?: number;
}

function lengthUnit(key: string): "em" | "px" | "%" | "" {
  return key.endsWith("Em") ? "em" : key.endsWith("Px") ? "px" : key.endsWith("Pct") ? "%" : "";
}

export function getNumberOptions(mode: ModeKey, path: readonly string[]): Required<NumberOptions> {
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

  // CM6 uses padding or line-height here; rendered Callouts use margins.
  const sourcePadding = mode === "edit" && (
    /^(body|blockquote)\.list/.test(name)
    || /^image\.margin(Top|Bottom)Px$/.test(name)
    || /^blockquote\.embedMargin(Top|Bottom)Px$/.test(name)
    || /^(blockquote\.)?headings\.h[1-6]\.(top|bottom)Em$/.test(name)
    || /^headingGap\.(body|callout|blockquote)\.emptyLineEm$/.test(name)
    || /^headingGap\.body\.(paragraph|list|quote|code|image|video)Em$/.test(name)
    || /^headingGap\.blockquote\.(paragraph|list|quote|code)Px$/.test(name)
  );
  const marginSpacing = (key === "paragraphSpacingEm" && (mode === "read" || path[0] === "callout"))
    || (/^spacing(Top|Bottom)Px$/.test(key) && (mode === "read" || path[0] !== "table"));
  const negative = !sourcePadding
    && (marginSpacing || /margin|offset|headingGap|list/i.test(name) || /^(topEm|bottomEm|bottomPx|leftPx)$/.test(key)
      || name === "callout.lastEmbedEndPx" || name === "callout.lastTableEndPx" || name === "callout.mermaid.lastEndPx");
  if (unit === "em") return { unit, min: negative ? -5 : 0, max: 10, step: 0.01 };
  if (unit === "px") {
    const size = /radius|border|width|height|padding/i.test(name);
    return { unit, min: negative ? -64 : 0, max: size ? 128 : 256, step: 0.5 };
  }
  return { unit, min: negative ? -10 : 0, max: 100, step: 0.01 };
}

export function toKebabCase(value: string): string {
  return value.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/_/g, "-").toLowerCase();
}

export function isInactiveNumericPath(mode: ModeKey, path: string): boolean {
  if (/^(?:callout\.)?mermaid\.portraitAspectRatio$/.test(path) || /^blockquote\.headings\.h[1-6]\.bottomPx$/.test(path)) return true;
  if (mode === "edit") {
    return path === "body.paragraphSpacingEm" || /^callout\.headings\.h[1-6]\.bottomPx$/.test(path)
      || path === "codeBlock.marginTopEm" || path === "codeBlock.marginBottomEm";
  }
  return path === "body.emptyLineHeightEm" || path === "headingDecoration.firstHeadingPaddingTopPx"
    || path === "headingDecoration.firstHeadingDecorOffsetPx" || path === "codeBlock.innerSpacingEm"
    || /^callout\.headings\.h[1-6]\.bottomEm$/.test(path)
    || /^headingGap\.(body|callout|blockquote)\.emptyLineEm$/.test(path);
}

export function collectActiveCssVariables(settings: RefinedLayoutSettings): Map<string, string> {
  const variables = new Map<string, string>();
  function collect(mode: ModeKey, source: object, prefix: string): void {
    const entries: [string, unknown][] = Object.entries(source);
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

function mergeKnown<T>(defaults: T, candidate: unknown, mode?: ModeKey, path: string[] = []): T {
  if (typeof defaults === "number") {
    if (!mode || typeof candidate !== "number" || !Number.isFinite(candidate)) return defaults;
    const { min, max } = getNumberOptions(mode, path);
    return (candidate >= min && candidate <= max ? candidate : defaults) as T;
  }

  if (typeof defaults === "boolean") {
    return (typeof candidate === "boolean" ? candidate : defaults) as T;
  }

  if (typeof defaults !== "object" || defaults === null) {
    return defaults;
  }

  const source = typeof candidate === "object" && candidate !== null
    ? candidate as Record<string, unknown>
    : {};
  const merged: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(defaults as Record<string, unknown>)) {
    merged[key] = !mode && (key === "edit" || key === "read")
      ? mergeKnown(value, source[key], key)
      : mergeKnown(value, source[key], mode, [...path, key]);
  }

  return merged as T;
}

export function cloneDefaultSettings(): RefinedLayoutSettings {
  return structuredClone(DEFAULT_SETTINGS);
}

function migrateV1ToV2(source: Record<string, unknown>): Record<string, unknown> {
  for (const mode of MODE_KEYS) {
    const modeSettings = source[mode];
    if (typeof modeSettings !== "object" || modeSettings === null) {
      continue;
    }
    const modeRecord = modeSettings as Record<string, unknown>;
    const legacyGap = modeRecord.headingGap;
    if (typeof legacyGap !== "object" || legacyGap === null) {
      continue;
    }
    const gap = legacyGap as Record<string, unknown>;
    const body = {
      emptyLineEm: gap.emptyLineEm,
      paragraphEm: gap.paragraphEm,
      listEm: gap.listEm,
      quoteEm: gap.quoteEm,
      codeEm: gap.codeEm,
      tableEm: gap.tableEm,
      imageEm: gap.imageEm,
      calloutEm: gap.calloutEm,
    };
    const callout = {
      emptyLineEm: 0,
      paragraphPx: gap.calloutParagraphPx,
      listPx: gap.calloutListPx,
      quotePx: 0,
      codePx: 0,
      tablePx: gap.calloutTablePx,
      imagePx: 0,
      calloutPx: 0,
    };
    const blockquote = {
      emptyLineEm: 0,
      paragraphPx: 0,
      listPx: 0,
      quotePx: 0,
      codePx: 0,
      tablePx: 0,
      imagePx: 0,
      calloutPx: 0,
    };
    modeRecord.headingGap = { body, callout, blockquote };
  }

  source.schemaVersion = 2;
  return source;
}

/**
 * Schema 2 stored one pair of list margins per context, but the stylesheet
 * applied it to a different element in each mode: to every list line in the
 * editing view's body and blockquotes (an item-level gap), and to the list
 * element itself everywhere else (a block-level gap). Schema 3 splits the two
 * layers, so each old value moves to whichever layer it actually drove.
 */
function migrateV2ToV3(source: Record<string, unknown>): Record<string, unknown> {
  const ITEM_LEVEL_CONTEXTS: Record<ModeKey, readonly string[]> = {
    edit: ["body", "blockquote"],
    read: [],
  };

  for (const mode of MODE_KEYS) {
    const modeSettings = source[mode];
    if (typeof modeSettings !== "object" || modeSettings === null) {
      continue;
    }
    const modeRecord = modeSettings as Record<string, unknown>;

    for (const context of ["body", "callout", "blockquote"]) {
      const contextSettings = modeRecord[context];
      if (typeof contextSettings !== "object" || contextSettings === null) {
        continue;
      }
      const contextRecord = contextSettings as Record<string, unknown>;
      const legacyStart = contextRecord.listStartEm;
      const legacyEnd = contextRecord.listEndEm;
      delete contextRecord.listStartEm;
      delete contextRecord.listEndEm;

      // The old value always drove the list's outer edges.
      contextRecord.listBlockStartEm = legacyStart;
      contextRecord.listBlockEndEm = legacyEnd;

      // Where it was applied per line it drove the gaps between items too.
      const drovesItems = ITEM_LEVEL_CONTEXTS[mode].includes(context);
      contextRecord.listItemStartEm = drovesItems ? legacyStart : 0;
      contextRecord.listItemEndEm = drovesItems ? legacyEnd : 0;
    }
  }

  source.schemaVersion = 3;
  return source;
}

function migrateSettings(candidate: unknown): unknown {
  if (typeof candidate !== "object" || candidate === null) {
    return candidate;
  }

  // Only layout fields are mutated during migration. Overrides are rebuilt separately.
  const { schemaVersion, language, edit, read } = candidate as Record<string, unknown>;
  let source: Record<string, unknown> = structuredClone({ schemaVersion, language, edit, read });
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
    const callout = record.callout as Record<string, unknown>;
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

    // Before separate end spacing, the regular table margin also applied to the last table.
    if (Number.isFinite(callout.lastTableEndPx)) continue;
    const table = callout.table;
    if (table && typeof table === "object" && "spacingBottomPx" in table && Number.isFinite(table.spacingBottomPx)) {
      callout.lastTableEndPx = table.spacingBottomPx;
    }
  }
  return source;
}

export function mergeSettings(candidate: unknown): RefinedLayoutSettings {
  const migrated = migrateSettings(candidate);
  const settings = mergeKnown(DEFAULT_SETTINGS, migrated);
  const source = (typeof migrated === "object" && migrated !== null ? migrated : {}) as Partial<RefinedLayoutSettings>;
  settings.language = normalizeLanguagePreference(source.language);
  const mermaidKeys: readonly (keyof MermaidSettings)[] = [
    "portraitMaxWidthPct",
    "portraitAspectRatio",
    "landscapeMinWidthPx",
  ];
  for (const mode of MODE_KEYS) {
    // Older Callouts used the body diagram sizes. Seed them once from saved body Mermaid settings, after validation.
    const saved = source[mode]?.callout?.mermaid;
    const savedBodyMermaid = source[mode]?.mermaid;
    const hasValidSavedBodyMermaid = typeof savedBodyMermaid === "object"
      && savedBodyMermaid !== null
      && !Array.isArray(savedBodyMermaid)
      && mermaidKeys.some(key => {
        const value: unknown = savedBodyMermaid[key];
        if (typeof value !== "number" || !Number.isFinite(value)) return false;
        const { min, max } = getNumberOptions(mode, ["mermaid", key]);
        return value >= min && value <= max;
      });
    if (hasValidSavedBodyMermaid
      && (!saved || typeof saved !== "object" || Array.isArray(saved) || Object.keys(saved).length === 0)) {
      Object.assign(settings[mode].callout.mermaid, settings[mode].mermaid);
    }
    settings[mode].imageBackground = normalizeImageBackgroundSettings(
      source[mode]?.imageBackground, DEFAULT_SETTINGS[mode].imageBackground,
    );
  }
  if (candidate && typeof candidate === "object" && "imageBackgroundOverrides" in candidate) {
    settings.imageBackgroundOverrides = normalizeImageBackgroundOverrides(candidate.imageBackgroundOverrides);
  }
  return settings;
}

export type SettingsImportErrorCode =
  | "emptyInput"
  | "readFailed"
  | "invalidJson"
  | "invalidRoot"
  | "invalidImageBackgroundOverrides"
  | "unsupportedVersion";

export class SettingsImportError extends Error {
  constructor(readonly code: SettingsImportErrorCode, readonly originalError?: unknown) {
    super(`Invalid settings file: ${code}`);
    this.name = "SettingsImportError";
  }
}

export interface ParsedSettingsImport {
  settings: RefinedLayoutSettings;
  hasImageBackgroundOverrides: boolean;
}

export function parseSettingsImportJson(json: string): ParsedSettingsImport {
  // JavaScript trim() also strips the UTF-8 BOM decoded as U+FEFF.
  const normalized = json.trim();
  if (!normalized) throw new SettingsImportError("emptyInput");

  let candidate: unknown;
  try {
    candidate = JSON.parse(normalized) as unknown;
  } catch (error) {
    throw new SettingsImportError("invalidJson", error);
  }
  if (typeof candidate !== "object" || candidate === null || Array.isArray(candidate)) {
    throw new SettingsImportError("invalidRoot");
  }

  const schemaVersion = (candidate as Record<string, unknown>).schemaVersion;
  if (schemaVersion !== 1 && schemaVersion !== 2 && schemaVersion !== 3) {
    throw new SettingsImportError("unsupportedVersion");
  }

  const hasImageBackgroundOverrides = Object.prototype.hasOwnProperty.call(candidate, "imageBackgroundOverrides");
  if (hasImageBackgroundOverrides) {
    const overrides = (candidate as Record<string, unknown>).imageBackgroundOverrides;
    if (!overrides || typeof overrides !== "object" || Array.isArray(overrides)) {
      throw new SettingsImportError("invalidImageBackgroundOverrides");
    }
  }
  return { settings: mergeSettings(candidate), hasImageBackgroundOverrides };
}

export function parseSettingsJson(json: string): RefinedLayoutSettings {
  return parseSettingsImportJson(json).settings;
}
