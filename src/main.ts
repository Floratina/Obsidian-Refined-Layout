import * as Obsidian from "obsidian";
import { Notice, Plugin, type TAbstractFile } from "obsidian";
import { serializeSettings, type SettingsExportOptions } from "./settings-export";
import { createBlankLineNavigation } from "./blank-line-navigation";
import {
  clearCustomDataviewBlocks, CUSTOM_DATAVIEW_BLOCK, customDataviewClass, DATAVIEW_BLOCK_SELECTOR, dataviewScopeChanged,
  markCustomDataviewBlocks, updateCustomDataviewBlock,
} from "./dataview";
import { ImageBackgroundController, type ImageInspectionInfo } from "./image-background";
import {
  classifyImageOverrideSource, findMissingVaultOverrides, getImageBackgroundOverridesStats, listImageBackgroundOverrides,
  type ImageBackgroundOverrideEntry, type ImageBackgroundOverridesStats, type ImageOverrideSource,
  type RemoveImageBackgroundOverridesResult,
} from "./image-background-overrides";
import { ImageContextMenu } from "./image-context-menu";
import { createImageLayoutExtension, ImageLayoutClassifier, isInlineNoteImage } from "./image-layout";
import { getTranslator } from "./i18n";
import { normalizeLanguagePreference } from "./i18n/language";
import { formatImportError } from "./i18n/import-error";
import { isPortraitMermaid, isPositiveFiniteNumber, readMermaidNaturalDimensions, resolveMermaidConfig } from "./mermaid";
import {
  cloneDefaultSettings,
  collectActiveCssVariables,
  compactImageBackgroundOverrides,
  MODE_KEYS,
  toKebabCase,
  HEADING_LEVELS,
  mergeSettings,
  MODULE_KEYS,
  NEUTRAL_LIGHT_GRAY_HEX,
  normalizeImageBackgroundSlot,
  type ImageBackgroundOverride,
  type ImageBackgroundSettings,
  type ImageBackgroundSlotSettings,
  parseSettingsImportJson,
  type ParsedSettingsImport,
  SettingsImportError,
  type EmbedSettings,
  type ModeKey,
  type ModuleKey,
  type RefinedLayoutSettings,
} from "./settings";
import { RefinedLayoutSettingTab, type ResettableSection } from "./settings-tab";
import {
  getUpdateNotes,
  resolveUpdateNotesNoticeState,
  UpdateNotesModal,
  type UpdateNotesNoticeState,
} from "./update-notes";
import { closestInNote, NOTE_EMBED, noteMode, noteScopeChanged } from "./note-scope";
import { TableTypography } from "./table-typography";
import { VideoEmbedClassifier } from "./video-embed";

const ROOT_CLASS = "refined-layout-enabled";
const MERMAID_PORTRAIT_CLASS = "rl-mermaid-portrait";
const MERMAID_NATURAL_WIDTH_PROPERTY = "--rl-mermaid-natural-width";
const MERMAID_SVG_SELECTOR = ".mermaid > svg";
const MERMAID_BYPASS_SELECTOR = `${DATAVIEW_BLOCK_SELECTOR}, .canvas-wrapper, .canvas-node`;

export type SettingsImportResult =
  | { ok: true; cancelled?: false }
  | { ok: false; errorMessage: string; cancelled?: boolean };

interface AppliedStyles {
  classes: Set<string>;
  variables: Map<string, string>;
}

function readNestedNumber(source: unknown, path: string[]): number {
  let cursor: unknown = source;
  for (const key of path) {
    if (typeof cursor !== "object" || cursor === null || !(key in cursor)) {
      throw new Error(`Unknown settings path: ${path.join(".")}`);
    }
    cursor = (cursor as Record<string, unknown>)[key];
  }
  if (typeof cursor !== "number") {
    throw new Error(`Settings path is not numeric: ${path.join(".")}`);
  }
  return cursor;
}

function writeNestedNumber(source: unknown, path: string[], value: number): void {
  let cursor = source as Record<string, unknown>;
  for (const key of path.slice(0, -1)) {
    const next = cursor[key];
    if (typeof next !== "object" || next === null) {
      throw new Error(`Unknown settings path: ${path.join(".")}`);
    }
    cursor = next as Record<string, unknown>;
  }
  const lastKey = path[path.length - 1];
  if (lastKey === undefined || typeof cursor[lastKey] !== "number") {
    throw new Error(`Settings path is not numeric: ${path.join(".")}`);
  }
  cursor[lastKey] = value;
}

export default class RefinedLayoutPlugin extends Plugin {
  settings: RefinedLayoutSettings = cloneDefaultSettings();
  private readonly attachedDocuments = new Set<Document>();
  private readonly appliedStyles = new Map<Document, AppliedStyles>();
  private readonly blockObservers = new Map<Document, MutationObserver>();
  private saveTimer: number | null = null;
  private invalidMermaidSvgs = new WeakSet<SVGSVGElement>();
  private blankLineNavigation = createBlankLineNavigation();
  private tableTypography = new TableTypography(() => this.settings);
  private videoEmbeds = new VideoEmbedClassifier(() => this.blankLineNavigation.requestMeasure());
  private imageEditor = createImageLayoutExtension(() => this.settings);
  private imageLayout = new ImageLayoutClassifier(
    () => this.blankLineNavigation.requestMeasure(), () => this.settings, this.imageEditor.refresh,
  );
  private imageBackgrounds = new ImageBackgroundController(this.app, () => this.settings, () => this.blankLineNavigation.requestMeasure());
  private imageContextMenu = new ImageContextMenu(this.app, this);
  private lastSeenUpdateNotesId: string | undefined;
  private hadPersistedDataOnLoad = false;
  private updateNotesSeenListeners = new Set<() => void>();
  private saveQueue: Promise<void> = Promise.resolve();
  private saveInFlight = false;
  private saveDirty = false;
  private settingsGeneration = 0;
  private readonly settingsListeners = new Set<() => void>();
  private moveRefreshPending = false;
  private moveRefreshDirty = false;
  private unloaded = false;
  private updateNotesModal: UpdateNotesModal | null = null;

  async onload(): Promise<void> {
    const data: unknown = await this.loadData();
    this.hadPersistedDataOnLoad = data !== null
      && typeof data === "object"
      && !Array.isArray(data)
      && Object.keys(data).length > 0;
    this.settings = mergeSettings(data);
    if (data && typeof data === "object" && "lastSeenUpdateNotesId" in data
      && typeof data.lastSeenUpdateNotesId === "string") {
      this.lastSeenUpdateNotesId = data.lastSeenUpdateNotesId;
    }
    this.registerEditorExtension(this.blankLineNavigation.extension);
    this.registerEditorExtension(this.imageEditor.extension);
    if (typeof window !== "undefined" && window.document?.body) this.attachDocument(window.document);
    this.app.workspace.iterateAllLeaves?.(leaf => {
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
    this.registerEvent(this.app.vault.on("delete", file => this.moveOverrides(file, file.path)));
    this.addSettingTab(new RefinedLayoutSettingTab(this.app, this));
  }

  onunload(): void {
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

  onSettingsChange(listener: () => void): () => void {
    this.settingsListeners.add(listener);
    return () => { this.settingsListeners.delete(listener); };
  }

  private notifySettingsChange(): void {
    for (const listener of [...this.settingsListeners]) listener();
  }

  async onExternalSettingsChange(): Promise<void> {
    if (this.unloaded || this.saveTimer !== null || this.saveInFlight || this.saveDirty) return;
    const generation = ++this.settingsGeneration;
    let data: unknown;
    try {
      data = await this.loadData();
    } catch (error) {
      console.error("[Refined Layout] Failed to reload plugin data.", error);
      return;
    }
    // A local change can start and finish saving while this read is in flight.
    if (this.unloaded || generation !== this.settingsGeneration) return;
    this.settings = mergeSettings(data);
    const seenId = data && typeof data === "object" && "lastSeenUpdateNotesId" in data
      && typeof data.lastSeenUpdateNotesId === "string" ? data.lastSeenUpdateNotesId : undefined;
    if (this.lastSeenUpdateNotesId !== seenId) {
      this.lastSeenUpdateNotesId = seenId;
      for (const listener of [...this.updateNotesSeenListeners]) listener();
    }
    this.applySettings(true);
    this.notifySettingsChange();
  }

  getUpdateNotesNoticeState(): UpdateNotesNoticeState {
    const notes = getUpdateNotes(this.settings.language, this.manifest.version);
    return resolveUpdateNotesNoticeState(this.hadPersistedDataOnLoad, this.lastSeenUpdateNotesId, notes?.id ?? null);
  }

  onUpdateNotesSeenChange(listener: () => void): () => void {
    this.updateNotesSeenListeners.add(listener);
    return () => {
      this.updateNotesSeenListeners.delete(listener);
    };
  }

  showUpdateNotes(): void {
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

  private savePluginData(): Promise<void> {
    this.settingsGeneration++;
    if (this.saveInFlight) {
      this.saveDirty = true;
      return this.saveQueue;
    }
    this.saveInFlight = true;
    this.saveQueue = this.flushPluginData();
    return this.saveQueue;
  }

  private async flushPluginData(): Promise<void> {
    try {
      do {
        this.saveDirty = false;
        const { imageBackgroundOverrides, ...layout } = this.settings;
        try {
          await this.saveData({
            ...structuredClone(layout),
            imageBackgroundOverrides: compactImageBackgroundOverrides(imageBackgroundOverrides),
            lastSeenUpdateNotesId: this.lastSeenUpdateNotesId,
          });
        } catch (error) {
          console.error("[Refined Layout] Failed to save plugin data.", error);
        }
      } while (this.saveDirty);
    } finally {
      this.saveInFlight = false;
    }
  }

  getNumber(mode: ModeKey, path: string[]): number {
    return readNestedNumber(this.settings[mode], path);
  }

  setNumber(mode: ModeKey, path: string[], value: number): void {
    if (this.getNumber(mode, path) === value) return;
    writeNestedNumber(this.settings[mode], path, value);
    this.applyAndScheduleSave(path[path.length - 1] === "portraitAspectRatio" ? "all" : "layout");
  }

  getCalloutStripContentIndent(mode: ModeKey): boolean {
    return this.settings[mode].callout.stripContentIndent;
  }

  setCalloutStripContentIndent(mode: ModeKey, enabled: boolean): void {
    if (this.settings[mode].callout.stripContentIndent === enabled) return;
    this.settings[mode].callout.stripContentIndent = enabled;
    this.applyAndScheduleSave();
  }

  getEmbedEnabled(mode: ModeKey, key: keyof EmbedSettings): boolean {
    return this.settings[mode].embeds[key];
  }

  setEmbedEnabled(mode: ModeKey, key: keyof EmbedSettings, enabled: boolean): void {
    if (this.settings[mode].embeds[key] === enabled) return;
    this.settings[mode].embeds[key] = enabled;
    this.applyAndScheduleSave();
  }

  getImageBackground(mode: ModeKey): ImageBackgroundSettings {
    return this.settings[mode].imageBackground;
  }

  setImageBackgroundEnabled(mode: ModeKey, enabled: boolean): void {
    this.settings[mode].imageBackground.enabled = enabled;
    this.applyAndScheduleSave("images");
  }

  setImageBackgroundInlineEnabled(mode: ModeKey, enabled: boolean): void {
    if (this.settings[mode].imageBackground.inlineEnabled === enabled) return;
    this.settings[mode].imageBackground.inlineEnabled = enabled;
    this.applyAndScheduleSave("images");
  }

  setImageBackgroundSlot(mode: ModeKey, slot: "dark" | "light" | "corsFallback", patch: Partial<ImageBackgroundSlotSettings>): void {
    const background = this.settings[mode].imageBackground;
    background[slot] = normalizeImageBackgroundSlot(patch, background[slot]);
    this.applyAndScheduleSave("images");
  }

  getImageBackgroundOverridesStats(): ImageBackgroundOverridesStats {
    return getImageBackgroundOverridesStats(this.settings.imageBackgroundOverrides);
  }

  listImageBackgroundOverrides(source?: ImageOverrideSource): ImageBackgroundOverrideEntry[] {
    return listImageBackgroundOverrides(this.settings.imageBackgroundOverrides, source);
  }

  findMissingVaultImageOverrides(): ImageBackgroundOverrideEntry[] {
    return findMissingVaultOverrides(this.settings.imageBackgroundOverrides, path => Boolean(this.app?.vault?.getFileByPath?.(path)));
  }

  removeImageBackgroundOverrides(
    keys: readonly string[], options?: { recheckMissingVault?: boolean },
  ): RemoveImageBackgroundOverridesResult {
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

  clearImageBackgroundOverrides(source?: ImageOverrideSource): number {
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

  private applyOverrideChanges(): void {
    this.applyAndScheduleSave("images");
    this.notifySettingsChange();
  }

  private moveOverrides(file: TAbstractFile, oldPath: string, newPath?: string): void {
    if (oldPath === newPath) return;
    const overrides = this.settings.imageBackgroundOverrides;
    const oldKey = `vault:${oldPath}`;
    const { TFile, TFolder } = Obsidian;
    const folder = ("children" in file && Array.isArray(file.children)) || (TFolder && file instanceof TFolder);
    if (!folder && (("extension" in file && typeof file.extension === "string") || (TFile && file instanceof TFile))) {
      if (!Object.prototype.hasOwnProperty.call(overrides, oldKey)) return;
      if (newPath !== undefined) overrides[`vault:${newPath}`] = overrides[oldKey]!;
      delete overrides[oldKey];
    } else {
      const prefix = `${oldKey}/`;
      let changed = false;
      for (const key of Object.keys(overrides)) {
        if (key !== oldKey && !key.startsWith(prefix)) continue;
        if (newPath !== undefined) overrides[`vault:${newPath}${key.slice(oldKey.length)}`] = overrides[key]!;
        delete overrides[key];
        changed = true;
      }
      if (!changed) return;
    }

    // The first event schedules persistence immediately, including an unload in this turn.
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

  setImageBackgroundOverride(key: string, override: ImageBackgroundOverride | null): void {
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

  inspectImageBackground(img: HTMLImageElement, onReady?: (info: ImageInspectionInfo) => void): ImageInspectionInfo | null {
    return this.imageBackgrounds.inspectImage(img, onReady);
  }

  isEligibleNoteImage(element: Element | null): element is HTMLImageElement {
    return this.imageBackgrounds.isEligibleNoteImage(element);
  }

  isInlineNoteImage(element: Element | null): boolean {
    return this.isEligibleNoteImage(element) && isInlineNoteImage(element);
  }

  setModule(mode: ModeKey, module: ModuleKey, enabled: boolean): void {
    if (this.settings[mode].modules[module] === enabled) return;
    this.settings[mode].modules[module] = enabled;
    this.applyAndScheduleSave(module === "mermaid" || module === "callouts" ? "all" : "layout");
  }

  setLanguage(language: string): void {
    this.settings.language = normalizeLanguagePreference(language);
    this.applyAndScheduleSave("save-only");
  }

  resetSection(mode: ModeKey, section: ResettableSection, module: ModuleKey): void {
    const defaults = cloneDefaultSettings();
    this.settings[mode].modules[module] = defaults[mode].modules[module];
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
      this.settings[mode][section] = structuredClone(defaults[mode][section]) as never;
    }
    this.applyAndScheduleSave(section === "mermaid" || section === "callout" ? "all" : "layout");
  }

  resetHeadingDecoration(mode: ModeKey): void {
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

  resetAll(): void {
    const language = this.settings.language;
    this.settings = cloneDefaultSettings();
    this.settings.language = language;
    this.applyAndScheduleSave("all");
    this.notifySettingsChange();
    new Notice(getTranslator(language)("notice.resetAll"));
  }

  getExportSettingsJson(options?: SettingsExportOptions): string {
    return serializeSettings(this.settings, options);
  }

  importSettingsJson(json: string): SettingsImportResult {
    let parsed: ParsedSettingsImport;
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
    new Notice(getTranslator(this.settings.language)("notice.imported"));
    return { ok: true };
  }

  async importSettingsFile(file: Pick<File, "text">, shouldApply?: () => boolean): Promise<SettingsImportResult> {
    let json: string;
    try {
      json = await file.text();
    } catch (error) {
      if (shouldApply && !shouldApply()) return { ok: false, cancelled: true, errorMessage: "" };
      console.error("[Refined Layout] Failed to read settings file.", error);
      return {
        ok: false,
        errorMessage: formatImportError(new SettingsImportError("readFailed", error), getTranslator(this.settings.language)),
      };
    }
    if (shouldApply && !shouldApply()) return { ok: false, cancelled: true, errorMessage: "" };
    return this.importSettingsJson(json);
  }

  private applyAndScheduleSave(scope: "layout" | "all" | "images" | "save-only" = "layout"): void {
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

  private attachDocument(doc: Document): void {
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

  private detachDocument(doc: Document): void {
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

  private currentStyles(): AppliedStyles {
    const classes = new Set([ROOT_CLASS]);
    for (const mode of MODE_KEYS) {
      const { modules, embeds, image, callout, blockquote } = this.settings[mode];
      for (const module of MODULE_KEYS) {
        if (modules[module]) classes.add(`rl-${mode}-${toKebabCase(module)}`);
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

  private applyStyles(doc: Document, next: AppliedStyles): void {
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

  private applySettings(refreshMermaid: boolean): void {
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

  private startBlockObserver(doc: Document): void {
    let appliedCustomClass = customDataviewClass();
    if (appliedCustomClass) markCustomDataviewBlocks(doc, appliedCustomClass);
    const observer = new MutationObserver((records) => {
      const keywordClass = customDataviewClass();
      // A late Dataview render can populate an already mounted fence. Changing
      // its marker also notifies the scope observers for existing descendants.
      if (keywordClass !== appliedCustomClass) {
        if (appliedCustomClass) clearCustomDataviewBlocks(doc);
        if (keywordClass) markCustomDataviewBlocks(doc, keywordClass);
        appliedCustomClass = keywordClass;
        this.refreshMermaidClassifications(doc);
      }
      for (const record of records) {
        if (record.attributeName === "class") {
          const root = record.target as Element;
          if (keywordClass || record.oldValue?.includes(CUSTOM_DATAVIEW_BLOCK)) updateCustomDataviewBlock(root, keywordClass);
          if (noteScopeChanged(root, record.oldValue) || dataviewScopeChanged(root, record.oldValue)) {
            this.refreshMermaidClassifications(root);
          }
          continue;
        }
        // Legacy Mermaid can finish its viewBox after inserting the SVG into the page;
        // Pele keeps natural dimensions on width/height attributes and mutates viewBox while zooming.
        if (record.type === "attributes") {
          const svg = record.target as SVGSVGElement;
          if (svg.matches(MERMAID_SVG_SELECTOR) && !(record.attributeName === "viewBox" && svg.classList.contains("pele"))) {
            this.classifyMermaid(svg);
          }
          continue;
        }
        for (const node of record.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          const element = node as Element;
          if (keywordClass) {
            updateCustomDataviewBlock(element, keywordClass);
            markCustomDataviewBlocks(element, keywordClass);
          }
          if (element.matches(MERMAID_SVG_SELECTOR)) this.classifyMermaid(element as SVGSVGElement);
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
      attributeFilter: ["viewBox", "width", "height", "class"],
    });
    this.refreshMermaidClassifications(doc);
  }

  private refreshMermaidClassifications(root: ParentNode): void {
    for (const svg of root.querySelectorAll<SVGSVGElement>(MERMAID_SVG_SELECTOR)) {
      this.classifyMermaid(svg);
    }
  }

  private classifyMermaid(svg: SVGSVGElement): void {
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
          { dimensions, portraitAspectRatio, svg },
        );
        this.invalidMermaidSvgs.add(svg);
      }
      return;
    }
    const { width, height } = dimensions;

    this.invalidMermaidSvgs.delete(svg);
    // Use the unscaled SVG coordinate width, never its already-scaled DOM width.
    svg.style.setProperty(MERMAID_NATURAL_WIDTH_PROPERTY, `${width}px`);
    container.classList.toggle(
      MERMAID_PORTRAIT_CLASS,
      isPortraitMermaid(width, height, portraitAspectRatio),
    );
  }

  private clearAppliedStyles(doc: Document): void {
    const styles = this.appliedStyles.get(doc);
    if (!styles) return;
    this.appliedStyles.delete(doc);
    for (const name of styles.classes) doc.body.classList.remove(name);
    for (const key of styles.variables.keys()) doc.body.style.removeProperty(key);
    for (const svg of doc.querySelectorAll<SVGSVGElement>(MERMAID_SVG_SELECTOR)) {
      svg.style.removeProperty(MERMAID_NATURAL_WIDTH_PROPERTY);
    }
    for (const container of doc.querySelectorAll(`.mermaid.${MERMAID_PORTRAIT_CLASS}`)) {
      container.classList.remove(MERMAID_PORTRAIT_CLASS);
    }
  }
}
