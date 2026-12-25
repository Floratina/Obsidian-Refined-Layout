import type { App, MarkdownView, TFile } from "obsidian";
import { DATAVIEW_BLOCK_SELECTOR, dataviewScopeChanged } from "./dataview";
import { isInlineNoteImage, IMAGE_LAYOUT_ATTRIBUTES } from "./image-layout";
import { EDIT_VIEW, isHostedNoteEmbed, NOTE_EMBED, noteScopeChanged, READ_VIEW } from "./note-scope";
import {
  NEUTRAL_LIGHT_GRAY_HEX, normalizeHexColor,
  type ImageBackgroundOverride, type ImageBackgroundSettings,
  type ImageBackgroundSlotSettings, type ModeKey, type RefinedLayoutSettings,
} from "./settings";

export type ImageTheme = "dark" | "light";
export type ImageHashHint = "off" | "neutral-light-gray" | "invert-dark";
export type ImageAnalysisStatus = "pending" | "analyzed" | "cors-blocked";

export interface ImagePixelAnalysis {
  transparentRatio: number;
  isTransparent: boolean;
  darkRatio: number;
  veryDarkRatio: number;
  lightRatio: number;
  veryLightRatio: number;
  needsDarkBackdrop: boolean;
  needsLightBackdrop: boolean;
}

export interface ImageIdentity {
  key: string;
  label: string;
  rawLinkOrSrc: string;
}

export interface EffectiveImageBackground {
  state: "none" | "detected" | "cors" | "override";
  color: string | null;
}

export interface ImageInspectionInfo {
  key: string;
  label: string;
  previewSrc: string;
  mode: ModeKey;
  isInline: boolean;
  theme: ImageTheme;
  override: ImageBackgroundOverride | null;
  hashHint: ImageHashHint | null;
  invertEffective: boolean;
  analysisStatus: ImageAnalysisStatus;
  analysis: ImagePixelAnalysis | null;
  effective: EffectiveImageBackground;
  cancelPending?: () => void;
}

const OPAQUE_ANALYSIS: ImagePixelAnalysis = Object.freeze({
  transparentRatio: 0, isTransparent: false, darkRatio: 0, veryDarkRatio: 0, lightRatio: 0,
  veryLightRatio: 0, needsDarkBackdrop: false, needsLightBackdrop: false,
});

export function analyzeRgbaPixels(data: Uint8ClampedArray, width: number, height: number): ImagePixelAnalysis {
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
    const alpha = data[i + 3]!;
    if (alpha < 245) transparent++;
    if (alpha < 24) continue;
    const weight = alpha / 255;
    const luminance = (0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!) / 255;
    visible += weight;
    if (luminance <= 0.32) dark += weight;
    if (luminance <= 0.20) veryDark += weight;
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
    transparentRatio, isTransparent, darkRatio, veryDarkRatio, lightRatio, veryLightRatio,
    needsDarkBackdrop: isTransparent && (darkRatio >= 0.04 || veryDarkRatio >= 0.015),
    needsLightBackdrop: isTransparent && (lightRatio >= 0.04 || veryLightRatio >= 0.015),
  };
}

export function resolveSlotColor(slot: ImageBackgroundSlotSettings): string | null {
  if (slot.preset === "off") return null;
  return slot.preset === "custom" ? normalizeHexColor(slot.customColor, NEUTRAL_LIGHT_GRAY_HEX) : NEUTRAL_LIGHT_GRAY_HEX;
}

function withoutSuffix(src: string): string {
  const end = src.search(/[?#]/);
  return end < 0 ? src : src.slice(0, end);
}

function resourcePath(src: string): string {
  let path = withoutSuffix(src);
  try { path = decodeURIComponent(path); } catch { /* Preserve malformed escapes literally. */ }
  return path.replace(/\\/g, "/");
}

export function matchVaultPathFromResourceUrl(src: string, resourceRoot: string): string | null {
  const path = resourcePath(src);
  let root = resourcePath(resourceRoot);
  if (!root) return null;
  if (!root.endsWith("/")) root += "/";
  if (path.length <= root.length || path.slice(0, root.length).toLowerCase() !== root.toLowerCase()) return null;
  return path.slice(root.length);
}

export function resolveLightboxMode(activeViewMode: string | null | undefined, settings: RefinedLayoutSettings): ModeKey {
  if (activeViewMode === "preview") return "read";
  if (activeViewMode === "source") return "edit";
  return !settings.edit.modules.images && settings.read.modules.images ? "read" : "edit";
}

export function isOpaqueOnlyImageUrl(rawSrc: string): boolean {
  let path = withoutSuffix(rawSrc);
  if (/^[a-z][\w+.-]*:\/\//i.test(path)) {
    try { path = new URL(path).pathname; } catch { return false; }
  }
  return /\.(?:jpe?g|jfif|bmp)$/i.test(path);
}

export function parseImageHashHint(rawSrc: string | null | undefined): ImageHashHint | null {
  if (!rawSrc) return null;
  const start = rawSrc.indexOf("#");
  if (start < 0) return null;
  // Explicit background tags outrank native inversion; the last explicit tag wins.
  let hint: ImageHashHint | null = null;
  for (const token of rawSrc.slice(start + 1).toLowerCase().split("#")) {
    if (token === "no-bg") hint = "off";
    else if (token === "light-bg") hint = "neutral-light-gray";
    else if (token === "invert" && !hint) hint = "invert-dark";
  }
  return hint;
}

export function hasEffectiveInvertFilter(filterValue: string | null | undefined): boolean {
  if (!filterValue || filterValue === "none") return false;
  const invert = /invert\(\s*(?:(\+?(?:\d*\.)?\d+(?:e[+-]?\d+)?)(%)?)?\s*\)/gi;
  let inverted = false;
  let match: RegExpExecArray | null;
  while ((match = invert.exec(filterValue))) {
    const prev = match.index > 0 ? filterValue[match.index - 1] : "";
    if (prev && !/[\s)]/.test(prev)) continue;
    // invert() defaults to 1. Each effective inversion reverses the previous one.
    if (match[1] === undefined || Number(match[1]) >= (match[2] ? 50 : 0.5)) inverted = !inverted;
  }
  return inverted;
}

export function isImageHashHintActive(hint: ImageHashHint | null, theme: ImageTheme, invertEffective = false): boolean {
  return hint !== null && (hint !== "invert-dark" || (theme === "dark" && invertEffective));
}

export function normalizeExternalImageUrl(rawSrc: string): string | null {
  if (!/^https?:\/\//i.test(rawSrc)) return null;
  try {
    const url = new URL(rawSrc);
    url.hash = "";
    return `url:${url.href}`;
  } catch {
    return null;
  }
}

export function cacheKeyForImageUrl(raw: string): string {
  return normalizeExternalImageUrl(raw) ?? withoutSuffix(raw);
}

export function hashDataUri(dataUri: string): string {
  let first = 0x811c9dc5;
  let second = 0x9e3779b9;
  for (let i = 0; i < dataUri.length; i++) {
    const code = dataUri.charCodeAt(i);
    first = Math.imul(first ^ code, 0x01000193);
    second = Math.imul(second ^ code, 0x01000193);
  }
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, "0");
  return `data:${dataUri.length}:${hex(first)}${hex(second)}`;
}

interface BackgroundParams {
  theme: ImageTheme;
  isInline?: boolean;
  moduleEnabled: boolean;
  settings: ImageBackgroundSettings;
  override: ImageBackgroundOverride | null;
  hashHint: ImageHashHint | null;
  invertEffective?: boolean;
  analysisStatus: ImageAnalysisStatus;
  analysis?: ImagePixelAnalysis | null;
  rawSrc?: string;
}

const NONE: EffectiveImageBackground = Object.freeze({ state: "none", color: null });

export function resolveEffectiveImageBackground(params: BackgroundParams): EffectiveImageBackground {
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

const CONTENT = `${EDIT_VIEW} .cm-content, ${READ_VIEW} .markdown-preview-section`;
const EXCLUDED = `.canvas-wrapper, .canvas-node, .canvas-embed, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}, .pdf-embed, .callout-icon, .metadata-container, .view-header, .embedded-backlinks`;
const ATTRIBUTE = "data-rl-img-bg";
const INLINE_ATTRIBUTE = "data-rl-img-bg-inline";
const COLOR = "--rl-img-bg-color";
type Measurement = Pick<ImageInspectionInfo, "analysisStatus" | "analysis">;
type ResolvedImage = ImageIdentity & { file: TFile | null };
type ImageRecord = { identity: ResolvedImage; hashHint: ImageHashHint | null };
type InspectionCallback = (info: ImageInspectionInfo) => void;
interface LocalAnalysis {
  key: string;
  file: TFile;
  width: number;
  height: number;
  images: Set<HTMLImageElement>;
}

const PENDING: Measurement = { analysisStatus: "pending", analysis: null };
const BLOCKED: Measurement = { analysisStatus: "cors-blocked", analysis: null };
const MAX_LOCAL_DECODES = 4;
const IMAGE_MIME: Record<string, string> = {
  png: "image/png", svg: "image/svg+xml", webp: "image/webp", gif: "image/gif", avif: "image/avif",
  ico: "image/x-icon", bmp: "image/bmp", jpg: "image/jpeg", jpeg: "image/jpeg", jfif: "image/jpeg",
};

function vaultIdentity(file: TFile, rawLinkOrSrc: string): ResolvedImage {
  return { key: `vault:${file.path}`, label: file.name, rawLinkOrSrc, file };
}

function sampleImage(doc: Document, source: CanvasImageSource, width: number, height: number): Measurement {
  const canvas = doc.defaultView?.createEl?.("canvas") ?? createEl("canvas");
  const scale = Math.min(1, 96 / Math.max(width, height));
  const w = canvas.width = Math.max(1, Math.round(width * scale));
  const h = canvas.height = Math.max(1, Math.round(height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  ctx.drawImage(source, 0, 0, w, h);
  return { analysisStatus: "analyzed", analysis: analyzeRgbaPixels(ctx.getImageData(0, 0, w, h).data, w, h) };
}

async function sampleLocalBlob(doc: Document, blob: Blob, task: LocalAnalysis): Promise<Measurement> {
  const win = doc.defaultView;
  if (!win) return BLOCKED;
  if (blob.type !== "image/svg+xml" && win.createImageBitmap) {
    let bitmap: ImageBitmap | undefined;
    try {
      bitmap = await win.createImageBitmap(blob);
    } catch {
      // Some WebViews support more image formats through HTMLImageElement.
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
      // WebViews without Image.decode also predate Promise.withResolvers.
      await new Promise<void>((resolve, reject) => {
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

function themeOf(doc: Document): ImageTheme {
  return doc.body.classList.contains("theme-dark") ? "dark" : "light";
}

export function noteImageMode(element: Element | null): ModeKey | null {
  if (element?.tagName !== "IMG" || !element.getAttribute("src")?.trim()
    || element.matches("img.cm-widgetBuffer, img.emoji") || element.closest(`${EXCLUDED}, .lightbox, .rl-image-bg-modal`)) return null;
  const embed = element.closest(NOTE_EMBED);
  if (embed) return isHostedNoteEmbed(embed) ? "read" : null;
  if (!element.closest(CONTENT)) return null;
  return element.closest(EDIT_VIEW) ? "edit" : "read";
}

export class ImageBackgroundController {
  private readonly observers = new Map<Document, MutationObserver>();
  private readonly cache = new Map<string, Measurement>();
  private readonly dataUriHashes = new WeakMap<HTMLImageElement, { raw: string; hash: string }>();
  private readonly pending = new Map<string, LocalAnalysis>();
  private readonly queue = new Set<LocalAnalysis>();
  private readonly inspections = new Map<HTMLImageElement, Set<InspectionCallback>>();
  private activeDecodes = 0;
  private generation = 0;
  private readonly measureFrames = new Map<Document, { win: Window; id: number }>();
  private readonly lightboxFrames = new Map<Document, { win: Window; id: number; images: Set<HTMLImageElement> }>();

  constructor(
    private readonly app: App,
    private readonly getSettings: () => RefinedLayoutSettings,
    private readonly requestMeasure?: () => void,
  ) {}

  isEligibleNoteImage(element: Element | null): element is HTMLImageElement {
    return noteImageMode(element) !== null;
  }

  isEligibleLightboxImage(element: Element | null): element is HTMLImageElement {
    return element?.tagName === "IMG" && !!element.getAttribute("src")?.trim()
      && !!element.closest(".lightbox .media-wrapper") && !element.closest(`.rl-image-bg-modal, .clickable-icon, ${DATAVIEW_BLOCK_SELECTOR}`);
  }

  private isManagedImage(element: Element | null): element is HTMLImageElement {
    return this.isEligibleNoteImage(element) || this.isEligibleLightboxImage(element);
  }

  private lightboxMode(doc: Document, settings: RefinedLayoutSettings): ModeKey {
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
    const view = leaf?.view as { getMode?: () => string } | undefined;
    return resolveLightboxMode(view?.getMode?.(), settings);
  }

  private sourcePath(img: HTMLImageElement): string {
    const view = img.closest(".markdown-source-view, .markdown-preview-view");
    const path = view?.getAttribute("data-path");
    if (path) return path;
    if (view) {
      const leaf = this.app.workspace.getLeavesOfType("markdown").find(item => item.view.containerEl.contains(view));
      const file = (leaf?.view as MarkdownView | undefined)?.file;
      if (file) return file.path;
    }
    return this.app.workspace.getActiveFile()?.path ?? "";
  }

  private resolveRecord(img: HTMLImageElement, lightbox: boolean): ImageRecord | null {
    const src = img.currentSrc || img.src;
    const link = lightbox || /^https?:\/\//i.test(src) ? null : img.closest(".internal-embed.image-embed")?.getAttribute("src");
    const embedHint = parseImageHashHint(link);
    const hashHint = embedHint ?? parseImageHashHint(img.getAttribute("src")) ?? parseImageHashHint(img.src)
      ?? parseImageHashHint(src);
    if (!lightbox) {
      const identity = link ? this.resolveNoteIdentity(img, link) : this.resolveSourceIdentity(img, src);
      return identity ? { identity, hashHint } : null;
    }

    // Lightbox can drop the fragment. Only live note references can disambiguate it.
    const resource = cacheKeyForImageUrl(src);
    let match: ImageRecord | null = null;
    for (const note of img.ownerDocument.querySelectorAll("img")) {
      if (!note.isConnected || !this.isEligibleNoteImage(note)
        || cacheKeyForImageUrl(note.currentSrc || note.src) !== resource) continue;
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

  private resolveNoteIdentity(img: HTMLImageElement, link: string): ResolvedImage | null {
    const path = link.split("#", 1)[0];
    if (!path) return null;
    const file = this.app.metadataCache.getFirstLinkpathDest(path, this.sourcePath(img));
    return file ? vaultIdentity(file, link) : {
      key: `vault-link:${path}`, label: path.split("/").pop() || path, rawLinkOrSrc: link, file: null,
    };
  }

  private dataUriHash(img: HTMLImageElement, raw: string): string {
    const cached = this.dataUriHashes.get(img);
    if (cached?.raw === raw) return cached.hash;
    const hash = hashDataUri(raw);
    this.dataUriHashes.set(img, { raw, hash });
    return hash;
  }

  private resolveSourceIdentity(img: HTMLImageElement, src: string): ResolvedImage | null {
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

  private cacheMeasurement(key: string, result: Measurement): void {
    if (this.cache.size >= 500) this.cache.delete(this.cache.keys().next().value!);
    this.cache.set(key, result);
  }

  private analyze(img: HTMLImageElement, file: TFile | null): Measurement {
    const { naturalWidth: width, naturalHeight: height } = img;
    if (!img.complete || width <= 0 || height <= 0) return PENDING;
    // The same URL can be canvas-readable in one layer and tainted in another.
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
    let result: Measurement;
    try {
      result = sampleImage(img.ownerDocument, img, width, height);
    } catch {
      if (file && isOpaqueOnlyImageUrl(file.path)) {
        result = { analysisStatus: "analyzed", analysis: OPAQUE_ANALYSIS };
      } else if (file && typeof this.app.vault?.readBinary === "function") {
        const task = { key, file, width, height, images: new Set([img]) };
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

  private drainQueue(): void {
    while (this.activeDecodes < MAX_LOCAL_DECODES && this.queue.size) {
      const task = this.queue.values().next().value!;
      this.queue.delete(task);
      this.activeDecodes++;
      void this.analyzeLocal(task, this.generation);
    }
  }

  private async readLocal(task: LocalAnalysis): Promise<Measurement> {
    const bytes = await this.app.vault.readBinary(task.file);
    const doc = task.images.values().next().value?.ownerDocument;
    if (!doc) return BLOCKED;
    const type = IMAGE_MIME[task.file.extension.toLowerCase()] ?? "application/octet-stream";
    return sampleLocalBlob(doc, new Blob([bytes], { type }), task);
  }

  private async analyzeLocal(task: LocalAnalysis, generation: number): Promise<void> {
    let result: Measurement;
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
      // Re-read the current source, theme and overrides; a view can reuse its image nodes.
      this.update(img);
      this.notifyInspection(img);
    }
  }

  private hasEffectiveInversion(img: HTMLImageElement): boolean {
    const win = img.ownerDocument?.defaultView;
    if (!win?.getComputedStyle) return false;
    const boundary = img.closest(".image-embed") ?? img.closest(".lightbox .media-wrapper");
    let inverted = false;
    let element: Element | null = img;
    for (let depth = 0; element && depth <= 4; depth++) {
      if (hasEffectiveInvertFilter(win.getComputedStyle(element).filter)) inverted = !inverted;
      if (!boundary || element === boundary) break;
      element = element.parentElement;
    }
    return inverted;
  }

  private imageContext(img: HTMLImageElement) {
    const noteMode = noteImageMode(img);
    const lightbox = noteMode === null;
    if (lightbox && !this.isEligibleLightboxImage(img)) return null;
    const record = this.resolveRecord(img, lightbox);
    if (!record) return null;
    const { identity, hashHint } = record;
    const settings = this.getSettings();
    const mode = noteMode ?? this.lightboxMode(img.ownerDocument, settings);
    const theme = themeOf(img.ownerDocument);
    const override = settings.imageBackgroundOverrides[identity.key] ?? null;
    const isInline = !lightbox && isInlineNoteImage(img);
    const invertEffective = theme === "dark" && hashHint === "invert-dark" && this.hasEffectiveInversion(img);
    return {
      mode, identity, theme, isInline, moduleEnabled: settings[mode].modules.images, settings: settings[mode].imageBackground,
      override, hashHint, invertEffective, rawSrc: identity.rawLinkOrSrc,
    };
  }

  inspectImage(img: HTMLImageElement, onReady?: InspectionCallback): ImageInspectionInfo | null {
    const context = this.imageContext(img);
    if (!context) return null;
    const { identity, mode, theme, isInline, override, hashHint, invertEffective } = context;
    const measurement = this.analyze(img, identity.file);
    const effective = resolveEffectiveImageBackground({ ...context, ...measurement });
    const info: ImageInspectionInfo = {
      key: identity.key, label: identity.label, previewSrc: img.currentSrc || img.src,
      mode, theme, isInline, override, hashHint, invertEffective, ...measurement, effective,
    };
    if (onReady && measurement.analysisStatus === "pending") {
      const listeners = this.inspections.get(img) ?? new Set<InspectionCallback>();
      this.inspections.set(img, listeners);
      listeners.add(onReady);
      info.cancelPending = () => {
        listeners.delete(onReady);
        if (!listeners.size && this.inspections.get(img) === listeners) this.inspections.delete(img);
      };
    }
    return info;
  }

  private notifyInspection(img: HTMLImageElement): void {
    const listeners = this.inspections.get(img);
    if (!listeners) return;
    const info = this.inspectImage(img);
    if (info?.analysisStatus === "pending") return;
    this.inspections.delete(img);
    if (info) for (const listener of listeners) listener(info);
  }

  private update(img: HTMLImageElement): void {
    const context = this.imageContext(img);
    let effective = NONE;
    if (context?.moduleEnabled) {
      const { override, hashHint, settings, theme, invertEffective } = context;
      const detect = !override && settings.enabled && settings[theme].preset !== "off"
        && (!context.isInline || settings.inlineEnabled)
        && !isImageHashHintActive(hashHint, theme, invertEffective);
      effective = resolveEffectiveImageBackground(detect
        ? { ...context, ...this.analyze(img, context.identity.file) }
        : { ...context, analysisStatus: "pending" });
    }
    const state = effective.state === "none" || !effective.color ? null : effective.state;
    const inline = state && context?.isInline ? "" : null;
    if (img.getAttribute(ATTRIBUTE) === state && img.style.getPropertyValue(COLOR) === (effective.color ?? "")
      && img.getAttribute(INLINE_ATTRIBUTE) === inline) return;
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

  private readonly onLoad = (event: Event): void => {
    const target = event.target as Element | null;
    if (this.isManagedImage(target)) {
      this.update(target);
      this.notifyInspection(target);
    }
  };

  start(): void {
    this.attachDocument(document);
  }

  refresh(doc?: Document): void {
    if (!doc) {
      for (const attached of this.observers.keys()) this.refresh(attached);
      return;
    }
    for (const img of doc.querySelectorAll("img")) this.update(img);
  }

  private scheduleLightboxUpdate(doc: Document, img: HTMLImageElement): void {
    const pending = this.lightboxFrames.get(doc);
    if (pending) {
      pending.images.add(img);
      return;
    }
    const win = doc.defaultView;
    if (!win?.requestAnimationFrame) return;
    const images = new Set([img]);
    const id = win.requestAnimationFrame(() => {
      this.lightboxFrames.delete(doc);
      for (const image of images) {
        if (image.isConnected && image.ownerDocument === doc && this.isEligibleLightboxImage(image)) this.update(image);
      }
    });
    this.lightboxFrames.set(doc, { win, id, images });
  }

  attachDocument(doc: Document): void {
    if (this.observers.has(doc)) return;
    let theme = themeOf(doc);
    const observer = new MutationObserver(records => {
      const currentTheme = themeOf(doc);
      const themeChanged = theme !== currentTheme;
      if (themeChanged) {
        theme = currentTheme;
        this.refresh(doc);
      }
      const images = new Set<HTMLImageElement>();
      const collect = (node: Node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const element = node as Element;
        if (element.tagName === "IMG") images.add(element as HTMLImageElement);
        else for (const img of element.querySelectorAll("img")) images.add(img);
      };
      for (const record of records) {
        const target = record.type === "characterData" ? record.target.parentElement : record.target as Element;
        if (!target) continue;
        if ((record.attributeName && IMAGE_LAYOUT_ATTRIBUTES.includes(record.attributeName))
          || target.matches("img, .internal-embed, .image-embed, .image-wrapper") || target.closest(".lightbox")
          || (record.attributeName === "class" && (noteScopeChanged(target, record.oldValue) || dataviewScopeChanged(target, record.oldValue)))
          || (record.type !== "attributes" && target.matches("p, li, td, th, .table-cell-wrapper"))) collect(target);
        for (const node of record.addedNodes) collect(node);
      }
      for (const img of images) {
        if (!img.isConnected) continue;
        if (!themeChanged) this.update(img);
        if (img.closest(".lightbox")) this.scheduleLightboxUpdate(doc, img);
      }
    });
    observer.observe(doc.body, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeOldValue: true, attributeFilter: ["src", "class", ...IMAGE_LAYOUT_ATTRIBUTES],
    });
    this.observers.set(doc, observer);
    doc.addEventListener("load", this.onLoad, true);
    this.refresh(doc);
  }

  private cancelMeasure(doc?: Document): void {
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

  private cancelLightboxFrames(doc?: Document): void {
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

  detachDocument(doc: Document): void {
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
    for (const img of doc.querySelectorAll<HTMLImageElement>(`img[${ATTRIBUTE}]`)) {
      img.removeAttribute(ATTRIBUTE);
      img.removeAttribute(INLINE_ATTRIBUTE);
      img.style.removeProperty(COLOR);
    }
    for (const img of doc.querySelectorAll(`img[${INLINE_ATTRIBUTE}]`)) img.removeAttribute(INLINE_ATTRIBUTE);
  }

  stop(): void {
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
}
