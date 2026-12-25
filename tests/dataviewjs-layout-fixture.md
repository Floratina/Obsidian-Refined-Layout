---
cssclasses:
  - refined-layout-dataviewjs-test
---

# Dataview 与 DataviewJS 布局隔离

下方自动检测在实时预览和阅读模式下均应显示“PASS”。测试元素故意复用 Obsidian 的段落、标题、普通及折叠 Callout、引用、表格和代码类名，并设置与 Refined Layout 不同的内联尺寸。

```dataviewjs
const root = dv.el("div", "", { cls: "rl-dataviewjs-regression" });

const paragraph = root.createEl("p", { text: "自定义段落：20px 行高、零段距" });
paragraph.style.lineHeight = "20px";
paragraph.style.margin = "0";

const headingWrapper = root.createEl("div", { cls: "el-h2" });
const heading = headingWrapper.createEl("h2", { text: "自定义标题" });
heading.style.lineHeight = "24px";
heading.style.margin = "0";

const callout = root.createEl("div", { cls: "callout drop-shadow" });
callout.style.padding = "3px";
callout.style.margin = "0";
callout.style.borderRadius = "2px";
const calloutTitle = callout.createEl("div", { cls: "callout-title", text: "自定义 Callout" });
calloutTitle.style.lineHeight = "18px";
calloutTitle.style.padding = "0";

const collapsedCallout = root.createEl("div", { cls: "callout is-collapsible is-collapsed" });
collapsedCallout.style.padding = "3px";
collapsedCallout.style.margin = "0";
const collapsedTitle = collapsedCallout.createEl("div", { cls: "callout-title", text: "自定义折叠 Callout" });
collapsedTitle.style.padding = "4px";

const quote = root.createEl("div", { cls: "el-blockquote" });
const quoteParagraph = quote.createEl("p", { text: "自定义引用段落" });
quoteParagraph.style.lineHeight = "19px";
quoteParagraph.style.margin = "0";

const table = root.createEl("table");
table.style.border = "0px none";
table.style.borderRadius = "0px";
const row = table.createEl("tbody").createEl("tr");
const cell = row.createEl("td", { text: "自定义单元格：2px 内边距、无外框无圆角" });
cell.style.padding = "2px";
cell.style.border = "0px none";

const pre = root.createEl("pre");
pre.className = "language-text";
pre.style.lineHeight = "18px";
pre.style.margin = "0";
pre.createEl("code", { cls: "language-text", text: "custom code" });

const mermaid = root.createDiv("mermaid");
const mermaidSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
mermaidSvg.setAttribute("viewBox", "0 0 100 500");
mermaidSvg.style.display = "block";
mermaidSvg.style.width = "123px";
mermaidSvg.style.height = "615px";
mermaidSvg.style.minWidth = "0";
mermaidSvg.style.maxWidth = "none";
mermaid.appendChild(mermaidSvg);

const status = root.createEl("strong", { text: "等待挂载后检测…" });
const whenMounted = (el, run) => {
  const schedule = () => {
    const win = el.ownerDocument.defaultView ?? window;
    win.requestAnimationFrame(() => {
      if (el.isConnected) run(win);
      else watch();
    });
  };
  const watch = () => {
    const observer = new MutationObserver(() => {
      if (!el.isConnected) return;
      observer.disconnect();
      schedule();
    });
    observer.observe(el.ownerDocument.body, { childList: true, subtree: true });
    dv.component?.register?.(() => observer.disconnect());
  };
  if (el.isConnected) schedule();
  else watch();
};

whenMounted(cell, (win) => {
  const checks = [
    ["段落行高", win.getComputedStyle(paragraph).lineHeight, "20px"],
    ["段落下边距", win.getComputedStyle(paragraph).marginBottom, "0px"],
    ["标题行高", win.getComputedStyle(heading).lineHeight, "24px"],
    ["Callout 上内边距", win.getComputedStyle(callout).paddingTop, "3px"],
    ["Callout 标题行高", win.getComputedStyle(calloutTitle).lineHeight, "18px"],
    ["折叠 Callout 上内边距", win.getComputedStyle(collapsedCallout).paddingTop, "3px"],
    ["折叠 Callout 标题下内边距", win.getComputedStyle(collapsedTitle).paddingBottom, "4px"],
    ["引用段落行高", win.getComputedStyle(quoteParagraph).lineHeight, "19px"],
    ["表格外框宽度", win.getComputedStyle(table).borderTopWidth, "0px"],
    ["表格圆角", win.getComputedStyle(table).borderTopLeftRadius, "0px"],
    ["表格单元格内边距", win.getComputedStyle(cell).paddingTop, "2px"],
    ["表格排版标记", table.hasAttribute("data-rl-table-typography") ? "marked" : "clean", "clean"],
    ["代码行高", win.getComputedStyle(pre).lineHeight, "18px"],
    ["Mermaid 宽度", win.getComputedStyle(mermaidSvg).width, "123px"],
    ["Mermaid 分类", mermaid.classList.contains("rl-mermaid-portrait") ? "portrait" : "unclassified", "unclassified"],
  ];
  const failures = checks.filter(([, actual, expected]) => actual !== expected);
  status.setText(
    failures.length === 0
      ? "PASS：DataviewJS 自定义布局未被 Refined Layout 覆盖"
      : `FAIL：${failures.map(([name, actual, expected]) => `${name}=${actual}（应为 ${expected}）`).join("；")}`
  );
});
```

## 普通 Dataview（DQL）对照

下方 DQL 查询块在实时预览与阅读模式下均应保持 Dataview 原生样式：

```dataview
TABLE WITHOUT ID file.link AS "文档"
WHERE file.folder = this.file.folder
LIMIT 3
```

行内查询应随普通段落保持一致的行高：当前文件名是 `= this.file.name`。

## 普通 Markdown 对照

这段普通 Markdown 应继续使用 Refined Layout 的阅读模式正文行高和段距。

> [!note] 普通 Callout 对照
> 该 Callout 应继续响应 Refined Layout 设置。

| 普通表格 | 对照值 |
| --- | --- |
| 应继续响应插件 | 1 |

```text
普通代码块应继续响应 Refined Layout 的阅读模式代码块设置。
```
