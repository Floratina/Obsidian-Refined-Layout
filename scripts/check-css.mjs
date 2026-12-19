import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import esbuild from "esbuild";

const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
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
const settingsTabEntry = productionSources.find(([sourceUrl]) => sourceUrl.pathname.endsWith("/settings-tab.ts"));
const settingsTabSource = settingsTabEntry?.[1];
const settingsCatalogSource = productionSources.find(([sourceUrl]) => sourceUrl.pathname.endsWith("/settings-catalog.ts"))?.[1];
if (settingsTabSource === undefined) {
  failures.push("无法读取设置页源码");
} else {
  const removedNotice = "首次测试插件前，请在“外观 → CSS 代码片段”中关闭同名的【基础修改】refined-layout";
  if (settingsTabSource.includes(removedNotice) || css.includes(".rl-settings-notice")) {
    failures.push("设置页仍包含旧 CSS 代码片段提示");
  }

  for (const tabId of [
    "body",
    "headings",
    "headingDecoration",
    "callout",
    "blockquote",
    "image",
    "mermaid",
    "table",
    "codeBlock",
    "headingGap",
  ]) {
    if (!settingsCatalogSource?.includes(`id: "${tabId}"`)) {
      failures.push(`设置页缺少标签定义：${tabId}`);
    }
  }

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
];
for (const rule of requiredSettingsStyles) {
  if (!css.includes(rule)) {
    failures.push(`缺少设置页标签或卡片样式：${rule}`);
  }
}

// The settings page must inherit Obsidian's own pane width and padding instead
// of re-centering itself in a narrow fixed-width column.
const forbiddenSettingsStyles = [
  "max-width: 720px",
  "margin-inline: auto !important",
  "padding: 32px 0 60px 0",
  "padding-inline: 18px",
];
for (const rule of forbiddenSettingsStyles) {
  if (css.includes(rule)) {
    failures.push(`设置页仍限制在固定窄栏内：${rule}`);
  }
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

const legacyListVariables = css.match(/--rl-(?:edit|read)-(?:body|callout|blockquote)-list-(?:start|end)-em/g) ?? [];
if (legacyListVariables.length > 0) {
  failures.push(`CSS 仍引用已拆分的旧列表变量：${[...new Set(legacyListVariables)].join(", ")}`);
}

// CodeMirror composes line classes in an order Obsidian does not guarantee, so
// a heading line may be class="HyperMD-header ... cm-line" or
// class="cm-line HyperMD-header ...". Prefix matching silently drops every
// "标题后首元素" rule at once when the order flips; substring matching does not.
const prefixClassMatchers = css.match(/\[class\^=[^\]]*\]/g) ?? [];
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
const selectorSubjects = (selector) => {
  const masked = selector.replace(/\([^()]*\)/g, (group) => " ".repeat(group.length));
  const parts = [];
  let start = 0;
  for (let i = 0; i <= masked.length; i++) {
    if (i === masked.length || masked[i] === ",") {
      parts.push(selector.slice(start, i));
      start = i + 1;
    }
  }
  return parts.map((part) => {
    const maskedPart = part.replace(/\([^()]*\)/g, (group) => " ".repeat(group.length));
    const lastBreak = Math.max(
      maskedPart.lastIndexOf(" "),
      maskedPart.lastIndexOf(">"),
      maskedPart.lastIndexOf("+"),
      maskedPart.lastIndexOf("~"),
    );
    return part.slice(lastBreak + 1).trim();
  });
};

const isSourceViewLine = (selector) => selectorSubjects(selector)
  .some((subject) => /(^|\.)cm-line/.test(subject)
    || /(^|\.)HyperMD-(list-line|header|quote|codeblock)/.test(subject));

const editRuleBlocks = [...css.matchAll(/(body\.refined-layout-enabled\.rl-edit-[^{]*)\{([^}]*)\}/g)];
for (const [, selector, body] of editRuleBlocks) {
  // Rendered callout internals live inside the callout's own padded box, not in
  // CodeMirror's line list, so their margins are measured with the widget.
  // Exclude callout tokens appearing only inside :not(...) exclusion guards.
  const positiveSelector = selector.replace(/:not\([^)]*(?:\([^)]*\)[^)]*)*\)/g, "");
  const insideRenderedCallout = /\.callout-content|\.cm-callout|\.callout\.drop-shadow/.test(positiveSelector);
  if (selector.includes("::before") || insideRenderedCallout || !isSourceViewLine(selector)) {
    continue;
  }
  const verticalMargins = [...body.matchAll(/(margin-(?:block-start|block-end|top|bottom))\s*:\s*([^;]+);/g)];
  for (const [, property, value] of verticalMargins) {
    if (value.trim().replace(/\s*!important$/, "") !== "0") {
      failures.push(
        `编辑模式行元素上出现非零纵向 margin，会让 CodeMirror 的高度表失准：${property} on ${selector.trim().split("\n")[0]}`,
      );
    }
  }
}

// emptyLineHeightEm is a length, not a ratio; the settings page must not treat
// every key containing "lineheight" as a unitless line-height with min 0.5.
if (settingsCatalogSource === undefined
  || !settingsCatalogSource.includes('unit === "" && key.toLowerCase().includes("lineheight")')) {
  failures.push("行高参数判断未按单位后缀区分，空行高度会被误当作行高并卡住下限");
}

for (const legacyClass of [
  ".rl-settings-card-header",
  ".rl-settings-card-heading",
  ".rl-settings-card-description",
  ".rl-settings-card-actions",
  ".rl-settings-pill-container",
  ".rl-settings-pill-bar",
  ".rl-settings-pill",
]) {
  if (css.includes(legacyClass)) {
    failures.push(`设置页仍包含已移除的旧类名：${legacyClass}`);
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

const dataviewJsBoundary = ":not(:where(.block-language-dataviewjs *))";
const unguardedReadingSelectors = css
  .split(/\r?\n/)
  .map((line, index) => ({ line, lineNumber: index + 1 }))
  .filter(({ line }) => /^\s*body\.refined-layout-enabled\.rl-read/.test(line))
  .filter(({ line }) => !line.includes(dataviewJsBoundary));
if (unguardedReadingSelectors.length > 0) {
  failures.push(
    `阅读模式选择器缺少 DataviewJS 边界：${unguardedReadingSelectors
      .map(({ lineNumber }) => lineNumber)
      .join(", ")}`,
  );
}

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

const customPropertyDefinitions = css.match(/--[a-z0-9-]+\s*:/gi) ?? [];
const unscopedDefinitions = customPropertyDefinitions.filter(
  (definition) => !definition.startsWith("--rl-"),
);
if (unscopedDefinitions.length > 0) {
  failures.push(`发现未使用 --rl- 命名空间的变量：${unscopedDefinitions.join(", ")}`);
}

for (const obsolete of new Set(css.match(/--rl-(?:edit|read)-(?:callout-)?(?:video|audio|generic)-[\w-]+|\brl-(?:edit|read)-(?:callout-)?(?:audio|generic)-radius\b/g))) {
  failures.push(`仍在使用已移除的嵌入内容变量或样式类：${obsolete}`);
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

if (/--rl-(?:edit|read)-callout-embed-gap-px\b/.test(css)) {
  failures.push("Callout 嵌入内容仍使用旧的统一间距变量");
}

const requiredMermaidRules = [
  ".rl-mermaid-portrait",
  "--rl-edit-mermaid-portrait-max-width-pct",
  "--rl-read-mermaid-portrait-max-width-pct",
  "--rl-edit-mermaid-landscape-min-width-px",
  "--rl-read-mermaid-landscape-min-width-px",
  ".markdown-source-view.mod-cm6 .mermaid",
  ".markdown-preview-view.markdown-rendered .mermaid",
  "> svg:not(.pele)",
  "> svg.pele",
  "height: auto;",
  "width: min(var(--rl-mermaid-natural-width), var(--rl-edit-mermaid-portrait-max-width-pct))",
  "width: min(var(--rl-mermaid-natural-width), var(--rl-read-mermaid-portrait-max-width-pct))",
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
  "--rl-img-bg-color",
  ".lightbox .media-wrapper > img[src]",
  ".rl-image-bg-modal",
];
for (const rule of requiredImageBackgroundRules) {
  if (!css.includes(rule)) {
    failures.push(`缺少透明图片背景规则：${rule}`);
  }
}

const mermaidBuild = await esbuild.build({
  entryPoints: [fileURLToPath(new URL("../src/mermaid.ts", import.meta.url))],
  bundle: true,
  format: "esm",
  platform: "node",
  target: "es2021",
  write: false,
});
const mermaidSource = mermaidBuild.outputFiles[0]?.text;
if (mermaidSource === undefined) {
  failures.push("无法读取 Mermaid 分类模块的构建输出");
} else {
  const mermaidModule = await import(
    `data:text/javascript;base64,${Buffer.from(mermaidSource).toString("base64")}`
  );
  if (
    !mermaidModule.isPortraitMermaid(276, 1251, 0.75)
    || !mermaidModule.isPortraitMermaid(750, 1000, 0.75)
    || mermaidModule.isPortraitMermaid(751, 1000, 0.75)
  ) {
    failures.push("Mermaid 纵向宽高比分类边界检查失败");
  }
  const peleDimensions = mermaidModule.readMermaidNaturalDimensions({
    classList: { contains: (token) => token === "pele" },
    getAttribute: (name) => (name === "width" ? "332" : name === "height" ? "448" : null),
    viewBox: { baseVal: { width: 600, height: 445 } },
  });
  const legacyDimensions = mermaidModule.readMermaidNaturalDimensions({
    classList: { contains: () => false },
    getAttribute: (name) => (name === "width" ? "100%" : null),
    viewBox: { baseVal: { width: 400, height: 800 } },
  });
  const invalidPeleDimensions = mermaidModule.readMermaidNaturalDimensions({
    classList: { contains: (token) => token === "pele" },
    getAttribute: () => "100%",
    viewBox: { baseVal: { width: 400, height: 800 } },
  });
  if (
    peleDimensions?.width !== 332
    || peleDimensions?.height !== 448
    || legacyDimensions?.width !== 400
    || legacyDimensions?.height !== 800
    || invalidPeleDimensions !== null
  ) {
    failures.push("Mermaid 原始尺寸读取（Pele 与旧版分流）检查失败");
  }
  for (const dimensions of [[0, 100], [100, 0], [Number.NaN, 100]]) {
    try {
      mermaidModule.isPortraitMermaid(dimensions[0], dimensions[1], 0.75);
      failures.push(`Mermaid 无效尺寸未被拒绝：${dimensions.join(" x ")}`);
    } catch (error) {
      if (!(error instanceof RangeError)) {
        failures.push(`Mermaid 无效尺寸抛出了错误类型：${error}`);
      }
    }
  }
}

const settingsBuild = await esbuild.build({
  entryPoints: [fileURLToPath(new URL("../src/settings.ts", import.meta.url))],
  bundle: true,
  format: "esm",
  platform: "node",
  target: "es2021",
  write: false,
});
const settingsSource = settingsBuild.outputFiles[0]?.text;
if (settingsSource === undefined) {
  failures.push("无法读取设置模块的构建输出");
} else {
  const settingsModule = await import(
    `data:text/javascript;base64,${Buffer.from(settingsSource).toString("base64")}`
  );
  const generatedVariables = new Set();

  const toKebabCase = (value) => value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/_/g, "-")
    .toLowerCase();

  const collect = (mode, source, path = []) => {
    for (const [key, value] of Object.entries(source)) {
      if (key === "modules") {
        continue;
      }
      const nextPath = [...path, key];
      if (typeof value === "number") {
        generatedVariables.add(`--rl-${mode}-${nextPath.map(toKebabCase).join("-")}`);
      } else if (typeof value === "object" && value !== null) {
        collect(mode, value, nextPath);
      }
    }
  };

  collect("edit", settingsModule.DEFAULT_SETTINGS.edit);
  collect("read", settingsModule.DEFAULT_SETTINGS.read);


  const referencedVariables = new Set(
    [...css.matchAll(/var\((--rl-[a-z0-9-]+)/g)].map((match) => match[1]),
  );
  for (const mode of ["edit", "read"]) {
    for (const edge of ["top", "bottom"]) {
      const nested = `--rl-${mode}-callout-nested-margin-${edge}-px`;
      if (!referencedVariables.has(nested)) failures.push(`嵌套 Callout 外边距缺少变量引用：${nested}`);
      const variable = `--rl-${mode}-callout-hr-margin-${edge}-em`;
      if (!referencedVariables.has(variable)) failures.push(`Callout 分隔线间距缺少变量引用：${variable}`);
    }
    for (const kind of ["embed", "table"]) {
      const variable = `--rl-${mode}-callout-last-${kind}-end-px`;
      if (!referencedVariables.has(variable)) failures.push(`Callout 末尾间距缺少变量引用：${variable}`);
    }
  }
  const cssDefinedVariables = new Set(
    customPropertyDefinitions.map((definition) => definition.replace(/\s*:$/, "")),
  );
  const missingVariables = [...referencedVariables]
    .filter((variable) => !generatedVariables.has(variable) && !cssDefinedVariables.has(variable))
    .sort();
  if (missingVariables.length > 0) {
    failures.push(`CSS 引用了设置中不存在的变量：${missingVariables.join(", ")}`);
  }

  const requiredHeadingDecorationRules = [
    "top: 50% !important",
    "@supports (top: 1lh)",
    "top: 0.5lh !important",
    "translateY(var(--rl-edit-heading-decoration-line-padding-top, 0px))",
    "--rl-edit-heading-decoration-line-padding-top: var(--rl-edit-headings-h1-top-em)",
    "--rl-edit-heading-decoration-line-padding-top: var(--rl-edit-blockquote-headings-h1-top-em)",
    "--rl-edit-heading-decoration-line-padding-top: 0px",
  ];
  for (const rule of requiredHeadingDecorationRules) {
    if (!css.includes(rule)) {
      failures.push(`缺少标题装饰线首行定位规则：${rule}`);
    }
  }

  const legacySettings = {
    schemaVersion: 1,
    edit: {
      headingGap: {
        emptyLineEm: 1,
        paragraphEm: 2,
        listEm: 3,
        quoteEm: 4,
        codeEm: 5,
        tableEm: 6,
        imageEm: 7,
        calloutEm: 8,
        calloutParagraphPx: -3,
        calloutListPx: -5,
        calloutTablePx: -1,
      },
    },
    read: {
      headingGap: {
        emptyLineEm: 0,
        paragraphEm: 0,
        listEm: 0,
        quoteEm: 0,
        codeEm: 0,
        tableEm: 0,
        imageEm: 0,
        calloutEm: 0,
        calloutParagraphPx: 0,
        calloutListPx: 6,
        calloutTablePx: 8,
      },
    },
  };
  const migrated = settingsModule.mergeSettings(legacySettings);
  if (
    migrated.schemaVersion !== 3
    || migrated.edit.headingGap.body.paragraphEm !== 2
    || migrated.edit.headingGap.callout.listPx !== -5
    || migrated.read.headingGap.callout.tablePx !== 8
    || migrated.edit.callout.image.maxWidthPct !== settingsModule.DEFAULT_SETTINGS.edit.image.maxWidthPct
    || migrated.edit.embeds.mediaEnabled !== true
    || migrated.edit.embeds.genericEnabled !== false
    || migrated.edit.headingGap.body.videoEm !== settingsModule.DEFAULT_SETTINGS.edit.headingGap.body.videoEm
    || migrated.read.image.marginBottomPx !== settingsModule.DEFAULT_SETTINGS.read.image.marginBottomPx
    || migrated.edit.modules.mermaid !== true
    || migrated.edit.mermaid.portraitMaxWidthPct !== 55
    || migrated.read.mermaid.landscapeMinWidthPx !== 450
  ) {
    failures.push("schemaVersion 1 设置迁移检查失败");
  }

  const importedLegacy = settingsModule.parseSettingsJson(JSON.stringify(legacySettings));
  if (
    importedLegacy.schemaVersion !== 3
    || importedLegacy.read.headingGap.callout.listPx !== 6
    || importedLegacy.edit.mermaid.portraitMaxWidthPct !== 55
  ) {
    failures.push("schemaVersion 1 配置导入检查失败");
  }

  const mergedSchemaTwo = settingsModule.mergeSettings({
    schemaVersion: 2,
    edit: { modules: { body: false } },
    read: {},
  });
  if (
    mergedSchemaTwo.schemaVersion !== 3
    || mergedSchemaTwo.edit.modules.body !== false
    || mergedSchemaTwo.edit.modules.mermaid !== true
    || mergedSchemaTwo.edit.mermaid.portraitAspectRatio !== settingsModule.DEFAULT_SETTINGS.edit.mermaid.portraitAspectRatio
    || mergedSchemaTwo.edit.image.radiusPx !== settingsModule.DEFAULT_SETTINGS.edit.image.radiusPx
    || mergedSchemaTwo.read.embeds.mediaEnabled !== true
    || mergedSchemaTwo.read.embeds.genericEnabled !== false
    || mergedSchemaTwo.read.mermaid.portraitMaxWidthPct !== 55
  ) {
    failures.push("schemaVersion 2 设置补全 Mermaid 默认值检查失败");
  }

  const obsolete = { video: { maxWidthPct: 99 }, audio: { radiusPx: 3 }, generic: { borderPx: 2 } };
  for (const schemaVersion of [1, 2, 3]) {
    for (const [scenario, edit, read, expected] of [
      ["默认值", {}, { table: {} }, [[6, 6], [6, 6]]],
      ["继承表格下间距", { table: { spacingBottomPx: 12 } }, { table: { spacingBottomPx: -5 } }, [[6, 12], [6, -5]]],
      ["保留末尾间距", { table: { spacingBottomPx: 12 }, lastEmbedEndPx: 14, lastTableEndPx: 0 },
        { table: { spacingBottomPx: 12 }, lastEmbedEndPx: -2, lastTableEndPx: -4 }, [[14, 0], [-2, -4]]],
      ["无效数值", { table: { spacingBottomPx: 0 }, lastTableEndPx: Infinity, lastEmbedEndPx: NaN },
        { table: { spacingBottomPx: NaN }, lastTableEndPx: "7" }, [[6, 0], [6, 6]]],
    ]) {
      const saved = { schemaVersion, edit: { callout: edit }, read: { callout: read } };
      for (const [action, result] of [
        ["加载", settingsModule.mergeSettings(saved)],
        ["导入", settingsModule.parseSettingsJson(JSON.stringify(saved))],
      ]) {
        for (const [index, mode] of ["edit", "read"].entries()) {
          const { lastEmbedEndPx, lastTableEndPx } = result[mode].callout;
          const [embedEnd, tableEnd] = expected[index];
          if (lastEmbedEndPx !== embedEnd || lastTableEndPx !== tableEnd) {
            failures.push(`schemaVersion ${schemaVersion} ${action} ${mode}.callout ${scenario}：末尾间距应为 ${embedEnd}/${tableEnd}，实际为 ${lastEmbedEndPx}/${lastTableEndPx}`);
          }
        }
      }
    }
    const editOuter = { marginTopPx: 13, marginBottomPx: -4 };
    const readOuter = { marginTopPx: 0, marginBottomPx: 21.5 };
    for (const [scenario, edit, read, expected] of [
      ["默认值", {}, {}, [[4, 2], [10, 9]]],
      ["继承外层", editOuter, readOuter, [[13, -4], [0, 21.5]]],
      ["无效值回退", { ...editOuter, nestedMarginTopPx: NaN, nestedMarginBottomPx: Infinity },
        { ...readOuter, nestedMarginTopPx: "7", nestedMarginBottomPx: -Infinity }, [[13, -4], [0, 21.5]]],
      ["单侧覆盖", { ...editOuter, nestedMarginTopPx: 0 }, { ...readOuter, nestedMarginBottomPx: -3 }, [[0, -4], [0, -3]]],
      ["双侧覆盖", { ...editOuter, nestedMarginTopPx: -5, nestedMarginBottomPx: 0 },
        { ...readOuter, nestedMarginTopPx: 7.5, nestedMarginBottomPx: -2 }, [[-5, 0], [7.5, -2]]],
    ]) {
      const saved = { schemaVersion, edit: { callout: edit }, read: { callout: read } };
      for (const [action, result] of [
        ["加载", settingsModule.mergeSettings(saved)],
        ["导入", settingsModule.parseSettingsJson(JSON.stringify(saved))],
      ]) {
        for (const [index, mode] of ["edit", "read"].entries()) {
          const { nestedMarginTopPx, nestedMarginBottomPx } = result[mode].callout;
          const [top, bottom] = expected[index];
          if (nestedMarginTopPx !== top || nestedMarginBottomPx !== bottom) {
            failures.push(`schemaVersion ${schemaVersion} ${action} ${mode}.callout 嵌套外边距${scenario}：应为 ${top}/${bottom}，实际为 ${nestedMarginTopPx}/${nestedMarginBottomPx}`);
          }
        }
      }
    }
    const hrDefaults = [0.55, 0.6];
    for (const [edit, read, expected] of [
      [{}, {}, [hrDefaults, hrDefaults]],
      [{ hrMarginTopEm: 0, hrMarginBottomEm: -0.25 }, { hrMarginTopEm: -0.25, hrMarginBottomEm: 0 }, [[0, -0.25], [-0.25, 0]]],
      [{ hrMarginTopEm: NaN, hrMarginBottomEm: Infinity }, { hrMarginTopEm: "1", hrMarginBottomEm: "0" }, [hrDefaults, hrDefaults]],
      [{ hrMarginTopEm: "2", hrMarginBottomEm: 1.25 }, { hrMarginTopEm: 1.5, hrMarginBottomEm: NaN }, [[0.55, 1.25], [1.5, 0.6]]],
    ]) {
      const saved = { schemaVersion, edit: { callout: edit }, read: { callout: read } };
      for (const [action, result] of [
        ["加载", settingsModule.mergeSettings(saved)],
        ["导入", settingsModule.parseSettingsJson(JSON.stringify(saved))],
      ]) {
        for (const [index, mode] of ["edit", "read"].entries()) {
          const { hrMarginTopEm, hrMarginBottomEm } = result[mode].callout;
          const [top, bottom] = expected[index];
          if (hrMarginTopEm !== top || hrMarginBottomEm !== bottom) {
            failures.push(`schemaVersion ${schemaVersion} ${action} ${mode}.callout 分隔线间距应为 ${top}/${bottom}，实际为 ${hrMarginTopEm}/${hrMarginBottomEm}`);
          }
        }
      }
    }
    for (const [gap, top, bottom] of [
      [{}],
      [{ embedGapPx: 12 }, 12, 12],
      [{ embedGapPx: 0 }, 0, 0],
      [{ embedGapPx: 12, embedMarginTopPx: 0 }, 0, 12],
      [{ embedGapPx: 12, embedMarginBottomPx: -3 }, 12, -3],
      [{ embedGapPx: 12, embedMarginTopPx: -2, embedMarginBottomPx: 0 }, -2, 0],
      [{ embedGapPx: 12, embedMarginTopPx: NaN, embedMarginBottomPx: "5" }, 12, 12],
      [{ embedGapPx: Infinity }],
      [{ embedMarginTopPx: 25.5, embedMarginBottomPx: -3 }, 25.5, -3],
    ]) {
      const legacy = {
        ...obsolete,
        image: { maxWidthPct: 77, radiusPx: 4, marginTopPx: 2, marginBottomPx: 13, borderPx: 1 },
        embeds: { mediaEnabled: false, genericEnabled: true },
        callout: { ...obsolete, ...gap, image: { maxWidthPct: 62, radiusPx: 6, borderPx: 3 } },
      };
      const saved = { schemaVersion, edit: legacy, read: legacy };
      const imported = settingsModule.parseSettingsJson(JSON.stringify(saved));
      const loaded = settingsModule.mergeSettings(saved);
      for (const mode of ["edit", "read"]) {
        const fallback = 12;
        for (const [action, result] of [["加载", loaded], ["导入", imported]]) {
          const margins = result[mode].callout;
          if (margins.embedMarginTopPx !== (top ?? fallback) || margins.embedMarginBottomPx !== (bottom ?? fallback)
            || "embedGapPx" in margins) {
            failures.push(`schemaVersion ${schemaVersion} ${action} ${mode}.callout 嵌入内容间距迁移失败：${JSON.stringify(gap)}`);
          }
        }
        const { image, embeds, callout } = imported[mode];
        if (image.maxWidthPct !== 77 || image.radiusPx !== 4 || image.marginTopPx !== 2 || image.marginBottomPx !== 13
          || callout.image.maxWidthPct !== 62 || callout.image.radiusPx !== 6
          || embeds.mediaEnabled !== false || embeds.genericEnabled !== true
          || [imported[mode], callout].some(section => "borderPx" in section.image || Object.keys(obsolete).some(key => key in section))) {
          failures.push(`schemaVersion ${schemaVersion} ${mode} 嵌入内容设置迁移检查失败`);
        }
      }
    }
  }

  // Schema 2 stored one list margin pair per context. Splitting it into item
  // and block layers has to leave every mode rendering exactly as before, so
  // the old value lands on whichever layer the stylesheet actually drove.
  const schemaTwoLists = {
    schemaVersion: 2,
    edit: {
      body: { listStartEm: 0.4, listEndEm: 0.6 },
      callout: { listStartEm: 0.8, listEndEm: 0.9 },
      blockquote: { listStartEm: 0.1, listEndEm: 0.2 },
    },
    read: {
      body: { listStartEm: 1.1, listEndEm: 1.2 },
      callout: { listStartEm: 1.3, listEndEm: 1.4 },
      blockquote: { listStartEm: 1.5, listEndEm: 1.6 },
    },
  };
  const migratedLists = settingsModule.mergeSettings(schemaTwoLists);
  const expectedLists = {
    // Applied per list line, so it drove both layers.
    "edit.body": { itemStart: 0.4, itemEnd: 0.6, blockStart: 0.4, blockEnd: 0.6 },
    "edit.blockquote": { itemStart: 0.1, itemEnd: 0.2, blockStart: 0.1, blockEnd: 0.2 },
    // Applied to the list element, so it only ever drove the outer edges.
    "edit.callout": { itemStart: 0, itemEnd: 0, blockStart: 0.8, blockEnd: 0.9 },
    "read.body": { itemStart: 0, itemEnd: 0, blockStart: 1.1, blockEnd: 1.2 },
    "read.callout": { itemStart: 0, itemEnd: 0, blockStart: 1.3, blockEnd: 1.4 },
    "read.blockquote": { itemStart: 0, itemEnd: 0, blockStart: 1.5, blockEnd: 1.6 },
  };
  if (migratedLists.schemaVersion !== 3) {
    failures.push("schemaVersion 2 列表间距迁移未升级到 3");
  }
  for (const [target, expected] of Object.entries(expectedLists)) {
    const [mode, context] = target.split(".");
    const actual = migratedLists[mode][context];
    if (
      actual.listItemStartEm !== expected.itemStart
      || actual.listItemEndEm !== expected.itemEnd
      || actual.listBlockStartEm !== expected.blockStart
      || actual.listBlockEndEm !== expected.blockEnd
      || "listStartEm" in actual
      || "listEndEm" in actual
    ) {
      failures.push(`${target} 列表间距迁移检查失败：${JSON.stringify(actual)}`);
    }
  }

  const importedDefaults = settingsModule.parseSettingsJson(JSON.stringify(settingsModule.DEFAULT_SETTINGS));
  if (JSON.stringify(importedDefaults) !== JSON.stringify(settingsModule.DEFAULT_SETTINGS)) {
    failures.push("导出配置 JSON 无法无损导入");
  }

  for (const invalidJson of ["{", "{}", "[]", JSON.stringify({ schemaVersion: 4 })]) {
    try {
      settingsModule.parseSettingsJson(invalidJson);
      failures.push(`无效配置未被拒绝：${invalidJson}`);
    } catch (error) {
      if (!(error instanceof Error)) {
        failures.push(`无效配置抛出了不可识别的错误：${invalidJson}`);
      }
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log("CSS check passed: no calc(), balanced braces, namespaced variables.");
}
