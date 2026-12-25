import { readFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright-core";
import { checkDataviewLayout } from "../tests/dataview/layout.mjs";
import { checkMarkdownEmbedLayout } from "../tests/markdown-embed/layout.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const runnerCode = `
  import { VideoEmbedClassifier } from "./src/video-embed";
  import { ImageLayoutClassifier } from "./src/image-layout";

  let lineBreakEdit = true;
  let lineBreakRead = true;
  const classifier = new VideoEmbedClassifier();
  classifier.start();
  const imageLayout = new ImageLayoutClassifier(undefined, () => ({
    edit: { embeds: { lineBreakImagesEnabled: lineBreakEdit } },
    read: { embeds: { lineBreakImagesEnabled: lineBreakRead } },
  }));
  imageLayout.start();

  const rect = (id) => document.getElementById(id).getBoundingClientRect();
  const style = (id) => getComputedStyle(document.getElementById(id));
  const expectBorderless = (id) => {
    const width = style(id).borderTopWidth;
    if (width !== "0px") throw new Error(id + " unexpected border: " + width);
  };
  const results = [];
  const check = async (name, fn) => {
    const initialClasses = document.body.className;
    try {
      await fn();
      results.push({ name, pass: true });
    } catch (error) {
      document.body.className = initialClasses;
      results.push({ name, pass: false, error: error instanceof Error ? error.message : String(error) });
    }
  };
  const near = (actual, expected, message, tolerance = 1.5) => {
    if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
      throw new Error(\`\${message}: non-finite comparison (\${actual} vs \${expected})\`);
    }
    if (Math.abs(actual - expected) > tolerance) {
      throw new Error(\`\${message}: expected \${expected}, got \${actual}\`);
    }
  };
  const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

  (async () => {
    await check("Edit local video-embed centered, sized, padded without buffer rows", () => {
      const line = rect("edit-local-line");
      const video = rect("edit-local-video");
      near(video.width, 800 * 0.85, "Local video width");
      near(video.left - line.left, (line.width - video.width) / 2, "Local video centered");
      near(video.top - line.top, 12, "Top padding");
      near(line.bottom - video.bottom, 18, "Bottom padding");
      near(line.height, video.height + 12 + 18, "No extra cm-widgetBuffer rows");
      near(parseFloat(style("edit-local-video").borderRadius), 10, "Border radius");
      expectBorderless("edit-local-video");
    });

    await check("Edit YouTube inline iframe centered, 85% width, 16:9 ratio, no extra buffer rows", () => {
      const el = document.getElementById("edit-yt-iframe");
      if (!el.hasAttribute("data-rl-video-embed")) throw new Error("Missing data-rl-video-embed");
      const line = rect("edit-yt-line");
      const iframe = rect("edit-yt-iframe");
      near(iframe.width, 800 * 0.85, "YouTube width");
      near(iframe.height, iframe.width * 9 / 16, "YouTube 16:9 height");
      near(iframe.left - line.left, (line.width - iframe.width) / 2, "YouTube centered");
      near(iframe.top - line.top, 12, "Top padding");
      near(line.bottom - iframe.bottom, 18, "Bottom padding");
      near(line.height, iframe.height + 12 + 18, "No extra cm-widgetBuffer rows");
    });

    await check("Edit direct Obsidian YouTube proxy iframe centered, 85% width, 16:9 content box, zero vertical margin padding", () => {
      const el = document.getElementById("edit-obsidian-yt-iframe");
      if (!el.hasAttribute("data-rl-video-embed")) throw new Error("Missing data-rl-video-embed on releases.obsidian.md/youtube");
      const content = el.parentElement.getBoundingClientRect();
      const iframe = rect("edit-obsidian-yt-iframe");
      const iframeStyle = style("edit-obsidian-yt-iframe");
      near(iframe.width, 800 * 0.85, "Obsidian YouTube proxy width");
      near(iframe.height, iframe.width * 9 / 16 + 12 + 18, "Obsidian YouTube proxy border box includes 16:9 content + padding");
      near(iframe.left - content.left, (content.width - iframe.width) / 2, "Obsidian YouTube proxy centered");
      near(parseFloat(iframeStyle.marginTop), 0, "Zero top margin prevents CM6 height-map drift");
      near(parseFloat(iframeStyle.marginBottom), 0, "Zero bottom margin prevents CM6 height-map drift");
      near(parseFloat(iframeStyle.paddingTop), 12, "Top padding");
      near(parseFloat(iframeStyle.paddingBottom), 18, "Bottom padding");
    });

    await check("Edit vertical Shorts iframe preserves 315/560 aspect ratio", () => {
      const iframe = rect("edit-shorts-iframe");
      near(iframe.width, 800 * 0.85, "Shorts width");
      near(iframe.height, iframe.width * 560 / 315, "Shorts vertical height", 2);
    });

    await check("Edit Bilibili cm-html-embed iframe tagged, centered, 85% width, 16:9", () => {
      const el = document.getElementById("edit-bili-iframe");
      if (!el.hasAttribute("data-rl-video-embed")) throw new Error("Missing data-rl-video-embed on protocol-relative Bilibili iframe");
      const block = rect("edit-bili-block");
      const iframe = rect("edit-bili-iframe");
      near(iframe.width, 800 * 0.85, "Bilibili width");
      near(iframe.height, iframe.width * 9 / 16, "Bilibili 16:9 height");
      near(iframe.left - block.left, (block.width - iframe.width) / 2, "Bilibili centered");
      near(iframe.top - block.top, 12, "Block top padding");
      near(block.bottom - iframe.bottom, 18, "Block bottom padding");
    });

    await check("Exact Obsidian Live Preview .cm-line > span.cm-html-embed centers Spotify, Apple Music, and generic without buffer rows", () => {
      const spEl = document.getElementById("edit-span-spotify-iframe");
      if (spEl.getAttribute("data-rl-embed-kind") !== "responsive-audio") throw new Error("Missing responsive-audio on span.cm-html-embed Spotify");
      const spLine = rect("edit-span-spotify-line");
      const sp = rect("edit-span-spotify-iframe");
      near(sp.width, 800 * 0.85, "Live Preview span Spotify expanded width");
      near(sp.height, 380, "Live Preview span Spotify keeps 380px height");
      near(sp.left - spLine.left, (spLine.width - sp.width) / 2, "Live Preview span Spotify centered");
      near(sp.top - spLine.top, 12, "Live Preview span Spotify top padding");
      near(spLine.bottom - sp.bottom, 18, "Live Preview span Spotify bottom padding");
      near(spLine.height, 380 + 12 + 18, "No extra cm-widgetBuffer rows for span.cm-html-embed Spotify");

      const amEl = document.getElementById("edit-span-apple-iframe");
      if (amEl.getAttribute("data-rl-embed-kind") !== "responsive-audio") throw new Error("Missing responsive-audio on span.cm-html-embed Apple Music");
      const amLine = rect("edit-span-apple-line");
      const am = rect("edit-span-apple-iframe");
      near(am.width, 660, "Live Preview span Apple Music capped at 660px");
      near(am.height, 150, "Live Preview span Apple Music keeps 150px height");
      near(am.left - amLine.left, (amLine.width - am.width) / 2, "Live Preview span Apple Music centered");
      near(amLine.height, 150 + 12 + 18, "No extra cm-widgetBuffer rows for span.cm-html-embed Apple Music");

      const mixed = document.getElementById("edit-span-mixed-spotify");
      if (mixed.hasAttribute("data-rl-embed-kind")) throw new Error("Mixed text + span.cm-html-embed must not be tagged");

      document.body.classList.add("rl-edit-generic-embeds");
      const genLine = rect("edit-span-generic-line");
      const gen = rect("edit-span-generic-iframe");
      near(gen.width, 500, "Live Preview span generic keeps 500px width");
      near(gen.height, 260, "Live Preview span generic keeps 260px height");
      near(gen.left - genLine.left, (genLine.width - gen.width) / 2, "Live Preview span generic centered");
      near(genLine.height, 260 + 12 + 18, "No extra cm-widgetBuffer rows for span.cm-html-embed generic");
      document.body.classList.remove("rl-edit-generic-embeds");
    });

    await check("Edit Spotify keeps 380px height and inline 12px radius without a forced border", () => {
      const el = document.getElementById("edit-spotify-iframe");
      if (el.hasAttribute("data-rl-video-embed")) throw new Error("Spotify must not get video marker");
      if (el.getAttribute("data-rl-embed-kind") !== "responsive-audio") throw new Error("Expected responsive-audio");
      const line = rect("edit-spotify-line");
      const iframe = rect("edit-spotify-iframe");
      near(iframe.width, 800 * 0.85, "Spotify expanded width");
      near(iframe.height, 380, "Spotify original 380px height preserved");
      near(iframe.left - line.left, (line.width - iframe.width) / 2, "Spotify centered");
      near(iframe.top - line.top, 12, "Audio top padding");
      near(line.bottom - iframe.bottom, 18, "Audio bottom padding");
      near(line.height, 380 + 12 + 18, "No extra cm-widgetBuffer rows");
      near(parseFloat(style("edit-spotify-iframe").borderRadius), 12, "Inline 12px border-radius preserved");
      expectBorderless("edit-spotify-iframe");
    });

    await check("Edit Apple Music respects 660px cap, transparency, optional radius and shrinks on a 600px pane", () => {
      const el = document.getElementById("edit-apple-iframe");
      if (el.getAttribute("data-rl-embed-kind") !== "responsive-audio") throw new Error("Expected responsive-audio");
      const block = rect("edit-apple-block");
      const iframe = rect("edit-apple-iframe");
      near(iframe.width, 660, "Apple Music capped at 660px");
      near(iframe.height, 150, "Apple Music 150px height preserved");
      near(iframe.left - block.left, (block.width - iframe.width) / 2, "Apple Music centered");
      expectBorderless("edit-apple-iframe");
      near(parseFloat(style("edit-apple-iframe").borderRadius), 10, "Shared audio radius");
      document.body.classList.remove("rl-edit-image-radius");
      try {
        near(parseFloat(style("edit-apple-iframe").borderRadius), 0, "Apple Music unrounded without shared radius", 0);
        near(parseFloat(style("edit-spotify-iframe").borderRadius), 12, "Spotify keeps inline radius", 0);
      } finally {
        document.body.classList.add("rl-edit-image-radius");
      }
      if (style("edit-apple-iframe").backgroundColor !== "rgba(0, 0, 0, 0)") {
        throw new Error(\`Expected transparent background, got \${style("edit-apple-iframe").backgroundColor}\`);
      }

      const content = document.getElementById("edit-content");
      content.style.width = "600px";
      near(rect("edit-apple-iframe").width, 600 * 0.85, "Apple Music shrinks to 85% of 600px");
      content.style.width = "";
    });

    await check("Edit web-clipped single plain div wrapper centers Spotify while real flex wrapper stays untouched", () => {
      const wrapper = document.getElementById("edit-spotify-wrapper");
      const el = document.getElementById("edit-spotify-div-iframe");
      if (wrapper.getAttribute("data-rl-embed-wrapper") !== "media") throw new Error("Missing data-rl-embed-wrapper=media");
      if (el.getAttribute("data-rl-embed-kind") !== "responsive-audio") throw new Error("Expected responsive-audio inside wrapper");
      const block = rect("edit-spotify-div-block");
      const iframe = rect("edit-spotify-div-iframe");
      near(iframe.width, 800 * 0.85, "Wrapped Spotify width");
      near(iframe.height, 380, "Wrapped Spotify height");
      near(parseFloat(style(el.id).borderRadius), 12, "Wrapped Spotify radius");
      near(iframe.left - block.left, (block.width - iframe.width) / 2, "Wrapped Spotify centered");
      near(iframe.top - block.top, 12, "Wrapper block top padding");
      near(block.bottom - iframe.bottom, 18, "Wrapper block bottom padding");

      if (document.getElementById("edit-real-flex-single").hasAttribute("data-rl-embed-wrapper")) {
        throw new Error("Real display:flex wrapper must stay conservatively untouched");
      }
      if (document.getElementById("edit-real-flex-spotify").hasAttribute("data-rl-embed-kind")) {
        throw new Error("Iframe inside real display:flex wrapper must not be tagged");
      }
    });

    await check("Block actions preserve bare, paragraph, wrapped and legacy audio layout", () => {
      for (const id of ["edit-bare", "edit-p-audio", "edit-wrapped", "edit-legacy"]) {
        const audio = document.getElementById(id);
        if (!audio.hasAttribute("data-rl-audio-embed")) throw new Error(id + " not marked");
        if (id === "edit-wrapped" && audio.parentElement.dataset.rlEmbedWrapper !== "media") throw new Error("Missing audio wrapper");
        const block = audio.closest(".cm-html-embed").getBoundingClientRect();
        const box = rect(id);
        near(box.width, 800 * 0.85, id + " width");
        near(box.left - block.left, (block.width - box.width) / 2, id + " centered");
        near(box.top - block.top, 12, id + " top");
        near(block.bottom - box.bottom, 18, id + " bottom");
        expectBorderless(id);
        near(parseFloat(style(id).borderRadius), 0, id + " native audio has no forced radius");
      }
    });

    await check("Block actions preserve wrapped video, paragraph music and standalone web cards", () => {
      const video = document.getElementById("edit-wrapped-yt");
      if (!video.hasAttribute("data-rl-video-embed") || video.parentElement.dataset.rlEmbedWrapper !== "media") throw new Error("Missing video markers");
      near(rect(video.id).width, 680, "Wrapped video width");
      near(rect(video.id).height, 680 * 9 / 16, "Wrapped video aspect ratio");
      near(rect("edit-p-music").width, 680, "Paragraph music width");
      const web = document.getElementById("edit-after-blank-generic");
      if (web.dataset.rlEmbedKind !== "generic") throw new Error("Missing generic classification");
      document.body.classList.add("rl-edit-generic-embeds");
      try {
        near(rect(web.id).width, 400, "Generic width preserved");
        near(rect(web.id).left - web.parentElement.getBoundingClientRect().left, 200, "Generic centered");
      } finally {
        document.body.classList.remove("rl-edit-generic-embeds");
      }
    });

    await check("Reading wrapped native audio uses body or heading spacing once", () => {
      for (const [id, outer, top] of [["read-wrapped", "read-wrapper", 16], ["read-heading-wrapped", "read-heading-wrapper", 24]]) {
        const audio = document.getElementById(id);
        if (!audio.hasAttribute("data-rl-audio-embed") || audio.parentElement.dataset.rlEmbedWrapper !== "media") throw new Error(id + " missing markers");
        near(rect(id).width, 640, id + " width");
        near(rect(id).left - rect(outer).left, 80, id + " centered");
        near(parseFloat(style(outer).marginTop), top, id + " spacing");
        near(parseFloat(style(outer).marginBottom), 24, id + " bottom");
        near(rect(id).top - rect(outer).top, 0, id + " no nested gap");
      }
    });

    await check("Reading action lookalikes, flex, web wrappers and uncontrolled audio remain unmarked", () => {
      for (const id of ["read-collision", "flex-audio", "wrapped-web", "no-controls"]) {
        const el = document.getElementById(id);
        if (el.matches("[data-rl-audio-embed], [data-rl-embed-kind]") || el.parentElement.hasAttribute("data-rl-embed-wrapper")) throw new Error(id + " wrongly marked");
      }
    });

    await check("Action insertion, host and button class changes, mixed content and controls reclassify the entire block", async () => {
      const audio = document.getElementById("edit-wrapped");
      const wrapper = audio.parentElement;
      const host = wrapper.parentElement;
      const actions = host.querySelector(".embed-actions");
      const button = actions.firstElementChild;
      const expectState = async (active, label) => {
        await flush();
        if (audio.hasAttribute("data-rl-audio-embed") !== active || (wrapper.dataset.rlEmbedWrapper === "media") !== active) throw new Error(label);
        if (active) near(rect(audio.id).width, 680, label + " width");
      };
      actions.remove();
      await expectState(true, "No actions");
      host.append(actions);
      await expectState(true, "Actions restored");
      actions.className = "ordinary";
      await expectState(false, "Ordinary sibling");
      actions.className = "embed-actions";
      await expectState(true, "Action container");
      host.classList.remove("cm-embed-block");
      await expectState(false, "Non-block host");
      host.classList.add("cm-embed-block");
      await expectState(true, "Block host");
      button.className = "ordinary";
      await expectState(false, "Button lost action class");
      button.className = "edit-block-button";
      await expectState(true, "Button recovered");
      const caption = document.createElement("p");
      caption.textContent = "Caption";
      actions.append(caption);
      await expectState(false, "Caption in actions");
      caption.remove();
      await expectState(true, "Caption removed");
      const text = document.createTextNode(" ");
      button.append(text);
      await expectState(true, "Whitespace in button");
      text.data = "Caption";
      await expectState(false, "Character data in button");
      text.data = " ";
      await expectState(true, "Character data cleared");
      const other = document.createElement("audio");
      other.controls = true;
      button.append(other);
      await expectState(false, "Media in button");
      other.remove();
      await expectState(true, "Icon only again");
      audio.controls = false;
      await expectState(false, "Controls removed");
      audio.controls = true;
      await expectState(true, "Controls restored");
      wrapper.style.display = "grid";
      await expectState(false, "Grid wrapper");
      wrapper.style.display = "";
      await expectState(true, "Plain wrapper");
      wrapper.append(other);
      await expectState(false, "Multiple players");
      other.remove();
      await expectState(true, "Single player restored");
      const buffer = document.createElement("img");
      buffer.className = "cm-widgetBuffer";
      buffer.setAttribute("aria-hidden", "true");
      host.append(buffer);
      await expectState(false, "Block wrapper rejects caret buffers");
      buffer.remove();
      await expectState(true, "Buffer removed");
    });

    await check("Edit NetEase fixed player keeps 330x86, respects author max-width 250px, and shrinks cleanly on 280px pane", () => {
      const el = document.getElementById("edit-netease-iframe");
      if (el.getAttribute("data-rl-embed-kind") !== "fixed-audio") throw new Error("Expected fixed-audio");
      if (el.getAttribute("data-rl-embed-sized") !== "fixed") throw new Error("Expected data-rl-embed-sized=fixed");
      const block = rect("edit-netease-block");
      const iframe = rect("edit-netease-iframe");
      near(iframe.width, 330, "NetEase keeps 330px");
      near(iframe.height, 86, "NetEase keeps 86px");
      near(iframe.left - block.left, (block.width - iframe.width) / 2, "NetEase centered");

      near(rect("edit-netease-capped-iframe").width, 250, "Fixed player respects author max-width: 250px");

      const content = document.getElementById("edit-content");
      content.style.width = "280px";
      near(rect("edit-netease-iframe").width, 280 * 0.85, "NetEase shrinks without overflowing 280px mobile width");
      content.style.width = "";
    });

    await check("Edit local audio-embed works both in .cm-line and directly under .cm-content alongside sibling lines", () => {
      const embed = document.getElementById("edit-local-audio-embed");
      if (!embed.hasAttribute("data-rl-audio-embed")) throw new Error("Missing data-rl-audio-embed on inline audio-embed");
      const line = rect("edit-local-audio-line");
      const audio = rect("edit-local-audio");
      near(audio.width, 800 * 0.85, "Inline local audio width");
      near(audio.left - line.left, (line.width - audio.width) / 2, "Inline local audio centered");
      near(audio.top - line.top, 12, "Local audio top padding");
      near(line.bottom - audio.bottom, 18, "Local audio bottom padding");
      near(line.height, audio.height + 12 + 18, "No extra cm-widgetBuffer rows for local audio");

      const directEmbed = document.getElementById("edit-direct-audio-embed");
      if (!directEmbed.hasAttribute("data-rl-audio-embed")) throw new Error("Direct .cm-content > .audio-embed must be tagged");
      const content = rect("edit-content");
      const directAudio = rect("edit-direct-audio");
      near(directAudio.width, 800 * 0.85, "Direct local audio width");
      near(directAudio.left - content.left, (content.width - directAudio.width) / 2, "Direct local audio centered");
    });

    await check("Live Preview HTML paragraphs keep their margins and padding with reading typography enabled", () => {
      if (!document.body.classList.contains("rl-read-body")) throw new Error("Reading typography must be enabled");
      near(parseFloat(style("edit-plain-html-p").marginTop), 19, "Plain HTML paragraph top margin untouched");
      near(parseFloat(style("edit-plain-html-p").marginBottom), 21, "Plain HTML paragraph bottom margin untouched");
      near(parseFloat(style("edit-plain-html-p").paddingTop), 7, "Plain HTML paragraph top padding untouched");
      near(parseFloat(style("edit-plain-html-p").paddingBottom), 9, "Plain HTML paragraph bottom padding untouched");
    });

    await check("All four switch combinations isolate YouTube, Spotify, and generic iframes accurately", () => {
      const el = document.getElementById("edit-generic-iframe");
      if (el.getAttribute("data-rl-embed-kind") !== "generic") throw new Error("Expected generic marker");
      near(rect("edit-generic-iframe").width, 500, "Generic keeps 500px width when off");
      near(rect("edit-generic-iframe").left - rect("edit-generic-line").left, 0, "Generic stays left-aligned when off");

      // Both ON
      document.body.classList.add("rl-edit-generic-embeds", "rl-read-generic-embeds");
      const lineOn = rect("edit-generic-line");
      const iframeOn = rect("edit-generic-iframe");
      near(iframeOn.width, 500, "Generic preserves original 500px width when below 85% cap");
      near(iframeOn.height, 300, "Generic preserves original 300px height when on");
      near(iframeOn.left - lineOn.left, (lineOn.width - iframeOn.width) / 2, "Generic centered when on");
      near(iframeOn.top - lineOn.top, 12, "Generic uses shared top padding");
      near(lineOn.bottom - iframeOn.bottom, 18, "Generic uses shared bottom padding");
      near(parseFloat(style("edit-generic-iframe").borderRadius), 10, "Generic gets shared radius");
      expectBorderless("edit-generic-iframe");
      near(rect("edit-generic-wide-iframe").width, 800 * 0.85, "Wide generic iframe caps cleanly at 85%");
      const map = style("edit-generic-wide-iframe");
      if (map.borderTopWidth !== "1px" || map.borderTopStyle !== "solid" || map.borderTopColor !== "rgb(136, 136, 136)") {
        throw new Error("OpenStreetMap inline border changed: " + map.borderTop);
      }
      near(rect("edit-generic-capped-iframe").width, 300, "Generic respects author max-width: 300px without enlarging");

      document.body.classList.remove("rl-edit-image-radius");
      try {
        near(parseFloat(style("edit-generic-iframe").borderRadius), 0, "Generic unrounded without shared radius", 0);
      } finally {
        document.body.classList.add("rl-edit-image-radius");
      }

      const readEl = rect("read-generic-el");
      const readFrame = rect("read-generic-iframe");
      near(readFrame.width, 500, "Read generic keeps 500px width");
      near(readFrame.height, 300, "Read generic keeps 300px height");
      near(readFrame.left - readEl.left, (readEl.width - readFrame.width) / 2, "Read generic centered");
      near(parseFloat(style("read-generic-el").marginTop), 16, "Read generic uses shared top margin");
      near(parseFloat(style("read-generic-el").marginBottom), 24, "Read generic uses shared bottom margin");
      near(parseFloat(style("read-generic-iframe").borderRadius), 14, "Read generic gets shared radius");
      expectBorderless("read-generic-iframe");

      // Media OFF + Generic ON: neither Spotify nor YouTube is hijacked by generic rules.
      document.body.classList.remove("rl-edit-media", "rl-read-media");
      near(rect("edit-spotify-iframe").width, 300, "Spotify returns to original 300px when media switch is off");
      near(rect("edit-spotify-iframe").left - rect("edit-spotify-line").left, 0, "Spotify not hijacked by generic centering");
      near(rect("edit-yt-iframe").width, 560, "YouTube returns to default 560px when media switch is off");
      near(rect("edit-yt-iframe").left - rect("edit-yt-line").left, 0, "YouTube not hijacked by generic centering");
      near(rect("edit-generic-iframe").left - rect("edit-generic-line").left, (800 - 500) / 2, "Generic remains centered while media switch is off");

      // Both OFF
      document.body.classList.remove("rl-edit-generic-embeds", "rl-read-generic-embeds");
      near(rect("edit-generic-iframe").left - rect("edit-generic-line").left, 0, "Generic returns to left when both switches off");
      near(rect("edit-spotify-iframe").width, 300, "Spotify remains untouched when both switches off");
      near(rect("edit-yt-iframe").width, 560, "YouTube remains untouched when both switches off");

      document.body.classList.add("rl-edit-media", "rl-read-media");
    });

    await check("Heading -> blank line -> .cm-html-embed compresses blank line accurately for media and generic switches", () => {
      // 0.25em * 16px = 4px (heading gap blank line), vs body blank line 0.45em * 16px = 7.2px
      near(parseFloat(style("edit-heading-blank-before-spotify").lineHeight), 4, "Heading blank before Spotify .cm-html-embed uses heading-gap emptyLineEm");
      near(parseFloat(style("edit-heading-blank-before-generic").lineHeight), 7.2, "Heading blank before generic .cm-html-embed uses body emptyLineEm while generic switch is off");

      document.body.classList.add("rl-edit-generic-embeds");
      near(parseFloat(style("edit-heading-blank-before-generic").lineHeight), 4, "Heading blank before generic .cm-html-embed uses heading-gap emptyLineEm when generic switch is on");
      document.body.classList.remove("rl-edit-generic-embeds");
    });

    await check("Inline mixed text, flex side-by-side wrappers, hidden/zero frames, and nested markdown-embed remain untouched", () => {
      for (const id of ["edit-mixed-spotify", "edit-flex-spotify", "edit-flex-spotify-2", "edit-hidden-iframe", "edit-hidden-yt", "edit-zero-style-spotify", "nested-note-spotify"]) {
        const el = document.getElementById(id);
        if (el.hasAttribute("data-rl-embed-kind") || el.hasAttribute("data-rl-video-embed")) {
          throw new Error(\`Element \${id} must not be tagged\`);
        }
      }
      if (document.getElementById("edit-flex-wrapper").hasAttribute("data-rl-embed-wrapper")) {
        throw new Error("Flex wrapper must not get data-rl-embed-wrapper");
      }
    });

    await check("Edit heading followed by video or Spotify uses heading-gap spacing", () => {
      near(parseFloat(style("edit-after-heading-line").paddingTop), 32, "Heading gap 2em = 32px overrides body video marginTopPx");
      near(parseFloat(style("edit-after-heading-spotify-line").paddingTop), 32, "Heading gap 2em = 32px overrides body audio marginTopPx");
    });

    await check("Edit Callout embeds share Callout sizing and radius", () => {
      const video = rect("edit-callout-iframe");
      near(video.width, 600 * 0.70, "Edit Callout video 70% width");
      near(parseFloat(style("edit-callout-iframe").borderRadius), 9, "Edit Callout video radius");
      expectBorderless("edit-callout-iframe");

      const spotify = rect("edit-callout-spotify");
      near(spotify.width, 600 * 0.70, "Edit Callout audio 70% width");
      near(spotify.height, 152, "Edit Callout Spotify preserves 152px height");
      near(parseFloat(style("edit-callout-spotify").borderRadius), 12, "Edit Callout Spotify keeps inline 12px radius");
      expectBorderless("edit-callout-spotify");

      const directSpotify = rect("edit-callout-direct-spotify");
      near(directSpotify.width, 600 * 0.70, "Direct .callout-content > iframe audio works alongside sibling paragraphs");
      near(parseFloat(style("edit-callout-direct-spotify").borderRadius), 9, "Edit Callout audio without inline radius gets 9px");

      document.body.classList.add("rl-edit-generic-embeds");
      try {
        near(rect("edit-callout-generic").width, 400, "Edit Callout generic keeps 400px below 70% cap (420px)");
        near(parseFloat(style("edit-callout-generic").borderRadius), 9, "Edit Callout generic gets shared radius");
        expectBorderless("edit-callout-generic");
      } finally {
        document.body.classList.remove("rl-edit-generic-embeds");
      }
    });

    await check("Reading YouTube, Bilibili, and local video keep existing behavior", () => {
      const p = rect("read-yt-p");
      const iframe = rect("read-yt-iframe");
      near(iframe.width, 800 * 0.80, "Read YouTube width");
      near(iframe.height, iframe.width * 9 / 16, "Read YouTube 16:9 height");
      near(iframe.left - p.left, (p.width - iframe.width) / 2, "Read YouTube centered");
      near(parseFloat(style("read-yt-p").marginTop), 16, "Read video top margin");
      near(parseFloat(style("read-yt-p").marginBottom), 24, "Read video bottom margin");
      near(parseFloat(style("read-yt-iframe").borderRadius), 14, "Read video radius");
      expectBorderless("read-yt-iframe");

      const biliDiv = rect("read-bili-div");
      const bili = rect("read-bili-iframe");
      near(bili.width, 800 * 0.80, "Read Bilibili width");
      near(bili.left - biliDiv.left, (biliDiv.width - bili.width) / 2, "Read Bilibili centered");

      const localP = rect("read-local-p");
      const localVideo = rect("read-local-video");
      near(localVideo.width, 800 * 0.80, "Read local video width");
      near(localVideo.left - localP.left, (localP.width - localVideo.width) / 2, "Read local video centered");
    });

    await check("Reading Spotify, Apple Music, div-wrapped Spotify, NetEase, .audio-embed, and .el-audio layout correctly", () => {
      const spP = rect("read-spotify-p");
      const sp = rect("read-spotify-iframe");
      near(sp.width, 800 * 0.80, "Read Spotify width");
      near(sp.height, 380, "Read Spotify height");
      near(sp.left - spP.left, (spP.width - sp.width) / 2, "Read Spotify centered");
      near(parseFloat(style("read-spotify-p").marginTop), 16, "Read audio top margin");
      near(parseFloat(style("read-spotify-p").marginBottom), 24, "Read audio bottom margin");

      const amEl = rect("read-apple-el");
      const am = rect("read-apple-iframe");
      near(am.width, 640, "Read Apple Music uses 80% below author cap");
      near(am.height, 150, "Read Apple Music height");
      near(am.left - amEl.left, (amEl.width - am.width) / 2, "Read Apple Music centered");

      const divEl = rect("read-spotify-el-div");
      const divSp = rect("read-spotify-div-iframe");
      if (document.getElementById("read-spotify-wrapper").getAttribute("data-rl-embed-wrapper") !== "media") {
        throw new Error("Missing read media wrapper attribute");
      }
      near(divSp.width, 800 * 0.80, "Read wrapped Spotify width");
      near(divSp.height, 380, "Read wrapped Spotify height");
      near(divSp.left - divEl.left, (divEl.width - divSp.width) / 2, "Read wrapped Spotify centered");

      const neEl = rect("read-netease-el");
      const ne = rect("read-netease-iframe");
      near(ne.width, 330, "Read NetEase keeps 330px");
      near(ne.height, 86, "Read NetEase keeps 86px");
      near(ne.left - neEl.left, (neEl.width - ne.width) / 2, "Read NetEase centered");

      const audioP = rect("read-local-audio-p");
      const audio = rect("read-local-audio");
      near(audio.width, 800 * 0.80, "Read local audio width");
      near(audio.left - audioP.left, (audioP.width - audio.width) / 2, "Read local audio centered");

      const bareAudioEl = document.getElementById("read-bare-audio");
      if (!bareAudioEl.hasAttribute("data-rl-audio-embed")) throw new Error("Reading .el-audio > audio must be tagged");
      const elAudioRect = rect("read-el-audio");
      const bareRect = rect("read-bare-audio");
      near(bareRect.width, 800 * 0.80, "Reading .el-audio bare audio width");
      near(bareRect.left - elAudioRect.left, (elAudioRect.width - bareRect.width) / 2, "Reading .el-audio bare audio centered");
      near(parseFloat(style("read-el-audio").marginTop), 16, "Reading .el-audio top margin");
      near(parseFloat(style("read-el-audio").marginBottom), 24, "Reading .el-audio bottom margin");
    });

    await check("Reading heading followed by video or Spotify applies heading gap without stacking", () => {
      near(parseFloat(style("read-after-heading-el").marginTop), 24, "1.5em = 24px heading gap for video");
      near(parseFloat(style("read-after-heading-p").marginTop), 0, "Inner paragraph top margin zeroed for video");
      near(parseFloat(style("read-after-heading-audio-el").marginTop), 24, "1.5em = 24px heading gap for Spotify");
      near(parseFloat(style("read-after-heading-audio-p").marginTop), 0, "Inner paragraph top margin zeroed for Spotify");
    });

    await check("Reading Callout embeds share Callout sizing and radius", () => {
      const iframe = rect("read-callout-iframe");
      near(iframe.width, 600 * 0.68, "Read Callout video 68% width");
      near(parseFloat(style("read-callout-iframe").borderRadius), 10, "Read Callout video radius");
      expectBorderless("read-callout-iframe");

      const apple = rect("read-callout-apple");
      near(apple.width, 600 * 0.68, "Read Callout Apple Music 68% width (408px < 660px cap)");
      near(apple.height, 150, "Read Callout Apple Music preserves 150px height");
      near(parseFloat(style("read-callout-apple").borderRadius), 10, "Read Callout audio 10px radius");
      expectBorderless("read-callout-apple");

      document.body.classList.add("rl-read-generic-embeds");
      try {
        near(rect("read-callout-generic").width, 600 * 0.68, "Read Callout generic 520px caps cleanly at 68% (408px)");
        near(parseFloat(style("read-callout-generic").borderRadius), 10, "Read Callout generic gets shared radius");
        expectBorderless("read-callout-generic");
      } finally {
        document.body.classList.remove("rl-read-generic-embeds");
      }
    });

    const bottom = element => parseFloat(getComputedStyle(element).marginBottom);
    const expectGap = (before, after, expected, label) => {
      const gap = after.getBoundingClientRect().top - before.getBoundingClientRect().bottom;
      near(gap, expected, label, 0.01);
    };
    for (const [mode, gap, headingGap] of [["edit", 14, 2], ["read", 18, 3]]) {
      const host = document.getElementById(mode + "-spacing");
      const direct = host.querySelector(".direct");
      const [video, first, second, web, text] = direct.children;
      const mixed = host.querySelector(".mixed");
      const [heading, afterHeading, wrappedVideo, wrappedAudio, music, native, local, last] = mixed.children;
      const pair = host.querySelector(".generic-pair");
      const [mapA, mapB] = pair.children;
      const singleWrapped = host.querySelector(".wrapped-edges").firstElementChild;
      const headingWrapped = host.querySelector(".heading-wrapped");
      const [wrappedHeading, afterHeadingWrapped, lastWrappedGeneric] = headingWrapped.children;
      const mediaClass = "rl-" + mode + "-media";
      const genericClass = "rl-" + mode + "-generic-embeds";
      const classes = document.body.classList;

      await check(mode + " Callout audio and web cards respect the separate Callout radius switch", () => {
        const radiusClass = "rl-" + mode + "-callout-image-radius";
        classes.add(genericClass);
        classes.remove(radiusClass);
        try {
          for (const frame of [first, web]) near(parseFloat(getComputedStyle(frame).borderRadius), 0, frame.src, 0);
          near(parseFloat(style("edit-callout-spotify").borderRadius), 12, "Inline Spotify radius", 0);
        } finally {
          classes.add(radiusClass);
          classes.remove(genericClass);
        }
      });

      const sequence = host.querySelector(".image-sequence");
      const [firstImage, secondImage, clip, thirdImage, caption, title, titledImage, finalImage] = sequence.children;
      const titleGap = mode === "edit" ? 5 : 6;
      for (const enabled of [true, false]) {
        await check(mode + " Callout images with both embed switches " + (enabled ? "on" : "off"), async () => {
          await Promise.all([...sequence.querySelectorAll("img")].map(image => image.decode()));
          classes.toggle(mediaClass, enabled);
          classes.toggle(genericClass, enabled);
          try {
            near(parseFloat(getComputedStyle(firstImage).marginTop), 0, "First image top", 0);
            near(parseFloat(getComputedStyle(finalImage).marginBottom), 0, "Last image paragraph bottom", 0);
            const finalImg = finalImage.querySelector("img");
            near(finalImg.getBoundingClientRect().width, 600 * (mode === "edit" ? 0.70 : 0.68), "Wrapped <p><img> uses current mode Callout width");
            near(parseFloat(getComputedStyle(finalImg).borderRadius), mode === "edit" ? 9 : 10, "Wrapped <p><img> uses current mode Callout radius", 0);
            const wrappedImageHeading = host.querySelector(".wrapped-image-heading");
            const [wrapImgTitle, wrapImgPara] = wrappedImageHeading.children;
            const wrapImgEl = wrapImgPara.querySelector("img");
            await wrapImgEl.decode();
            near(parseFloat(getComputedStyle(wrapImgPara).marginTop), titleGap, "Heading to p > .image-embed override", 0);
            expectGap(wrapImgTitle, wrapImgPara, titleGap, "Heading to p > .image-embed");
            near(wrapImgEl.getBoundingClientRect().width, 600 * (mode === "edit" ? 0.70 : 0.68), "p > .image-embed uses current mode Callout width");
            near(parseFloat(getComputedStyle(wrapImgEl).borderRadius), mode === "edit" ? 9 : 10, "p > .image-embed uses current mode Callout radius", 0);
            near(parseFloat(getComputedStyle(titledImage).marginTop), titleGap, "Heading to image override", 0);
            expectGap(title, titledImage, titleGap, "Heading to image");
            expectGap(firstImage, secondImage, gap, "Image to image");
            expectGap(secondImage, clip, gap, "Image to video");
            expectGap(clip, thirdImage, gap, "Video to image");
            expectGap(thirdImage, caption, gap, "Image to paragraph");
            expectGap(titledImage, finalImage, gap, "Image to wrapped image");
          } finally {
            classes.add(mediaClass);
            classes.remove(genericClass);
          }
        });
      }

      const prefix = "--rl-" + mode + "-callout-";
      const setEmbedMargins = (top, bottom) => {
        host.style.setProperty(prefix + "embed-margin-top-px", top == null ? "" : top + "px");
        host.style.setProperty(prefix + "embed-margin-bottom-px", bottom == null ? "" : bottom + "px");
      };
      await check(mode + " asymmetric Callout embed margins and edge overrides", () => {
        setEmbedMargins(6, 20);
        host.style.setProperty(prefix + "last-embed-end-px", "9px");
        try {
          for (const [element, top, end, label] of [
            [first, 6, 20, "Bare"], [wrappedVideo, 6, 20, "Wrapped"],
            [video, 0, 20, "First"], [singleWrapped, 0, 9, "Only wrapped"],
            [afterHeading, headingGap, 20, "After heading"],
            [afterHeadingWrapped, headingGap, 20, "Wrapped after heading"],
            [last, 6, 9, "Last"],
          ]) {
            near(parseFloat(getComputedStyle(element).marginTop), top, label + " top", 0);
            near(bottom(element), end, label + " bottom", 0);
          }
        } finally {
          host.style.removeProperty(prefix + "last-embed-end-px");
          setEmbedMargins();
        }
      });
      const standardGap = mode === "edit" ? 8 : 10;
      for (const end of [14, -3]) {
        await check(mode + " Callout last embeds: " + end + "px", () => {
          classes.add(genericClass);
          setEmbedMargins(standardGap, standardGap);
          host.style.setProperty(prefix + "last-embed-end-px", end + "px");
          try {
            for (const [element, label] of [[last, "Bare media"], [mapB, "Bare web card"],
              [finalImage, "Image paragraph"], [singleWrapped, "Media paragraph"], [lastWrappedGeneric, "Web paragraph"]]) {
              near(bottom(element), end, label, 0);
              if (element.matches("p")) near(bottom(element.firstElementChild), 0, label + " inner margin", 0);
            }
            for (const element of [firstImage, wrappedVideo, first, mapA]) {
              near(bottom(element), standardGap, "Non-final " + element.tagName, 0);
            }
            expectGap(local, last, standardGap, "Gap before last media");
            expectGap(titledImage, finalImage, standardGap, "Gap before last image");
          } finally {
            host.style.removeProperty(prefix + "last-embed-end-px");
            setEmbedMargins();
            classes.remove(genericClass);
          }
        });
      }

      for (const [media, generic] of [[false, true], [true, false], [false, false]]) {
        await check(mode + " last embed isolation: media=" + media + ", generic=" + generic, () => {
          classes.toggle(mediaClass, media);
          classes.toggle(genericClass, generic);
          const mediaBottom = bottom(singleWrapped);
          const webBottom = bottom(lastWrappedGeneric);
          host.style.setProperty(prefix + "last-embed-end-px", "14px");
          try {
            near(bottom(last), media ? 14 : 0, "Bare media", 0);
            near(bottom(mapB), generic ? 14 : 0, "Bare web card", 0);
            near(bottom(singleWrapped), media ? 14 : mediaBottom, "Media paragraph", 0);
            near(bottom(lastWrappedGeneric), generic ? 14 : webBottom, "Web paragraph", 0);
            near(bottom(finalImage), 14, "Image independent of embed switches", 0);
          } finally {
            host.style.removeProperty(prefix + "last-embed-end-px");
            classes.add(mediaClass);
            classes.remove(genericClass);
          }
        });
      }

      for (const end of [0, 18]) {
        await check(mode + " Callout last tables: " + end + "px", () => {
          const key = prefix + "last-table-end-px";
          document.body.style.setProperty(key, end + "px");
          try {
            for (const kind of ["direct", "wrapped"]) {
              const [earlier, final] = host.querySelectorAll("." + kind + "-tables table");
              near(bottom(earlier), 6, kind + " non-final table", 0);
              near(bottom(final), end, kind + " last table", 0);
            }
            if (mode === "edit") near(parseFloat(style("edit-body-widget").paddingBottom), 11, "Body widget", 0);
            near(parseFloat(style(mode + "-body-table").marginBottom), mode === "edit" ? 0 : 15, "Body table", 0);
            near(parseFloat(style(mode + "-quote-table").marginBottom), mode === "edit" ? 13 : 17, "Quote table", 0);
          } finally {
            document.body.style.removeProperty(key);
          }
        });
      }

      await check(mode + " Callout outer edges and heading spacing", () => {
        near(parseFloat(getComputedStyle(video).marginTop), 0, "First card top", 0);
        near(parseFloat(getComputedStyle(last).marginBottom), 0, "Last card bottom", 0);
        near(parseFloat(getComputedStyle(singleWrapped).marginTop), 0, "Single wrapped card top", 0);
        near(parseFloat(getComputedStyle(singleWrapped).marginBottom), 0, "Single wrapped card bottom", 0);
        near(parseFloat(getComputedStyle(afterHeading).marginTop), headingGap, "Heading override", 0);
        expectGap(heading, afterHeading, headingGap, "Heading to video");
        near(parseFloat(getComputedStyle(afterHeadingWrapped).marginTop), headingGap, "Heading to wrapped card override", 0);
        expectGap(wrappedHeading, afterHeadingWrapped, headingGap, "Heading to wrapped video");
        near(parseFloat(getComputedStyle(afterHeadingWrapped.firstElementChild).marginTop), 0, "Inner wrapped video top", 0);
        near(parseFloat(getComputedStyle(afterHeadingWrapped.firstElementChild).marginBottom), 0, "Inner wrapped video bottom", 0);
        classes.add(genericClass);
        try {
          near(parseFloat(getComputedStyle(lastWrappedGeneric).marginBottom), 0, "Last wrapped generic card bottom when enabled", 0);
        } finally {
          classes.remove(genericClass);
        }
      });

      await check(mode + " Callout wrapped, bare and native media gaps", () => {
        expectGap(afterHeading, wrappedVideo, gap, "Bare to paragraph");
        expectGap(wrappedVideo, wrappedAudio, gap, "Paragraph to paragraph");
        expectGap(wrappedAudio, music, gap, "Paragraph to bare");
        expectGap(music, native, gap, "Music to native audio");
        expectGap(native, local, gap, "Native to audio embed");
        expectGap(local, last, gap, "Audio embed to last card");
      });

      if (mode === "read") {
        await check("Read Callout gap can be smaller than paragraph spacing", () => {
          setEmbedMargins(4, 4);
          try {
            expectGap(wrappedVideo, wrappedAudio, 4, "Wrapped cards override paragraph spacing");
          } finally {
            setEmbedMargins();
          }
        });
      }

      for (const media of [true, false]) {
        for (const generic of [true, false]) {
          await check(mode + " Callout gaps: media=" + media + ", generic=" + generic, () => {
            classes.toggle(mediaClass, media);
            classes.toggle(genericClass, generic);
            try {
              for (const content of [direct, mixed, pair]) {
                if (getComputedStyle(content).display !== "block") throw new Error("Callout must retain block flow");
              }
              const expectOriginal = (frame) => {
                const box = frame.getBoundingClientRect();
                near(box.width, Number(frame.getAttribute("width")), frame.src + " original width", 0);
                near(box.left, frame.parentElement.getBoundingClientRect().left, frame.src + " left aligned", 0);
              };
              if (!media) [video, first, second].forEach(expectOriginal);
              if (!generic) [web, mapA, mapB].forEach(expectOriginal);
              expectGap(video, first, media ? gap : 0, "Video to music");
              expectGap(first, second, media ? gap : 0, "Consecutive music cards");
              expectGap(mapA, mapB, generic ? gap : 0, "Consecutive generic cards");
              if (media === generic) {
                expectGap(second, web, media ? gap : 0, "Music to generic");
                expectGap(web, text, generic ? gap : 0, "Generic to following paragraph");
              }
            } finally {
              classes.add(mediaClass);
              classes.remove(genericClass);
            }
          });
        }
      }
    }

    const rule = mode => document.querySelector("#" + mode + "-spacing .rule-spacing > hr");
    const margins = element => {
      const css = getComputedStyle(element);
      return [parseFloat(css.marginTop), parseFloat(css.marginBottom)];
    };
    const expectMargins = (element, expected, label) => {
      const [top, bottom] = margins(element);
      near(top, expected[0], label + " top", 0.01);
      near(bottom, expected[1], label + " bottom", 0.01);
    };
    const setNestedMargins = (mode, top, bottom) => {
      const prefix = "--rl-" + mode + "-callout-nested-margin-";
      document.body.style.setProperty(prefix + "top-px", top == null ? "" : top + "px");
      document.body.style.setProperty(prefix + "bottom-px", bottom == null ? "" : bottom + "px");
    };
    for (const [mode, outer, headingGap] of [["edit", [4, 2], 16], ["read", [10, 9], 18]]) {
      const host = document.getElementById(mode + "-spacing");
      for (const pair of [[13, 7], [0, 0], [-3, -5]]) {
        await check(mode + " nested Callout margins " + pair.join("/"), () => {
          setNestedMargins(mode, ...pair);
          try {
            expectMargins(host.querySelector(".outer-card"), outer, "Outer Callout");
            expectMargins(host.querySelector(".second-card"), pair, "Second level");
            expectMargins(host.querySelector(".third-card"), pair, "Third level");
          } finally {
            setNestedMargins(mode);
          }
        });
      }
      await check(mode + " heading gap takes priority over nested Callout top margin", () => {
        setNestedMargins(mode, 13, -3);
        try {
          expectMargins(host.querySelector(".card-after-heading"), [headingGap, -3], "Nested after h3");
        } finally {
          setNestedMargins(mode);
        }
      });
    }
    await check("Reading nested Callout margins stay out of disabled Live Preview", () => {
      document.body.classList.remove("rl-edit-callouts");
      try {
        const edit = document.querySelector("#edit-spacing .second-card");
        const before = margins(edit);
        setNestedMargins("read", 27, -6);
        expectMargins(edit, before, "Disabled Live Preview nested Callout");
        expectMargins(document.querySelector("#read-spacing .second-card"), [27, -6], "Reading nested Callout");
      } finally {
        setNestedMargins("read");
        document.body.classList.add("rl-edit-callouts");
      }
    });

    const expectRule = (mode, top, bottom) => {
      const hr = rule(mode);
      const size = parseFloat(getComputedStyle(hr).fontSize);
      expectMargins(hr, [size * top, size * bottom], mode + " Callout hr");
    };
    const setRule = (mode, top, bottom) => {
      const prefix = "--rl-" + mode + "-callout-hr-margin-";
      document.body.style.setProperty(prefix + "top-em", top == null ? "" : top + "em");
      document.body.style.setProperty(prefix + "bottom-em", bottom == null ? "" : bottom + "em");
    };
    for (const mode of ["edit", "read"]) {
      await check(mode + " Callout horizontal rule margins and blockquote isolation", () => {
        const other = mode === "edit" ? "read" : "edit";
        const control = document.querySelector("#" + mode + "-spacing .rule-control > hr");
        const before = margins(control);
        expectRule(mode, 0.55, 0.5);
        try {
          for (const [top, bottom] of [[1.5, 2], [0, 0], [-0.25, -0.25]]) {
            setRule(mode, top, bottom);
            expectRule(mode, top, bottom);
            expectRule(other, 0.55, 0.5);
            expectMargins(control, before, mode + " blockquote hr");
          }
        } finally {
          setRule(mode);
        }
      });
    }
    await check("Reading rule margins stay out of disabled Live Preview Callouts", () => {
      document.body.classList.remove("rl-edit-callouts");
      try {
        const before = margins(rule("edit"));
        setRule("read", 1.5, 2);
        expectRule("read", 1.5, 2);
        expectMargins(rule("edit"), before, "Disabled Live Preview hr");
      } finally {
        setRule("read");
        document.body.classList.add("rl-edit-callouts");
      }
    });

    await check("Reading end margins stay out of disabled Live Preview Callouts", () => {
      const body = document.body;
      const edit = document.getElementById("edit-spacing");
      const read = document.getElementById("read-spacing");
      body.classList.remove("rl-edit-callouts");
      const cases = [
        [".direct-tables > table:last-child", 18], [".wrapped-tables > :last-child > table", 18],
        [".mixed > iframe:last-child", 14], [".wrapped-edges > p", 14], [".last-image", 14],
      ];
      const before = cases.map(([selector]) => bottom(edit.querySelector(selector)));
      body.style.setProperty("--rl-read-callout-last-table-end-px", "18px");
      body.style.setProperty("--rl-read-callout-last-embed-end-px", "14px");
      try {
        for (const [index, [selector, expected]] of cases.entries()) {
          near(bottom(edit.querySelector(selector)), before[index], "Edit " + selector, 0);
          near(bottom(read.querySelector(selector)), expected, "Read " + selector, 0);
        }
      } finally {
        body.style.removeProperty("--rl-read-callout-last-table-end-px");
        body.style.removeProperty("--rl-read-callout-last-embed-end-px");
        body.classList.add("rl-edit-callouts");
      }
    });

    await check("Dynamic DOM lifecycle updates src switches, adjacent text, wrapper class toggles, and lazy audio", async () => {
      const dynFrame = document.getElementById("edit-dynamic-iframe");
      const dynLine = document.getElementById("edit-dynamic-line");
      if (dynFrame.getAttribute("data-rl-embed-kind") !== "responsive-audio") throw new Error("Initial dynamic Spotify");

      // Switch Spotify -> YouTube -> generic
      dynFrame.setAttribute("src", "https://www.youtube.com/embed/DynYT");
      await flush();
      if (!dynFrame.hasAttribute("data-rl-video-embed") || dynFrame.hasAttribute("data-rl-embed-kind")) {
        throw new Error("Switching Spotify to YouTube must swap markers cleanly");
      }
      dynFrame.setAttribute("src", "https://example.org/dyn-generic");
      await flush();
      if (dynFrame.hasAttribute("data-rl-video-embed") || dynFrame.getAttribute("data-rl-embed-kind") !== "generic") {
        throw new Error("Switching YouTube to generic must swap markers cleanly");
      }

      // Insert adjacent text, then remove it
      const text = document.createTextNode("inline caption ");
      dynLine.prepend(text);
      await flush();
      if (dynFrame.hasAttribute("data-rl-embed-kind")) throw new Error("Adding text must drop standalone classification");
      text.remove();
      await flush();
      if (dynFrame.getAttribute("data-rl-embed-kind") !== "generic") throw new Error("Removing text must restore standalone classification");

      // Toggle wrapper class: plain -> flex -> plain
      const wrap = document.getElementById("edit-dynamic-wrapper");
      const wrapFrame = document.getElementById("edit-dynamic-wrapper-iframe");
      if (wrap.getAttribute("data-rl-embed-wrapper") !== "media") throw new Error("Initial dynamic wrapper");
      wrap.classList.add("side-by-side");
      await flush();
      if (wrap.hasAttribute("data-rl-embed-wrapper") || wrapFrame.hasAttribute("data-rl-embed-kind")) {
        throw new Error("Adding flex class must revoke wrapper and iframe markers");
      }
      wrap.classList.remove("side-by-side");
      await flush();
      if (wrap.getAttribute("data-rl-embed-wrapper") !== "media" || wrapFrame.getAttribute("data-rl-embed-kind") !== "responsive-audio") {
        throw new Error("Removing flex class must restore wrapper and iframe markers");
      }

      // Lazy insert <audio controls> inside empty .audio-embed
      const lazyEmbed = document.getElementById("edit-dynamic-audio-embed");
      if (lazyEmbed.hasAttribute("data-rl-audio-embed")) throw new Error("Empty audio-embed must not be tagged");
      const lazyAudio = document.createElement("audio");
      lazyAudio.setAttribute("controls", "");
      lazyAudio.setAttribute("src", "app://local/lazy.mp3");
      lazyEmbed.appendChild(lazyAudio);
      await flush();
      if (!lazyEmbed.hasAttribute("data-rl-audio-embed")) throw new Error("Lazy inserted audio[controls] must tag outer .audio-embed");
    });

    await check("Obsidian 1.16+ desktop .webview-frame edit embeds size, center, clip radius and respect switches", () => {
      const ext = document.getElementById("edit-wv-external-yt");
      if (!ext.hasAttribute("data-rl-video-embed")) throw new Error("Missing data-rl-video-embed on external .webview-frame");
      const extRect = rect("edit-wv-external-yt");
      const extGuest = rect("edit-wv-external-yt-guest");
      const extStyle = style("edit-wv-external-yt");
      const content = rect("edit-content");
      near(extRect.width, 800 * 0.85, "External webview-frame video width");
      near(extGuest.width, extRect.width, "Guest webview fills external frame width");
      near(extGuest.height, extGuest.width * 9 / 16, "Guest webview keeps exact 16:9 height");
      near(extRect.height, extGuest.height + 12 + 18, "External webview-frame border box measures 16:9 guest + padding");
      near(extGuest.top - extRect.top, 12, "Guest webview top offset matches top padding");
      near(extRect.bottom - extGuest.bottom, 18, "Guest webview bottom offset matches bottom padding");
      near(extRect.left - content.left, (content.width - extRect.width) / 2, "External webview-frame centered");
      near(parseFloat(extStyle.marginTop), 0, "External webview-frame zero top margin");
      near(parseFloat(extStyle.marginBottom), 0, "External webview-frame zero bottom margin");
      near(parseFloat(extStyle.paddingTop), 12, "External webview-frame top padding");
      near(parseFloat(extStyle.paddingBottom), 18, "External webview-frame bottom padding");
      near(parseFloat(extStyle.borderRadius), 10, "External webview-frame border radius");
      near(parseFloat(style("edit-wv-external-yt-guest").borderRadius), 10, "Guest webview inherits radius");

      const ytLine = rect("edit-wv-yt-line");
      const yt = rect("edit-wv-yt-frame");
      near(yt.width, 800 * 0.85, "WebView YouTube width");
      near(yt.height, yt.width * 315 / 560, "WebView YouTube 560/315 height");
      near(rect("edit-wv-yt-guest").height, yt.height, "WebView YouTube guest height");
      near(yt.left - ytLine.left, (ytLine.width - yt.width) / 2, "WebView YouTube centered");
      near(ytLine.height, yt.height + 12 + 18, "No extra cm-widgetBuffer rows for WebView YouTube");

      const spEl = document.getElementById("edit-wv-spotify-frame");
      if (spEl.getAttribute("data-rl-embed-kind") !== "responsive-audio") throw new Error("Missing responsive-audio on WebView Spotify");
      const spLine = rect("edit-wv-spotify-line");
      const sp = rect("edit-wv-spotify-frame");
      near(sp.width, 800 * 0.85, "WebView Spotify width");
      near(sp.height, 380, "WebView Spotify keeps 380px height");
      near(sp.left - spLine.left, (spLine.width - sp.width) / 2, "WebView Spotify centered");
      near(parseFloat(style("edit-wv-spotify-frame").borderRadius), 12, "WebView Spotify keeps inline 12px radius");
      near(parseFloat(style("edit-wv-spotify-guest").borderRadius), 12, "WebView Spotify guest inherits inline 12px radius");
      near(spLine.height, 380 + 12 + 18, "No extra cm-widgetBuffer rows for WebView Spotify");

      if (document.getElementById("edit-wv-clipped-wrapper").getAttribute("data-rl-embed-wrapper") !== "media") {
        throw new Error("Clipped div wrapping .webview-frame must get data-rl-embed-wrapper=media");
      }
      if (document.getElementById("edit-wv-clipped-frame").hasAttribute("data-rl-embed-wrapper")) {
        throw new Error(".webview-frame itself must not get data-rl-embed-wrapper");
      }
      const clipBlock = rect("edit-wv-clipped-block");
      const clipFrame = rect("edit-wv-clipped-frame");
      near(clipFrame.width, 800 * 0.85, "Clipped WebView Spotify width");
      near(clipFrame.height, 380, "Clipped WebView Spotify height");
      near(clipFrame.left - clipBlock.left, (clipBlock.width - clipFrame.width) / 2, "Clipped WebView Spotify centered");

      const neEl = document.getElementById("edit-wv-netease-frame");
      if (neEl.getAttribute("data-rl-embed-kind") !== "fixed-audio" || neEl.getAttribute("data-rl-embed-sized") !== "fixed") {
        throw new Error("WebView NetEase must be fixed-audio + fixed sized");
      }
      const neLine = rect("edit-wv-netease-line");
      const ne = rect("edit-wv-netease-frame");
      near(ne.width, 330, "WebView NetEase keeps 330px width");
      near(ne.height, 86, "WebView NetEase keeps 86px height");
      near(ne.left - neLine.left, (neLine.width - ne.width) / 2, "WebView NetEase centered");

      // Generic switch off -> untouched; switch on -> capped / preserved & centered
      near(rect("edit-wv-narrow-frame").left - rect("edit-wv-narrow-line").left, 0, "WebView generic stays left when off");
      document.body.classList.add("rl-edit-generic-embeds");
      try {
        const cal = rect("edit-wv-cal-frame");
        near(cal.width, 800 * 0.85, "Wide WebView calendar caps at 85%");
        near(cal.height, 600, "Wide WebView calendar preserves 600px height");
        near(cal.left - rect("edit-wv-cal-line").left, (800 - cal.width) / 2, "Wide WebView calendar centered");

        const narrow = rect("edit-wv-narrow-frame");
        near(narrow.width, 500, "Narrow WebView map preserves 500px width");
        near(narrow.height, 300, "Narrow WebView map preserves 300px height");
        near(narrow.left - rect("edit-wv-narrow-line").left, (800 - 500) / 2, "Narrow WebView map centered");

        near(rect("edit-wv-callout-yt").width, 600 * 0.70, "Edit Callout WebView YouTube 70% width");
        near(rect("edit-wv-callout-sp").width, 600 * 0.70, "Edit Callout WebView Spotify 70% width");
        near(rect("edit-wv-callout-sp").height, 152, "Edit Callout WebView Spotify preserves 152px height");
        near(rect("edit-wv-callout-cal").width, 600 * 0.70, "Edit Callout WebView Calendar caps at 70%");
      } finally {
        document.body.classList.remove("rl-edit-generic-embeds");
      }

      // Blank line between heading and direct .external-embed.webview-frame compresses with heading gap
      near(parseFloat(style("edit-wv-heading-blank").lineHeight), 4, "Heading blank before external .webview-frame uses heading-gap emptyLineEm");

      // Direct .external-embed.webview-frame immediately after heading uses zero-margin padding-top override
      const afterHeadingRect = rect("edit-wv-after-heading");
      const afterHeadingGuest = rect("edit-wv-after-heading-guest");
      const afterHeadingStyle = style("edit-wv-after-heading");
      near(parseFloat(afterHeadingStyle.marginTop), 0, "Heading-gap direct webview-frame zero top margin");
      near(parseFloat(afterHeadingStyle.paddingTop), 32, "Heading-gap direct webview-frame uses 2em = 32px padding-top");
      near(parseFloat(afterHeadingStyle.paddingBottom), 18, "Heading-gap direct webview-frame keeps bottom padding");
      near(afterHeadingGuest.height, afterHeadingGuest.width * 9 / 16, "Heading-gap direct webview-frame guest keeps 16:9 height");
      near(afterHeadingRect.height, afterHeadingGuest.height + 32 + 18, "Heading-gap direct webview-frame border box measures guest + paddings");

      // Excluded and zero-sized WebView hosts remain untouched
      for (const id of ["edit-wv-zero-frame", "edit-wv-flex-frame", "canvas-wv-frame", "dataview-wv-frame"]) {
        const el = document.getElementById(id);
        if (el.hasAttribute("data-rl-video-embed") || el.hasAttribute("data-rl-embed-kind")) {
          throw new Error(\`WebView host \${id} must not be tagged\`);
        }
      }
      if (document.getElementById("edit-wv-flex-wrapper").hasAttribute("data-rl-embed-wrapper")) {
        throw new Error("Real flex wrapper around .webview-frame must stay untouched");
      }
    });

    await check("Obsidian 1.16+ desktop .webview-frame reading embeds and dynamic guest lifecycle work cleanly", async () => {
      const extP = rect("read-wv-external-p");
      const ext = rect("read-wv-external-frame");
      near(ext.width, 800 * 0.80, "Read external webview-frame video width");
      near(ext.height, ext.width * 9 / 16, "Read external webview-frame 16:9 height");
      near(rect("read-wv-external-guest").height, ext.height, "Read external guest fills frame height");
      near(ext.left - extP.left, (extP.width - ext.width) / 2, "Read external webview-frame centered");
      near(parseFloat(style("read-wv-external-p").marginTop), 16, "Read external webview-frame top margin");
      near(parseFloat(style("read-wv-external-p").marginBottom), 24, "Read external webview-frame bottom margin");
      near(parseFloat(style("read-wv-external-frame").borderRadius), 14, "Read external webview-frame radius");

      if (document.getElementById("read-wv-clipped-wrapper").getAttribute("data-rl-embed-wrapper") !== "media") {
        throw new Error("Reading clipped div around .webview-frame must get data-rl-embed-wrapper=media");
      }
      const readClip = rect("read-wv-clipped-frame");
      near(readClip.width, 800 * 0.80, "Read clipped WebView Spotify width");
      near(readClip.height, 380, "Read clipped WebView Spotify height");
      near(readClip.left - rect("read-wv-clipped-el").left, (800 - readClip.width) / 2, "Read clipped WebView Spotify centered");

      const readNe = rect("read-wv-netease-frame");
      near(readNe.width, 330, "Read WebView NetEase keeps 330px");
      near(readNe.height, 86, "Read WebView NetEase keeps 86px");
      near(readNe.left - rect("read-wv-netease-el").left, (800 - 330) / 2, "Read WebView NetEase centered");

      document.body.classList.add("rl-read-generic-embeds");
      try {
        const cal = rect("read-wv-cal-frame");
        near(cal.width, 800 * 0.80, "Read wide WebView calendar caps at 80%");
        near(cal.height, 600, "Read wide WebView calendar preserves 600px height");
        near(cal.left - rect("read-wv-cal-el").left, (800 - cal.width) / 2, "Read wide WebView calendar centered");
        near(parseFloat(style("read-wv-cal-el").marginTop), 16, "Read WebView generic top margin");
        near(parseFloat(style("read-wv-cal-el").marginBottom), 24, "Read WebView generic bottom margin");
        near(parseFloat(style("read-wv-cal-frame").borderRadius), 14, "Read WebView generic radius");
        near(parseFloat(style("read-wv-cal-guest").borderRadius), 14, "Read WebView generic guest inherits radius");

        const narrow = rect("read-wv-narrow-frame");
        near(narrow.width, 500, "Read narrow WebView map preserves 500px");
        near(narrow.left - rect("read-wv-narrow-el").left, (800 - 500) / 2, "Read narrow WebView map centered");
      } finally {
        document.body.classList.remove("rl-read-generic-embeds");
      }

      near(rect("read-wv-callout-yt").width, 600 * 0.68, "Read Callout WebView YouTube 68% width");
      near(rect("read-wv-callout-sp").width, 600 * 0.68, "Read Callout WebView Spotify 68% width");

      // Dynamic guest insertion, src swap, and removal inside .webview-frame + wrapper
      const dynFrame = document.getElementById("edit-wv-dynamic-frame");
      const dynWrapper = document.getElementById("edit-wv-dynamic-wrapper");
      if (dynFrame.hasAttribute("data-rl-video-embed") || dynFrame.hasAttribute("data-rl-embed-kind")) {
        throw new Error("Empty .webview-frame without guest must remain untagged");
      }
      const guest = document.createElement("webview");
      guest.setAttribute("src", "https://open.spotify.com/embed/track/LazyWv");
      dynFrame.append(guest);
      await flush();
      if (dynFrame.getAttribute("data-rl-embed-kind") !== "responsive-audio" || dynWrapper.getAttribute("data-rl-embed-wrapper") !== "media") {
        throw new Error("Lazy guest insertion must classify .webview-frame and its wrapper");
      }
      guest.setAttribute("src", "https://www.youtube.com/embed/SwapWv");
      await flush();
      if (!dynFrame.hasAttribute("data-rl-video-embed") || dynFrame.hasAttribute("data-rl-embed-kind")) {
        throw new Error("Guest src switch to YouTube must swap markers cleanly");
      }
      guest.remove();
      await flush();
      if (dynFrame.hasAttribute("data-rl-video-embed") || dynWrapper.hasAttribute("data-rl-embed-wrapper")) {
        throw new Error("Removing guest webview must clear host and wrapper markers");
      }
    });

    await check("Reading local .image-embed centers, caps width, preserves explicit width, and applies heading gap", async () => {
      for (const id of ["read-local-img", "read-local-sized-img", "read-local-oversized-img", "read-after-heading-local-img"]) {
        await document.getElementById(id).decode();
      }
      const pRect = rect("read-local-img-p");
      const imgRect = rect("read-local-img");
      near(imgRect.width, 800 * 0.80, "Read local image capped at 80%");
      near(imgRect.height, imgRect.width * 800 / 1200, "Read local image preserves aspect ratio");
      near(imgRect.left - pRect.left, (pRect.width - imgRect.width) / 2, "Read local image centered");
      near(parseFloat(style("read-local-img").borderRadius), 14, "Read local image border radius");
      near(parseFloat(style("read-local-img-p").marginTop), 16, "Read local image paragraph top margin");
      near(parseFloat(style("read-local-img-p").marginBottom), 24, "Read local image paragraph bottom margin");

      const sizedP = rect("read-local-sized-p");
      const sizedImg = rect("read-local-sized-img");
      near(sizedImg.width, 250, "Read local image preserves explicit width=250");
      near(sizedImg.left - sizedP.left, (sizedP.width - 250) / 2, "Read sized local image centered");
      near(parseFloat(style("read-local-sized-img").borderRadius), 14, "Read sized local image border radius");

      near(rect("read-local-oversized-img").width, 800 * 0.80, "Read oversized local image width=1600 still capped at 80%");

      near(parseFloat(style("read-after-heading-local-img-el").marginTop), 20, "Read heading -> local .image-embed uses 1.25em = 20px gap");
      near(parseFloat(style("read-after-heading-local-img-p").marginTop), 0, "Inner paragraph top margin zeroed after heading for local .image-embed");
    });

    await check("Edit standalone vs inline, same-line multi-image, Callout inline, and backdrop padding", async () => {
      for (const id of [
        "edit-standalone-img", "edit-inline-img-1", "edit-inline-img-2",
        "edit-same-line-img-a", "edit-same-line-img-b", "edit-callout-inline-img",
      ]) {
        await document.getElementById(id).decode();
      }
      // Standalone edit image after heading: centered, radius 10px, 6px backdrop padding, heading-gap-body-image-em (unset -> fallback? wait set 0 or verify padding-top)
      const standaloneLine = rect("edit-standalone-img-after-heading");
      const standaloneImg = rect("edit-standalone-img");
      near(standaloneImg.width, 280, "Standalone edit image keeps explicit width=280");
      near(standaloneImg.left - standaloneLine.left, (standaloneLine.width - standaloneImg.width) / 2, "Standalone edit image centered");
      near(parseFloat(style("edit-standalone-img").borderRadius), 10, "Standalone edit image gets plugin radius");
      near(parseFloat(style("edit-standalone-img").paddingLeft), 6, "Standalone detected backdrop keeps 6px padding");

      // Inline edit mixed text + 2 images: stays inline on same flow, keeps explicit width, no plugin radius, no 6px backdrop padding, uses paragraph heading gap (0.3em = 4.8px)
      const inlineLine = rect("edit-inline-img-after-heading");
      const inline1 = rect("edit-inline-img-1");
      const inline2 = rect("edit-inline-img-2");
      near(inline1.width, 135, "Inline edit image 1 keeps width=135");
      near(inline2.width, 100, "Inline edit image 2 keeps width=100");
      near(parseFloat(style("edit-inline-img-1").borderRadius), 0, "Inline edit image 1 has no plugin radius");
      near(parseFloat(style("edit-inline-img-2").borderRadius), 0, "Inline edit image 2 has no plugin radius");
      near(parseFloat(style("edit-inline-img-1").paddingLeft), 0, "Inline edit backdrop omits 6px padding");
      if (style("edit-inline-img-1").backgroundColor !== "rgb(220, 223, 228)") {
        throw new Error("Inline edit backdrop color missing: " + style("edit-inline-img-1").backgroundColor);
      }
      near(parseFloat(style("edit-inline-img-after-heading").paddingTop), 4.8, "Heading -> inline image line uses paragraph heading gap (0.3em = 4.8px)");
      near(parseFloat(style("edit-inline-img-after-heading").paddingBottom), 0, "Inline image line has no body image bottom padding");
      if (inline1.left - inlineLine.left < 20) {
        throw new Error("Inline edit image 1 should follow leading text, not start at left edge");
      }

      // Same-line two images in edit mode stay side by side on the same visual row
      const multiA = rect("edit-same-line-img-a");
      const multiB = rect("edit-same-line-img-b");
      near(multiA.width, 120, "Edit same-line image A width");
      near(multiB.width, 120, "Edit same-line image B width");
      near(multiA.top, multiB.top, "Edit same-line two images share same visual row");
      if (multiB.left <= multiA.right - 1) {
        throw new Error("Edit same-line image B should sit to the right of image A");
      }
      near(parseFloat(style("edit-same-line-img-a").borderRadius), 0, "Edit same-line image has no plugin radius");

      // Edit Callout inline paragraph stays unmarked, left-aligned, keeps explicit 24px size and no Callout image radius
      const editCalloutP = document.getElementById("edit-callout-inline-p");
      if (editCalloutP.hasAttribute("data-rl-standalone-image")) {
        throw new Error("Edit Callout mixed paragraph must not receive data-rl-standalone-image");
      }
      near(rect("edit-callout-inline-img").width, 24, "Edit Callout inline image keeps width=24");
      near(parseFloat(style("edit-callout-inline-img").borderRadius), 0, "Edit Callout inline image has no Callout radius");
      if (style("edit-callout-inline-p").textAlign === "center") {
        throw new Error("Edit Callout inline paragraph must not be centered");
      }
    });

    await check("Reading inline, same-line multi, <br>-separated multi, Callout inline, and backdrop padding", async () => {
      for (const id of [
        "read-inline-img-1", "read-inline-img-2", "read-inline-ext-img",
        "read-same-line-img-a", "read-same-line-img-b", "read-br-img-a", "read-br-img-b", "read-callout-inline-img",
      ]) {
        await document.getElementById(id).decode();
      }
      // Mixed reading paragraph: NOT marked standalone, stays inline, no plugin radius, no image margins, paragraph heading gap (0.25em = 4px)
      const mixedP = document.getElementById("read-inline-mixed-p");
      if (mixedP.hasAttribute("data-rl-standalone-image")) {
        throw new Error("Reading mixed paragraph must not receive data-rl-standalone-image");
      }
      near(rect("read-inline-img-1").width, 135, "Read inline image 1 keeps width=135");
      near(rect("read-inline-img-2").width, 100, "Read inline image 2 keeps width=100");
      near(parseFloat(style("read-inline-img-1").borderRadius), 0, "Read inline image 1 has no plugin radius");
      near(parseFloat(style("read-inline-img-1").paddingLeft), 0, "Read inline backdrop omits 6px padding");
      if (style("read-inline-img-1").backgroundColor !== "rgb(220, 223, 228)") {
        throw new Error("Read inline backdrop color missing: " + style("read-inline-img-1").backgroundColor);
      }
      near(parseFloat(style("read-inline-mixed-el").marginTop), 4, "Heading -> inline reading paragraph uses paragraph gap (0.25em = 4px), not 20px image gap");
      near(parseFloat(style("read-inline-mixed-p").marginTop), 0, "Inline reading paragraph keeps body paragraph top margin (0px), not 16px image margin");
      near(parseFloat(style("read-inline-mixed-p").marginBottom), 8, "Inline reading paragraph keeps body paragraph bottom spacing (0.5em = 8px), not 24px image margin");

      // Inline external <img> preserves explicit width=24 (not overridden by width: auto !important)
      near(rect("read-inline-ext-img").width, 24, "Read inline external img preserves explicit width=24");
      near(parseFloat(style("read-inline-ext-img").borderRadius), 0, "Read inline external img has no plugin radius");

      // Same-line two images stay side by side on the same visual row
      if (document.getElementById("read-same-line-multi-p").hasAttribute("data-rl-standalone-image")) {
        throw new Error("Reading same-line multi-image paragraph must not receive data-rl-standalone-image");
      }
      const rMultiA = rect("read-same-line-img-a");
      const rMultiB = rect("read-same-line-img-b");
      near(rMultiA.top, rMultiB.top, "Read same-line two images share same visual row");
      if (rMultiB.left <= rMultiA.right - 1) {
        throw new Error("Read same-line image B should sit to the right of image A");
      }

      // <br>-separated consecutive images remain standalone, centered, stacked, with plugin radius and 6px backdrop padding
      const brP = document.getElementById("read-br-multi-p");
      if (!brP.hasAttribute("data-rl-standalone-image")) {
        throw new Error("Reading <br>-separated images must receive data-rl-standalone-image");
      }
      const brPRect = rect("read-br-multi-p");
      const brA = rect("read-br-img-a");
      const brB = rect("read-br-img-b");
      near(brA.left - brPRect.left, (brPRect.width - brA.width) / 2, "Read <br> image A centered");
      near(brB.left - brPRect.left, (brPRect.width - brB.width) / 2, "Read <br> image B centered");
      if (brB.top <= brA.bottom - 1) {
        throw new Error("Read <br> images should stack vertically");
      }
      near(parseFloat(style("read-br-img-a").borderRadius), 14, "Read <br> standalone image gets plugin radius");
      near(parseFloat(style("read-br-img-a").paddingLeft), 6, "Read standalone detected backdrop keeps 6px padding");

      // Read Callout inline paragraph stays unmarked, left-aligned, keeps explicit 24px size and no Callout image radius
      const readCalloutP = document.getElementById("read-callout-inline-p");
      if (readCalloutP.hasAttribute("data-rl-standalone-image")) {
        throw new Error("Read Callout mixed paragraph must not receive data-rl-standalone-image");
      }
      near(rect("read-callout-inline-img").width, 24, "Read Callout inline image keeps width=24");
      near(parseFloat(style("read-callout-inline-img").borderRadius), 0, "Read Callout inline image has no Callout radius");
      if (style("read-callout-inline-p").textAlign === "center") {
        throw new Error("Read Callout inline paragraph must not be centered");
      }
    });

    await check("Reading body and edit/read Callout standalone external images preserve explicit widths while capping oversized images", async () => {
      for (const id of ["read-ext-sized-img", "read-ext-oversized-img", "edit-callout-ext-sized-img", "read-callout-ext-sized-img"]) {
        await document.getElementById(id).decode();
      }
      const bodyP = rect("read-ext-sized-p");
      const bodyImg = rect("read-ext-sized-img");
      near(bodyImg.width, 380, "Read external image preserves width=380");
      near(bodyImg.left - bodyP.left, (bodyP.width - 380) / 2, "Read external image centered");
      near(parseFloat(style("read-ext-sized-img").borderRadius), 14, "Read external image radius");

      near(rect("read-ext-oversized-img").width, 800 * 0.80, "Read oversized external image width=1600 capped at 80%");

      const editCalloutP = rect("edit-callout-ext-sized-p");
      const editCalloutImg = rect("edit-callout-ext-sized-img");
      near(editCalloutImg.width, 360, "Edit Callout external image preserves width=360");
      near(editCalloutImg.left - editCalloutP.left, (editCalloutP.width - 360) / 2, "Edit Callout external image centered");
      near(parseFloat(style("edit-callout-ext-sized-img").borderRadius), 9, "Edit Callout external image radius");

      const readCalloutP = rect("read-callout-ext-sized-p");
      const readCalloutImg = rect("read-callout-ext-sized-img");
      near(readCalloutImg.width, 360, "Read Callout external image preserves width=360");
      near(readCalloutImg.left - readCalloutP.left, (readCalloutP.width - 360) / 2, "Read Callout external image centered");
      near(parseFloat(style("read-callout-ext-sized-img").borderRadius), 10, "Read Callout external image radius");
    });

    await check("Edit blockquote images and embeds center cleanly without ghost wrapping, respect independent switches and heading gaps", async () => {
      for (const id of ["edit-quote-img", "edit-quote-after-heading-img"]) {
        await document.getElementById(id).decode();
      }
      const imgLine = rect("edit-quote-img-line");
      const img = rect("edit-quote-img");
      near(img.width, 420, "Edit quote image preserves width=420");
      near(img.left - (imgLine.left + 11), (imgLine.width - 11 - img.width) / 2, "Edit quote image centered in blockquote content box despite hanging indent", 1.5);
      near(parseFloat(style("edit-quote-img").borderRadius), 11, "Edit quote image radius");
      near(parseFloat(style("edit-quote-img-line").paddingTop), 10, "Edit quote image top padding");
      near(parseFloat(style("edit-quote-img-line").paddingBottom), 14, "Edit quote image bottom padding");
      near(imgLine.height, img.height + 10 + 14, "Edit quote image has no ghost line wrap or extra buffer rows");

      // Independent from rl-edit-images module switch
      document.body.classList.remove("rl-edit-images");
      try {
        near(parseFloat(style("edit-quote-img").borderRadius), 11, "Edit quote image unaffected when rl-edit-images is off");
      } finally {
        document.body.classList.add("rl-edit-images");
      }

      // Edit quote heading gap overrides both embed top padding and blockquote paragraph gap (20px)
      near(parseFloat(style("edit-quote-after-heading-img-line").paddingTop), 7, "Edit quote heading -> image gap 7px");
      near(parseFloat(style("edit-quote-after-heading-video-line").paddingTop), 8, "Edit quote heading -> video gap 8px");
      document.body.classList.add("rl-edit-generic-embeds");
      try {
        near(parseFloat(style("edit-quote-after-heading-generic-line").paddingTop), 8, "Edit quote heading -> generic gap 8px overrides 20px paragraph gap");
      } finally {
        document.body.classList.remove("rl-edit-generic-embeds");
      }

      // Edit quote WebView YouTube (hanging indent 11px vs 11.6px span must NOT wrap)
      const ytLine = rect("edit-quote-wv-yt-line");
      const yt = rect("edit-quote-wv-yt");
      const ytInnerWidth = ytLine.width - 11;
      near(yt.width, ytInnerWidth * 0.72, "Edit quote WebView YouTube 72% width", 2);
      near(yt.height, yt.width * 315 / 560, "Edit quote WebView YouTube aspect ratio", 2);
      near(ytLine.height, yt.height + 10 + 14, "Edit quote WebView YouTube has no ghost line wrap", 2);
      near(parseFloat(style("edit-quote-wv-yt").borderRadius), 11, "Edit quote WebView YouTube radius");
      near(parseFloat(style("edit-quote-wv-yt-guest").borderRadius), 11, "Edit quote WebView guest inherits radius");

      // Edit quote wrapped Spotify & blockquote radius switch isolation
      if (document.getElementById("edit-quote-sp-wrapper").getAttribute("data-rl-embed-wrapper") !== "media") {
        throw new Error("Edit quote Spotify wrapper missing data-rl-embed-wrapper=media");
      }
      const sp = rect("edit-quote-sp");
      near(sp.width, (rect("edit-quote-sp-wrap-line").width - 11) * 0.72, "Edit quote wrapped Spotify 72% width", 2);
      near(parseFloat(style("edit-quote-sp").borderRadius), 11, "Edit quote audio gets blockquote radius");
      document.body.classList.remove("rl-edit-blockquote-image-radius");
      try {
        near(parseFloat(style("edit-quote-sp").borderRadius), 0, "Edit quote audio unrounded when blockquote radius is 0", 0);
      } finally {
        document.body.classList.add("rl-edit-blockquote-image-radius");
      }

      // Edit quote generic wrapper
      if (document.getElementById("edit-quote-gen-wrapper").getAttribute("data-rl-embed-wrapper") !== "generic") {
        throw new Error("Edit quote generic wrapper missing data-rl-embed-wrapper=generic");
      }
      document.body.classList.add("rl-edit-generic-embeds");
      try {
        const genLine = rect("edit-quote-gen-wrap-line");
        const gen = rect("edit-quote-gen");
        near(gen.width, 440, "Edit quote generic keeps 440px below 72% cap");
        near(genLine.height, 220 + 10 + 14, "Edit quote generic has no ghost wrap", 2);
        near(parseFloat(style("edit-quote-gen").borderRadius), 11, "Edit quote generic radius");
      } finally {
        document.body.classList.remove("rl-edit-generic-embeds");
      }

      // Standalone local blockquote video vs mixed-text blockquote video
      if (!document.getElementById("edit-quote-local-video-embed").hasAttribute("data-rl-video-embed")) {
        throw new Error("Standalone edit quote .video-embed must get data-rl-video-embed");
      }
      near(parseFloat(style("edit-quote-local-video").borderRadius), 11, "Edit quote standalone local video radius");
      if (document.getElementById("edit-quote-mixed-video").hasAttribute("data-rl-video-embed")) {
        throw new Error("Mixed-text edit quote <video> must not get data-rl-video-embed");
      }
      near(parseFloat(style("edit-quote-mixed-video").borderRadius), 0, "Mixed-text edit quote <video> stays unstyled");
      near(parseFloat(style("edit-quote-mixed-video-line").paddingTop), 0, "Mixed-text edit quote line gets no embed padding");
    });

    await check("Read blockquote images, multi-embed coexistence, generic wrapper, heading gaps, and switch isolation work", async () => {
      for (const id of ["read-quote-img", "read-quote-local-img", "read-quote-after-heading-img"]) {
        await document.getElementById(id).decode();
      }
      const quoteBox = rect("read-quote-main");
      const img = rect("read-quote-img");
      near(img.width, 420, "Read quote online image preserves width=420");
      near(img.left - quoteBox.left, (quoteBox.width - 420) / 2, "Read quote online image centered", 2);
      near(parseFloat(style("read-quote-img").borderRadius), 13, "Read quote online image radius");
      near(parseFloat(style("read-quote-img-p").marginTop), 11, "Read quote image top margin");
      near(parseFloat(style("read-quote-img-p").marginBottom), 15, "Read quote image bottom margin");

      const localImg = rect("read-quote-local-img");
      near(localImg.width, 320, "Read quote local image preserves width=320");
      near(localImg.left - quoteBox.left, (quoteBox.width - 320) / 2, "Read quote local image centered", 2);
      near(parseFloat(style("read-quote-local-img").borderRadius), 13, "Read quote local image radius");

      // Multiple direct embed cards in the same reading blockquote both classify cleanly
      if (!document.getElementById("read-quote-wv-yt").hasAttribute("data-rl-video-embed")) {
        throw new Error("Read quote YouTube webview-frame missing data-rl-video-embed alongside sibling embeds");
      }
      if (document.getElementById("read-quote-wv-sp").getAttribute("data-rl-embed-kind") !== "responsive-audio") {
        throw new Error("Read quote Spotify webview-frame missing responsive-audio alongside sibling embeds");
      }
      const yt = rect("read-quote-wv-yt");
      near(yt.width, quoteBox.width * 0.74, "Read quote WebView YouTube 74% width", 2);
      near(yt.left - quoteBox.left, (quoteBox.width - yt.width) / 2, "Read quote WebView YouTube centered", 2);
      near(parseFloat(style("read-quote-wv-yt").borderRadius), 13, "Read quote WebView YouTube radius");
      near(parseFloat(style("read-quote-wv-yt-guest").borderRadius), 13, "Read quote WebView guest inherits radius");

      const sp = rect("read-quote-wv-sp");
      near(sp.width, quoteBox.width * 0.74, "Read quote WebView Spotify 74% width", 2);
      near(parseFloat(style("read-quote-wv-sp").borderRadius), 13, "Read quote WebView Spotify radius");

      // Generic wrapper in reading blockquote + heading gap
      if (document.getElementById("read-quote-gen-wrapper").getAttribute("data-rl-embed-wrapper") !== "generic") {
        throw new Error("Read quote generic wrapper missing data-rl-embed-wrapper=generic");
      }
      document.body.classList.add("rl-read-generic-embeds");
      try {
        const gen = rect("read-quote-gen");
        near(gen.width, 460, "Read quote generic keeps 460px below 74% cap");
        near(gen.left - quoteBox.left, (quoteBox.width - 460) / 2, "Read quote generic centered", 2);
        near(parseFloat(style("read-quote-gen").borderRadius), 13, "Read quote generic radius");
        near(parseFloat(style("read-quote-gen-wrapper").marginTop), 11, "Read quote generic wrapper top margin");
        near(parseFloat(style("read-quote-gen-wrapper").marginBottom), 15, "Read quote generic wrapper bottom margin");
        near(parseFloat(style("read-quote-after-heading-gen-wrapper").marginTop), 12, "Read quote heading -> generic wrapper gap 12px");
      } finally {
        document.body.classList.remove("rl-read-generic-embeds");
      }

      // Standalone local video vs mixed-text video in reading blockquote
      if (!document.getElementById("read-quote-local-video-embed").hasAttribute("data-rl-video-embed")) {
        throw new Error("Read quote standalone .video-embed must get data-rl-video-embed");
      }
      near(parseFloat(style("read-quote-local-video").borderRadius), 13, "Read quote local video radius");
      if (document.getElementById("read-quote-mixed-video").hasAttribute("data-rl-video-embed")) {
        throw new Error("Read quote mixed <video> must not get data-rl-video-embed");
      }
      near(parseFloat(style("read-quote-mixed-video").borderRadius), 0, "Read quote mixed <video> stays unstyled");

      // Read quote heading -> image gap & isolation from rl-read-images
      near(parseFloat(style("read-quote-after-heading-img-p").marginTop), 9, "Read quote heading -> image gap 9px");
      document.body.classList.remove("rl-read-images");
      try {
        near(parseFloat(style("read-quote-img").borderRadius), 13, "Read quote image unaffected when rl-read-images is off");
      } finally {
        document.body.classList.add("rl-read-images");
      }
    });

    await check("Line-break standalone images center, collapse single redundant <br>, preserve double <br>, and toggle cleanly", async () => {
      for (const id of ["read-line-br-img", "read-double-br-img", "edit-callout-br-img", "read-callout-br-img", "read-quote-br-img"]) {
        await document.getElementById(id).decode();
      }
      // Body single <br> vs double <br>
      const bodyImg = rect("read-line-br-img");
      const bodyP = rect("read-line-br-p");
      if (!document.getElementById("read-line-br-img").hasAttribute("data-rl-standalone-line-image")) {
        throw new Error("Body <br> standalone image missing data-rl-standalone-line-image");
      }
      if (!document.getElementById("read-line-br-after-break").hasAttribute("data-rl-standalone-image-break")) {
        throw new Error("Body redundant trailing <br> missing data-rl-standalone-image-break");
      }
      if (style("read-line-br-after-break").display !== "none") {
        throw new Error("Body redundant <br> must be display:none");
      }
      near(bodyImg.left - bodyP.left, (bodyP.width - bodyImg.width) / 2, "Body <br> image centered");
      near(parseFloat(style("read-line-br-img").borderRadius), 14, "Body <br> image radius");
      const singleGap = rect("read-line-br-after").top - bodyImg.bottom;
      near(singleGap, 24, "Single <br> leaves only margin-block-end (24px) with no extra blank line", 5);

      if (style("read-double-br-break-1").display !== "none" || style("read-double-br-break-2").display === "none") {
        throw new Error("Double <br><br> must collapse only the first break and keep the second");
      }
      const doubleGap = rect("read-double-br-after").top - rect("read-double-br-img").bottom;
      if (doubleGap - singleGap < 15) {
        throw new Error(\`Double <br><br> should preserve manual blank line (\${doubleGap} vs \${singleGap})\`);
      }

      // Edit Callout, Read Callout, and Read Blockquote <br> standalone images
      for (const [imgId, pId, brId, radius] of [
        ["edit-callout-br-img", "edit-callout-br-p", "edit-callout-br-after-break", 9],
        ["read-callout-br-img", "read-callout-br-p", "read-callout-br-after-break", 10],
        ["read-quote-br-img", "read-quote-br-p", "read-quote-br-after-break", 13],
      ]) {
        const imgEl = document.getElementById(imgId);
        if (!imgEl.hasAttribute("data-rl-standalone-line-image")) throw new Error(imgId + " missing line-image marker");
        if (style(brId).display !== "none") throw new Error(brId + " must collapse redundant <br>");
        const box = rect(imgId);
        const parent = rect(pId);
        near(box.left - parent.left, (parent.width - box.width) / 2, imgId + " centered", 2);
        near(parseFloat(style(imgId).borderRadius), radius, imgId + " radius");
      }

      // Toggle OFF -> removes markers, centering, radius, and restores <br>
      lineBreakEdit = false;
      lineBreakRead = false;
      imageLayout.refresh();
      try {
        for (const imgId of ["read-line-br-img", "edit-callout-br-img", "read-callout-br-img", "read-quote-br-img"]) {
          if (document.getElementById(imgId).hasAttribute("data-rl-standalone-line-image")) {
            throw new Error(imgId + " kept line-image marker when toggle off");
          }
          near(parseFloat(style(imgId).borderRadius), 0, imgId + " drops radius when toggle off");
        }
        if (style("read-line-br-after-break").display === "none") {
          throw new Error("Redundant <br> must restore display when toggle off");
        }
      } finally {
        lineBreakEdit = true;
        lineBreakRead = true;
        imageLayout.refresh();
      }
    });

    await check("Standalone list images stay left-aligned with unified container radius, pure-image table cells get container radius, and mixed cells/table embeds stay isolated", async () => {
      for (const id of [
        "edit-list-tab-img", "edit-quote-list-img", "edit-callout-list-img", "read-callout-list-img",
        "read-quote-list-img", "read-list-p-img", "read-list-br-img", "read-list-inline-img",
        "edit-table-img", "edit-table-local-img", "edit-table-br-img", "edit-table-mixed-img", "edit-table-active-img",
        "edit-callout-table-img", "edit-quote-table-img",
        "read-table-img", "read-table-local-img", "read-table-br-img", "read-table-mixed-img",
        "read-callout-table-img", "read-quote-table-img",
      ]) {
        await document.getElementById(id).decode();
      }
      // Edit body Tab-indented list image & blockquote list image: left-aligned + container radius
      const tabLine = rect("edit-list-tab-img-line");
      const tabImg = rect("edit-list-tab-img");
      if (tabImg.left - tabLine.left > 80) throw new Error("Edit Tab-indented list image must stay left-aligned, not centered");
      near(parseFloat(style("edit-list-tab-img").borderRadius), 10, "Edit body list image radius");

      const quoteListLine = rect("edit-quote-list-img-line");
      const quoteListImg = rect("edit-quote-list-img");
      if (quoteListImg.left - quoteListLine.left > 80) throw new Error("Edit quote list image must stay left-aligned");
      near(parseFloat(style("edit-quote-list-img").borderRadius), 11, "Edit quote list image radius");

      // Read body, Callout (edit & read), and blockquote list images: left-aligned + container radius
      for (const [imgId, liId, radius] of [
        ["read-list-p-img", "read-list-p-li", 14],
        ["read-list-br-img", "read-list-br-li", 14],
        ["edit-callout-list-img", "edit-callout-list-li", 9],
        ["read-callout-list-img", "read-callout-list-li", 10],
        ["read-quote-list-img", "read-quote-list-li", 13],
      ]) {
        const imgBox = rect(imgId);
        const liBox = rect(liId);
        if (imgBox.left - liBox.left > 60) throw new Error(imgId + " must stay left-aligned inside list item");
        near(parseFloat(style(imgId).borderRadius), radius, imgId + " radius");
      }
      // List <br> after standalone line-image stays visible because list image stays inline
      if (style("read-list-br-after-break").display === "none") {
        throw new Error("List <br> after inline list image must NOT be hidden");
      }
      if (rect("read-list-br-after").top < rect("read-list-br-img").bottom - 1) {
        throw new Error("List text after <br> must remain on the next line");
      }
      // Inline mixed list image stays untouched
      near(parseFloat(style("read-list-inline-img").borderRadius), 0, "Inline mixed list image keeps 0px radius");

      // Table embed cards stay completely excluded
      for (const id of ["edit-table-empty-wv", "read-table-empty-wv"]) {
        const el = document.getElementById(id);
        if (el.hasAttribute("data-rl-video-embed") || el.hasAttribute("data-rl-embed-kind")) {
          throw new Error(id + " inside table must stay untouched");
        }
      }
      // Pure-image table cells get data-rl-standalone-table-image and inherit enclosing container radius without breaking explicit widths
      for (const id of [
        "edit-table-img-wrapper", "edit-table-local-wrapper", "edit-callout-table-wrapper", "edit-quote-table-img-wrapper",
        "read-table-img-td", "read-table-local-td", "read-callout-table-td", "read-quote-table-img-td",
      ]) {
        if (!document.getElementById(id).hasAttribute("data-rl-standalone-table-image")) {
          throw new Error(id + " pure-image table container missing data-rl-standalone-table-image");
        }
      }
      for (const [imgId, radius, width] of [
        ["edit-table-img", 10, 250],
        ["edit-table-local-img", 10, 200],
        ["edit-table-active-img", 10, 180],
        ["edit-callout-table-img", 9, 160],
        ["edit-quote-table-img", 11, 160],
        ["read-table-img", 14, 250],
        ["read-table-local-img", 14, 200],
        ["read-callout-table-img", 10, 160],
        ["read-quote-table-img", 13, 160],
      ]) {
        near(parseFloat(style(imgId).borderRadius), radius, imgId + " radius");
        near(rect(imgId).width, width, imgId + " preserves explicit width", 2);
      }
      // Mixed-text and text+<br>+image table cells stay inline (unmarked, 0px radius, no line-image marker)
      for (const id of ["edit-table-br-wrapper", "edit-table-mixed-wrapper", "read-table-br-td", "read-table-mixed-td"]) {
        if (document.getElementById(id).hasAttribute("data-rl-standalone-table-image")) {
          throw new Error(id + " mixed table cell must NOT get data-rl-standalone-table-image");
        }
      }
      for (const imgId of ["edit-table-br-img", "edit-table-mixed-img", "read-table-br-img", "read-table-mixed-img"]) {
        if (document.getElementById(imgId).hasAttribute("data-rl-standalone-line-image")) {
          throw new Error(imgId + " inside table must NOT get data-rl-standalone-line-image");
        }
        near(parseFloat(style(imgId).borderRadius), 0, imgId + " mixed table image keeps 0px radius");
      }
    });

    await check("Canvas and DataviewJS iframes remain untouched", () => {
      if (document.getElementById("canvas-iframe").hasAttribute("data-rl-video-embed")) {
        throw new Error("Canvas iframe must be excluded");
      }
      if (document.getElementById("dataview-iframe").hasAttribute("data-rl-video-embed")) {
        throw new Error("DataviewJS iframe must be excluded");
      }
    });

    await check("Classifier stop() cleans up all attributes and inline custom properties", () => {
      classifier.stop();
      imageLayout.stop();
      const residuals = document.querySelectorAll("[data-rl-video-embed], [data-rl-embed-kind], [data-rl-embed-sized], [data-rl-embed-author-cap], [data-rl-audio-embed], [data-rl-embed-wrapper], p[data-rl-standalone-image], li[data-rl-standalone-image], [data-rl-standalone-table-image], [data-rl-standalone-line-image], [data-rl-standalone-image-break]");
      if (residuals.length !== 0) {
        throw new Error(\`Residual classifier attributes after stop(): \${residuals.length}\`);
      }
      if (document.getElementById("edit-shorts-iframe").style.getPropertyValue("--rl-video-aspect-ratio") !== "") {
        throw new Error("Residual --rl-video-aspect-ratio after stop()");
      }
      if (document.getElementById("edit-wv-yt-frame").style.getPropertyValue("--rl-video-aspect-ratio") !== "") {
        throw new Error("Residual --rl-video-aspect-ratio on .webview-frame after stop()");
      }
      if (document.getElementById("edit-wv-netease-frame").style.getPropertyValue("--rl-embed-original-width") !== "") {
        throw new Error("Residual --rl-embed-original-width on .webview-frame after stop()");
      }
      if (document.getElementById("edit-apple-iframe").style.getPropertyValue("--rl-embed-author-max-width") !== "") {
        throw new Error("Residual --rl-embed-author-max-width after stop()");
      }
      if (document.getElementById("edit-netease-iframe").style.getPropertyValue("--rl-embed-original-width") !== "") {
        throw new Error("Residual --rl-embed-original-width after stop()");
      }
      classifier.start();
      imageLayout.start();
    });

    document.getElementById("result").textContent = results
      .map((r) => \`\${r.pass ? "PASS" : "FAIL"}: \${r.name}\${r.error ? " — " + r.error : ""}\`)
      .join("\\n");
    globalThis.videoFixture = { results };
  })();
`;

const bundle = await build({
  stdin: {
    contents: runnerCode,
    resolveDir: root,
    loader: "ts",
  },
  plugins: [{
    name: "obsidian-browser-stub",
    setup(pluginBuild) {
      pluginBuild.onResolve({ filter: /^obsidian$/ }, () => ({ path: "obsidian", namespace: "obsidian-stub" }));
      pluginBuild.onLoad({ filter: /.*/, namespace: "obsidian-stub" }, () => ({
        contents: "export const editorLivePreviewField = undefined;",
      }));
    },
  }],
  bundle: true,
  format: "esm",
  write: false,
});

const routes = new Map([
  ["/", ["text/html", await readFile(new URL("../tests/images/video-layout.html", import.meta.url))]],
  ["/styles.css", ["text/css", await readFile(new URL("../styles.css", import.meta.url))]],
  ["/runner.js", ["text/javascript", Buffer.from(bundle.outputFiles[0].contents)]],
]);

const browser = await chromium.launch({
  headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
    : { channel: process.env.PLAYWRIGHT_CHANNEL || "msedge" }),
});

try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 1000 } });
  page.on("pageerror", (error) => { console.error(error); process.exitCode = 1; });
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.hostname === "video-layout.test") {
      const hit = routes.get(url.pathname);
      return hit
        ? route.fulfill({ contentType: hit[0], body: hit[1] })
        : route.fulfill({ status: 404, body: "" });
    }
    // Stub external embed iframe loads so Chromium renders frames cleanly offline.
    return route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><body style='margin:0;background:#1e293b;color:#e2e8f0;font:14px sans-serif;display:grid;place-items:center;height:100vh'>Embed Stub</body>",
    });
  });

  await page.goto("http://video-layout.test/");
  await page.waitForFunction(() => Array.isArray(globalThis.videoFixture?.results), undefined, { timeout: 30000 });
  const results = await page.evaluate(() => globalThis.videoFixture.results);
  for (const [name, check] of [
    ["Dataview blocks preserve their own layout in Live Preview and reading view", checkDataviewLayout],
    ["Embedded notes use reading typography and image settings in both views", checkMarkdownEmbedLayout],
  ]) {
    const fixture = await browser.newPage();
    try {
      await check(fixture);
      results.push({ name, pass: true });
    } catch (error) {
      results.push({ name, pass: false, error: error.message });
    } finally {
      await fixture.close();
    }
  }
  for (const r of results) {
    console.log(`${r.pass ? "PASS" : "FAIL"}: ${r.name}${r.error ? ` — ${r.error}` : ""}`);
  }
  console.log(`${results.filter((r) => r.pass).length}/${results.length} media & embed layout checks passed`);
  if (results.some((r) => !r.pass)) process.exitCode = 1;

  const screenshot = new URL("../node_modules/.cache/refined-layout/video-layout-regression.png", import.meta.url);
  await mkdir(new URL(".", screenshot), { recursive: true });
  await page.screenshot({ path: fileURLToPath(screenshot), fullPage: true });
  console.log(`Screenshot: ${fileURLToPath(screenshot)}`);
} finally {
  await browser.close();
}
