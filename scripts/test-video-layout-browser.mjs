import { readFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright-core";

const root = fileURLToPath(new URL("../", import.meta.url));
const runnerCode = `
  import { VideoEmbedClassifier } from "./src/video-embed";

  const classifier = new VideoEmbedClassifier();
  classifier.start();

  const rect = (id) => document.getElementById(id).getBoundingClientRect();
  const style = (id) => getComputedStyle(document.getElementById(id));
  const results = [];
  const check = async (name, fn) => {
    try {
      await fn();
      results.push({ name, pass: true });
    } catch (error) {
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
      near(parseFloat(style("edit-local-video").borderTopWidth), 2, "Border width");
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

    await check("Edit direct Obsidian YouTube proxy iframe centered, 85% width, 16:9, margins", () => {
      const el = document.getElementById("edit-obsidian-yt-iframe");
      if (!el.hasAttribute("data-rl-video-embed")) throw new Error("Missing data-rl-video-embed on releases.obsidian.md/youtube");
      const content = el.parentElement.getBoundingClientRect();
      const iframe = rect("edit-obsidian-yt-iframe");
      near(iframe.width, 800 * 0.85, "Obsidian YouTube proxy width");
      near(iframe.height, iframe.width * 9 / 16, "Obsidian YouTube proxy 16:9 height");
      near(iframe.left - content.left, (content.width - iframe.width) / 2, "Obsidian YouTube proxy centered");
      near(parseFloat(style("edit-obsidian-yt-iframe").marginTop), 12, "Top margin");
      near(parseFloat(style("edit-obsidian-yt-iframe").marginBottom), 18, "Bottom margin");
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
      near(sp.top - spLine.top, 10, "Live Preview span Spotify top padding");
      near(spLine.bottom - sp.bottom, 16, "Live Preview span Spotify bottom padding");
      near(spLine.height, 380 + 10 + 16, "No extra cm-widgetBuffer rows for span.cm-html-embed Spotify");

      const amEl = document.getElementById("edit-span-apple-iframe");
      if (amEl.getAttribute("data-rl-embed-kind") !== "responsive-audio") throw new Error("Missing responsive-audio on span.cm-html-embed Apple Music");
      const amLine = rect("edit-span-apple-line");
      const am = rect("edit-span-apple-iframe");
      near(am.width, 660, "Live Preview span Apple Music capped at 660px");
      near(am.height, 150, "Live Preview span Apple Music keeps 150px height");
      near(am.left - amLine.left, (amLine.width - am.width) / 2, "Live Preview span Apple Music centered");
      near(amLine.height, 150 + 10 + 16, "No extra cm-widgetBuffer rows for span.cm-html-embed Apple Music");

      const mixed = document.getElementById("edit-span-mixed-spotify");
      if (mixed.hasAttribute("data-rl-embed-kind")) throw new Error("Mixed text + span.cm-html-embed must not be tagged");

      document.body.classList.add("rl-edit-generic-embeds");
      const genLine = rect("edit-span-generic-line");
      const gen = rect("edit-span-generic-iframe");
      near(gen.width, 500, "Live Preview span generic keeps 500px width");
      near(gen.height, 260, "Live Preview span generic keeps 260px height");
      near(gen.left - genLine.left, (genLine.width - gen.width) / 2, "Live Preview span generic centered");
      near(genLine.height, 260 + 10 + 16, "No extra cm-widgetBuffer rows for span.cm-html-embed generic");
      document.body.classList.remove("rl-edit-generic-embeds");
    });

    await check("Edit real Spotify legacy playlist expands from 300px to 85%, keeps 380px height and 12px radius, no border", () => {
      const el = document.getElementById("edit-spotify-iframe");
      if (el.hasAttribute("data-rl-video-embed")) throw new Error("Spotify must not get video marker");
      if (el.getAttribute("data-rl-embed-kind") !== "responsive-audio") throw new Error("Expected responsive-audio");
      const line = rect("edit-spotify-line");
      const iframe = rect("edit-spotify-iframe");
      near(iframe.width, 800 * 0.85, "Spotify expanded width");
      near(iframe.height, 380, "Spotify original 380px height preserved");
      near(iframe.left - line.left, (line.width - iframe.width) / 2, "Spotify centered");
      near(iframe.top - line.top, 10, "Audio top padding");
      near(line.bottom - iframe.bottom, 16, "Audio bottom padding");
      near(line.height, 380 + 10 + 16, "No extra cm-widgetBuffer rows");
      near(parseFloat(style("edit-spotify-iframe").borderRadius), 12, "Inline 12px border-radius preserved");
      near(parseFloat(style("edit-spotify-iframe").borderTopWidth), 0, "No forced border");
    });

    await check("Edit real Apple Music respects 660px cap, transparent background, no border/radius, and shrinks on 600px pane", () => {
      const el = document.getElementById("edit-apple-iframe");
      if (el.getAttribute("data-rl-embed-kind") !== "responsive-audio") throw new Error("Expected responsive-audio");
      const block = rect("edit-apple-block");
      const iframe = rect("edit-apple-iframe");
      near(iframe.width, 660, "Apple Music capped at 660px");
      near(iframe.height, 150, "Apple Music 150px height preserved");
      near(iframe.left - block.left, (block.width - iframe.width) / 2, "Apple Music centered");
      near(parseFloat(style("edit-apple-iframe").borderTopWidth), 0, "No forced border");
      near(parseFloat(style("edit-apple-iframe").borderRadius), 0, "No forced radius over transparent Apple Music card");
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
      near(iframe.left - block.left, (block.width - iframe.width) / 2, "Wrapped Spotify centered");
      near(iframe.top - block.top, 10, "Wrapper block top padding");
      near(block.bottom - iframe.bottom, 16, "Wrapper block bottom padding");

      if (document.getElementById("edit-real-flex-single").hasAttribute("data-rl-embed-wrapper")) {
        throw new Error("Real display:flex wrapper must stay conservatively untouched");
      }
      if (document.getElementById("edit-real-flex-spotify").hasAttribute("data-rl-embed-kind")) {
        throw new Error("Iframe inside real display:flex wrapper must not be tagged");
      }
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
      near(audio.top - line.top, 10, "Local audio top padding");
      near(line.bottom - audio.bottom, 16, "Local audio bottom padding");
      near(line.height, audio.height + 10 + 16, "No extra cm-widgetBuffer rows for local audio");

      const directEmbed = document.getElementById("edit-direct-audio-embed");
      if (!directEmbed.hasAttribute("data-rl-audio-embed")) throw new Error("Direct .cm-content > .audio-embed must be tagged");
      const content = rect("edit-content");
      const directAudio = rect("edit-direct-audio");
      near(directAudio.width, 800 * 0.85, "Direct local audio width");
      near(directAudio.left - content.left, (content.width - directAudio.width) / 2, "Direct local audio centered");
    });

    await check("Ordinary .cm-html-embed > p keeps its vertical margins and padding untouched by video rules", () => {
      // Temporarily isolate from rl-read-body (.markdown-rendered p) to test edit video rules directly.
      document.body.classList.remove("rl-read-body");
      near(parseFloat(style("edit-plain-html-p").marginTop), 19, "Plain HTML paragraph top margin untouched");
      near(parseFloat(style("edit-plain-html-p").marginBottom), 21, "Plain HTML paragraph bottom margin untouched");
      near(parseFloat(style("edit-plain-html-p").paddingTop), 7, "Plain HTML paragraph top padding untouched");
      near(parseFloat(style("edit-plain-html-p").paddingBottom), 9, "Plain HTML paragraph bottom padding untouched");
      document.body.classList.add("rl-read-body");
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
      near(iframeOn.width, 500, "Generic preserves original 500px width when on");
      near(iframeOn.height, 300, "Generic preserves original 300px height when on");
      near(iframeOn.left - lineOn.left, (lineOn.width - iframeOn.width) / 2, "Generic centered when on");
      near(iframeOn.top - lineOn.top, 10, "Generic reuses audio top padding");
      near(lineOn.bottom - iframeOn.bottom, 16, "Generic reuses audio bottom padding");
      near(rect("edit-generic-capped-iframe").width, 300, "Generic respects author max-width: 300px without enlarging");

      const readEl = rect("read-generic-el");
      const readFrame = rect("read-generic-iframe");
      near(readFrame.width, 500, "Read generic keeps 500px width");
      near(readFrame.height, 300, "Read generic keeps 300px height");
      near(readFrame.left - readEl.left, (readEl.width - readFrame.width) / 2, "Read generic centered");
      near(parseFloat(style("read-generic-el").marginTop), 14, "Read generic reuses audio top margin");
      near(parseFloat(style("read-generic-el").marginBottom), 20, "Read generic reuses audio bottom margin");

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

    await check("Edit Callout video, paragraph-wrapped audio, and direct audio use their own settings independently", () => {
      const video = rect("edit-callout-iframe");
      near(video.width, 600 * 0.70, "Edit Callout video 70% width");
      near(parseFloat(style("edit-callout-iframe").borderRadius), 12, "Edit Callout video radius");
      near(parseFloat(style("edit-callout-iframe").borderTopWidth), 3, "Edit Callout video border");

      const spotify = rect("edit-callout-spotify");
      near(spotify.width, 600 * 0.75, "Edit Callout audio 75% width");
      near(spotify.height, 152, "Edit Callout Spotify preserves 152px height");
      near(parseFloat(style("edit-callout-spotify").borderRadius), 12, "Edit Callout Spotify keeps 12px radius");

      const directSpotify = rect("edit-callout-direct-spotify");
      near(directSpotify.width, 600 * 0.75, "Direct .callout-content > iframe audio works alongside sibling paragraphs");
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
      near(parseFloat(style("read-yt-iframe").borderTopWidth), 4, "Read video border");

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
      near(sp.width, 800 * 0.85, "Read Spotify width");
      near(sp.height, 380, "Read Spotify height");
      near(sp.left - spP.left, (spP.width - sp.width) / 2, "Read Spotify centered");
      near(parseFloat(style("read-spotify-p").marginTop), 14, "Read audio top margin");
      near(parseFloat(style("read-spotify-p").marginBottom), 20, "Read audio bottom margin");

      const amEl = rect("read-apple-el");
      const am = rect("read-apple-iframe");
      near(am.width, 660, "Read Apple Music capped at 660px");
      near(am.height, 150, "Read Apple Music height");
      near(am.left - amEl.left, (amEl.width - am.width) / 2, "Read Apple Music centered");

      const divEl = rect("read-spotify-el-div");
      const divSp = rect("read-spotify-div-iframe");
      if (document.getElementById("read-spotify-wrapper").getAttribute("data-rl-embed-wrapper") !== "media") {
        throw new Error("Missing read media wrapper attribute");
      }
      near(divSp.width, 800 * 0.85, "Read wrapped Spotify width");
      near(divSp.height, 380, "Read wrapped Spotify height");
      near(divSp.left - divEl.left, (divEl.width - divSp.width) / 2, "Read wrapped Spotify centered");

      const neEl = rect("read-netease-el");
      const ne = rect("read-netease-iframe");
      near(ne.width, 330, "Read NetEase keeps 330px");
      near(ne.height, 86, "Read NetEase keeps 86px");
      near(ne.left - neEl.left, (neEl.width - ne.width) / 2, "Read NetEase centered");

      const audioP = rect("read-local-audio-p");
      const audio = rect("read-local-audio");
      near(audio.width, 800 * 0.85, "Read local audio width");
      near(audio.left - audioP.left, (audioP.width - audio.width) / 2, "Read local audio centered");

      const bareAudioEl = document.getElementById("read-bare-audio");
      if (!bareAudioEl.hasAttribute("data-rl-audio-embed")) throw new Error("Reading .el-audio > audio must be tagged");
      const elAudioRect = rect("read-el-audio");
      const bareRect = rect("read-bare-audio");
      near(bareRect.width, 800 * 0.85, "Reading .el-audio bare audio width");
      near(bareRect.left - elAudioRect.left, (elAudioRect.width - bareRect.width) / 2, "Reading .el-audio bare audio centered");
      near(parseFloat(style("read-el-audio").marginTop), 14, "Reading .el-audio top margin");
      near(parseFloat(style("read-el-audio").marginBottom), 20, "Reading .el-audio bottom margin");
    });

    await check("Reading heading followed by video or Spotify applies heading gap without stacking", () => {
      near(parseFloat(style("read-after-heading-el").marginTop), 24, "1.5em = 24px heading gap for video");
      near(parseFloat(style("read-after-heading-p").marginTop), 0, "Inner paragraph top margin zeroed for video");
      near(parseFloat(style("read-after-heading-audio-el").marginTop), 24, "1.5em = 24px heading gap for Spotify");
      near(parseFloat(style("read-after-heading-audio-p").marginTop), 0, "Inner paragraph top margin zeroed for Spotify");
    });

    await check("Reading Callout video and Apple Music use read.callout settings independently", () => {
      const iframe = rect("read-callout-iframe");
      near(iframe.width, 600 * 0.65, "Read Callout video 65% width");
      near(parseFloat(style("read-callout-iframe").borderRadius), 6, "Read Callout video radius");
      near(parseFloat(style("read-callout-iframe").borderTopWidth), 1, "Read Callout video border");

      const apple = rect("read-callout-apple");
      near(apple.width, 600 * 0.70, "Read Callout Apple Music 70% width (420px < 660px cap)");
      near(apple.height, 150, "Read Callout Apple Music preserves 150px height");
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
      const residuals = document.querySelectorAll("[data-rl-video-embed], [data-rl-embed-kind], [data-rl-embed-sized], [data-rl-embed-author-cap], [data-rl-audio-embed], [data-rl-embed-wrapper]");
      if (residuals.length !== 0) {
        throw new Error(\`Residual classifier attributes after stop(): \${residuals.length}\`);
      }
      if (document.getElementById("edit-shorts-iframe").style.getPropertyValue("--rl-video-aspect-ratio") !== "") {
        throw new Error("Residual --rl-video-aspect-ratio after stop()");
      }
      if (document.getElementById("edit-apple-iframe").style.getPropertyValue("--rl-embed-author-max-width") !== "") {
        throw new Error("Residual --rl-embed-author-max-width after stop()");
      }
      if (document.getElementById("edit-netease-iframe").style.getPropertyValue("--rl-embed-original-width") !== "") {
        throw new Error("Residual --rl-embed-original-width after stop()");
      }
      classifier.start();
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
