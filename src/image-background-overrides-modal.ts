import { App, Modal, Notice, Setting, requireApiVersion, setIcon, type ButtonComponent } from "obsidian";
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

const PAGE_SIZE = 80;

const SOURCE_LABEL_KEYS: Record<ImageOverrideSource, TranslationKey> = {
  vault: "imageOverrides.sourceVault",
  url: "imageOverrides.sourceUrl",
  data: "imageOverrides.sourceData",
  other: "imageOverrides.sourceOther",
};

const ALL_SOURCES: readonly ImageOverrideSource[] = ["vault", "url", "data", "other"];

type FilterMode = "all" | ImageOverrideSource | "missing";

export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function formatOverridesSummary(stats: ImageBackgroundOverridesStats, t: Translator): string {
  if (stats.total === 0) return t("imageOverrides.summaryEmpty");
  return t("imageOverrides.summary", {
    count: String(stats.total),
    size: formatByteSize(stats.estimatedBytes),
  });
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

  constructor(
    app: App,
    private readonly plugin: RefinedLayoutPlugin,
  ) {
    super(app);
  }

  onOpen(): void {
    this.modalEl.addClass("rl-image-overrides-modal");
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
    this.render();
  }

  onClose(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.contentEl.empty();
  }

  private render(preserveScroll = true): void {
    const prevScrollTop = preserveScroll
      ? (this.contentEl.querySelector<HTMLElement>(".rl-image-overrides-list")?.scrollTop ?? 0)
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
    this.contentEl.empty();

    this.renderSummary(stats, t);
    this.renderToolbar(stats, t);
    if (this.hasCheckedMissing) {
      this.renderMissingBanner(t);
    }
    const list = this.renderList(stats, t);
    if (prevScrollTop > 0) {
      list.scrollTop = prevScrollTop;
    }
    this.renderFooter(stats, t);
  }

  private renderSummary(stats: ImageBackgroundOverridesStats, t: Translator): void {
    const card = this.contentEl.createDiv({ cls: "rl-image-overrides-summary" });
    const header = card.createDiv({ cls: "rl-image-overrides-summary-header" });
    header.createSpan({
      cls: "rl-image-overrides-summary-total",
      text: t("imageOverrides.totalCount", { count: String(stats.total) }),
    });
    header.createSpan({
      cls: "rl-image-overrides-summary-size",
      text: t("imageOverrides.estimatedSize", { size: formatByteSize(stats.estimatedBytes) }),
    });

    const chips = card.createDiv({ cls: "rl-image-overrides-chips" });
    for (const source of ALL_SOURCES) {
      const count = stats.bySource[source];
      const chip = chips.createSpan({
        cls: `rl-image-overrides-chip${count === 0 ? " is-muted" : ""}`,
        text: t("imageOverrides.sourceCount", {
          source: t(SOURCE_LABEL_KEYS[source]),
          count: String(count),
        }),
      });
      chip.setAttribute("data-rl-override-source", source);
    }
  }

  private renderToolbar(stats: ImageBackgroundOverridesStats, t: Translator): void {
    const toolbar = this.contentEl.createDiv({ cls: "rl-image-overrides-toolbar" });
    const filters = toolbar.createDiv({ cls: "rl-image-overrides-filters" });

    const addFilter = (mode: FilterMode, label: string): void => {
      const btn = filters.createEl("button", {
        cls: `rl-image-overrides-filter${this.activeFilter === mode ? " is-active" : ""}`,
        text: label,
        attr: { type: "button" },
      });
      btn.setAttribute("aria-pressed", String(this.activeFilter === mode));
      btn.addEventListener("click", () => {
        if (this.activeFilter === mode) return;
        this.activeFilter = mode;
        this.visibleLimit = PAGE_SIZE;
        this.render(false);
      });
    };

    addFilter("all", t("imageOverrides.filterAll", { count: String(stats.total) }));
    addFilter("vault", t("imageOverrides.sourceCount", {
      source: t("imageOverrides.sourceVault"),
      count: String(stats.bySource.vault),
    }));
    addFilter("url", t("imageOverrides.sourceCount", {
      source: t("imageOverrides.sourceUrl"),
      count: String(stats.bySource.url),
    }));
    if (stats.bySource.data > 0 || this.activeFilter === "data") {
      addFilter("data", t("imageOverrides.sourceCount", {
        source: t("imageOverrides.sourceData"),
        count: String(stats.bySource.data),
      }));
    }
    if (stats.bySource.other > 0 || this.activeFilter === "other") {
      addFilter("other", t("imageOverrides.sourceCount", {
        source: t("imageOverrides.sourceOther"),
        count: String(stats.bySource.other),
      }));
    }
    if (this.hasCheckedMissing && this.missingKeys.size > 0) {
      addFilter("missing", t("imageOverrides.filterMissing", { count: String(this.missingKeys.size) }));
    }

    const checkBtn = toolbar.createEl("button", {
      cls: "rl-image-overrides-check-btn",
      text: t("imageOverrides.checkMissing"),
      attr: { type: "button" },
    });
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

  private renderMissingBanner(t: Translator): void {
    const count = this.missingKeys.size;
    const banner = this.contentEl.createDiv({
      cls: `rl-image-overrides-banner${count > 0 ? " is-warning" : " is-ok"}`,
    });
    banner.createDiv({
      cls: "rl-image-overrides-banner-text",
      text: count > 0
        ? t("imageOverrides.checkFoundMissing", { count: String(count) })
        : t("imageOverrides.checkNoneMissing"),
    });
    if (count > 0) {
      const cleanBtn = banner.createEl("button", {
        cls: "mod-warning rl-image-overrides-clean-btn",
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

  private renderList(stats: ImageBackgroundOverridesStats, t: Translator): HTMLElement {
    const entries = this.filteredEntries();
    const list = this.contentEl.createDiv({ cls: "rl-image-overrides-list" });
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
      cls: "rl-image-overrides-badge",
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
      meta.createSpan({
        cls: "rl-image-overrides-badge rl-image-overrides-badge-missing",
        text: t("imageOverrides.missingBadge"),
      });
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

  private renderFooter(stats: ImageBackgroundOverridesStats, t: Translator): void {
    const footer = new Setting(this.contentEl).setClass("rl-image-overrides-footer");

    const sourceFilter = this.activeFilter !== "all" && this.activeFilter !== "missing"
      ? this.activeFilter
      : null;
    const sourceCount = sourceFilter ? stats.bySource[sourceFilter] : 0;

    if (sourceFilter && sourceCount > 0 && sourceCount < stats.total) {
      const sourceName = t(SOURCE_LABEL_KEYS[sourceFilter]);
      footer.addButton((button) => button
        .setButtonText(t("imageOverrides.clearSource", {
          source: sourceName,
          count: String(sourceCount),
        }))
        .onClick(() => {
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
        }));
    }

    if (stats.total > 0) {
      footer.addButton((button) => {
        button
          .setButtonText(t("imageOverrides.clearAll"))
          .onClick(() => {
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
        button.buttonEl?.addClass("mod-warning");
      });
    }

    footer.addButton((button) => button
      .setButtonText(t("actions.close"))
      .setCta()
      .onClick(() => this.close()));
  }
}
