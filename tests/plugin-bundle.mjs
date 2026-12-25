import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const bundle = await build({
  stdin: {
    contents: `export * from "./src/settings";
      export * from "./src/image-background";
      export * from "./src/image-background-overrides";
      export { TFile, TFolder } from "obsidian";
      export { ImageLayoutClassifier, createImageLayoutExtension, isInlineNoteImage } from "./src/image-layout";
      export { Decoration, EditorView, WidgetType } from "@codemirror/view";
      export { ImageBackgroundOverrideModal, resolveImageBackgroundStatusKey } from "./src/image-background-modal";
      export { ImageContextMenu } from "./src/image-context-menu";
      export { default as LayoutPlugin } from "./src/main";`,
    resolveDir: fileURLToPath(new URL("../", import.meta.url)),
    loader: "ts",
  },
  loader: { ".md": "text" },
  banner: { js: "const window = globalThis;" },
  plugins: [{
    name: "obsidian-host",
    setup(builder) {
      builder.onResolve({ filter: /^obsidian$/ }, () => ({ path: "obsidian", namespace: "host" }));
      builder.onLoad({ filter: /.*/, namespace: "host" }, () => ({ contents: `
        export const Platform = { isMobile: false };
        export class TFile {}
        export class TFolder {}
        export class Plugin {
          constructor(app) { this.app = app; }
          registerEditorExtension() {}
          registerEvent() {}
          addSettingTab() {}
        }
        export class Menu { static forEvent(event) { return event.menu; } }
        export class Modal {}
        export class PluginSettingTab {}
        export class Component {}
        export class MarkdownRenderer {}
        export class Notice {}
        export class Setting {
          setName() { return this; }
          setDesc() { return this; }
          setClass() { return this; }
          addDropdown() { return this; }
          addColorPicker() { return this; }
          addText() { return this; }
          addButton() { return this; }
        }
        export class SettingGroup {}
        export function getLanguage() { return "en"; }
        export function requireApiVersion() { return true; }
        export function setIcon() {}
        export function setTooltip() {}
      ` }));
    },
  }],
  bundle: true, format: "esm", platform: "node", target: "es2021", write: false,
});
export const moduleUrl = `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`;
