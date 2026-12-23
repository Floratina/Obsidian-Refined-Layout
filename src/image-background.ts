import type { App, MarkdownView, TFile } from "obsidian";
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
  theme: ImageTheme;
  override: ImageBackgroundOverride | null;
  hashHint: ImageHashHint | null;
  analysisStatus: ImageAnalysisStatus;
  analysis: ImagePixelAnalysis | null;
  effective: EffectiveImageBackground;
}

export function analyzeRgbaPixels(data: Uint8ClampedArray, width: number, height: number): ImagePixelAnalysis {
  const count = width * height;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 || data.length < count * 4) {
    return {
      transparentRatio: 0, isTransparent: false, darkRatio: 0, veryDarkRatio: 0, lightRatio: 0,
      veryLightRatio: 0, needsDarkBackdrop: false, needsLightBackdrop: false,
    };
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

export function isImageHashHintActive(hint: ImageHashHint | null, theme: ImageTheme): boolean {
  return hint !== null && (hint !== "invert-dark" || theme === "dark");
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
  moduleEnabled: boolean;
  settings: ImageBackgroundSettings;
  override: ImageBackgroundOverride | null;
  hashHint: ImageHashHint | null;
  analysisStatus: ImageAnalysisStatus;
  analysis?: ImagePixelAnalysis | null;
  rawSrc?: string;
}

const NONE: EffectiveImageBackground = Object.freeze({ state: "none", color: null });

export function resolveEffectiveImageBackground(params: BackgroundParams): EffectiveImageBackground {
  const { theme, moduleEnabled, settings, override, hashHint, analysisStatus, analysis } = params;
  if (!moduleEnabled) return NONE;
  if (override) return override.preset === "off" ? NONE : { state: "override", color: resolveSlotColor(override) };
  if (isImageHashHintActive(hashHint, theme)) {
    return hashHint === "neutral-light-gray" ? { state: "override", color: NEUTRAL_LIGHT_GRAY_HEX } : NONE;
  }
  const slot = settings[theme];
  if (!settings.enabled || slot.preset === "off") return NONE;
  if (analysisStatus === "cors-blocked") {
    if (settings.corsFallback.preset === "off" || isOpaqueOnlyImageUrl(params.rawSrc ?? "")) return NONE;
    return { state: "cors", color: resolveSlotColor(settings.corsFallback) };
  }
  if (analysisStatus === "analyzed" && analysis && (theme === "dark" ? analysis.needsDarkBackdrop : analysis.needsLightBackdrop)) {
    return { state: "detected", color: resolveSlotColor(slot) };
  }
  return NONE;
}

const EDIT_VIEW = ".markdown-source-view.mod-cm6";
const CONTENT = `${EDIT_VIEW} .cm-content, .markdown-preview-view.markdown-rendered .markdown-preview-section`;
const EXCLUDED = ".canvas-wrapper, .canvas-node, .canvas-embed, .mermaid, .block-language-dataviewjs, .block-language-dataview, .pdf-embed, .callout-icon, .metadata-container, .view-header, .embedded-backlinks";
const ATTRIBUTE = "data-rl-img-bg";
const COLOR = "--rl-img-bg-color";
type Measurement = Pick<ImageInspectionInfo, "analysisStatus" | "analysis">;
type ImageRecord = { identity: ImageIdentity; hashHint: ImageHashHint | null };

function vaultIdentity(file: TFile, rawLinkOrSrc: string): ImageIdentity {
  return { key: `vault:${file.path}`, label: file.name, rawLinkOrSrc };
}

function themeOf(doc: Document): ImageTheme {
  return doc.body.classList.contains("theme-dark") ? "dark" : "light";
}

export class ImageBackgroundController {
  private readonly observers = new Map<Document, MutationObserver>();
  private readonly cache = new Map<string, Measurement>();
  private readonly measureFrames = new Map<Document, { win: Window; id: number }>();

  constructor(
    private readonly app: App,
    private readonly getSettings: () => RefinedLayoutSettings,
    private readonly requestMeasure?: () => void,
  ) {}

  isEligibleNoteImage(element: Element | null): element is HTMLImageElement {
    return element?.tagName === "IMG" && !!element.getAttribute("src")?.trim()
      && !element.matches("img.cm-widgetBuffer, img.emoji") && !!element.closest(CONTENT)
      && !element.closest(`${EXCLUDED}, .lightbox, .rl-image-bg-modal`);
  }

  isEligibleLightboxImage(element: Element | null): element is HTMLImageElement {
    return element?.tagName === "IMG" && !!element.getAttribute("src")?.trim()
      && !!element.closest(".lightbox .media-wrapper") && !element.closest(".rl-image-bg-modal, .clickable-icon");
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
    const embedHint = lightbox ? null : parseImageHashHint(img.closest(".internal-embed")?.getAttribute("src"));
    const hashHint = embedHint ?? parseImageHashHint(img.getAttribute("src")) ?? parseImageHashHint(img.src)
      ?? parseImageHashHint(src);
    if (!lightbox) {
      const identity = this.resolveNoteIdentity(img);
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
    const identity = this.resolveSourceIdentity(src);
    return identity ? { identity, hashHint } : null;
  }

  private resolveNoteIdentity(img: HTMLImageElement): ImageIdentity | null {
    const link = img.closest(".internal-embed[src]")?.getAttribute("src");
    if (link) {
      const path = link.split("#", 1)[0];
      if (!path) return null;
      const file = this.app.metadataCache.getFirstLinkpathDest(path, this.sourcePath(img));
      return file ? vaultIdentity(file, link) : { key: `vault-link:${path}`, label: path.split("/").pop() || path, rawLinkOrSrc: link };
    }
    return this.resolveSourceIdentity(img.src);
  }

  private resolveSourceIdentity(src: string): ImageIdentity | null {
    if (!src) return null;
    const key = normalizeExternalImageUrl(src);
    if (key) {
      const url = new URL(src);
      return { key, label: url.pathname.split("/").pop() || url.hostname, rawLinkOrSrc: src };
    }
    if (/^data:/i.test(src)) return { key: hashDataUri(src), label: "data-image", rawLinkOrSrc: src };
    const path = matchVaultPathFromResourceUrl(src, this.app.vault.adapter.getResourcePath(""));
    const file = path && this.app.vault.getFileByPath(path);
    if (file) return vaultIdentity(file, src);
    const local = withoutSuffix(src);
    return { key: `local:${local}`, label: local.split("/").pop() || local, rawLinkOrSrc: src };
  }

  private analyze(img: HTMLImageElement): Measurement {
    const { naturalWidth, naturalHeight } = img;
    if (!img.complete || naturalWidth <= 0 || naturalHeight <= 0) return { analysisStatus: "pending", analysis: null };
    const key = `${img.currentSrc || img.src}|${naturalWidth}x${naturalHeight}`;
    const cached = this.cache.get(key);
    if (cached) return cached;
    let result: Measurement;
    try {
      const canvas = img.ownerDocument.defaultView?.createEl?.("canvas") ?? createEl("canvas");
      const scale = Math.min(1, 96 / Math.max(naturalWidth, naturalHeight));
      const w = canvas.width = Math.max(1, Math.round(naturalWidth * scale));
      const h = canvas.height = Math.max(1, Math.round(naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas 2D unavailable");
      ctx.drawImage(img, 0, 0, w, h);
      result = { analysisStatus: "analyzed", analysis: analyzeRgbaPixels(ctx.getImageData(0, 0, w, h).data, w, h) };
    } catch {
      result = { analysisStatus: "cors-blocked", analysis: null };
    }
    if (this.cache.size >= 500) this.cache.delete(this.cache.keys().next().value!);
    this.cache.set(key, result);
    return result;
  }

  private imageContext(img: HTMLImageElement) {
    if (!this.isManagedImage(img)) return null;
    const lightbox = !!img.closest(".lightbox");
    const record = this.resolveRecord(img, lightbox);
    if (!record) return null;
    const { identity, hashHint } = record;
    const settings = this.getSettings();
    const mode = lightbox ? this.lightboxMode(img.ownerDocument, settings) : img.closest(EDIT_VIEW) ? "edit" : "read";
    const theme = themeOf(img.ownerDocument);
    const override = settings.imageBackgroundOverrides[identity.key] ?? null;
    return {
      mode, identity, theme, moduleEnabled: settings[mode].modules.images, settings: settings[mode].imageBackground,
      override, hashHint, rawSrc: identity.rawLinkOrSrc,
    };
  }

  inspectImage(img: HTMLImageElement): ImageInspectionInfo | null {
    const context = this.imageContext(img);
    if (!context) return null;
    const { identity, mode, theme, override, hashHint } = context;
    const measurement = this.analyze(img);
    const effective = resolveEffectiveImageBackground({ ...context, ...measurement });
    return {
      key: identity.key, label: identity.label, previewSrc: img.currentSrc || img.src,
      mode, theme, override, hashHint, ...measurement, effective,
    };
  }

  private update(img: HTMLImageElement): void {
    const context = this.imageContext(img);
    let effective = NONE;
    if (context?.moduleEnabled) {
      const { override, hashHint, settings, theme } = context;
      const detect = !override && settings.enabled && settings[theme].preset !== "off" && !isImageHashHintActive(hashHint, theme);
      effective = resolveEffectiveImageBackground(detect
        ? { ...context, ...this.analyze(img) }
        : { ...context, analysisStatus: "pending" });
    }
    const state = effective.state === "none" || !effective.color ? null : effective.state;
    if (img.getAttribute(ATTRIBUTE) === state && img.style.getPropertyValue(COLOR) === (effective.color ?? "")) return;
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
    if (this.isManagedImage(target)) this.update(target);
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

  attachDocument(doc: Document): void {
    if (this.observers.has(doc)) return;
    let theme = themeOf(doc);
    const observer = new MutationObserver(records => {
      if (theme !== themeOf(doc)) {
        theme = themeOf(doc);
        this.refresh(doc);
        return;
      }
      const images = new Set<HTMLImageElement>();
      const collect = (node: Node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const element = node as Element;
        if (element.tagName === "IMG") images.add(element as HTMLImageElement);
        else for (const img of element.querySelectorAll("img")) images.add(img);
      };
      for (const record of records) {
        const target = record.target as Element;
        if (target.matches("img, .internal-embed, .lightbox, .lightbox .media-wrapper")) collect(target);
        for (const node of record.addedNodes) collect(node);
      }
      for (const img of images) if (img.isConnected) this.update(img);
    });
    observer.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "class"] });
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

  detachDocument(doc: Document): void {
    this.cancelMeasure(doc);
    this.observers.get(doc)?.disconnect();
    this.observers.delete(doc);
    doc.removeEventListener("load", this.onLoad, true);
    for (const img of doc.querySelectorAll<HTMLImageElement>(`img[${ATTRIBUTE}]`)) {
      img.removeAttribute(ATTRIBUTE);
      img.style.removeProperty(COLOR);
    }
  }

  stop(): void {
    for (const doc of this.observers.keys()) this.detachDocument(doc);
    this.cancelMeasure();
    this.cache.clear();
  }
}
