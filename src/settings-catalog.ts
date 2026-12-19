import type { Translator } from "./i18n/core";
import { HEADING_LEVELS, type EmbedSettings, type HeadingLevel, type ModeKey, type ModuleKey } from "./settings";

export type ResettableSection =
  | "body"
  | "headings"
  | "callout"
  | "blockquote"
  | "image"
  | "mermaid"
  | "table"
  | "codeBlock"
  | "headingGap";

export type SettingsTabId =
  | "body"
  | "headings"
  | "headingDecoration"
  | "callout"
  | "blockquote"
  | "image"
  | "mermaid"
  | "table"
  | "codeBlock"
  | "headingGap";

type ResetTarget = ResettableSection | "headingDecoration";

export interface SettingsTabDefinition {
  id: SettingsTabId;
  label: string;
  description: string;
  module: ModuleKey;
  reset: ResetTarget;
}

export interface NumberOptions {
  unit?: "" | "em" | "px" | "%" | "ratio";
  min?: number;
  max?: number;
  step?: number;
}

export function getModeLabels(t: Translator): Record<ModeKey, string> {
  return {
    edit: t("mode.edit"),
    read: t("mode.read"),
  };
}

export const HEADING_LABELS: Record<HeadingLevel, string> = {
  h1: "H1",
  h2: "H2",
  h3: "H3",
  h4: "H4",
  h5: "H5",
  h6: "H6",
};

export function getSettingsTabs(t: Translator): readonly SettingsTabDefinition[] {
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
    { id: "headingGap", label: t("tabs.headingGap"), description: t("tabs.headingGapDesc"), module: "headingGaps", reset: "headingGap" },
  ];
}

export function inferNumberOptions(path: string[], mode: ModeKey): Required<NumberOptions> {
  const key = path[path.length - 1] ?? "";
  const joined = path.join(".").toLowerCase();
  const unit = key.endsWith("Em") ? "em"
    : key.endsWith("Px") ? "px"
      : key.endsWith("Pct") ? "%"
        : "";

  if (unit === "%") {
    return { unit, min: 10, max: 100, step: 1 };
  }
  // A real line-height parameter is a unitless ratio. Keys carrying a unit
  // suffix are lengths even when "lineHeight" appears in the middle of the
  // name, as in emptyLineHeightEm.
  if (unit === "" && key.toLowerCase().includes("lineheight")) {
    return { unit: "ratio", min: 0.5, max: 3, step: 0.01 };
  }

  // Body and blockquote list spacing is applied as padding on CodeMirror lines
  // in the editing view (margins desync CM6's height map), and padding cannot
  // be negative. The reading view still uses margins, so it keeps negatives.
  const isSourceViewPadding = mode === "edit" && /^(?:body|blockquote)\.list/.test(joined);
  const allowsNegative = !isSourceViewPadding
    && (joined.includes("margin")
      || joined.includes("offset")
      || joined.includes("headinggap")
      || joined.includes("list")
      || key === "topEm"
      || key === "bottomEm"
      || key === "bottomPx"
      || key === "leftPx");
  const isSize = joined.includes("radius")
    || joined.includes("border")
    || joined.includes("width")
    || joined.includes("height")
    || joined.includes("padding");

  if (unit === "em") {
    return { unit, min: allowsNegative ? -5 : 0, max: 10, step: 0.01 };
  }
  if (unit === "px") {
    return {
      unit,
      min: allowsNegative ? -64 : 0,
      max: isSize ? 128 : 256,
      step: 0.5,
    };
  }
  return { unit, min: allowsNegative ? -10 : 0, max: 100, step: 0.01 };
}

export interface NumberField {
  kind?: "number";
  path: string[];
  name: string;
  description: string;
  options: Required<NumberOptions>;
  disabled?: boolean;
}

export interface ToggleField {
  kind: "toggle";
  path: ["embeds", keyof EmbedSettings] | ["imageBackground", "enabled"];
  name: string;
  description: string;
  disabled?: boolean;
}

export type ImageBackgroundSlotKey = "dark" | "light" | "corsFallback";

export interface ImageBackgroundSlotField {
  kind: "imageBackgroundSlot";
  path: ["imageBackground", ImageBackgroundSlotKey];
  name: string;
  description: string;
  disabled?: boolean;
}

export type SettingsField = NumberField | ToggleField | ImageBackgroundSlotField;

export interface SettingsGroupMetadata {
  id: string;
  title: string;
  shortLabel?: string;
  description?: string;
  infoBox?: string;
}

export type SettingsFieldGroup = SettingsGroupMetadata & (
  | { fields: SettingsField[] }
  | { context: string; levels: Record<HeadingLevel, NumberField[]> }
);

export function getGroupTabLabel(group: SettingsFieldGroup): string {
  return group.shortLabel ?? group.title;
}

export function resolveActiveGroupId(
  groups: readonly SettingsFieldGroup[],
  preferredGroupId: string | undefined,
): string | null {
  if (preferredGroupId !== undefined && groups.some((group) => group.id === preferredGroupId)) {
    return preferredGroupId;
  }
  return groups[0]?.id ?? null;
}

export interface SettingsCatalogOptions {
  nativeMermaidZoom?: boolean;
}

// Shared by the tabbed UI and the native searchable settings pages.
export class SettingsCatalog {
  private readonly nativeMermaidZoom: boolean;

  constructor(
    private readonly t: Translator,
    private readonly mode: ModeKey,
    options: SettingsCatalogOptions = {},
  ) {
    this.nativeMermaidZoom = Boolean(options.nativeMermaidZoom);
  }
  build(tab: SettingsTabDefinition): SettingsFieldGroup[] {
    const panel: SettingsFieldGroup[] = [];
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

  private addGroup(
    groups: SettingsFieldGroup[],
    id: string,
    title: string,
    description?: string,
    options?: { shortLabel?: string; infoBox?: string },
  ): SettingsField[] {
    const fields: SettingsField[] = [];
    const group: SettingsFieldGroup = { id, title, description, fields };
    if (options?.shortLabel !== undefined) group.shortLabel = options.shortLabel;
    if (options?.infoBox !== undefined) group.infoBox = options.infoBox;
    groups.push(group);
    return fields;
  }

  private addHeadingGroup(
    groups: SettingsFieldGroup[],
    id: string,
    title: string,
    description: string,
    context: string,
    shortLabel?: string,
  ): Record<HeadingLevel, NumberField[]> {
    const levels: Record<HeadingLevel, NumberField[]> = { h1: [], h2: [], h3: [], h4: [], h5: [], h6: [] };
    const group: SettingsFieldGroup = { id, title, description, context, levels };
    if (shortLabel !== undefined) group.shortLabel = shortLabel;
    groups.push(group);
    return levels;
  }

  private addNumber(
    fields: SettingsField[],
    path: string[],
    name: string,
    description: string,
    options: NumberOptions = {},
    disabled = false,
  ): void {
    const field: NumberField = { path, name, description, options: { ...inferNumberOptions(path, this.mode), ...options } };
    if (disabled) {
      field.disabled = true;
    }
    fields.push(field);
  }

  private addToggle(
    fields: SettingsField[],
    path: ToggleField["path"],
    name: string,
    description: string,
  ): void {
    fields.push({ kind: "toggle", path, name, description });
  }

  private addImageBackgroundSlot(
    fields: SettingsField[],
    key: ImageBackgroundSlotKey,
    name: string,
    description: string,
  ): void {
    fields.push({ kind: "imageBackgroundSlot", path: ["imageBackground", key], name, description });
  }

  private renderBodySection(container: SettingsFieldGroup[]): void {
    const content = container;

    const bodyCard = this.addGroup(content, "body", this.t("body.group"), this.t("body.groupDesc"));
    this.addNumber(bodyCard, ["body", "lineHeight"], this.t("body.lineHeight"), this.t("body.lineHeightDesc"));
    if (this.mode === "edit") {
      this.addNumber(bodyCard, ["body", "emptyLineHeightEm"], this.t("body.emptyLine"), this.t("body.emptyLineDesc"));
    } else {
      this.addNumber(bodyCard, ["body", "paragraphSpacingEm"], this.t("body.paragraphSpacing"), this.t("body.paragraphSpacingDesc"));
    }

    const listCard = this.addGroup(content, "list", this.t("list.group"), this.t("list.groupDesc"));
    this.addNumber(listCard, ["body", "listItemStartEm"], this.t("list.itemTop"), this.t("body.listItemTopDesc"));
    this.addNumber(listCard, ["body", "listItemEndEm"], this.t("list.itemBottom"), this.t("body.listItemBottomDesc"));
    this.addNumber(listCard, ["body", "listBlockStartEm"], this.t("list.blockTop"), this.t("body.listBlockTopDesc"));
    this.addNumber(listCard, ["body", "listBlockEndEm"], this.t("list.blockBottom"), this.t("body.listBlockBottomDesc"));
  }

  private renderHeadingsSection(container: SettingsFieldGroup[]): void {
    const content = container;
    if (this.mode === "edit") {
      const firstHeadingCard = this.addGroup(content, "firstLine", this.t("headings.firstLine"), this.t("headings.firstLineDesc"));
      this.addNumber(firstHeadingCard, ["headingDecoration", "firstHeadingPaddingTopPx"], this.t("headings.firstTop"), this.t("headings.firstTopDesc"));
    }

    const levels = this.addHeadingGroup(
      content,
      "headings",
      this.t("headings.group"),
      this.t("headings.groupDesc"),
      "headings",
      this.t("short.headings"),
    );

    for (const level of HEADING_LEVELS) {
      const fieldsContainer = levels[level];
      this.addNumber(fieldsContainer, ["headings", level, "lineHeight"], this.t("headings.lineHeight", { level: HEADING_LABELS[level] }), this.t("headings.lineHeightDesc"));
      this.addNumber(fieldsContainer, ["headings", level, "topEm"], this.t("headings.top", { level: HEADING_LABELS[level] }), this.t("headings.topDesc"));
      this.addNumber(fieldsContainer, ["headings", level, "bottomEm"], this.t("headings.bottom", { level: HEADING_LABELS[level] }), this.t("headings.bottomDesc"));
    }
  }

  private renderHeadingDecorationSection(container: SettingsFieldGroup[]): void {
    const content = container;
    const appearanceCard = this.addGroup(content, "appearance", this.t("decoration.group"), this.t("decoration.groupDesc"));
    this.addNumber(appearanceCard, ["headingDecoration", "leftPx"], this.t("decoration.left"), this.t("decoration.leftDesc"));
    this.addNumber(appearanceCard, ["headingDecoration", "widthPx"], this.t("decoration.width"), this.t("decoration.widthDesc"));
    this.addNumber(appearanceCard, ["headingDecoration", "radiusPx"], this.t("decoration.radius"), this.t("decoration.radiusDesc"));
    this.addNumber(appearanceCard, ["headingDecoration", "marginRightPx"], this.t("decoration.right"), this.t("decoration.rightDesc"), { min: 0 });
    if (this.mode === "edit") {
      this.addNumber(appearanceCard, ["headingDecoration", "firstHeadingDecorOffsetPx"], this.t("decoration.firstOffset"), this.t("decoration.firstOffsetDesc"));
    }

    const levels = this.addHeadingGroup(
      content,
      "levels",
      this.t("decoration.levels"),
      this.t("decoration.levelsDesc"),
      "headingDecoration",
      this.t("short.decorationLevels"),
    );

    for (const level of HEADING_LEVELS) {
      const fieldsContainer = levels[level];
      this.addNumber(fieldsContainer, ["headings", level, "decorHeightPx"], this.t("decoration.height", { level: HEADING_LABELS[level] }), this.t("decoration.heightDesc"));
      this.addNumber(fieldsContainer, ["headings", level, "decorOffsetPx"], this.t("decoration.offset", { level: HEADING_LABELS[level] }), this.t("decoration.offsetDesc"));
    }
  }

  private renderCalloutSection(container: SettingsFieldGroup[]): void {
    const content = container;

    const appearanceCard = this.addGroup(content, "appearance", this.t("callout.appearance"), this.t("callout.appearanceDesc"), {
      shortLabel: this.t("short.calloutAppearance"),
    });
    this.addNumber(appearanceCard, ["callout", "radiusPx"], this.t("callout.radius"), this.t("callout.radiusDesc"));
    this.addNumber(appearanceCard, ["callout", "marginTopPx"], this.t("callout.marginTop"), this.t("callout.marginTopDesc"));
    this.addNumber(appearanceCard, ["callout", "marginBottomPx"], this.t("callout.marginBottom"), this.t("callout.marginBottomDesc"));
    this.addNumber(appearanceCard, ["callout", "nestedMarginTopPx"], this.t("callout.nestedMarginTop"), this.t("callout.nestedMarginTopDesc"));
    this.addNumber(appearanceCard, ["callout", "nestedMarginBottomPx"], this.t("callout.nestedMarginBottom"), this.t("callout.nestedMarginBottomDesc"));

    const paddingCard = this.addGroup(content, "padding", this.t("callout.padding"), this.t("callout.paddingDesc"));
    this.addNumber(paddingCard, ["callout", "paddingTopPx"], this.t("callout.paddingTop"), this.t("callout.paddingTopDesc"));
    this.addNumber(paddingCard, ["callout", "paddingBottomPx"], this.t("callout.paddingBottom"), this.t("callout.paddingBottomDesc"));
    this.addNumber(paddingCard, ["callout", "paddingLeftPx"], this.t("callout.paddingLeft"), this.t("callout.paddingLeftDesc"));
    this.addNumber(paddingCard, ["callout", "paddingRightPx"], this.t("callout.paddingRight"), this.t("callout.paddingRightDesc"));

    const titleCard = this.addGroup(content, "title", this.t("callout.title"), this.t("callout.titleDesc"), {
      shortLabel: this.t("short.calloutTitle"),
    });
    this.addNumber(titleCard, ["callout", "titleLineHeight"], this.t("callout.titleLineHeight"), this.t("callout.titleLineHeightDesc"));
    this.addNumber(titleCard, ["callout", "titlePaddingTopEm"], this.t("callout.titleTop"), this.t("callout.titleTopDesc"));
    this.addNumber(titleCard, ["callout", "titlePaddingBottomEm"], this.t("callout.titleBottom"), this.t("callout.titleBottomDesc"));
    this.addNumber(titleCard, ["callout", "titlePaddingLeftPx"], this.t("callout.titleLeft"), this.t("callout.titleLeftDesc"));
    this.addNumber(titleCard, ["callout", "titlePaddingRightPx"], this.t("callout.titleRight"), this.t("callout.titleRightDesc"));

    const specialTitleCard = this.addGroup(content, "specialTitle", this.t("callout.specialTitle"), this.t("callout.specialTitleDesc"), {
      shortLabel: this.t("short.calloutSpecialTitle"),
    });
    this.addNumber(specialTitleCard, ["callout", "titleOnlyPaddingTopEm"], this.t("callout.titleOnlyTop"), this.t("callout.titleOnlyTopDesc"));
    this.addNumber(specialTitleCard, ["callout", "titleOnlyPaddingBottomEm"], this.t("callout.titleOnlyBottom"), this.t("callout.titleOnlyBottomDesc"));
    this.addNumber(specialTitleCard, ["callout", "collapsedPaddingTopEm"], this.t("callout.collapsedTop"), this.t("callout.collapsedTopDesc"));
    this.addNumber(specialTitleCard, ["callout", "collapsedPaddingBottomEm"], this.t("callout.collapsedBottom"), this.t("callout.collapsedBottomDesc"));

    const bodyCard = this.addGroup(content, "body", this.t("context.bodyGroup"), this.t("callout.bodyDesc"), {
      shortLabel: this.t("short.calloutBody"),
    });
    this.addNumber(bodyCard, ["callout", "paragraphLineHeight"], this.t("context.lineHeight"), this.t("callout.lineHeightDesc"));
    this.addNumber(bodyCard, ["callout", "paragraphSpacingEm"], this.t("context.paragraphSpacing"), this.t("callout.paragraphSpacingDesc"));
    this.addNumber(bodyCard, ["callout", "listItemStartEm"], this.t("list.itemTop"), this.t("callout.listItemTopDesc"));
    this.addNumber(bodyCard, ["callout", "listItemEndEm"], this.t("list.itemBottom"), this.t("callout.listItemBottomDesc"));
    this.addNumber(bodyCard, ["callout", "listBlockStartEm"], this.t("list.blockTop"), this.t("callout.listBlockTopDesc"));
    this.addNumber(bodyCard, ["callout", "listBlockEndEm"], this.t("list.blockBottom"), this.t("callout.listBlockBottomDesc"));
    this.addNumber(bodyCard, ["callout", "lastListEndEm"], this.t("callout.lastList"), this.t("callout.lastListDesc"));

    const hrCard = this.addGroup(content, "hr", this.t("callout.hr"), this.t("callout.hrDesc"), {
      shortLabel: this.t("short.calloutHr"),
    });
    this.addNumber(hrCard, ["callout", "hrMarginTopEm"], this.t("callout.hrMarginTop"), this.t("callout.hrMarginTopDesc"));
    this.addNumber(hrCard, ["callout", "hrMarginBottomEm"], this.t("callout.hrMarginBottom"), this.t("callout.hrMarginBottomDesc"));

    this.renderCalloutEmbedFields(content);
    const calloutTableCard = this.renderTableFields(
      content,
      "table",
      ["callout", "table"],
      this.t("callout.table"),
      this.t("callout.tableDesc"),
      this.t("short.calloutTable"),
    );
    this.addNumber(calloutTableCard, ["callout", "lastTableEndPx"], this.t("callout.lastTable"), this.t("callout.lastTableDesc"), { min: -64 });
    this.renderContextHeadings(content, "callout", this.mode === "read");
  }

  private renderBlockquoteSection(container: SettingsFieldGroup[]): void {
    const content = container;

    const bodyCard = this.addGroup(content, "body", this.t("context.bodyGroup"), this.t("blockquote.bodyDesc"), {
      shortLabel: this.t("short.calloutBody"),
    });
    this.addNumber(bodyCard, ["blockquote", "paragraphLineHeight"], this.t("context.lineHeight"), this.t("blockquote.lineHeightDesc"));
    this.addNumber(bodyCard, ["blockquote", "paragraphSpacingEm"], this.t("context.paragraphSpacing"), this.t("blockquote.paragraphSpacingDesc"));
    this.addNumber(bodyCard, ["blockquote", "listItemStartEm"], this.t("list.itemTop"), this.t("blockquote.listItemTopDesc"));
    this.addNumber(bodyCard, ["blockquote", "listItemEndEm"], this.t("list.itemBottom"), this.t("blockquote.listItemBottomDesc"));
    this.addNumber(bodyCard, ["blockquote", "listBlockStartEm"], this.t("list.blockTop"), this.t("blockquote.listBlockTopDesc"));
    this.addNumber(bodyCard, ["blockquote", "listBlockEndEm"], this.t("list.blockBottom"), this.t("blockquote.listBlockBottomDesc"));

    this.renderTableFields(
      content,
      "table",
      ["blockquote", "table"],
      this.t("blockquote.table"),
      this.t("blockquote.tableDesc"),
      this.t("short.calloutTable"),
    );
    this.renderContextHeadings(content, "blockquote", false);
  }

  private renderContextHeadings(
    container: SettingsFieldGroup[],
    context: "callout" | "blockquote",
    bottomUsesPx: boolean,
  ): void {
    const label = context === "callout" ? "Callout" : this.t("context.blockquote");
    const levels = this.addHeadingGroup(
      container,
      "headings",
      this.t("context.headings", { context: label }),
      this.t("context.headingsDesc", { context: label }),
      `${context}-headings`,
      this.t("short.headings"),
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

  private renderImageSection(container: SettingsFieldGroup[]): void {
    const content = container;
    this.renderImageFields(content, ["image"], this.t("image.group"), this.t("image.groupDesc"));
    const embedsCard = this.addGroup(content, "embeds", this.t("embeds.group"), this.t("embeds.groupDesc"));
    this.addToggle(embedsCard, ["embeds", "mediaEnabled"], this.t("embeds.media"), this.t("embeds.mediaDesc"));
    this.addToggle(embedsCard, ["embeds", "genericEnabled"], this.t("embeds.generic"), this.t("embeds.genericDesc"));
    const imageBgCard = this.addGroup(content, "imageBackground", this.t("imageBg.group"), this.t("imageBg.groupDesc"));
    this.addToggle(imageBgCard, ["imageBackground", "enabled"], this.t("imageBg.enabled"), this.t("imageBg.enabledDesc"));
    this.addImageBackgroundSlot(imageBgCard, "dark", this.t("imageBg.dark"), this.t("imageBg.darkDesc"));
    this.addImageBackgroundSlot(imageBgCard, "light", this.t("imageBg.light"), this.t("imageBg.lightDesc"));
    this.addImageBackgroundSlot(imageBgCard, "corsFallback", this.t("imageBg.corsFallback"), this.t("imageBg.corsFallbackDesc"));
  }

  private renderCalloutEmbedFields(container: SettingsFieldGroup[]): void {
    const card = this.addGroup(container, "embeds", this.t("callout.image"), this.t("callout.imageDesc"), {
      shortLabel: this.t("short.calloutEmbeds"),
    });
    this.addNumber(card, ["callout", "image", "maxWidthPct"], this.t("image.maxWidth"), this.t("image.maxWidthDesc"));
    this.addNumber(card, ["callout", "image", "radiusPx"], this.t("image.radius"), this.t("image.radiusDesc"));
    this.addNumber(card, ["callout", "embedMarginTopPx"], this.t("callout.embedMarginTop"), this.t("callout.embedMarginTopDesc"));
    this.addNumber(card, ["callout", "embedMarginBottomPx"], this.t("callout.embedMarginBottom"), this.t("callout.embedMarginBottomDesc"));
    this.addNumber(card, ["callout", "lastEmbedEndPx"], this.t("callout.lastEmbed"), this.t("callout.lastEmbedDesc"), { min: -64 });
  }

  private renderImageFields(container: SettingsFieldGroup[], prefix: string[], label: string, description?: string): void {
    const card = this.addGroup(container, "size", label, description, {
      shortLabel: this.t("short.imageSize"),
    });
    this.addNumber(card, [...prefix, "maxWidthPct"], this.t("image.maxWidth"), this.t("image.maxWidthDesc"));
    this.addNumber(card, [...prefix, "radiusPx"], this.t("image.radius"), this.t("image.radiusDesc"));
    this.addNumber(card, [...prefix, "marginTopPx"], this.t("image.marginTop"), this.t(this.mode === "edit" ? "image.marginTopEditDesc" : "image.marginTopReadDesc"), { min: 0 });
    this.addNumber(card, [...prefix, "marginBottomPx"], this.t("image.marginBottom"), this.t(this.mode === "edit" ? "image.marginBottomEditDesc" : "image.marginBottomReadDesc"), { min: 0 });
  }

  private renderMermaidSection(container: SettingsFieldGroup[]): void {
    const content = container;
    const card = this.addGroup(
      content,
      "mermaid",
      this.t("mermaid.group"),
      this.t("mermaid.groupDesc"),
      this.nativeMermaidZoom ? { infoBox: this.t("mermaid.landscapeWidthDisabledNotice") } : undefined,
    );
    this.addNumber(card, ["mermaid", "portraitMaxWidthPct"], this.t("mermaid.portraitWidth"), this.t("mermaid.portraitWidthDesc"));
    this.addNumber(card, ["mermaid", "portraitAspectRatio"], this.t("mermaid.portraitRatio"), this.t("mermaid.portraitRatioDesc"), { min: 0.05, max: 5, step: 0.05 });
    this.addNumber(
      card,
      ["mermaid", "landscapeMinWidthPx"],
      this.t("mermaid.landscapeWidth"),
      this.t("mermaid.landscapeWidthDesc"),
      { min: 0, max: 4096, step: 10 },
      this.nativeMermaidZoom,
    );
  }

  private renderTableSection(container: SettingsFieldGroup[]): void {
    const content = container;
    this.renderTableFields(content, "table", ["table"], this.t("table.group"), this.t("table.groupDesc"));
  }

  private renderTableFields(
    container: SettingsFieldGroup[],
    id: string,
    prefix: string[],
    label: string,
    description?: string,
    shortLabel?: string,
  ): SettingsField[] {
    const card = this.addGroup(
      container,
      id,
      label,
      description,
      shortLabel === undefined ? undefined : { shortLabel },
    );
    this.addNumber(card, [...prefix, "fontSizePx"], this.t("table.fontSize"), this.t("table.fontSizeDesc"), { min: 1, max: 128, step: 0.5 });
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

  private renderCodeBlockSection(container: SettingsFieldGroup[]): void {
    const content = container;
    const card = this.addGroup(content, "codeBlock", this.t("code.group"), this.t("code.groupDesc"));
    this.addNumber(card, ["codeBlock", "lineHeight"], this.t("code.lineHeight"), this.t("code.lineHeightDesc"));
    if (this.mode === "edit") {
      this.addNumber(card, ["codeBlock", "innerSpacingEm"], this.t("code.emptyLine"), this.t("code.emptyLineDesc"));
    } else {
      this.addNumber(card, ["codeBlock", "marginTopEm"], this.t("code.top"), this.t("code.topDesc"));
      this.addNumber(card, ["codeBlock", "marginBottomEm"], this.t("code.bottom"), this.t("code.bottomDesc"));
    }
  }

  private renderHeadingGapSection(container: SettingsFieldGroup[]): void {
    const content = container;
    this.renderHeadingGapGroup(content, "body", this.t("context.body"), this.t("context.body"));
    this.renderHeadingGapGroup(content, "callout", "Callout", "Callout");
    this.renderHeadingGapGroup(content, "blockquote", this.t("context.quote"), this.t("context.blockquote"));
  }

  private renderHeadingGapGroup(
    container: SettingsFieldGroup[],
    context: "body" | "callout" | "blockquote",
    label: string,
    shortLabel: string,
  ): void {
    const card = this.addGroup(
      container,
      `gap-${context}`,
      this.t("gap.group", { context: label }),
      this.t("gap.groupDesc", { context: label }),
      { shortLabel },
    );

    if (context === "body") {
      const bodyFields: Array<[string, string, string]> = [
        ["emptyLineEm", this.t("gap.emptyLine"), this.t("gap.emptyLineDesc")],
        ["paragraphEm", this.t("gap.paragraph"), this.t("gap.paragraphDesc")],
        ["listEm", this.t("gap.list"), this.t("gap.listDesc")],
        ["quoteEm", this.t("gap.quote"), this.t("gap.quoteDesc")],
        ["codeEm", this.t("gap.code"), this.t("gap.codeDesc")],
        ["tableEm", this.t("gap.table"), this.t("gap.tableDesc")],
        ["imageEm", this.t("gap.image"), this.t("gap.imageDesc")],
        ["videoEm", this.t("gap.video"), this.t("gap.videoDesc")],
        ["calloutEm", this.t("gap.callout"), this.t("gap.calloutDesc")],
      ];
      for (const [key, name, description] of bodyFields) {
        this.addNumber(card, ["headingGap", "body", key], name, description);
      }
      return;
    }

    if (this.mode === "edit") {
      this.addNumber(card, ["headingGap", context, "emptyLineEm"], this.t("gap.emptyLine"), this.t("gap.contextEmptyLine", { context: label }));
    }

    const contextFields: Array<[string, string, string]> = [
      ["paragraphPx", this.t("gap.paragraph"), this.t("gap.contextParagraph", { context: label })],
      ["listPx", this.t("gap.list"), this.t("gap.contextList", { context: label })],
      ["quotePx", this.t("gap.quote"), this.t("gap.contextQuote", { context: label })],
      ["codePx", this.t("gap.code"), this.t("gap.contextCode", { context: label })],
      ["tablePx", this.t("gap.table"), this.t("gap.contextTable", { context: label })],
      ["imagePx", this.t("gap.image"), this.t("gap.contextImage", { context: label })],
      ["videoPx", this.t("gap.video"), this.t("gap.contextVideo", { context: label })],
      ["calloutPx", this.t("gap.callout"), this.t("gap.contextCallout", { context: label })],
    ];
    for (const [key, name, description] of contextFields) {
      this.addNumber(card, ["headingGap", context, key], name, description);
    }
  }

}
