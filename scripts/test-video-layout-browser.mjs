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
  const check = (name, fn) => {
    try {
      fn();
      results.push({ name, pass: true });
    } catch (error) {
      results.push({ name, pass: false, error: error instanceof Error ? error.message : String(error) });
    }
  };
  const near = (actual, expected, message, tolerance = 1.5) => {
    if (Math.abs(actual - expected) > tolerance) {
      throw new Error(\`\${message}: expected \${expected}, got \${actual}\`);
    }
  };

  check("Edit local video-embed centered, sized, padded without buffer rows", () => {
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

  check("Edit YouTube inline iframe centered, 85% width, 16:9 ratio, no extra buffer rows", () => {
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

  check("Edit direct Obsidian YouTube proxy iframe centered, 85% width, 16:9, margins", () => {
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

  check("Edit vertical Shorts iframe preserves 315/560 aspect ratio", () => {
    const iframe = rect("edit-shorts-iframe");
    near(iframe.width, 800 * 0.85, "Shorts width");
    near(iframe.height, iframe.width * 560 / 315, "Shorts vertical height", 2);
  });

  check("Edit Bilibili cm-html-embed iframe tagged, centered, 85% width, 16:9", () => {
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

  check("Non-video Spotify iframe is ignored", () => {
    const el = document.getElementById("edit-spotify-iframe");
    if (el.hasAttribute("data-rl-video-embed")) throw new Error("Spotify iframe must not be tagged");
    const iframe = rect("edit-spotify-iframe");
    near(iframe.width, 560, "Default CSS width unchanged");
    near(iframe.height, 315, "Default CSS height unchanged");
  });

  check("Edit heading followed by video uses heading-gap spacing", () => {
    const paddingTop = parseFloat(style("edit-after-heading-line").paddingTop);
    near(paddingTop, 32, "Heading gap 2em = 32px overrides body video marginTopPx 12px");
  });

  check("Edit Callout video uses callout.video settings independently", () => {
    const iframe = rect("edit-callout-iframe");
    near(iframe.width, 600 * 0.70, "Edit Callout video 70% width");
    near(parseFloat(style("edit-callout-iframe").borderRadius), 12, "Edit Callout video radius");
    near(parseFloat(style("edit-callout-iframe").borderTopWidth), 3, "Edit Callout video border");
  });

  check("Reading YouTube paragraph video centered, 80% width, 16:9, owns margins", () => {
    const p = rect("read-yt-p");
    const iframe = rect("read-yt-iframe");
    near(iframe.width, 800 * 0.80, "Read YouTube width");
    near(iframe.height, iframe.width * 9 / 16, "Read YouTube 16:9 height");
    near(iframe.left - p.left, (p.width - iframe.width) / 2, "Read YouTube centered");
    near(parseFloat(style("read-yt-p").marginTop), 16, "Read video top margin");
    near(parseFloat(style("read-yt-p").marginBottom), 24, "Read video bottom margin");
    near(parseFloat(style("read-yt-iframe").borderRadius), 14, "Read video radius");
    near(parseFloat(style("read-yt-iframe").borderTopWidth), 4, "Read video border");
  });

  check("Reading Bilibili top-level HTML block centered, 80% width, owns margins", () => {
    const div = rect("read-bili-div");
    const iframe = rect("read-bili-iframe");
    near(iframe.width, 800 * 0.80, "Read Bilibili width");
    near(iframe.height, iframe.width * 9 / 16, "Read Bilibili 16:9 height");
    near(iframe.left - div.left, (div.width - iframe.width) / 2, "Read Bilibili centered");
    near(parseFloat(style("read-bili-div").marginTop), 16, "Read Bilibili top margin");
    near(parseFloat(style("read-bili-div").marginBottom), 24, "Read Bilibili bottom margin");
  });

  check("Reading local video-embed centered and capped at 80%", () => {
    const p = rect("read-local-p");
    const video = rect("read-local-video");
    near(video.width, 800 * 0.80, "Read local video width");
    near(video.left - p.left, (p.width - video.width) / 2, "Read local video centered");
  });

  check("Reading heading followed by video applies heading gap without stacking", () => {
    near(parseFloat(style("read-after-heading-el").marginTop), 24, "1.5em = 24px heading gap");
    near(parseFloat(style("read-after-heading-p").marginTop), 0, "Inner paragraph top margin zeroed");
  });

  check("Reading Callout video uses read.callout.video independently", () => {
    const iframe = rect("read-callout-iframe");
    near(iframe.width, 600 * 0.65, "Read Callout video 65% width");
    near(parseFloat(style("read-callout-iframe").borderRadius), 6, "Read Callout video radius");
    near(parseFloat(style("read-callout-iframe").borderTopWidth), 1, "Read Callout video border");
  });

  check("Canvas and DataviewJS iframes remain untouched", () => {
    if (document.getElementById("canvas-iframe").hasAttribute("data-rl-video-embed")) {
      throw new Error("Canvas iframe must be excluded");
    }
    if (document.getElementById("dataview-iframe").hasAttribute("data-rl-video-embed")) {
      throw new Error("DataviewJS iframe must be excluded");
    }
  });

  check("Classifier stop() cleans up attributes and inline aspect-ratio properties", () => {
    classifier.stop();
    if (document.querySelectorAll("iframe[data-rl-video-embed]").length !== 0) {
      throw new Error("Residual data-rl-video-embed attributes after stop()");
    }
    if (document.getElementById("edit-shorts-iframe").style.getPropertyValue("--rl-video-aspect-ratio") !== "") {
      throw new Error("Residual --rl-video-aspect-ratio after stop()");
    }
    classifier.start();
  });

  document.getElementById("result").textContent = results
    .map((r) => \`\${r.pass ? "PASS" : "FAIL"}: \${r.name}\${r.error ? " — " + r.error : ""}\`)
    .join("\\n");
  globalThis.videoFixture = { results };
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
      body: "<!doctype html><body style='margin:0;background:#1e293b;color:#e2e8f0;font:14px sans-serif;display:grid;place-items:center;height:100vh'>Video Stub</body>",
    });
  });

  await page.goto("http://video-layout.test/");
  await page.waitForFunction(() => Array.isArray(globalThis.videoFixture?.results), undefined, { timeout: 30000 });
  const results = await page.evaluate(() => globalThis.videoFixture.results);
  for (const r of results) {
    console.log(`${r.pass ? "PASS" : "FAIL"}: ${r.name}${r.error ? ` — ${r.error}` : ""}`);
  }
  console.log(`${results.filter((r) => r.pass).length}/${results.length} video layout checks passed`);
  if (results.some((r) => !r.pass)) process.exitCode = 1;

  const screenshot = new URL("../node_modules/.cache/refined-layout/video-layout-regression.png", import.meta.url);
  await mkdir(new URL(".", screenshot), { recursive: true });
  await page.screenshot({ path: fileURLToPath(screenshot), fullPage: true });
  console.log(`Screenshot: ${fileURLToPath(screenshot)}`);
} finally {
  await browser.close();
}
