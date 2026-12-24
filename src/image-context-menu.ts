import { App, Menu } from "obsidian";
import { getTranslator } from "./i18n";
import { ImageBackgroundOverrideModal } from "./image-background-modal";
import type RefinedLayoutPlugin from "./main";

export class ImageContextMenu {
  private readonly documents = new Set<Document>();
  private readonly annotatedMenus = new WeakSet<Menu>();

  constructor(
    private readonly app: App,
    private readonly plugin: RefinedLayoutPlugin,
  ) {}

  start(): void {
    this.attachDocument(document);
  }

  attachDocument(doc: Document): void {
    if (this.documents.has(doc)) return;
    this.documents.add(doc);
    doc.addEventListener("contextmenu", this.onContextMenu, true);
  }

  detachDocument(doc: Document): void {
    if (!this.documents.has(doc)) return;
    this.documents.delete(doc);
    doc.removeEventListener("contextmenu", this.onContextMenu, true);
  }

  stop(): void {
    for (const doc of Array.from(this.documents)) {
      this.detachDocument(doc);
    }
  }

  private readonly onContextMenu = (evt: MouseEvent): void => {
    const rawTarget = evt.target as { nodeType?: number; parentElement?: Element | null } | null;
    if (!rawTarget || typeof rawTarget.nodeType !== "number") return;
    const target = rawTarget.nodeType === 1 ? (rawTarget as Element) : rawTarget.parentElement ?? null;
    if (!target) return;

    const img = target.closest("img")
      ?? target.closest(".image-embed, .image-wrapper")?.querySelector<HTMLImageElement>("img[src]")
      ?? null;
    if (!this.plugin.isEligibleNoteImage(img)) return;
    const mode = img.closest(".markdown-source-view.mod-cm6") ? "edit" : "read";
    if (!this.plugin.settings[mode].modules.images) return;
    if (typeof Menu.forEvent !== "function") return;

    const menu = Menu.forEvent(evt);
    if (this.annotatedMenus.has(menu)) return;
    this.annotatedMenus.add(menu);

    const t = getTranslator(this.plugin.settings.language);
    menu.addItem((item) => {
      item
        .setSection("refined-layout")
        .setTitle(t("imageBg.contextMenu"))
        .setIcon("palette")
        .onClick(() => {
          new ImageBackgroundOverrideModal(this.app, this.plugin, img).open();
        });
    });
    if (!this.plugin.isInlineNoteImage(img)) return;
    const bg = this.plugin.getImageBackground(mode);
    menu.addItem((item) => {
      item
        .setSection("refined-layout")
        .setTitle(t("imageBg.inlineEnabled"))
        .setChecked(bg.enabled && bg.inlineEnabled)
        .setDisabled(!bg.enabled)
        .onClick(() => {
          const current = this.plugin.getImageBackground(mode);
          if (!current.enabled) return;
          this.plugin.setImageBackgroundInlineEnabled(mode, !current.inlineEnabled);
        });
    });
  };
}
