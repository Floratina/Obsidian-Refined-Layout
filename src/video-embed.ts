const VIDEO_EMBED_ATTRIBUTE = "data-rl-video-embed";
const VIDEO_ASPECT_RATIO_PROPERTY = "--rl-video-aspect-ratio";
const NOTE_VIEWS = ".markdown-source-view.mod-cm6, .markdown-preview-view.markdown-rendered";
const EXCLUDED = ".canvas-wrapper, .canvas-node, .mermaid, .block-language-dataviewjs";

const NUMERIC_DIMENSION = /^\d+(?:\.\d+)?(?:px)?$/i;
const DIRECT_VIDEO_EXTENSION = /\.(?:mp4|webm|mov|m4v|ogv)$/;
const GOOGLE_DRIVE_PREVIEW = /^\/file\/d\/[^/]+\/preview(?:\/|$)/;
const MIN_ASPECT_RATIO = 0.25;
const MAX_ASPECT_RATIO = 4;

function hostIs(host: string, domain: string): boolean {
  return host === domain || host.endsWith(`.${domain}`);
}

export function isVideoIframeSrc(rawSrc: string): boolean {
  const trimmed = rawSrc.trim();
  if (!/^(?:https?:)?\/\//i.test(trimmed)) {
    return false;
  }

  let url: URL;
  try {
    url = new URL(trimmed, "https://example.invalid");
  } catch {
    return false;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return false;
  }

  const host = url.hostname.toLowerCase();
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
    return path.startsWith("/embed/") || path.startsWith("/watch") || path.startsWith("/shorts/");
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

export function readIframeAspectRatio(iframe: Pick<Element, "getAttribute">): string | null {
  const rawWidth = iframe.getAttribute("width")?.trim();
  const rawHeight = iframe.getAttribute("height")?.trim();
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

/** Tag video iframes inside note views so CSS can style them without touching non-video embeds. */
export class VideoEmbedClassifier {
  private observer: MutationObserver | null = null;

  start(): void {
    this.observer = new MutationObserver((records) => {
      const iframes = new Set<HTMLIFrameElement>();
      const collect = (node: Node): void => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        const element = node as Element;
        if (element.tagName === "IFRAME") {
          iframes.add(element as HTMLIFrameElement);
        }
        for (const nested of element.querySelectorAll<HTMLIFrameElement>("iframe")) {
          iframes.add(nested);
        }
      };

      for (const record of records) {
        if (record.type === "attributes") {
          collect(record.target);
        } else {
          for (const node of record.addedNodes) {
            collect(node);
          }
        }
      }

      for (const iframe of iframes) {
        if (iframe.isConnected) {
          this.updateIframe(iframe);
        }
      }
    });

    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src", "width", "height"],
    });
    this.refresh();
  }

  refresh(): void {
    if (!this.observer) return;
    for (const iframe of document.querySelectorAll<HTMLIFrameElement>("iframe")) {
      this.updateIframe(iframe);
    }
  }

  stop(): void {
    this.observer?.disconnect();
    this.observer = null;
    for (const iframe of document.querySelectorAll<HTMLIFrameElement>(`iframe[${VIDEO_EMBED_ATTRIBUTE}]`)) {
      iframe.removeAttribute(VIDEO_EMBED_ATTRIBUTE);
      iframe.style.removeProperty(VIDEO_ASPECT_RATIO_PROPERTY);
    }
  }

  private updateIframe(iframe: HTMLIFrameElement): void {
    const eligible = iframe.closest(NOTE_VIEWS) !== null
      && iframe.closest(EXCLUDED) === null
      && isVideoIframeSrc(iframe.getAttribute("src") ?? "");

    if (!eligible) {
      if (iframe.hasAttribute(VIDEO_EMBED_ATTRIBUTE)) {
        iframe.removeAttribute(VIDEO_EMBED_ATTRIBUTE);
      }
      if (iframe.style.getPropertyValue(VIDEO_ASPECT_RATIO_PROPERTY) !== "") {
        iframe.style.removeProperty(VIDEO_ASPECT_RATIO_PROPERTY);
      }
      return;
    }

    if (!iframe.hasAttribute(VIDEO_EMBED_ATTRIBUTE)) {
      iframe.setAttribute(VIDEO_EMBED_ATTRIBUTE, "");
    }

    const ratio = readIframeAspectRatio(iframe);
    if (ratio !== null) {
      if (iframe.style.getPropertyValue(VIDEO_ASPECT_RATIO_PROPERTY) !== ratio) {
        iframe.style.setProperty(VIDEO_ASPECT_RATIO_PROPERTY, ratio);
      }
    } else if (iframe.style.getPropertyValue(VIDEO_ASPECT_RATIO_PROPERTY) !== "") {
      iframe.style.removeProperty(VIDEO_ASPECT_RATIO_PROPERTY);
    }
  }
}
