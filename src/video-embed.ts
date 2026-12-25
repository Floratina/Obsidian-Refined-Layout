import { DATAVIEW_BLOCK_SELECTOR } from "./dataview";
import { EDIT_VIEW, NOTE_EMBED, READ_VIEW } from "./note-scope";

const VIDEO_EMBED_ATTRIBUTE = "data-rl-video-embed";
const VIDEO_ASPECT_RATIO_PROPERTY = "--rl-video-aspect-ratio";
const NOTE_VIEWS = `${EDIT_VIEW}, ${READ_VIEW}`;
const EXCLUDED = `.canvas-wrapper, .canvas-node, .canvas-embed, ${NOTE_EMBED}, .pdf-embed, .mermaid, ${DATAVIEW_BLOCK_SELECTOR}, .cm-table-widget, table`;
const KIND = "data-rl-embed-kind";
const SIZED = "data-rl-embed-sized";
const AUDIO = "data-rl-audio-embed";
const WRAPPER = "data-rl-embed-wrapper";
const AUTHOR_MAX = "--rl-embed-author-max-width";
const AUTHOR_CAP = "data-rl-embed-author-cap";
const ORIGINAL = "--rl-embed-original-width";

export type EmbedKind = "video" | "responsive-audio" | "fixed-audio" | "generic";
type KnownKind = Exclude<EmbedKind, "generic">;

const NUMERIC_DIMENSION = /^\d+(?:\.\d+)?(?:px)?$/i;
const DIRECT_VIDEO_EXTENSION = /\.(?:mp4|webm|mov|m4v|ogv)$/;
const GOOGLE_DRIVE_PREVIEW = /^\/file\/d\/[^/]+\/preview(?:\/|$)/;
const MIN_ASPECT_RATIO = 0.25;
const MAX_ASPECT_RATIO = 4;

function hostIs(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

function parseSource(rawSrc: string): URL | null {
  const trimmed = rawSrc.trim();
  if (!/^(?:https?:)?\/\/[^/\s\\]/i.test(trimmed)) return null;
  try {
    return new URL(trimmed, "https://example.invalid");
  } catch {
    return null;
  }
}

export function isVideoIframeSrc(rawSrc: string): boolean {
  return classifyKnownIframeSrc(rawSrc) === "video";
}

function isVideoUrl(url: URL): boolean {
  const host = url.hostname;
  const path = url.pathname.toLowerCase();

  if (DIRECT_VIDEO_EXTENSION.test(path)) {
    return true;
  }

  if (hostIs(host, "obsidian.md")) {
    return path === "/youtube"
      || path.startsWith("/youtube/")
      || path === "/vimeo"
      || path.startsWith("/vimeo/")
      || path === "/video"
      || path.startsWith("/video/");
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

  if (
    host === "embed.ted.com"
    || host === "fast.wistia.net"
    || host === "fast.wistia.com"
    || host === "play.vidyard.com"
    || host === "iframe.mediadelivery.net"
    || host === "iframe.videodelivery.net"
    || hostIs(host, "cloudflarestream.com")
  ) {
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

  // Self-hosted PeerTube instances use a standardized embed path across domains.
  if (path.startsWith("/videos/embed/")) {
    return true;
  }

  return false;
}

function audioKind(url: URL): "responsive-audio" | "fixed-audio" | null {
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
      return /^\/outchain\/player\/?$/.test(path) && /^[1-9]\d*$/.test(params.get("id") ?? "")
        && /^\d+$/.test(params.get("type") ?? "") ? "fixed-audio" : null;
    case "i.y.qq.com":
      return /^\/n2\/m\/outchain\/player\/(?:[^/]+\/)*[^/]+\/?$/.test(path)
        && ["songid", "mid", "id"].some((key) => /^[A-Za-z0-9]+$/.test(params.get(key) ?? "")) ? "fixed-audio" : null;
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
      return /^\/player-v2\/[\w-]+\/?$/.test(path)
        || (path === "/player-v2/" && ["i", "id", "episode", "podcast"].some((key) => /^[\w-]+$/.test(params.get(key) ?? ""))) ? responsive : null;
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

function classifyUrl(url: URL): KnownKind | null {
  return audioKind(url) ?? (isVideoUrl(url) ? "video" : null);
}

export function classifyKnownIframeSrc(rawSrc: string): KnownKind | null {
  const url = parseSource(rawSrc);
  return url && classifyUrl(url);
}

type WidthSource = Pick<HTMLElement, "getAttribute" | "style">;

type FrameInput = WidthSource & Partial<Pick<HTMLElement, "tagName" | "classList" | "children">>;

// Obsidian keeps the author's dimensions on the host, but the URL on its guest.
function frameSource<T extends FrameInput>(host: T): T | HTMLElement | null {
  if (host.tagName === "WEBVIEW") return null;
  if (host.tagName === "IFRAME" || !host.classList?.contains("webview-frame")) return host;
  let guest: HTMLElement | null = null;
  for (const child of host.children ?? []) {
    if (child.tagName !== "WEBVIEW") continue;
    if (guest) return null;
    guest = child as HTMLElement;
  }
  return guest;
}

function frameDimension(host: Partial<Pick<HTMLElement, "style">>, key: "width" | "height"): string | null {
  return host.style?.getPropertyValue?.(`--frame-${key}`)?.trim() || null;
}

function positiveLength(raw: string | null, pattern: RegExp): string | null {
  const value = raw?.trim().toLowerCase();
  if (!value || !pattern.test(value)) return null;
  const number = Number.parseFloat(value);
  if (!Number.isFinite(number) || number <= 0) return null;
  return `${number}${value.match(/[a-z%]+$/)?.[0] ?? "px"}`;
}

export function readIframeAuthorMaxWidth(iframe: Pick<HTMLElement, "style">): string | null {
  return positiveLength(iframe.style.maxWidth, /^(?:\d*\.)?\d+(?:px|%|em|rem|ch|vw|vh|vmin|vmax)$/);
}

export function hasCustomAuthorCap(iframe: Pick<HTMLElement, "style">, parsed = readIframeAuthorMaxWidth(iframe)): boolean {
  const raw = iframe.style.maxWidth.trim();
  return parsed === null && raw !== "" && raw.toLowerCase() !== "none";
}

export function readIframeOriginalWidth(iframe: WidthSource): string | null {
  return positiveLength(iframe.style.width, /^(?:\d*\.)?\d+px$/)
    ?? positiveLength(iframe.getAttribute("width"), NUMERIC_DIMENSION)
    ?? positiveLength(frameDimension(iframe, "width"), NUMERIC_DIMENSION);
}

export function resolveBandcampKind(iframe: WidthSource): "responsive-audio" | "fixed-audio" {
  const width = iframe.style.width || iframe.getAttribute("width") || frameDimension(iframe, "width");
  return positiveLength(width, /^(?:\d*\.)?\d+%$/) ? "responsive-audio" : "fixed-audio";
}

export function readIframeAspectRatio(iframe: Pick<Element, "getAttribute">): string | null {
  let rawWidth = iframe.getAttribute("width")?.trim();
  let rawHeight = iframe.getAttribute("height")?.trim();
  if (!rawWidth || !rawHeight) {
    // Keep both dimensions from the same source when attributes are incomplete.
    const host: Pick<Element, "getAttribute"> & Partial<Pick<HTMLElement, "style">> = iframe;
    rawWidth = frameDimension(host, "width") ?? undefined;
    rawHeight = frameDimension(host, "height") ?? undefined;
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

const FRAME_HOST = "iframe, .webview-frame:not(webview)";
const FRAME_TARGETS = `${FRAME_HOST}, [${VIDEO_EMBED_ATTRIBUTE}], [${KIND}]`;
const LOCAL_VIDEO = "video, .video-embed";
const TARGETS = `${FRAME_TARGETS}, ${LOCAL_VIDEO}, audio, .audio-embed, [${AUDIO}], [${WRAPPER}]`;
const BLOCKS = ".cm-line, .cm-html-embed, .el-p, .el-iframe, .el-audio, .el-div, .audio-embed, .video-embed, .callout-content > p, blockquote, blockquote > p";
const QUOTE_LINE = ".cm-content > .cm-line.HyperMD-quote:not(.HyperMD-list-line, .HyperMD-header, .HyperMD-codeblock)";
const READ_QUOTE = ".markdown-preview-section > .el-blockquote blockquote";
const QUOTE_BLOCK = "p, div, blockquote, h1, h2, h3, h4, h5, h6, ol, ul, pre, hr, table, iframe, video, audio, .video-embed, .audio-embed, .webview-frame";
const QUOTE_WRAPPER = ":is(blockquote, .cm-line.HyperMD-quote, .cm-line.HyperMD-quote > .cm-html-embed) > div:not(.webview-frame, .cm-html-embed, .audio-embed, .video-embed)";
const MULTI_BLOCK = ".cm-content, .callout-content";
const EDIT_LINE = ".cm-content > .cm-line:not(.HyperMD-header, .HyperMD-list-line, .HyperMD-quote, .HyperMD-codeblock)";
const INLINE_HTML = `${EDIT_LINE} > .cm-html-embed`;
const EXCLUDED_CLASSES = new Set(EXCLUDED.split(", ").filter(selector => selector.includes(".")).map(selector => selector.slice(selector.indexOf(".") + 1)));
const HIDDEN = '[hidden], [aria-hidden="true"]';

const MEDIA_WRAPPER = ".cm-html-embed > div:not(.webview-frame), .el-div > div:not(.webview-frame)";
const BLOCK_HTML = ".cm-content > div.cm-html-embed.cm-embed-block";
const ACTION_CLASS = /(?:^|\s)(?:embed-actions|embed-action|edit-block-button|clickable-icon)(?:\s|$)/;

function ignorableNode(node: Node): boolean {
  return node.nodeType === Node.COMMENT_NODE || (node.nodeType === Node.TEXT_NODE && !node.textContent?.trim());
}

function isIconOnlyControl(button: Element): boolean {
  if (button.matches("iframe, webview, .webview-frame, audio, video, img, p")) return false;
  for (const node of button.childNodes) {
    if (ignorableNode(node)) continue;
    if (node.nodeType !== Node.ELEMENT_NODE || (node as Element).tagName.toLowerCase() !== "svg") return false;
  }
  return true;
}

// Only the editor's block host may have action siblings alongside the content.
function isBlockEmbedChrome(parent: Element, el: Element): boolean {
  if (!parent.matches(BLOCK_HTML) || !parent.closest(EDIT_VIEW)) return false;
  if (!el.matches("div.embed-actions")) return el.matches(".edit-block-button") && isIconOnlyControl(el);
  for (const node of el.childNodes) {
    if (ignorableNode(node)) continue;
    if (node.nodeType !== Node.ELEMENT_NODE) return false;
    const button = node as Element;
    if (!button.matches(".embed-action, .edit-block-button, .clickable-icon") || !isIconOnlyControl(button)) return false;
  }
  return true;
}

function onlyContent(parent: Element, child: Element, allowBuffers = true): boolean {
  let prefix = parent.matches(QUOTE_LINE);
  for (const node of parent.childNodes) {
    if (node === child) {
      prefix = false;
      continue;
    }
    if (ignorableNode(node)) continue;
    if (node.nodeType !== Node.ELEMENT_NODE) return false;
    const sibling = node as Element;
    if (allowBuffers && sibling.matches('img.cm-widgetBuffer[aria-hidden="true"]')) continue;
    if (prefix && sibling.matches("span.cm-formatting-quote") && /^[>\s]+$/.test(sibling.textContent ?? "")
      && !sibling.querySelector("img, iframe, webview, video, audio, .webview-frame")) continue;
    if (isBlockEmbedChrome(parent, sibling)) continue;
    return false;
  }
  return true;
}

function plainWrapper(element: HTMLElement): boolean {
  for (let i = 0; i < element.style.length; i++) {
    if (/^(?:width|height|padding|border|background|position|display)(?:-|$)/.test(element.style.item(i))) return false;
  }
  const style = getComputedStyle(element);
  return style.display === "block" && style.position === "static";
}

const ZERO_SIZE = /^(?:0+(?:\.0+)?|\.0+)(?:[a-z]+|%)?$/i;

function explicitlyHidden(element: HTMLElement): boolean {
  if (element.matches(HIDDEN) || element.style.display === "none" || element.style.visibility === "hidden") return true;
  for (const key of ["width", "height"] as const) {
    if (ZERO_SIZE.test(element.style[key]) || ZERO_SIZE.test(element.getAttribute(key)?.trim() ?? "")) return true;
  }
  return false;
}

function visiblePlayer(element: HTMLElement): boolean {
  if (explicitlyHidden(element) || ZERO_SIZE.test(frameDimension(element, "width") ?? "")
    || ZERO_SIZE.test(frameDimension(element, "height") ?? "")) return false;
  const collapsed = element.closest(".callout.is-collapsed");
  const hidden = element.parentElement?.closest(HIDDEN);
  if (hidden && !(collapsed && collapsed.contains(hidden))) return false;
  const style = getComputedStyle(element);
  if (style.position === "absolute" || style.position === "fixed" || style.cssFloat !== "none") return false;
  return !!collapsed || (style.display !== "none" && style.visibility !== "hidden");
}

function ordinaryLayout(element: Element): boolean {
  return !/^(?:inline-)?(?:flex|grid)$/.test(getComputedStyle(element).display);
}

// Only the editor line itself may contain caret buffers alongside the embed.
function independentInlineHtml(html: HTMLElement, child: HTMLElement): boolean {
  const line = html.parentElement;
  return !!line && html.matches(INLINE_HTML) && onlyContent(html, child, false)
    && onlyContent(line, html) && ordinaryLayout(line) && ordinaryLayout(html);
}

function mediaWrapper(wrapper: HTMLElement, frame: HTMLElement, edit: boolean): boolean {
  const html = wrapper.parentElement;
  if (!html || !wrapper.matches("div") || wrapper.classList.contains("webview-frame") || !onlyContent(wrapper, frame, false)) return false;
  const standalone = html.matches(edit ? ".cm-content > .cm-html-embed" : ".markdown-preview-section > .el-div");
  return (standalone ? onlyContent(html, wrapper, false) : edit && independentInlineHtml(html, wrapper))
    && plainWrapper(wrapper);
}

// Obsidian renders separate HTML blocks as siblings directly under blockquote.
// Inside a paragraph or wrapper, adjacent players still share one inline slot.
function quoteSlot(element: HTMLElement, edit: boolean): boolean {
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
    if (sibling.nodeType !== Node.ELEMENT_NODE || !(sibling as Element).matches(QUOTE_BLOCK)) return false;
  }
  return true;
}

// A CM line can have caret buffers on either side of the only visible widget.
function supportedSlot(element: HTMLElement, kind: EmbedKind, isFrame: boolean): boolean {
  const parent = element.parentElement;
  if (!parent) return false;
  const edit = element.closest(NOTE_VIEWS)?.matches(EDIT_VIEW) === true;
  if (element.closest("li, .HyperMD-list-line")) return false;
  if (element.closest("blockquote, .cm-line.HyperMD-quote")) return quoteSlot(element, edit) && visiblePlayer(element);
  const outer = parent.parentElement;
  if (parent.matches(MEDIA_WRAPPER)) {
    if (kind === "generic" || (!isFrame && !element.matches("audio[controls]"))) return false;
    if (!mediaWrapper(parent, element, edit)) return false;
  } else if (edit && parent.matches(".cm-line > .cm-html-embed")) {
    return independentInlineHtml(parent, element) && visiblePlayer(element);
  } else if (edit && parent.matches("p") && outer?.matches(".cm-line > .cm-html-embed")) {
    if (!onlyContent(parent, element, false) || !independentInlineHtml(outer, parent)) return false;
  } else {
    const slot = edit
      ? `.cm-content, ${EDIT_LINE}, .cm-content > .cm-html-embed, .cm-content > .cm-html-embed > p`
      : isFrame ? ".markdown-preview-section > .el-p > p, .markdown-preview-section > .el-iframe"
        : ".markdown-preview-section > .el-p > p, .markdown-preview-section > .el-audio";
    if (!parent.matches(slot) && !parent.matches(".callout-content, .callout-content > p")
      && !(kind === "video" && !edit && parent.matches(".markdown-preview-section > .el-div"))) return false;
    if (parent.matches(MULTI_BLOCK)) {
      for (const node of parent.childNodes) {
        if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) return false;
      }
    } else if (!onlyContent(parent, element)
      || (parent.matches("p") && outer?.matches(".cm-html-embed, .el-p") && !onlyContent(outer, parent))) return false;
  }
  return visiblePlayer(element) && ordinaryLayout(parent);
}

function classifyFrame(host: WidthSource, source: Pick<Element, "getAttribute">): EmbedKind | null {
  // srcdoc replaces the remote document even when the iframe also has a valid src.
  if (source === host && source.getAttribute("srcdoc") !== null) return null;
  const url = parseSource(source.getAttribute("src") ?? "");
  if (!url) return null;
  const kind = classifyUrl(url) ?? "generic";
  if (kind === "fixed-audio" && (url.hostname === "bandcamp.com" || url.hostname === "www.bandcamp.com")) {
    return resolveBandcampKind(host);
  }
  return kind;
}

export function classifyIframeSource(iframe: WidthSource): EmbedKind | null {
  const source = frameSource(iframe);
  return source && classifyFrame(iframe, source);
}

function frameKind(host: HTMLElement): EmbedKind | null {
  const source = frameSource(host);
  if (!source) return null;
  const kind = classifyFrame(host, source);
  if (!kind) return null;
  if (source !== host) {
    // The guest may be absolutely positioned to fill the host.
    if (explicitlyHidden(source)) return null;
    if (!host.closest(".callout.is-collapsed")) {
      const style = getComputedStyle(source);
      if (style.display === "none" || style.visibility === "hidden") return null;
    }
  }
  return supportedSlot(host, kind, true) ? kind : null;
}

function quoteVideo(element: HTMLElement): boolean {
  if (!element.closest("blockquote, .cm-line.HyperMD-quote")) return false;
  const wrapped = element.matches(".video-embed");
  if (!wrapped && element.closest(".video-embed")) return false;
  const player = wrapped ? element.querySelector<HTMLVideoElement>("video") : element;
  return !!player && supportedSlot(element, "video", false) && (!wrapped || visiblePlayer(player));
}

function nativePlayer(element: HTMLElement): boolean {
  const wrapped = element.matches(".audio-embed");
  if (!wrapped && element.closest(".audio-embed")) return false;
  const player = wrapped ? element.querySelector<HTMLAudioElement>("audio[controls]") : element;
  return !!player?.matches("audio[controls]") && supportedSlot(element, "responsive-audio", false)
    && (!wrapped || visiblePlayer(player));
}

function attribute(element: Element, name: string, value: string | null): boolean {
  if (element.getAttribute(name) === value) return false;
  if (value === null) element.removeAttribute(name);
  else element.setAttribute(name, value);
  return true;
}

function property(element: HTMLElement, name: string, value: string | null): boolean {
  if (element.style.getPropertyValue(name) === (value ?? "")) return false;
  if (value === null) element.style.removeProperty(name);
  else element.style.setProperty(name, value);
  return true;
}

function markFrame(element: HTMLElement, kind: EmbedKind | null): boolean {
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

export class VideoEmbedClassifier {
  private readonly observers = new Map<Document, MutationObserver>();
  private readonly measureFrames = new Map<Document, { win: Window; id: number }>();

  constructor(private readonly requestMeasure?: () => void) {}

  start(): void {
    this.attachDocument(document);
  }

  attachDocument(doc: Document): void {
    if (this.observers.has(doc)) return;
    const observer = new MutationObserver((records) => {
      const targets = new Set<HTMLElement>();
      const blocks = new Set<Element>();
      const collect = (node: Node): void => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const element = node as HTMLElement;
        if (element.matches(TARGETS)) targets.add(element);
        for (const child of element.querySelectorAll<HTMLElement>(TARGETS)) targets.add(child);
      };
      for (const record of records) {
        const target = record.type === "characterData" ? record.target.parentElement : record.target as HTMLElement;
        if (!target) continue;
        // A direct external embed has no enclosing HTML block to rescan.
        if (target.tagName === "WEBVIEW" && target.parentElement?.classList.contains("webview-frame")) {
          targets.add(target.parentElement);
        }
        if (record.type === "childList" && target.classList.contains("webview-frame")) targets.add(target);
        if (record.attributeName === "class") {
          if (!target.closest(NOTE_VIEWS)) {
            if (record.oldValue?.split(/\s+/).some(name => name === "markdown-source-view" || name === "mod-cm6"
              || name === "markdown-rendered" || name === "markdown-preview-view")) blocks.add(target);
            continue;
          }
          const quote = target.closest("blockquote, .cm-line.HyperMD-quote");
          if (quote) blocks.add(quote);
          const host = target.parentElement?.closest(".cm-html-embed");
          if (host && (target.matches(".cm-html-embed > div") || ACTION_CLASS.test(target.classList.value)
            || ACTION_CLASS.test(record.oldValue ?? ""))) blocks.add(host);
          if (target.matches(TARGETS) || target.matches(".el-div > div")) {
            blocks.add(target.closest(".audio-embed") ?? target);
          } else if ((target.matches(`${EXCLUDED}, ${NOTE_VIEWS}, .cm-line, .callout, .cm-callout, .callout-content, .el-blockquote, .markdown-preview-section, .cm-content, .cm-line > .cm-html-embed, .cm-html-embed > p, ${BLOCK_HTML}`)
            || record.oldValue?.split(/\s+/).some(name => EXCLUDED_CLASSES.has(name) || name === "cm-html-embed" || name === "cm-line"
              || name === "callout" || name === "cm-callout" || name === "el-blockquote" || name === "cm-content" || name === "markdown-preview-section"
              || (name === "cm-embed-block" && target.matches(".cm-content > .cm-html-embed"))))
            && target.querySelector(TARGETS)) {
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
            if (node.nodeType === Node.ELEMENT_NODE) blocks.add(node as Element);
          }
          for (const node of record.removedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) blocks.add(node as Element);
          }
        }
        if (target.matches(MULTI_BLOCK)) {
          for (const child of target.querySelectorAll<HTMLElement>(`:scope > :is(${FRAME_HOST}, audio, .audio-embed)`)) targets.add(child);
        } else {
          const block = target.closest(BLOCKS);
          if (block && (record.type !== "characterData" || block.querySelector(TARGETS))) blocks.add(block);
        }
      }
      for (const block of blocks) collect(block);
      if (targets.size) this.update(doc, targets);
    });
    observer.observe(doc.body, {
      childList: true, subtree: true, characterData: true, attributes: true, attributeOldValue: true,
      attributeFilter: ["src", "srcdoc", "width", "height", "hidden", "aria-hidden", "controls", "style", "class"],
    });
    this.observers.set(doc, observer);
    this.refresh(doc);
  }

  refresh(doc?: Document): void {
    if (!doc) {
      for (const attached of this.observers.keys()) this.refresh(attached);
      return;
    }
    if (this.observers.has(doc)) this.update(doc, doc.querySelectorAll<HTMLElement>(TARGETS));
  }

  private update(doc: Document, targets: Iterable<HTMLElement>): void {
    let measure = false;
    const wrappers = new Set<HTMLElement>();
    for (const element of targets) {
      if (element.hasAttribute(WRAPPER)) wrappers.add(element);
      const view = element.isConnected && element.closest(NOTE_VIEWS);
      const eligible = view && !element.closest(EXCLUDED);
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
      if (parent?.matches(QUOTE_WRAPPER) || ((frame || element.tagName === "AUDIO") && parent?.matches(MEDIA_WRAPPER))) wrappers.add(parent);
      if (changed && view && view.matches(EDIT_VIEW)) measure = true;
    }
    for (const wrapper of wrappers) {
      const mediaNode = wrapper.querySelector<HTMLElement>(`:scope > :is([${VIDEO_EMBED_ATTRIBUTE}], [${KIND}], [${AUDIO}])`);
      let value: string | null = null;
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

  stop(): void {
    for (const doc of this.observers.keys()) this.detachDocument(doc);
    this.cancelMeasure();
  }

  detachDocument(doc: Document): void {
    this.cancelMeasure(doc);
    const observer = this.observers.get(doc);
    if (!observer) return;
    observer.disconnect();
    this.observers.delete(doc);
    for (const element of doc.querySelectorAll<HTMLElement>(TARGETS)) {
      if (element.matches(LOCAL_VIDEO)) element.removeAttribute(VIDEO_EMBED_ATTRIBUTE);
      else if (element.matches(FRAME_TARGETS)) markFrame(element, null);
      attribute(element, AUDIO, null);
      attribute(element, WRAPPER, null);
    }
  }
}
