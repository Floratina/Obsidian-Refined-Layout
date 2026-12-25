import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";

const css = (await readFile(new URL("../styles.css", import.meta.url), "utf8"))
  .replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, ""));
const failures = [];

async function readTypeScriptSources(directoryUrl) {
  const entries = await readdir(directoryUrl, { withFileTypes: true });
  const sources = [];
  for (const entry of entries) {
    const entryUrl = new URL(`${entry.name}${entry.isDirectory() ? "/" : ""}`, directoryUrl);
    if (entry.isDirectory()) {
      sources.push(...await readTypeScriptSources(entryUrl));
    } else if (entry.name.endsWith(".ts")) {
      sources.push([entryUrl, await readFile(entryUrl, "utf8")]);
    }
  }
  return sources;
}

const productionSources = [
  [new URL("../styles.css", import.meta.url), css],
  ...await readTypeScriptSources(new URL("../src/", import.meta.url)),
];
const bundle = await esbuild.build({
  stdin: {
    contents: `export * from "./settings";
      export { DATAVIEW_BLOCK_SELECTOR } from "./dataview";
      export { EDIT_VIEW, READ_VIEW, NOTE_EMBED } from "./note-scope";
      export { SettingsCatalog, getSettingsTabs } from "./settings-catalog";
      export { en } from "./i18n/en";
      export { formatImportError } from "./i18n/import-error";`,
    resolveDir: fileURLToPath(new URL("../src/", import.meta.url)),
  },
  bundle: true, format: "esm", platform: "node", write: false,
});
const {
  DEFAULT_SETTINGS, MODE_KEYS, DATAVIEW_BLOCK_SELECTOR, collectActiveCssVariables, getNumberOptions, toKebabCase,
  EDIT_VIEW, READ_VIEW, NOTE_EMBED,
  SettingsCatalog, getSettingsTabs, en, formatImportError, SettingsImportError,
} = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`);

const usedKeys = new Set();
for (const [url, source] of productionSources) {
  if (!url.pathname.endsWith(".ts") || url.pathname.includes("/i18n/")) continue;
  for (const [, key] of source.matchAll(/["'`]([\w.-]+)["'`]/g)) usedKeys.add(key);
}
// Import failures select the detail key dynamically outside the UI.
for (const code of ["emptyInput", "readFailed", "invalidJson", "invalidRoot", "unsupportedVersion", "invalidImageBackgroundOverrides", null]) {
  formatImportError(code ? new SettingsImportError(code) : new Error(), key => {
    usedKeys.add(key);
    return en[key];
  });
}
for (const key of Object.keys(en)) {
  if (!usedKeys.has(key)) failures.push(`未使用的翻译键：${key}`);
}

const requiredSettingsStyles = [
  ".rl-settings-mode-switch",
  ".rl-settings-mode-active",
  ".rl-segmented",
  ".rl-tabs__list",
  ".rl-tabs__indicator",
  ".rl-settings-panel-hidden",
  ".rl-settings-number",
  ".rl-settings-unit",
  ".rl-settings-infobox",
  ".rl-settings-config-actions",
];
for (const rule of requiredSettingsStyles) {
  if (!css.includes(rule)) {
    failures.push(`缺少设置页标签或卡片样式：${rule}`);
  }
}

if (!/@container\s*\(\s*max-width\s*:\s*400px\s*\)\s*\{(?:[^{}]|\{[^{}]*\})*?\.refined-layout-settings\s+\.rl-settings-config-actions\s+\.setting-item-info\s*\{[^}]*\bflex\s*:\s*0\s+1\s+auto\s*;/i.test(css)) {
  failures.push("缺少 <= 400px 窄容器下配置管理信息区的 flex 还原规则");
}

// Every context/mode pair must drive all four list variables, so a missing
// rule shows up here rather than as a silently dead setting.
for (const mode of ["edit", "read"]) {
  for (const context of ["body", "callout", "blockquote"]) {
    for (const layer of ["item-start", "item-end", "block-start", "block-end"]) {
      const variable = `var(--rl-${mode}-${context}-list-${layer}-em)`;
      if (!css.includes(variable)) {
        failures.push(`列表间距规则缺少变量引用：${variable}`);
      }
    }
  }
}

// The block layer owns the outer edges only: nested sub-lists in the rendered
// DOM and the interior lines of a source-view list run must be excluded.
const requiredListScopeRules = [
  ":is(ul, ol):not(li > *)",
  "li + li",
  "li:not(:last-child)",
  ".cm-content > :not(.HyperMD-list-line, .HyperMD-list-line-nobullet) + :is(.HyperMD-list-line, .HyperMD-list-line-nobullet)",
  ".cm-content > :is(.HyperMD-list-line, .HyperMD-list-line-nobullet):has(+ :not(.HyperMD-list-line, .HyperMD-list-line-nobullet))",
  ":not(.HyperMD-list-line) + .cm-line.HyperMD-quote.HyperMD-list-line",
  ".cm-line.HyperMD-quote.HyperMD-list-line:has(+ :not(.HyperMD-list-line))",
];
for (const rule of requiredListScopeRules) {
  if (!css.includes(rule)) {
    failures.push(`缺少列表整体间距边界规则：${rule}`);
  }
}

// CodeMirror composes line classes in an order Obsidian does not guarantee, so
// a heading line may be class="HyperMD-header ... cm-line" or
// class="cm-line HyperMD-header ...". Prefix matching silently drops every
// "标题后首元素" rule at once when the order flips; substring matching does not.
const prefixClassMatchers = css.match(/\[\s*class\s*\^=[^\]]*\]/gi) ?? [];
if (prefixClassMatchers.length > 0) {
  failures.push(
    `class 前缀匹配依赖 CodeMirror 的 class 顺序，请改用 [class*=...]：${[...new Set(prefixClassMatchers)].join(", ")}`,
  );
}

// CodeMirror measures line heights with getBoundingClientRect(), which excludes
// margins. A non-zero vertical margin on a source-view line therefore desyncs
// CM6's height map from the real layout and the click/selection target drifts
// down the document. Editing-view line spacing must use padding.
// Only the subject of the selector matters — a line class appearing earlier in
// the selector just describes a sibling or ancestor. Commas inside :is()/:not()
// are not selector-list separators, so mask groups before splitting.
function* selectorSubjects(selector) {
  let depth = 0;
  let start = 0;
  let subject = 0;
  for (let i = 0; i <= selector.length; i++) {
    const c = selector[i];
    if (c === "(") depth++;
    if (c === ")") depth--;
    if (depth) continue;
    if (c === "," || i === selector.length) {
      yield [selector.slice(start, i).trim(), selector.slice(subject, i)];
      start = subject = i + 1;
    } else if (/[\s>+~]/.test(c) && selector[i + 1] && !/[\s,]/.test(selector[i + 1])) {
      subject = i + 1;
    }
  }
}

for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  if (!selector.includes(".rl-edit-") || !body.includes("margin")) continue;
  for (const [part, subject] of selectorSubjects(selector.trim())) {
    if (!part.includes(".rl-edit-") || subject.includes("::before")) continue;
    const positive = part.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, "");
    if (/\.callout-content|\.cm-callout|\.callout\.drop-shadow/.test(positive)) continue;
    const cleanedSubject = subject.replace(/:(?:not|has)\(.*\)/g, "");
    const isLineSubject = /\.(?:cm-line\b|HyperMD-(?:list-line|header|quote|codeblock))/.test(cleanedSubject);
    const isDirectBodyEmbed = /\.cm-content\s*>\s*(?:\[class\*="HyperMD-header"\](?!\[class\*="HyperMD-quote"\])\s*\+\s*)?$/.test(positive.slice(0, positive.length - subject.length))
      && /\b(?:iframe|video|audio|img)\b|\.(?:webview-frame|image-embed|video-embed|audio-embed|cm-html-embed)\b/.test(cleanedSubject);
    if (!isLineSubject && !isDirectBodyEmbed) continue;
    for (const [, property, value] of body.matchAll(/\b(margin(?:-block(?:-start|-end)?|-top|-bottom)?)\s*:\s*([^;]+)/g)) {
      const sides = value.replace(/\s*!important\s*$/, "").trim().split(/\s+/);
      const vertical = property === "margin" ? [sides[0], sides[2] ?? sides[0]] : sides;
      if (vertical.some(side => !/^0(?:px|em|%)?$/.test(side))) {
        failures.push(`编辑模式行元素或顶层媒体挂件上出现非零纵向 ${property}：${part}`);
      }
    }
  }
}

const unitRule = css.match(/\.refined-layout-settings \.rl-settings-unit\s*\{([\s\S]*?)\}/);
if (unitRule === null || !/background:\s*transparent\s*;/.test(unitRule[1]) || !/border-radius:\s*0\s*;/.test(unitRule[1])) {
  failures.push("设置页单位标签仍包含底纹或圆角");
}

for (const [sourceUrl, source] of productionSources) {
  if (source.includes("calc(")) {
    failures.push(`${sourceUrl.pathname} 仍包含 calc(`);
  }
}

const openingBraces = (css.match(/{/g) ?? []).length;
const closingBraces = (css.match(/}/g) ?? []).length;
if (openingBraces !== closingBraces) {
  failures.push(`花括号数量不平衡：${openingBraces} / ${closingBraces}`);
}

const dataviewRoots = new Set(DATAVIEW_BLOCK_SELECTOR.split(/\s*,\s*/));
const dataviewBoundary = new Set([...dataviewRoots].flatMap(root => [root, `${root} *`]));
if (dataviewRoots.size !== 7 || dataviewRoots.has(".dataview")) failures.push("Dataview 块级根集合异常");

// Require the guard on the subject, outside :is() / :has() and before any
// pseudo-element. A guard on an ancestor table cannot protect a nested view.
function guardedSubject(subject) {
  const element = subject.trim().replace(/::(?:before|after)$/, "");
  const guard = element.match(/:not\(:where\(([^()]*)\)\)$/);
  if (!guard || element.includes("::")) return false;
  const entries = new Set(guard[1].trim().replace(/\s+/g, " ").split(/\s*,\s*/));
  return entries.size === dataviewBoundary.size && [...entries].every(entry => dataviewBoundary.has(entry));
}

const hostedEmbed = `:where(${EDIT_VIEW}, ${READ_VIEW}, .hover-popover) :is(${NOTE_EMBED})`;
const READ_VIEW_ROOT = `:is(${READ_VIEW}, ${hostedEmbed})`;
const READ_CONTENT_ROOT = `:is(${READ_VIEW} .markdown-preview-section, ${hostedEmbed}, ${hostedEmbed} :is(.markdown-preview-section, .markdown-preview-sizer))`;
const embedBoundary = [".markdown-embed", ".markdown-embed *", ".markdown-embed-content", ".markdown-embed-content *"];
const dialogBoundary = [".modal-container *", ".modal *", ".settings-modal *", ".vertical-tab-content *", ".setting-item *"];

function checkNoteScope(part, subject, report) {
  // Only consecutive zero-specificity guards on the target count. A guard in
  // :has(), on an ancestor, or on another comma branch cannot isolate it.
  const guards = subject.trim().replace(/::(?:before|after)$/, "")
    .match(/(?::not\(:where\([^()]*\)\))+$/)?.[0] ?? "";
  const excluded = new Set(guards.replaceAll(":not(:where(", "").replaceAll("))", ",").split(/\s*,\s*/));
  const excludesEmbed = embedBoundary.every(entry => excluded.has(entry));
  if (part.includes(".rl-edit-") && !excludesEmbed) report("编辑模式最终作用元素缺少嵌入笔记边界");
  if ((part.includes(".rl-read-") || part.includes("[data-rl-table-typography"))
    && !dialogBoundary.every(entry => excluded.has(entry))) report("阅读模式或共用表格规则缺少弹窗边界");

  // A grouped :is() can contain multiple independent module/view pairs.
  for (const scope of part.matchAll(/\.rl-read-[\w-]+(?:\.[\w-]+)*/g)) {
    const rest = part.slice(scope.index + scope[0].length);
    if (/\.rl-read-(?:media|generic-embeds)(?![\w-])/.test(scope[0])) {
      if (!rest.startsWith(` ${READ_VIEW} `)) report("媒体或网页嵌入缺少阅读视图根");
      if (!excludesEmbed) report("媒体或网页嵌入最终作用元素缺少嵌入笔记边界");
    } else {
      if (!rest.startsWith(` ${READ_VIEW_ROOT} `) && !rest.startsWith(` ${READ_CONTENT_ROOT} `)) {
        report("阅读模式缺少包含宿主限制的视图根或内容根");
      }
      for (const [negative] of part.matchAll(/:not\((?:[^()]|\([^()]*\))*\)/g)) {
        if (/\.markdown-embed(?:-content)?(?![\w-])/.test(negative)) {
          report("阅读排版规则误排除了嵌入笔记");
          break;
        }
      }
    }
  }
}

let branchCount = 0;
for (const rule of css.matchAll(/([^{}]+)\{[^{}]*\}/g)) {
  const selector = rule[1];
  if (!selector.includes("body.refined-layout-enabled") && !/\.rl-(?:edit|read)-/.test(selector)) continue;
  let offset = 0;
  for (const [part, subject] of selectorSubjects(selector.trim())) {
    const start = selector.indexOf(part, offset);
    offset = start + part.length;
    const report = message => failures.push(`第 ${css.slice(0, rule.index + start).split("\n").length} 行${message}：${part.slice(0, 140)}`);
    branchCount++;
    if (!guardedSubject(subject)) report("最终作用元素缺少完整的 Dataview 块级边界");
    if (/(?<!\btable)(?<!\bul)\.dataview(?![\w-])/.test(part)) report("不能用裸 .dataview 排除行内查询");
    checkNoteScope(part.replace(/\s+/g, " "), subject.replace(/\s+/g, " "), report);
  }
}
if (!branchCount) failures.push("未找到笔记排版选择器");

const requiredCalloutRules = [
  "callout-title:not(:has(+ .callout-content > *))",
  "--rl-edit-callout-title-only-padding-bottom-em",
  "--rl-read-callout-title-only-padding-bottom-em",
  ".callout.is-collapsible.is-collapsed .callout-title",
  "border-bottom-left-radius: 0 !important",
  "border-bottom-right-radius: 0 !important",
  "border-top-right-radius: 0 !important",
  "border-top-left-radius: 0 !important",
  ".callout-title + .callout-content > :is(h1, h2, h3, h4, h5, h6",
];
for (const selector of requiredCalloutRules) {
  if (!css.includes(selector)) {
    failures.push(`缺少 Callout 间距回归规则：${selector}`);
  }
}

const stripIndentModes = new Set();
const calloutBoundary = ":not(:where(.canvas-wrapper, .canvas-wrapper *, .canvas-node, .canvas-node *, .mermaid, .mermaid *))";
for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  if (!selector.includes("-callout-strip-indent")) continue;
  for (const [part, subject] of selectorSubjects(selector.trim())) {
    const mode = part.match(/\.rl-(edit|read)-callout-strip-indent(?![\w-])/)?.[1];
    if (!mode) continue;
    stripIndentModes.add(mode);
    const root = `body.refined-layout-enabled.rl-${mode}-callouts.rl-${mode}-callout-strip-indent`;
    const view = mode === "edit" ? EDIT_VIEW : READ_VIEW_ROOT;
    if (!part.replace(/\s+/g, " ").startsWith(`${root} ${view} `) || !subject.startsWith(".callout-content:")
      || !guardedSubject(subject) || !subject.includes(calloutBoundary)) {
      failures.push(`Callout 内容区消除缩进规则缺少模式或隔离限制：${part}`);
    }
    for (const property of ["padding-left", "padding-inline-start", "margin-left", "margin-inline-start"]) {
      if (!new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*0\\s*!important\\s*(?:;|$)`, "i").test(body)) {
        failures.push(`Callout 内容区消除缩进规则缺少 ${property}: 0 !important：${mode}`);
      }
    }
    if (/(?:^|;)\s*(?:margin|padding)(?:-top|-bottom|-block(?:-start|-end)?)?\s*:/i.test(body)) {
      failures.push(`Callout 内容区消除缩进规则不应修改纵向内外边距：${mode}`);
    }
  }
}
for (const mode of MODE_KEYS) {
  if (!stripIndentModes.has(mode)) failures.push(`缺少 Callout 内容区消除缩进规则：${mode}`);
}

const customPropertyDefinitions = css.match(/--[a-z0-9-]+\s*:/gi) ?? [];
const unscopedDefinitions = customPropertyDefinitions.filter(
  (definition) => !definition.startsWith("--rl-"),
);
if (unscopedDefinitions.length > 0) {
  failures.push(`发现未使用 --rl- 命名空间的变量：${unscopedDefinitions.join(", ")}`);
}

const requiredVideoVariables = [
  ...["edit", "read"].flatMap(mode => [
    `--rl-${mode}-image-max-width-pct`,
    `--rl-${mode}-image-radius-px`,
    `--rl-${mode}-image-margin-top-px`,
    `--rl-${mode}-image-margin-bottom-px`,
    `--rl-${mode}-callout-image-max-width-pct`,
    `--rl-${mode}-callout-image-radius-px`,
    `--rl-${mode}-callout-embed-margin-top-px`,
    `--rl-${mode}-callout-embed-margin-bottom-px`,
    `--rl-${mode}-heading-gap-body-video-em`,
    `--rl-${mode}-heading-gap-callout-video-px`,
    `--rl-${mode}-heading-gap-blockquote-video-px`,
  ]),
  "--rl-video-aspect-ratio",
  "--rl-embed-author-max-width",
  "--rl-embed-original-width",
];
for (const variable of requiredVideoVariables) {
  if (!css.includes(variable)) {
    failures.push(`视频排版规则缺少变量引用：${variable}`);
  }
}

const requiredEmbedAndImageRules = [
  ":is(iframe, :where(.webview-frame))[data-rl-video-embed]",
  ':is(iframe, :where(.webview-frame))[data-rl-embed-kind="responsive-audio"]',
  ':is(iframe, :where(.webview-frame))[data-rl-embed-kind="fixed-audio"]',
  ':is(iframe, :where(.webview-frame))[data-rl-embed-kind="generic"]',
  ".webview-frame:is([data-rl-video-embed]",
  ".cm-content > .cm-line[data-rl-standalone-image] > .image-embed",
  ".cm-content > .cm-line.HyperMD-quote[data-rl-standalone-quote-image]",
  ".cm-content > .cm-line[data-rl-standalone-list-image]",
  "[data-rl-standalone-table-image]",
  "[data-rl-standalone-line-image]",
  "br[data-rl-standalone-image-break]",
  "--rl-edit-blockquote-image-max-width-pct",
  "--rl-read-blockquote-image-max-width-pct",
  "--rl-edit-blockquote-image-radius-px",
  "--rl-read-blockquote-image-radius-px",
  "--rl-edit-blockquote-embed-margin-top-px",
  "--rl-read-blockquote-embed-margin-top-px",
  `${READ_CONTENT_ROOT} > .el-p > p[data-rl-standalone-image] > .image-embed:`,
  `${READ_CONTENT_ROOT} > .el-p > p[data-rl-standalone-image] > .image-embed img[src]:`,
  "+ .el-p:has(> p[data-rl-standalone-image] > :is(img[src], .image-embed)):",
];
for (const rule of requiredEmbedAndImageRules) {
  if (!css.includes(rule)) {
    failures.push(`缺少桌面端 WebView 宿主或阅读模式本地图片排版规则：${rule}`);
  }
}

// Guard against explicit width override regression on standalone external images.
for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  if (/p\[data-rl-standalone-image\]\s*>\s*img\[src\]/.test(selector) && /\bwidth\s*:\s*auto\b/.test(body)) {
    failures.push(`独立在线图片规则包含 width: auto，会覆盖显式宽度：${selector.trim()}`);
  }
}

// A combinator (> / + / ~) immediately before :is() / :where() applies to the rightmost
// compound selector inside the list, so A > :is(B > C) can never match A > B > C.
for (const [index, line] of css.split(/\r?\n/).entries()) {
  for (const fn of [":is(", ":where("]) {
    let pos = 0;
    while ((pos = line.indexOf(fn, pos)) !== -1) {
      const before = line.slice(Math.max(0, pos - 4), pos);
      if (/[>+~]\s*$/.test(before)) {
        let depth = 0;
        let end = pos + fn.length - 1;
        for (; end < line.length; end++) {
          if (line[end] === "(") depth++;
          else if (line[end] === ")") {
            depth--;
            if (depth === 0) break;
          }
        }
        const inside = line.slice(pos + fn.length, end);
        let stripped = "";
        let nested = 0;
        for (const ch of inside) {
          if (ch === "(") nested++;
          else if (ch === ")") nested--;
          else if (nested === 0) stripped += ch;
        }
        if (stripped.split(",").map(part => part.trim()).some(part => /[>+~\s]/.test(part))) {
          failures.push(`第 ${index + 1} 行在组合器后嵌套了含组合器的 ${fn}...)，会导致选择器永不命中`);
        }
      }
      pos += fn.length;
    }
  }
}

const requiredMermaidRules = [
  ".rl-mermaid-portrait",
  "--rl-edit-mermaid-portrait-max-width-pct",
  "--rl-read-mermaid-portrait-max-width-pct",
  "--rl-edit-mermaid-landscape-min-width-px",
  "--rl-read-mermaid-landscape-min-width-px",
  "--rl-edit-callout-mermaid-portrait-max-width-pct",
  "--rl-read-callout-mermaid-portrait-max-width-pct",
  "--rl-edit-callout-mermaid-landscape-min-width-px",
  "--rl-read-callout-mermaid-landscape-min-width-px",
  `${EDIT_VIEW} .mermaid`,
  `${READ_VIEW_ROOT} .mermaid`,
  "> svg:not(.pele)",
  "> svg.pele",
  "height: auto;",
  "width: min(var(--rl-mermaid-natural-width), var(--rl-edit-mermaid-portrait-max-width-pct))",
  "width: min(var(--rl-mermaid-natural-width), var(--rl-read-mermaid-portrait-max-width-pct))",
  "width: min(var(--rl-mermaid-natural-width), var(--rl-edit-callout-mermaid-portrait-max-width-pct))",
  "width: min(var(--rl-mermaid-natural-width), var(--rl-read-callout-mermaid-portrait-max-width-pct))",
];
for (const rule of requiredMermaidRules) {
  if (!css.includes(rule)) {
    failures.push(`缺少 Mermaid 自适应宽度规则：${rule}`);
  }
}

const requiredImageBackgroundRules = [
  'data-rl-img-bg="detected"',
  'data-rl-img-bg="override"',
  'data-rl-img-bg="cors"',
  "data-rl-img-bg-inline",
  "--rl-img-bg-color",
  ".lightbox .media-wrapper > img[src]",
  ".rl-image-bg-modal",
];
for (const rule of requiredImageBackgroundRules) {
  if (!css.includes(rule)) {
    failures.push(`缺少透明图片背景规则：${rule}`);
  }
}

for (const rule of [
  "top: 50% !important", "@supports (top: 1lh)", "top: 0.5lh !important",
  "translateY(var(--rl-edit-heading-decoration-line-padding-top, 0px))",
  "--rl-edit-heading-decoration-line-padding-top: var(--rl-edit-headings-h1-top-em)",
  "--rl-edit-heading-decoration-line-padding-top: var(--rl-edit-blockquote-headings-h1-top-em)",
  "--rl-edit-heading-decoration-line-padding-top: 0px",
]) {
  if (!css.includes(rule)) failures.push(`缺少标题装饰线首行定位规则：${rule}`);
}

const generated = collectActiveCssVariables(DEFAULT_SETTINGS);
const defined = new Set(customPropertyDefinitions.map(name => name.replace(/\s*:$/, "")));
const references = new Set([...css.matchAll(/var\(\s*(--rl-[\w-]+)/g)].map(match => match[1]));
for (const name of generated.keys()) {
  if (!references.has(name)) failures.push(`设置生成的变量未被 CSS 引用：${name}`);
}
for (const name of references) {
  if (!generated.has(name) && !defined.has(name)) failures.push(`CSS 引用了未定义的变量：${name}`);
}

// Follow intermediate custom properties, e.g. the shared table typography variables.
const consumers = new Map();
for (const [, property, value] of css.matchAll(/(?:^|[;{])\s*([\w-]+)\s*:\s*([^;{}]+)/g)) {
  for (const [, variable] of value.matchAll(/var\(\s*(--rl-[\w-]+)/g)) {
    if (!consumers.has(variable)) consumers.set(variable, new Set());
    consumers.get(variable).add(property);
  }
}
function propertiesFor(variable) {
  const pending = new Set([variable]);
  const properties = new Set();
  for (const name of pending) {
    for (const property of consumers.get(name) ?? []) {
      if (property.startsWith("--")) pending.add(property);
      else properties.add(property);
    }
  }
  return [...properties];
}

const translate = key => en[key];
const tabs = getSettingsTabs(translate);
const jsOnly = new Set(["mermaid.portraitAspectRatio", "callout.mermaid.portraitAspectRatio"]);
for (const mode of MODE_KEYS) {
  const catalog = new SettingsCatalog(translate, mode);
  for (const tab of tabs) {
    for (const group of catalog.build(tab)) {
      const fields = group.fields ?? Object.values(group.levels).flat();
      for (const { path, kind = "number" } of fields) {
        if (kind !== "number" || jsOnly.has(path.join("."))) continue;
        const name = `--rl-${mode}-${path.map(toKebabCase).join("-")}`;
        if (!generated.has(name)) failures.push(`数值设置未生成变量：${name}`);
        const { min, unit } = getNumberOptions(mode, path);
        if (path.at(-1) === "emptyLineHeightEm" && (unit !== "em" || min !== 0)) {
          failures.push(`空行高度应以 em 为单位且最小值为 0：${name}`);
        }
        const properties = propertiesFor(name);
        const signedProperty = p => /^(?:margin(?:-.*)?|left|translate|transform)$/.test(p);
        if (properties.length && properties.every(signedProperty) && min >= 0) {
          failures.push(`外边距或偏移必须允许负值：${name} → ${properties.join(", ")}`);
        }
        if (properties.some(p => /^(padding(?:-|$)|line-height$)/.test(p))
          && !properties.some(signedProperty) && min < 0) {
          failures.push(`内边距或行高不能为负值：${name} → ${properties.join(", ")}`);
        }
      }
    }
  }
  for (const suffix of ["nested-margin-top-px", "nested-margin-bottom-px", "hr-margin-top-em", "hr-margin-bottom-em",
    "last-embed-end-px", "mermaid-margin-top-px", "mermaid-margin-bottom-px", "mermaid-last-end-px", "last-table-end-px"]) {
    const variable = `--rl-${mode}-callout-${suffix}`;
    if (!references.has(variable)) failures.push(`Callout 间距缺少变量引用：${variable}`);
  }
}

const signed = ["paragraph", "list", "quote", "code", "table", "image", "video", "callout"]
  .map(key => ["edit", `headingGap.callout.${key}Px`, /^margin/]);
for (const mode of MODE_KEYS) {
  signed.push(
    [mode, "headingDecoration.leftPx", /^left$/],
    [mode, "callout.mermaid.lastEndPx", /^margin/],
    [mode, "callout.lastTableEndPx", /^margin/],
  );
}
signed.push(["read", "headings.h1.topEm", /^margin/], ["edit", "headingGap.body.tableEm", /^margin/]);
for (const [mode, key, property] of signed) {
  const path = key.split(".");
  const variable = `--rl-${mode}-${path.map(toKebabCase).join("-")}`;
  if (getNumberOptions(mode, path).min >= 0 || !propertiesFor(variable).some(p => property.test(p))) {
    failures.push(`负间距或偏移设置缺少有效范围或对应样式：${variable}`);
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`CSS check passed: ${branchCount} note selectors, ${generated.size} active variables, ${Object.keys(en).length} translation keys.`);
}
