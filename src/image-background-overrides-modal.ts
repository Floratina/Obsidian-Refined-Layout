import { App, Modal, Notice, Setting, requireApiVersion, setIcon, setTooltip, type ButtonComponent } from "obsidian";
import { getTranslator } from "./i18n";
import type { Translator } from "./i18n/core";
import type { TranslationKey } from "./i18n/en";
import type {
  ImageBackgroundOverrideEntry,
  ImageBackgroundOverridesStats,
  ImageOverrideSource,
} from "./image-background-overrides";
import type RefinedLayoutPlugin from "./main";
import { NEUTRAL_LIGHT_GRAY_HEX } from "./settings";
import { createTabsControl, type TabOption, type TabsControlHandle } from "./settings-tabs-ui";

const PAGE_SIZE = 80;

const SOURCE_LABEL_KEYS: Record<ImageOverrideSource, TranslationKey> = {
  vault: "imageOverrides.sourceVault",
  url: "imageOverrides.sourceUrl",
  data: "imageOverrides.sourceData",
  other: "imageOverrides.sourceOther",
};

type FilterMode = "all" | ImageOverrideSource | "missing";

export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function setDestructiveCta(button: ButtonComponent): ButtonComponent {
  if (requireApiVersion("1.13.0")) {
    return button.setDestructive().setCta();
  }
  button.buttonEl?.addClass("mod-warning");
  return button;
}

class ConfirmClearOverridesModal extends Modal {
  constructor(
    app: App,
    private readonly titleText: string,
    private readonly bodyText: string,
    private readonly cancelLabel: string,
    private readonly confirmLabel: string,
    private readonly onConfirm: () => void,
  ) {
    super(app);
  }

  onOpen(): void {
    this.setTitle(this.titleText);
    this.setContent(this.bodyText);
    new Setting(this.contentEl)
      .addButton((button) => button
        .setButtonText(this.cancelLabel)
        .onClick(() => this.close()))
      .addButton((button) => setDestructiveCta(button)
        .setButtonText(this.confirmLabel)
        .onClick(() => {
          this.close();
          this.onConfirm();
        }));
  }

  onClose(): void {
    this.contentEl.empty();
  }
}

export class ImageBackgroundOverridesModal extends Modal {
  private activeFilter: FilterMode = "all";
  private visibleLimit = PAGE_SIZE;
  private hasCheckedMissing = false;
  private missingKeys = new Set<string>();
  private checkedVaultKeys = new Set<string>();
  private unsubscribe?: () => void;
  private tabsControl: TabsControlHandle<FilterMode> | null = null;
  private summarySlot: HTMLElement | null = null;
  private tabsSlot: HTMLElement | null = null;
  private bannerSlot: HTMLElement | null = null;
  private listSlot: HTMLElement | null = null;
  private footerSlot: HTMLElement | null = null;

  constructor(
    app: App,
    private readonly plugin: RefinedLayoutPlugin,
  ) {
    super(app);
  }

  onOpen(): void {
    this.modalEl.addClass("rl-image-overrides-modal");
    this.contentEl.empty();
    this.summarySlot = this.contentEl.createDiv({ cls: "rl-image-overrides-summary-slot" });
    this.tabsSlot = this.contentEl.createDiv({ cls: "refined-layout-settings rl-image-overrides-tabs" });
    this.bannerSlot = this.contentEl.createDiv({ cls: "rl-image-overrides-banner-slot" });
    this.listSlot = this.contentEl.createDiv({ cls: "rl-image-overrides-list-slot" });
    this.footerSlot = this.contentEl.createDiv({ cls: "rl-image-overrides-footer-slot" });

    const t = getTranslator(this.plugin.settings.language);
    this.tabsControl?.destroy();
    this.tabsControl = createTabsControl<FilterMode>({
      container: this.tabsSlot,
      variant: "line",
      size: "sm",
      ariaLabel: t("aria.groups"),
      scrollLeftLabel: t("aria.scrollLeft"),
      scrollRightLabel: t("aria.scrollRight"),
      items: [],
      value: this.activeFilter,
      onChange: (next) => {
        if (this.activeFilter === next) return;
        this.activeFilter = next;
        this.visibleLimit = PAGE_SIZE;
        this.render(false);
      },
    });

    this.unsubscribe?.();
    this.unsubscribe = this.plugin.onSettingsChange(() => {
      if (this.hasCheckedMissing) {
        const currentKeys = new Set(this.plugin.listImageBackgroundOverrides("vault").map((entry) => entry.key));
        let hasNewVaultKey = false;
        for (const key of currentKeys) {
          if (!this.checkedVaultKeys.has(key)) {
            hasNewVaultKey = true;
            break;
          }
        }
        if (hasNewVaultKey) {
          this.hasCheckedMissing = false;
          this.missingKeys.clear();
          this.checkedVaultKeys.clear();
        } else {
          for (const key of [...this.missingKeys]) {
            if (!currentKeys.has(key)) this.missingKeys.delete(key);
          }
          for (const key of [...this.checkedVaultKeys]) {
            if (!currentKeys.has(key)) this.checkedVaultKeys.delete(key);
          }
        }
      }
      this.render();
    });
    this.render(false);
  }

  onClose(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.tabsControl?.destroy();
    this.tabsControl = null;
    this.summarySlot = null;
    this.tabsSlot = null;
    this.bannerSlot = null;
    this.listSlot = null;
    this.footerSlot = null;
    this.contentEl.empty();
  }

  private render(preserveScroll = true): void {
    if (!this.summarySlot || !this.tabsSlot || !this.bannerSlot || !this.listSlot || !this.footerSlot) return;

    const prevScrollTop = preserveScroll
      ? (this.listSlot.querySelector<HTMLElement>(".rl-image-overrides-list")?.scrollTop ?? 0)
      : 0;
    const t = getTranslator(this.plugin.settings.language);
    const stats = this.plugin.getImageBackgroundOverridesStats();

    if (stats.bySource.vault === 0) {
      this.hasCheckedMissing = false;
      this.missingKeys.clear();
      this.checkedVaultKeys.clear();
    }

    if (this.activeFilter === "missing" && (!this.hasCheckedMissing || this.missingKeys.size === 0)) {
      this.activeFilter = "all";
    } else if (
      this.activeFilter !== "all"
      && this.activeFilter !== "missing"
      && (this.activeFilter === "data" || this.activeFilter === "other")
      && stats.bySource[this.activeFilter] === 0
    ) {
      this.activeFilter = "all";
    }

    this.setTitle(t("imageOverrides.modalTitle"));
    this.renderSummary(this.summarySlot, stats, t);
    this.syncTabs(stats, t);
    this.renderMissingBanner(this.bannerSlot, t);
    const list = this.renderList(this.listSlot, stats, t);
    if (prevScrollTop > 0) {
      list.scrollTop = prevScrollTop;
    }
    this.renderFooter(this.footerSlot, stats, t);
  }

  private renderSummary(container: HTMLElement, stats: ImageBackgroundOverridesStats, t: Translator): void {
    container.empty();
    const bar = container.createDiv({ cls: "rl-image-overrides-summary" });
    const meta = bar.createDiv({ cls: "rl-image-overrides-summary-meta" });
    meta.createSpan({
      cls: "rl-image-overrides-summary-total",
      text: t("imageOverrides.totalCount", { count: String(stats.total) }),
    });
    meta.createSpan({
      cls: "rl-image-overrides-size-badge",
      text: t("imageOverrides.estimatedSize", { size: formatByteSize(stats.estimatedBytes) }),
    });

    const checkBtn = bar.createEl("button", {
      cls: "rl-image-overrides-check-btn",
      attr: { type: "button" },
    });
    const checkIcon = checkBtn.createSpan({
      cls: "rl-image-overrides-btn-icon",
      attr: { "aria-hidden": "true" },
    });
    setIcon(checkIcon, "search-check");
    checkBtn.createSpan({ text: t("imageOverrides.checkMissing") });
    setTooltip(checkBtn, t("imageOverrides.checkMissingTooltip"));
    if (stats.bySource.vault === 0) {
      checkBtn.disabled = true;
    }
    checkBtn.addEventListener("click", () => {
      if (stats.bySource.vault === 0) return;
      const missing = this.plugin.findMissingVaultImageOverrides();
      this.hasCheckedMissing = true;
      this.missingKeys = new Set(missing.map((entry) => entry.key));
      this.checkedVaultKeys = new Set(this.plugin.listImageBackgroundOverrides("vault").map((entry) => entry.key));
      if (this.missingKeys.size > 0) {
        this.activeFilter = "missing";
        this.visibleLimit = PAGE_SIZE;
        this.render(false);
        return;
      }
      this.render();
    });
  }

  private syncTabs(stats: ImageBackgroundOverridesStats, t: Translator): void {
    if (!this.tabsControl || !this.tabsSlot) return;
    const items: TabOption<FilterMode>[] = [
      { value: "all", label: t("imageOverrides.filterAll"), badge: stats.total },
      { value: "vault", label: t("imageOverrides.sourceVault"), badge: stats.bySource.vault },
      { value: "url", label: t("imageOverrides.sourceUrl"), badge: stats.bySource.url },
    ];
    if (stats.bySource.data > 0 || this.activeFilter === "data") {
      items.push({ value: "data", label: t("imageOverrides.sourceData"), badge: stats.bySource.data });
    }
    if (stats.bySource.other > 0 || this.activeFilter === "other") {
      items.push({ value: "other", label: t("imageOverrides.sourceOther"), badge: stats.bySource.other });
    }
    if (this.hasCheckedMissing && this.missingKeys.size > 0) {
      items.push({
        value: "missing",
        label: t("imageOverrides.filterMissing"),
        badge: this.missingKeys.size,
        badgeTone: "danger",
      });
    }
    const visible = stats.total > 0 || this.hasCheckedMissing;
    this.tabsSlot.hidden = !visible;
    this.tabsControl.setVisible(visible);
    this.tabsControl.setItems(items, this.activeFilter);
  }

  private renderMissingBanner(container: HTMLElement, t: Translator): void {
    container.empty();
    container.hidden = !this.hasCheckedMissing;
    if (!this.hasCheckedMissing) return;

    const count = this.missingKeys.size;
    const banner = container.createDiv({
      cls: `rl-image-overrides-banner${count > 0 ? " is-warning" : " is-ok"}`,
    });
    const iconEl = banner.createSpan({
      cls: "rl-image-overrides-banner-icon",
      attr: { "aria-hidden": "true" },
    });
    setIcon(iconEl, count > 0 ? "alert-triangle" : "check-circle-2");
    banner.createDiv({
      cls: "rl-image-overrides-banner-text",
      text: count > 0
        ? t("imageOverrides.checkFoundMissing", { count: String(count) })
        : t("imageOverrides.checkNoneMissing"),
    });
    if (count > 0) {
      const cleanBtn = banner.createEl("button", {
        cls: "rl-image-overrides-danger-soft rl-image-overrides-clean-btn",
        text: t("imageOverrides.cleanMissing", { count: String(count) }),
        attr: { type: "button" },
      });
      cleanBtn.addEventListener("click", () => {
        const result = this.plugin.removeImageBackgroundOverrides([...this.missingKeys], {
          recheckMissingVault: true,
        });
        const remaining = this.plugin.findMissingVaultImageOverrides();
        this.missingKeys = new Set(remaining.map((entry) => entry.key));
        this.checkedVaultKeys = new Set(this.plugin.listImageBackgroundOverrides("vault").map((entry) => entry.key));
        if (result.skippedExisting > 0) {
          new Notice(t("imageOverrides.noticeCleanedWithSkipped", {
            removed: String(result.removed),
            skipped: String(result.skippedExisting),
          }));
        } else if (result.removed > 0) {
          new Notice(t("imageOverrides.noticeCleared", { count: String(result.removed) }));
        }
        this.render();
      });
    }
  }

  private filteredEntries(): ImageBackgroundOverrideEntry[] {
    if (this.activeFilter === "all") return this.plugin.listImageBackgroundOverrides();
    if (this.activeFilter === "missing") {
      return this.plugin.listImageBackgroundOverrides("vault")
        .filter((entry) => this.missingKeys.has(entry.key));
    }
    return this.plugin.listImageBackgroundOverrides(this.activeFilter);
  }

  private renderList(container: HTMLElement, stats: ImageBackgroundOverridesStats, t: Translator): HTMLElement {
    container.empty();
    const entries = this.filteredEntries();
    const list = container.createDiv({ cls: "rl-image-overrides-list" });
    if (entries.length === 0) {
      list.createDiv({
        cls: "rl-image-overrides-empty",
        text: stats.total === 0 ? t("imageOverrides.summaryEmpty") : t("imageOverrides.emptyList"),
      });
      return list;
    }

    const visible = entries.slice(0, this.visibleLimit);
    for (const entry of visible) {
      this.renderRow(list, entry, t);
    }

    const remaining = entries.length - visible.length;
    if (remaining > 0) {
      const moreWrap = list.createDiv({ cls: "rl-image-overrides-more-wrap" });
      const moreBtn = moreWrap.createEl("button", {
        cls: "rl-image-overrides-more-btn",
        text: t("imageOverrides.showMore", { remaining: String(remaining) }),
        attr: { type: "button" },
      });
      moreBtn.addEventListener("click", () => {
        this.visibleLimit += PAGE_SIZE;
        this.render();
      });
    }
    return list;
  }

  private renderRow(list: HTMLElement, entry: ImageBackgroundOverrideEntry, t: Translator): void {
    const row = list.createDiv({ cls: "rl-image-overrides-row" });
    const swatch = row.createSpan({ cls: "rl-image-overrides-swatch" });
    swatch.setAttribute("data-rl-override-preset", entry.override.preset);
    if (entry.override.preset === "custom") {
      swatch.style.backgroundColor = entry.override.customColor;
    } else if (entry.override.preset === "neutral-light-gray") {
      swatch.style.backgroundColor = NEUTRAL_LIGHT_GRAY_HEX;
    }

    const info = row.createDiv({ cls: "rl-image-overrides-info" });
    const labelEl = info.createDiv({
      cls: "rl-image-overrides-label",
      text: entry.label,
      attr: { title: entry.label },
    });
    labelEl.setAttribute("data-rl-override-key", entry.key);

    const meta = info.createDiv({ cls: "rl-image-overrides-meta" });
    meta.createSpan({
      cls: "rl-image-overrides-tag",
      text: t(SOURCE_LABEL_KEYS[entry.source]),
    });

    const presetText = entry.override.preset === "off"
      ? t("imageBg.presetOff")
      : entry.override.preset === "neutral-light-gray"
        ? t("imageBg.presetNeutralGray")
        : `${t("imageBg.presetCustom")} · ${entry.override.customColor}`;
    meta.createSpan({
      cls: "rl-image-overrides-preset",
      text: presetText,
    });

    if (this.hasCheckedMissing && this.missingKeys.has(entry.key)) {
      const missingBadge = meta.createSpan({
        cls: "rl-image-overrides-badge-missing",
      });
      const warnIcon = missingBadge.createSpan({
        cls: "rl-image-overrides-badge-icon",
        attr: { "aria-hidden": "true" },
      });
      setIcon(warnIcon, "alert-triangle");
      missingBadge.createSpan({ text: t("imageOverrides.missingBadge") });
    }

    const removeBtn = row.createEl("button", {
      cls: "clickable-icon rl-image-overrides-remove-btn",
      attr: {
        type: "button",
        "aria-label": t("imageOverrides.removeItem"),
        title: t("imageOverrides.removeItem"),
      },
    });
    setIcon(removeBtn, "trash-2");
    removeBtn.addEventListener("click", () => {
      this.plugin.removeImageBackgroundOverrides([entry.key]);
    });
  }

  private renderFooter(container: HTMLElement, stats: ImageBackgroundOverridesStats, t: Translator): void {
    container.empty();
    const footer = container.createDiv({ cls: "rl-image-overrides-footer" });
    const leftGroup = footer.createDiv({ cls: "rl-image-overrides-footer-left" });
    const rightGroup = footer.createDiv({ cls: "rl-image-overrides-footer-right" });

    const sourceFilter = this.activeFilter !== "all" && this.activeFilter !== "missing"
      ? this.activeFilter
      : null;
    const sourceCount = sourceFilter ? stats.bySource[sourceFilter] : 0;

    if (sourceFilter && sourceCount > 0 && sourceCount < stats.total) {
      const sourceName = t(SOURCE_LABEL_KEYS[sourceFilter]);
      const clearSourceBtn = leftGroup.createEl("button", {
        cls: "rl-image-overrides-danger-soft rl-image-overrides-clear-source-btn",
        text: t("imageOverrides.clearSource", {
          source: sourceName,
          count: String(sourceCount),
        }),
        attr: { type: "button" },
      });
      clearSourceBtn.addEventListener("click", () => {
        const snapshotKeys = this.plugin.listImageBackgroundOverrides(sourceFilter).map((entry) => entry.key);
        new ConfirmClearOverridesModal(
          this.app,
          t("imageOverrides.clearSourceTitle", { source: sourceName }),
          t("imageOverrides.clearSourceDesc", {
            source: sourceName,
            count: String(snapshotKeys.length),
          }),
          t("actions.cancel"),
          t("imageOverrides.clearSource", { source: sourceName, count: String(snapshotKeys.length) }),
          () => {
            const { removed } = this.plugin.removeImageBackgroundOverrides(snapshotKeys);
            if (removed > 0) {
              new Notice(t("imageOverrides.noticeCleared", { count: String(removed) }));
            }
          },
        ).open();
      });
    }

    if (stats.total > 0) {
      const clearAllBtn = leftGroup.createEl("button", {
        cls: "rl-image-overrides-danger-soft rl-image-overrides-clear-all-btn",
        text: t("imageOverrides.clearAll"),
        attr: { type: "button" },
      });
      clearAllBtn.addEventListener("click", () => {
        const snapshotKeys = this.plugin.listImageBackgroundOverrides().map((entry) => entry.key);
        new ConfirmClearOverridesModal(
          this.app,
          t("imageOverrides.clearAllTitle"),
          t("imageOverrides.clearAllDesc", { count: String(snapshotKeys.length) }),
          t("actions.cancel"),
          t("imageOverrides.clearAll"),
          () => {
            const { removed } = this.plugin.removeImageBackgroundOverrides(snapshotKeys);
            if (removed > 0) {
              new Notice(t("imageOverrides.noticeCleared", { count: String(removed) }));
            }
          },
        ).open();
      });
    }

    const closeBtn = rightGroup.createEl("button", {
      cls: "rl-image-overrides-close-btn",
      text: t("actions.close"),
      attr: { type: "button" },
    });
    closeBtn.addEventListener("click", () => this.close());
  }
}
