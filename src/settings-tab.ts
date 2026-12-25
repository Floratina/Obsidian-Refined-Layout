import { getTranslator } from "./i18n";
import type { Translator } from "./i18n/core";
import {
  App,
  Modal,
  PluginSettingTab,
  Setting,
  SettingGroup,
  requireApiVersion,
  setIcon,
  type ButtonComponent,
  type SettingDefinitionItem,
  type SettingDefinitionGroup,
  type SettingDefinitionPage,
  type TextComponent,
  type ToggleComponent,
} from "obsidian";
import type RefinedLayoutPlugin from "./main";
import {
  HEADING_LEVELS,
  NEUTRAL_LIGHT_GRAY_HEX,
  normalizeHexColor,
  type HeadingLevel,
  type ImageBackgroundPreset,
  type ModeKey,
} from "./settings";
import {
  SettingsCatalog,
  getGroupTabLabel,
  getModeLabels,
  getSettingsTabs,
  HEADING_LABELS,
  resolveActiveGroupId,
  type ImageBackgroundSlotField,
  type NumberField,
  type SettingsField,
  type SettingsFieldGroup,
  type SettingsTabDefinition,
  type SettingsTabId,
  type ToggleField,
} from "./settings-catalog";
import {
  createSegmentedControl,
  createTabsControl,
  type SegmentedControlHandle,
  type TabOption,
  type TabsControlHandle,
} from "./settings-tabs-ui";
import { ExportSettingsModal, ImportSettingsModal } from "./settings-transfer-modals";
import { formatOverridesSummary, ImageBackgroundOverridesModal } from "./image-background-overrides-modal";

export type { ResettableSection } from "./settings-catalog";

interface LegacyPage {
  id: SettingsTabId;
  type: "page";
  name: string;
  desc?: string | DocumentFragment;
  items?: LegacyItem[];
}

type LegacyItem = LegacyPage | {
  type: "group" | "list";
  heading?: string;
  cls?: string;
  items?: LegacyItem[];
} | {
  name: string;
  desc?: string | DocumentFragment;
  render?: (setting: Setting, group?: SettingGroup) => void | (() => void);
};

interface RegisteredPanel {
  el: HTMLElement;
  mode: ModeKey;
  groupId: string;
  headingLevel?: HeadingLevel;
  headingTitle?: string;
  infoSlot?: "top" | "bottom";
}

interface RegisteredPanelEntry {
  panel: RegisteredPanel;
  count: number;
}

interface MountedFieldSync {
  sync: (standalone: boolean) => void;
}

type PanelTransition = "none" | "mode-right" | "mode-left" | "group";

function findAncestorByClass(
  start: HTMLElement | null | undefined,
  className: string,
): HTMLElement | null {
  if (!start) return null;
  if (typeof start.closest === "function") {
    return start.closest<HTMLElement>(`.${className}`);
  }
  let cursor: HTMLElement | null = start;
  while (cursor) {
    if (cursor.classList?.contains(className)) {
      return cursor;
    }
    cursor = cursor.parentElement;
  }
  return null;
}

const VERIFIED_ICON_PATH = "M8.6 22.5L6.7 19.3L3.1 18.5L3.45 14.8L1 12L3.45 9.2L3.1 5.5L6.7 4.7L8.6 1.5L12 2.95L15.4 1.5L17.3 4.7L20.9 5.5L20.55 9.2L23 12L20.55 14.8L20.9 18.5L17.3 19.3L15.4 22.5L12 21.05L8.6 22.5ZM10.95 15.55L16.6 9.9L15.2 8.45L10.95 12.7L8.8 10.6L7.4 12L10.95 15.55Z";

function renderVerifiedTitle(
  setting: Setting,
  text: string,
): void {
  const nameEl = setting.nameEl;
  if (
    !nameEl
    || typeof nameEl.createSpan !== "function"
    || typeof nameEl.createSvg !== "function"
  ) {
    setting.setName(text);
    return;
  }

  if (typeof nameEl.empty === "function") {
    nameEl.empty();
  } else {
    nameEl.textContent = "";
  }

  const wrapper = nameEl.createSpan({ cls: "rl-update-notes-title" });
  const iconWrap = wrapper.createSpan({
    cls: "rl-update-notes-verified-icon",
    attr: { "aria-hidden": "true" },
  });

  const svg = iconWrap.createSvg("svg", {
    attr: {
      viewBox: "0 0 24 24",
      width: "18",
      height: "18",
      fill: "currentColor",
      "aria-hidden": "true",
    },
  });
  svg.createSvg("path", { attr: { d: VERIFIED_ICON_PATH } });

  wrapper.createSpan({
    cls: "rl-update-notes-title-text",
    text,
  });
}

function renderTitleWithBadge(
  nameEl: HTMLElement | null | undefined,
  text: string,
  badgeText: string,
  fallback?: () => void,
): void {
  if (!nameEl || typeof nameEl.createSpan !== "function") {
    fallback?.();
    return;
  }

  if (typeof nameEl.empty === "function") {
    nameEl.empty();
  } else {
    nameEl.textContent = "";
  }

  const wrapper = nameEl.createSpan({ cls: "rl-settings-title-with-badge" });
  wrapper.createSpan({
    cls: "rl-settings-title-text",
    text,
  });
  wrapper.createSpan({
    cls: "rl-badge rl-badge-sm",
    text: badgeText,
  });
}

function setElementHidden(el: HTMLElement | null | undefined, hidden: boolean): void {
  if (!el) return;
  el.hidden = hidden;
  if (el.classList) {
    el.classList.toggle("rl-settings-panel-hidden", hidden);
  }
}

class CategoryPageController {
  private modeControl: SegmentedControlHandle<ModeKey> | null = null;
  private subTabsControl: TabsControlHandle<string> | null = null;
  private headingTabsControl: TabsControlHandle<HeadingLevel> | null = null;
  private subTabsGroupEl: HTMLElement | null = null;
  private subWrapEl: HTMLElement | null = null;
  private headingWrapEl: HTMLElement | null = null;
  private moduleSync: (() => void) | null = null;
  private panels = new Map<HTMLElement, RegisteredPanelEntry>();
  private fieldSyncs: MountedFieldSync[] = [];
  private hasNav = false;
  private focusInListener: ((event: FocusEvent) => void) | null = null;
  private transitionTimer: number | null = null;
  private enterCleanupTimer: number | null = null;
  private destroyed = false;

  constructor(
    private readonly hostEl: HTMLElement,
    private readonly tab: SettingsTabDefinition,
    private readonly t: Translator,
    private readonly groupsByMode: Record<ModeKey, SettingsFieldGroup[]>,
    private readonly getMode: () => ModeKey,
    private readonly onModeChange: (mode: ModeKey) => void,
    private readonly getPreferredGroupId: (tabId: SettingsTabId) => string | undefined,
    private readonly onGroupChange: (tabId: SettingsTabId, groupId: string) => void,
    private readonly getHeadingLevel: (tabId: SettingsTabId) => HeadingLevel,
    private readonly onHeadingChange: (tabId: SettingsTabId, level: HeadingLevel) => void,
    private readonly getSavedScrollLeft: (tabId: SettingsTabId) => number,
    private readonly saveScrollLeft: (tabId: SettingsTabId, x: number) => void,
    private readonly onRelease: () => void,
  ) {
    if (typeof hostEl.addEventListener === "function") {
      this.focusInListener = (event: FocusEvent) => {
        if (this.destroyed) return;
        const target = event.target as HTMLElement | null;
        const panelEl = findAncestorByClass(target, "rl-settings-panel");
        if (!panelEl) return;
        const match = this.panels.get(panelEl)?.panel;
        if (!match) return;
        const currentMode = this.getMode();
        const currentGroups = this.groupsByMode[currentMode];
        const currentGroupId = resolveActiveGroupId(currentGroups, this.getPreferredGroupId(this.tab.id));
        const currentHeading = this.getHeadingLevel(this.tab.id);
        const needsMode = match.mode !== currentMode;
        const needsGroup = match.groupId !== currentGroupId;
        const needsHeading = match.headingLevel !== undefined && match.headingLevel !== currentHeading;
        if (!needsMode && !needsGroup && !needsHeading) return;
        if (needsMode) this.onModeChange(match.mode);
        if (needsGroup) this.onGroupChange(this.tab.id, match.groupId);
        if (needsHeading && match.headingLevel) this.onHeadingChange(this.tab.id, match.headingLevel);
        this.syncAll(false);
      };
      hostEl.addEventListener("focusin", this.focusInListener);
    }
  }

  matchesTab(tabId: SettingsTabId): boolean {
    return !this.destroyed && this.tab.id === tabId;
  }

  attachModeControl(container: HTMLElement): () => void {
    this.hasNav = true;
    const modes = getModeLabels(this.t);
    this.modeControl?.destroy();
    const control = createSegmentedControl<ModeKey>({
      container,
      ariaLabel: this.t("aria.mode"),
      items: [
        { value: "edit", label: modes.edit },
        { value: "read", label: modes.read },
      ],
      value: this.getMode(),
      onChange: (nextMode) => {
        const prevMode = this.getMode();
        this.onModeChange(nextMode);
        const transition: PanelTransition = prevMode === nextMode
          ? "none"
          : nextMode === "read"
            ? "mode-right"
            : "mode-left";
        this.syncAll(true, transition);
      },
    });
    this.modeControl = control;
    this.refreshFieldLabels();
    this.syncAll(false);
    return () => {
      if (this.modeControl === control) {
        this.modeControl = null;
      }
      control.destroy();
      this.checkEmpty();
    };
  }

  attachModuleSync(sync: () => void): () => void {
    this.hasNav = true;
    this.moduleSync = sync;
    this.refreshFieldLabels();
    sync();
    return () => {
      if (this.moduleSync === sync) {
        this.moduleSync = null;
      }
      this.checkEmpty();
    };
  }

  attachSubTabs(container: HTMLElement, subTabsGroupEl: HTMLElement | null): () => void {
    this.hasNav = true;
    this.subTabsGroupEl = subTabsGroupEl;
    this.subTabsControl?.destroy();
    this.headingTabsControl?.destroy();

    const subWrap = container.createDiv({ cls: "rl-settings-subtabs-row" });
    const headingWrap = container.createDiv({ cls: "rl-settings-heading-tabs-row" });
    this.subWrapEl = subWrap;
    this.headingWrapEl = headingWrap;

    const subTabs = createTabsControl<string>({
      container: subWrap,
      variant: "line",
      size: "md",
      ariaLabel: this.t("aria.groups"),
      scrollLeftLabel: this.t("aria.scrollLeft"),
      scrollRightLabel: this.t("aria.scrollRight"),
      items: this.buildSubTabItems(this.getMode()),
      value: this.resolveGroupId(this.getMode()),
      onChange: (groupId) => {
        this.onGroupChange(this.tab.id, groupId);
        this.syncPanelsAndHeadingTabs(true, "group");
      },
    });

    const headingTabs = createTabsControl<HeadingLevel>({
      container: headingWrap,
      variant: "soft",
      size: "sm",
      ariaLabel: this.t("aria.headingLevel"),
      scrollLeftLabel: this.t("aria.scrollLeft"),
      scrollRightLabel: this.t("aria.scrollRight"),
      items: HEADING_LEVELS.map((level) => ({
        value: level,
        label: HEADING_LABELS[level],
        controlsId: this.findPanelId(this.getMode(), this.resolveGroupId(this.getMode()) ?? "", level),
      })),
      value: this.getHeadingLevel(this.tab.id),
      onChange: (level) => {
        this.onHeadingChange(this.tab.id, level);
        this.syncPanels();
      },
    });

    const savedScroll = this.getSavedScrollLeft(this.tab.id);
    if (savedScroll > 0) {
      subTabs.setScrollLeft(savedScroll);
    }
    const onSubScroll = () => {
      this.saveScrollLeft(this.tab.id, subTabs.getScrollLeft());
    };
    subTabs.listEl.addEventListener?.("scroll", onSubScroll, { passive: true });

    this.subTabsControl = subTabs;
    this.headingTabsControl = headingTabs;
    this.refreshFieldLabels();
    this.syncAll(false);

    return () => {
      this.saveScrollLeft(this.tab.id, subTabs.getScrollLeft());
      subTabs.listEl.removeEventListener?.("scroll", onSubScroll);
      if (this.subTabsControl === subTabs) this.subTabsControl = null;
      if (this.headingTabsControl === headingTabs) this.headingTabsControl = null;
      if (this.subTabsGroupEl === subTabsGroupEl) this.subTabsGroupEl = null;
      if (this.subWrapEl === subWrap) this.subWrapEl = null;
      if (this.headingWrapEl === headingWrap) this.headingWrapEl = null;
      subTabs.destroy();
      headingTabs.destroy();
      this.checkEmpty();
    };
  }

  registerPanel(panel: RegisteredPanel): () => void {
    const existing = this.panels.get(panel.el);
    if (existing) {
      existing.count++;
    } else {
      const expectedId = this.panelDomId(panel.mode, panel.groupId, panel.headingLevel, panel.infoSlot);
      if (!panel.el.id && typeof panel.el.setAttribute === "function") {
        panel.el.setAttribute("id", expectedId);
      }
      if (panel.headingLevel && panel.headingTitle) {
        const headingNameEl = panel.el.querySelector<HTMLElement>(".setting-item-heading")?.querySelector<HTMLElement>(".setting-item-name")
          ?? panel.el.querySelector<HTMLElement>(".setting-group-heading");
        renderTitleWithBadge(headingNameEl, panel.headingTitle, HEADING_LABELS[panel.headingLevel]);
      }
      this.panels.set(panel.el, { panel, count: 1 });
      this.syncPanels();
    }
    let released = false;
    return () => {
      if (released) return;
      released = true;
      const entry = this.panels.get(panel.el);
      if (!entry) return;
      entry.count--;
      if (entry.count <= 0) {
        this.panels.delete(panel.el);
        this.checkEmpty();
      }
    };
  }

  registerFieldSync(entry: MountedFieldSync): () => void {
    this.fieldSyncs.push(entry);
    entry.sync(!this.hasNav);
    return () => {
      this.fieldSyncs = this.fieldSyncs.filter((item) => item !== entry);
      this.checkEmpty();
    };
  }

  syncModuleRow(): void {
    this.moduleSync?.();
  }

  syncAll(animate: boolean, transition: PanelTransition = "none"): void {
    const mode = this.getMode();
    this.modeControl?.setValue(mode, { animate });
    this.moduleSync?.();
    this.syncSubTabs(mode);
    this.syncPanelsAndHeadingTabs(animate, transition);
    this.refreshFieldLabels();
  }

  private resolveGroupId(mode: ModeKey): string | null {
    return resolveActiveGroupId(this.groupsByMode[mode], this.getPreferredGroupId(this.tab.id));
  }

  private buildSubTabItems(mode: ModeKey): TabOption<string>[] {
    const headingLevel = this.getHeadingLevel(this.tab.id);
    return this.groupsByMode[mode].map((group) => ({
      value: group.id,
      label: getGroupTabLabel(group),
      title: group.shortLabel ? group.title : undefined,
      controlsId: this.findPanelId(mode, group.id, "levels" in group ? headingLevel : undefined),
    }));
  }

  private panelDomId(
    mode: ModeKey,
    groupId: string,
    headingLevel?: HeadingLevel,
    infoSlot?: "top" | "bottom",
  ): string {
    const suffix = infoSlot ? `-info-${infoSlot}` : "";
    return headingLevel
      ? `rl-panel-${this.tab.id}-${mode}-${groupId}-${headingLevel}${suffix}`
      : `rl-panel-${this.tab.id}-${mode}-${groupId}${suffix}`;
  }

  private findPanelId(mode: ModeKey, groupId: string, headingLevel?: HeadingLevel): string {
    for (const { panel } of this.panels.values()) {
      if (!panel.infoSlot && panel.mode === mode && panel.groupId === groupId && panel.headingLevel === headingLevel) {
        return panel.el.id || this.panelDomId(mode, groupId, headingLevel);
      }
    }
    return this.panelDomId(mode, groupId, headingLevel);
  }

  private syncSubTabs(mode: ModeKey): void {
    if (!this.subTabsControl) return;
    const groups = this.groupsByMode[mode];
    const activeGroupId = this.resolveGroupId(mode);
    const items = this.buildSubTabItems(mode);
    this.subTabsControl.setItems(items, activeGroupId);
    const showSubTabs = groups.length > 1;
    this.subTabsControl.setVisible(showSubTabs);
    setElementHidden(this.subWrapEl, !showSubTabs);
  }

  private syncPanelsAndHeadingTabs(animate: boolean, transition: PanelTransition = "none"): void {
    const mode = this.getMode();
    const groups = this.groupsByMode[mode];
    const activeGroupId = this.resolveGroupId(mode);
    const activeGroup = groups.find((group) => group.id === activeGroupId) ?? groups[0];
    const isHeadingGroup = Boolean(activeGroup && "levels" in activeGroup);
    const showSubTabs = groups.length > 1;

    if (this.headingTabsControl) {
      const headingLevel = this.getHeadingLevel(this.tab.id);
      this.headingTabsControl.setItems(
        HEADING_LEVELS.map((level) => ({
          value: level,
          label: HEADING_LABELS[level],
          controlsId: this.findPanelId(mode, activeGroup?.id ?? "", level),
        })),
        headingLevel,
      );
      this.headingTabsControl.setVisible(isHeadingGroup);
      setElementHidden(this.headingWrapEl, !isHeadingGroup);
      if (isHeadingGroup) {
        this.headingTabsControl.setValue(headingLevel, { animate, scrollIntoView: true });
      }
    }

    setElementHidden(this.subTabsGroupEl, !showSubTabs && !isHeadingGroup);
    this.syncPanels(transition);
  }

  private clearTransitionTimers(): void {
    const win = this.hostEl.ownerDocument?.defaultView;
    if (this.transitionTimer !== null) {
      win?.clearTimeout?.(this.transitionTimer);
      this.transitionTimer = null;
    }
    if (this.enterCleanupTimer !== null) {
      win?.clearTimeout?.(this.enterCleanupTimer);
      this.enterCleanupTimer = null;
    }
    for (const { panel } of this.panels.values()) {
      panel.el.removeAttribute?.("data-rl-transition");
    }
  }

  private syncPanels(transition: PanelTransition = "none"): void {
    this.clearTransitionTimers();

    const mode = this.getMode();
    const activeGroupId = this.resolveGroupId(mode);
    const activeGroup = this.groupsByMode[mode].find((group) => group.id === activeGroupId);
    const activeHeading = this.getHeadingLevel(this.tab.id);
    const panels = [...this.panels.values()].map((entry) => entry.panel);

    const targetSet = new Set<HTMLElement>();
    for (const panel of panels) {
      const matchesModeAndGroup = panel.mode === mode && panel.groupId === activeGroupId;
      const matchesHeading = activeGroup && "levels" in activeGroup
        ? panel.headingLevel === activeHeading
        : panel.headingLevel === undefined;
      if (matchesModeAndGroup && matchesHeading) {
        targetSet.add(panel.el);
      }
    }

    const win = this.hostEl.ownerDocument?.defaultView;
    const reduced = Boolean(win?.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    const canAnimate = transition !== "none"
      && !reduced
      && typeof win?.getComputedStyle === "function"
      && typeof win?.setTimeout === "function";

    if (!canAnimate) {
      for (const panel of panels) {
        setElementHidden(panel.el, !targetSet.has(panel.el));
      }
      return;
    }

    const exiting = panels.filter((panel) => !panel.el.hidden && !targetSet.has(panel.el));
    if (exiting.length === 0 || targetSet.size === 0) {
      for (const panel of panels) {
        setElementHidden(panel.el, !targetSet.has(panel.el));
      }
      return;
    }

    const exitState = transition === "group" ? "group-exit" : "mode-exit";
    const enterState = transition === "group"
      ? "group-enter"
      : transition === "mode-right"
        ? "mode-enter-right"
        : "mode-enter-left";
    const exitMs = transition === "group" ? 45 : 65;
    const enterMs = transition === "group" ? 140 : 195;

    for (const panel of exiting) {
      panel.el.setAttribute("data-rl-transition", exitState);
    }

    this.transitionTimer = win.setTimeout(() => {
      this.transitionTimer = null;
      if (this.destroyed) return;
      for (const panel of exiting) {
        panel.el.removeAttribute("data-rl-transition");
        setElementHidden(panel.el, true);
      }
      for (const panel of panels) {
        if (targetSet.has(panel.el)) {
          setElementHidden(panel.el, false);
          panel.el.setAttribute("data-rl-transition", enterState);
        } else {
          setElementHidden(panel.el, true);
        }
      }
      this.enterCleanupTimer = win.setTimeout(() => {
        this.enterCleanupTimer = null;
        if (this.destroyed) return;
        for (const panel of panels) {
          panel.el.removeAttribute("data-rl-transition");
        }
      }, enterMs);
    }, exitMs);
  }

  private refreshFieldLabels(): void {
    const standalone = !this.hasNav;
    for (const entry of this.fieldSyncs) {
      entry.sync(standalone);
    }
  }

  private checkEmpty(): void {
    if (
      !this.hasNavAlive()
      && this.panels.size === 0
      && this.fieldSyncs.length === 0
    ) {
      this.destroy();
    }
  }

  private hasNavAlive(): boolean {
    return this.modeControl !== null || this.subTabsControl !== null || this.moduleSync !== null;
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.clearTransitionTimers();
    if (this.focusInListener && typeof this.hostEl.removeEventListener === "function") {
      this.hostEl.removeEventListener("focusin", this.focusInListener);
    }
    this.focusInListener = null;
    this.modeControl?.destroy();
    this.subTabsControl?.destroy();
    this.headingTabsControl?.destroy();
    this.modeControl = null;
    this.subTabsControl = null;
    this.headingTabsControl = null;
    this.panels.clear();
    this.fieldSyncs = [];
    this.onRelease();
  }
}

export class RefinedLayoutSettingTab extends PluginSettingTab {
  private t = getTranslator();
  private mode: ModeKey = "edit";
  private activeGroupByTab: Partial<Record<SettingsTabId, string>> = {};
  private activeHeadingByTab: Partial<Record<SettingsTabId, HeadingLevel>> = {};
  private tabScrollLeftByTab: Partial<Record<SettingsTabId, number>> = {};
  private legacyPageId: SettingsTabId | null = null;
  private legacyCleanups: Array<() => void> = [];
  private mountedControlSyncs = new Set<() => void>();
  private controllersByHost = new WeakMap<HTMLElement, CategoryPageController>();

  constructor(app: App, private readonly plugin: RefinedLayoutPlugin) {
    super(app, plugin);
  }

  display(): void {
    // Fallback for hosts older than 1.13; newer hosts render the definitions.
    this.renderHome(this.containerEl);
  }

  hide(): void {
    super.hide?.();
    this.runLegacyCleanups();
  }

  private refresh(): void {
    if (requireApiVersion("1.13.0")) {
      this.update();
    } else {
      this.renderHome(this.containerEl);
    }
  }

  private runLegacyCleanups(): void {
    for (const cleanup of this.legacyCleanups) {
      cleanup();
    }
    this.legacyCleanups = [];
  }

  private syncAllMountedControls(): void {
    for (const sync of this.mountedControlSyncs) {
      sync();
    }
  }

  private getOrCreateController(
    hostEl: HTMLElement,
    tab: SettingsTabDefinition,
    t: Translator,
    groupsByMode: Record<ModeKey, SettingsFieldGroup[]>,
  ): CategoryPageController {
    const existing = this.controllersByHost.get(hostEl);
    if (existing) {
      if (existing.matchesTab(tab.id)) {
        return existing;
      }
      existing.destroy();
    }
    const controller = new CategoryPageController(
      hostEl,
      tab,
      t,
      groupsByMode,
      () => this.mode,
      (nextMode) => {
        this.mode = nextMode;
      },
      (tabId) => this.activeGroupByTab[tabId],
      (tabId, groupId) => {
        this.activeGroupByTab[tabId] = groupId;
      },
      (tabId) => this.activeHeadingByTab[tabId] ?? "h1",
      (tabId, level) => {
        this.activeHeadingByTab[tabId] = level;
      },
      (tabId) => this.tabScrollLeftByTab[tabId] ?? 0,
      (tabId, x) => {
        this.tabScrollLeftByTab[tabId] = x;
      },
      () => {
        this.controllersByHost.delete(hostEl);
      },
    );
    this.controllersByHost.set(hostEl, controller);
    return controller;
  }

  private renderHome(containerEl: HTMLElement): void {
    this.runLegacyCleanups();
    containerEl.empty();
    containerEl.addClass("refined-layout-settings");
    const items = this.buildLegacyDefinitions();
    const pages = items.flatMap((item) => "items" in item ? item.items ?? [] : []);
    const page = pages.find((item): item is LegacyPage =>
      "type" in item && item.type === "page" && item.id === this.legacyPageId);
    if (page) {
      new Setting(containerEl).setName(page.name).setHeading().addExtraButton((button) => {
        button.setIcon("arrow-left").setTooltip(this.t("actions.back")).onClick(() => {
          this.legacyPageId = null;
          this.refresh();
        });
      });
    }
    this.renderLegacyItems(containerEl, page?.items ?? items);
  }

  // Older hosts use the same two-level definitions, without native navigation.
  private renderLegacyItems(container: HTMLElement, items: LegacyItem[]): void {
    for (const item of items) {
      if ("type" in item) {
        if (item.type === "page") {
          new Setting(container).setName(item.name).setDesc(item.desc ?? "")
            .addExtraButton((button) => button.setIcon("chevron-right")
              .setTooltip(item.name).onClick(() => {
                this.legacyPageId = item.id;
                this.refresh();
              }));
        } else if (typeof SettingGroup === "function") {
          const group = new SettingGroup(container);
          if (item.heading) group.setHeading(item.heading);
          if (item.cls) {
            const classes = item.cls.split(/\s+/).filter(Boolean);
            if (classes.length > 0) group.addClass(...classes);
          }
          for (const child of item.items ?? []) {
            if ("type" in child && child.type === "page") {
              group.addSetting((setting) => {
                setting.setName(child.name).setDesc(child.desc ?? "")
                  .addExtraButton((button) => button.setIcon("chevron-right")
                    .setTooltip(child.name).onClick(() => {
                      this.legacyPageId = child.id;
                      this.refresh();
                    }));
              });
            } else if ("render" in child && child.render) {
              group.addSetting((setting) => {
                setting.setName(child.name).setDesc(child.desc ?? "");
                const cleanup = child.render?.(setting, group);
                if (typeof cleanup === "function") {
                  this.legacyCleanups.push(cleanup);
                }
              });
            }
          }
        } else {
          const groupEl = container.createDiv({ cls: `setting-group ${item.cls ?? ""}` });
          if (item.heading) new Setting(groupEl).setName(item.heading).setHeading();
          const fallbackGroup = { listEl: groupEl } as unknown as SettingGroup;
          for (const child of item.items ?? []) {
            if ("type" in child && child.type === "page") {
              new Setting(groupEl).setName(child.name).setDesc(child.desc ?? "")
                .addExtraButton((button) => button.setIcon("chevron-right")
                  .setTooltip(child.name).onClick(() => {
                    this.legacyPageId = child.id;
                    this.refresh();
                  }));
            } else if ("render" in child && child.render) {
              const setting = new Setting(groupEl).setName(child.name).setDesc(child.desc ?? "");
              const cleanup = child.render(setting, fallbackGroup);
              if (typeof cleanup === "function") {
                this.legacyCleanups.push(cleanup);
              }
            }
          }
        }
      } else if ("render" in item && item.render) {
        const setting = new Setting(container).setName(item.name).setDesc(item.desc ?? "");
        const cleanup = item.render(setting);
        if (typeof cleanup === "function") {
          this.legacyCleanups.push(cleanup);
        }
      }
    }
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    return this.buildDefinitions();
  }

  private buildLegacyDefinitions(): LegacyItem[] {
    return this.buildDefinitions() as unknown as LegacyItem[];
  }

  private buildDefinitions(): SettingDefinitionItem[] {
    this.t = getTranslator(this.plugin.settings.language);
    const t = this.t;
    const modes = getModeLabels(t);
    const nativeMermaidZoom = requireApiVersion("1.15.0");
    const initialOverridesSummary = formatOverridesSummary(this.plugin.getImageBackgroundOverridesStats(), t);

    const pages = getSettingsTabs(t).map((tab): SettingDefinitionPage & { id: SettingsTabId } => {
      const groupsByMode: Record<ModeKey, SettingsFieldGroup[]> = {
        edit: new SettingsCatalog(t, "edit", { nativeMermaidZoom }).build(tab),
        read: new SettingsCatalog(t, "read", { nativeMermaidZoom }).build(tab),
      };

      const resolveHostController = (setting: Setting, group?: SettingGroup): CategoryPageController | null => {
        const scopeEl = findAncestorByClass(setting.settingEl, "rl-settings-scope")
          ?? findAncestorByClass(group?.listEl, "rl-settings-scope");
        const hostEl = scopeEl?.parentElement ?? null;
        if (!hostEl) return null;
        return this.getOrCreateController(hostEl, tab, t, groupsByMode);
      };

      const businessGroups: SettingDefinitionGroup[] = [];
      for (const mode of ["edit", "read"] as const) {
        for (const catalogGroup of groupsByMode[mode]) {
          const makeNativeGroup = (
            heading: string,
            fields: SettingsField[],
            headingLevel?: HeadingLevel,
          ): SettingDefinitionGroup => ({
            type: "group",
            heading,
            cls: `refined-layout-settings rl-settings-scope rl-settings-native-group rl-settings-panel rl-settings-panel-${mode}`,
            items: fields.map((field) => {
              const searchName = t("search.fieldWithMode", { name: field.name, mode: modes[mode] });
              return {
                name: searchName,
                desc: field.description,
                aliases: [modes[mode], tab.label, catalogGroup.title, field.name, field.path.join(" ")],
                render: (setting, group) => {
                  const controller = resolveHostController(setting, group);
                  const panelEl = findAncestorByClass(group?.listEl, "rl-settings-panel")
                    ?? findAncestorByClass(setting.settingEl, "rl-settings-panel");
                  const isInsidePage = Boolean(controller && panelEl);
                  const cleanups: Array<() => void> = [];

                  if (controller && panelEl) {
                    cleanups.push(controller.registerPanel({
                      el: panelEl,
                      mode,
                      groupId: catalogGroup.id,
                      headingLevel,
                      headingTitle: headingLevel ? catalogGroup.title : undefined,
                    }));
                  }

                  let handle: { sync: () => void; cleanup?: () => void };
                  if (field.kind === "toggle") {
                    handle = this.renderToggle(setting, mode, field, () => {
                      this.syncAllMountedControls();
                    });
                  } else if (field.kind === "imageBackgroundSlot") {
                    handle = this.renderImageBackgroundSlot(setting, mode, field);
                  } else {
                    handle = this.renderNumber(setting, mode, tab, field);
                  }

                  if (handle.cleanup) cleanups.push(handle.cleanup);

                  const syncControl = () => handle.sync();
                  this.mountedControlSyncs.add(syncControl);
                  cleanups.push(() => this.mountedControlSyncs.delete(syncControl));

                  const updateLabel = (standalone: boolean) => {
                    setting.setName(standalone ? searchName : field.name);
                  };

                  if (controller && isInsidePage) {
                    cleanups.push(controller.registerFieldSync({
                      sync: (standalone) => updateLabel(standalone),
                    }));
                  } else {
                    updateLabel(true);
                  }

                  return () => {
                    for (const fn of cleanups) fn();
                  };
                },
              };
            }),
          });

          const makeInfoBoxGroup = (messages: string[], slot: "top" | "bottom"): SettingDefinitionGroup => ({
            type: "group",
            cls: `refined-layout-settings rl-settings-scope rl-settings-native-group rl-settings-infobox-group rl-settings-infobox-${slot} rl-settings-panel rl-settings-panel-${mode}`,
            items: [{
              name: "",
              searchable: false,
              render: (setting, group) => {
                setting.settingEl.empty();
                setting.settingEl.addClass("refined-layout-settings", "rl-settings-infobox-row");
                for (const message of messages) {
                  this.renderInfoBox(setting.settingEl, message);
                }
                const controller = resolveHostController(setting, group);
                const panelEl = findAncestorByClass(group?.listEl, "rl-settings-panel")
                  ?? findAncestorByClass(setting.settingEl, "rl-settings-panel");
                if (controller && panelEl) {
                  return controller.registerPanel({
                    el: panelEl,
                    mode,
                    groupId: catalogGroup.id,
                    infoSlot: slot,
                  });
                }
                return undefined;
              },
            }],
          });

          if (catalogGroup.infoBoxes && catalogGroup.infoBoxes.length > 0) {
            businessGroups.push(makeInfoBoxGroup(catalogGroup.infoBoxes, "top"));
          }

          if ("fields" in catalogGroup) {
            businessGroups.push(makeNativeGroup(catalogGroup.title, catalogGroup.fields));
            if (tab.id === "image" && catalogGroup.id === "imageBackground") {
              businessGroups.push({
                type: "group",
                cls: `refined-layout-settings rl-settings-scope rl-settings-native-group rl-settings-infobox-group rl-settings-overrides-shortcut rl-settings-panel rl-settings-panel-${mode}`,
                items: [{
                  name: t("imageOverrides.name"),
                  desc: initialOverridesSummary,
                  searchable: false,
                  render: (setting, group) => {
                    const syncSummary = () => {
                      setting.setDesc(formatOverridesSummary(this.plugin.getImageBackgroundOverridesStats(), t));
                    };
                    setting
                      .setName(t("imageOverrides.name"))
                      .addButton((button) => button
                        .setButtonText(t("imageOverrides.manage"))
                        .onClick(() => new ImageBackgroundOverridesModal(this.app, this.plugin).open()));
                    syncSummary();
                    const cleanups: Array<() => void> = [this.plugin.onSettingsChange(syncSummary)];
                    const controller = resolveHostController(setting, group);
                    const panelEl = findAncestorByClass(group?.listEl, "rl-settings-panel")
                      ?? findAncestorByClass(setting.settingEl, "rl-settings-panel");
                    if (controller && panelEl) {
                      cleanups.push(controller.registerPanel({
                        el: panelEl,
                        mode,
                        groupId: catalogGroup.id,
                        infoSlot: "bottom",
                      }));
                    }
                    return () => {
                      for (const fn of cleanups) fn();
                    };
                  },
                }],
              });
            }
          } else {
            for (const level of HEADING_LEVELS) {
              businessGroups.push(
                makeNativeGroup(catalogGroup.title, catalogGroup.levels[level], level),
              );
            }
          }

          if (catalogGroup.footerInfoBoxes && catalogGroup.footerInfoBoxes.length > 0) {
            businessGroups.push(makeInfoBoxGroup(catalogGroup.footerInfoBoxes, "bottom"));
          }
        }
      }

      const modeGroup: SettingDefinitionGroup = {
        type: "group",
        cls: "refined-layout-settings rl-settings-scope rl-settings-mode-group",
        items: [{
          name: "",
          searchable: false,
          render: (setting, group) => {
            setting.settingEl.empty();
            setting.settingEl.addClass("refined-layout-settings", "rl-settings-mode-row");
            const controller = resolveHostController(setting, group);
            if (controller) {
              return controller.attachModeControl(setting.settingEl);
            }
            const control = createSegmentedControl<ModeKey>({
              container: setting.settingEl,
              ariaLabel: t("aria.mode"),
              items: [
                { value: "edit", label: modes.edit },
                { value: "read", label: modes.read },
              ],
              value: this.mode,
              onChange: (nextMode) => {
                this.mode = nextMode;
                this.refresh();
              },
            });
            return () => control.destroy();
          },
        }],
      };

      const moduleGroup: SettingDefinitionGroup = {
        type: "group",
        cls: "refined-layout-settings rl-settings-scope rl-settings-module-group",
        items: [{
          name: tab.label,
          desc: tab.description,
          searchable: false,
          render: (setting, group) => {
            const controller = resolveHostController(setting, group);
            const syncModule = this.renderModuleRow(
              setting,
              tab,
              () => this.mode,
              () => {
                this.syncAllMountedControls();
                controller?.syncModuleRow();
              },
            );
            const cleanups: Array<() => void> = [];
            if (controller) {
              cleanups.push(controller.attachModuleSync(syncModule));
            }
            cleanups.push(this.plugin.onSettingsChange(() => {
              this.syncAllMountedControls();
              syncModule();
            }));
            return () => {
              for (const fn of cleanups) fn();
            };
          },
        }],
      };

      const subTabsGroup: SettingDefinitionGroup = {
        type: "group",
        cls: "refined-layout-settings rl-settings-scope rl-settings-subtabs-group",
        items: [{
          name: "",
          searchable: false,
          render: (setting, group) => {
            setting.settingEl.empty();
            setting.settingEl.addClass("refined-layout-settings", "rl-settings-subtabs-row-host");
            const controller = resolveHostController(setting, group);
            const subTabsGroupEl = findAncestorByClass(group?.listEl, "rl-settings-subtabs-group")
              ?? findAncestorByClass(setting.settingEl, "rl-settings-subtabs-group");
            if (controller) {
              return controller.attachSubTabs(setting.settingEl, subTabsGroupEl);
            }
            return undefined;
          },
        }],
      };

      return {
        id: tab.id,
        type: "page",
        name: tab.label,
        desc: tab.description,
        items: [
          modeGroup,
          moduleGroup,
          subTabsGroup,
          ...businessGroups,
        ],
      };
    });

    return [
      {
        type: "group",
        cls: "refined-layout-settings",
        items: [
          { name: t("language.name"), desc: t("language.description"), render: (setting) => { this.renderLanguage(setting); } },
          {
            name: t("actions.manage"),
            desc: t("actions.manageDesc"),
            aliases: [t("actions.import"), t("actions.export"), t("actions.resetAll")],
            render: (setting) => {
              setting.setClass("rl-settings-config-actions")
                .addButton((button) => button
                  .setButtonText(t("actions.import"))
                  .setTooltip(t("actions.importDesc"))
                  .onClick(() => new ImportSettingsModal(this.app, this.plugin, () => this.refresh()).open()))
                .addButton((button) => button
                  .setButtonText(t("actions.export"))
                  .setTooltip(t("actions.exportDesc"))
                  .onClick(() => new ExportSettingsModal(this.app, this.plugin).open()))
                .addButton((button) => setDestructiveButton(button)
                  .setButtonText(t("actions.resetAll"))
                  .setTooltip(t("actions.resetAllDesc"))
                  .onClick(() => this.confirmResetAll()));
            },
          },
          {
            name: t("imageOverrides.name"),
            desc: initialOverridesSummary,
            aliases: [t("imageOverrides.manage"), t("imageOverrides.checkMissing"), t("imageOverrides.clearAll")],
            render: (setting) => {
              const syncSummary = () => {
                setting.setDesc(formatOverridesSummary(this.plugin.getImageBackgroundOverridesStats(), t));
              };
              setting
                .setName(t("imageOverrides.name"))
                .addButton((button) => button
                  .setButtonText(t("imageOverrides.manage"))
                  .onClick(() => new ImageBackgroundOverridesModal(this.app, this.plugin).open()));
              syncSummary();
              return this.plugin.onSettingsChange(syncSummary);
            },
          },
          {
            name: t("updateNotes.name"),
            desc: t("updateNotes.description"),
            render: (setting) => {
              setting.addButton((button) => button
                .setButtonText(t("updateNotes.open"))
                .onClick(() => this.plugin.showUpdateNotes()));
              const syncRow = () => {
                const state = this.plugin.getUpdateNotesNoticeState();
                if (state === "updated") {
                  renderVerifiedTitle(setting, t("updateNotes.updatedTitle"));
                  setting.setDesc(t("updateNotes.updatedDescription"));
                  setting.settingEl?.classList?.toggle("rl-update-notes-row-highlight", true);
                } else if (state === "install") {
                  renderVerifiedTitle(setting, t("updateNotes.welcomeTitle"));
                  setting.setDesc(t("updateNotes.welcomeDescription"));
                  setting.settingEl?.classList?.toggle("rl-update-notes-row-highlight", true);
                } else {
                  setting.setName(t("updateNotes.name"));
                  setting.setDesc(t("updateNotes.description"));
                  setting.settingEl?.classList?.toggle("rl-update-notes-row-highlight", false);
                }
                return state;
              };
              const initialState = syncRow();
              if (initialState === "none") {
                return undefined;
              }
              return this.plugin.onUpdateNotesSeenChange(() => {
                syncRow();
              });
            },
          },
        ],
      },
      { type: "group", cls: "refined-layout-settings", items: pages },
    ];
  }

  private renderLanguage(setting: Setting): void {
    setting
      .setName(this.t("language.name"))
      .setDesc(this.t("language.description"))
      .addDropdown((dropdown) => {
        dropdown
          .addOptions({
            auto: this.t("language.auto"),
            "zh-CN": "简体中文",
            "zh-TW": "繁體中文",
            en: "English",
            ja: "日本語",
          })
          .setValue(this.plugin.settings.language)
          .onChange((value) => {
            this.plugin.setLanguage(value);
            this.refresh();
            const hostScope = findAncestorByClass(setting.settingEl, "refined-layout-settings")
              ?? setting.settingEl.doc;
            hostScope?.querySelector<HTMLSelectElement>(".rl-settings-language")?.focus();
          });
        dropdown.selectEl.addClass("rl-settings-language");
        dropdown.selectEl.setAttribute("aria-label", this.t("language.name"));
      });
  }

  private confirmResetAll(): void {
    new ResetAllModal(this.app, getTranslator(this.plugin.settings.language), () => {
      this.plugin.resetAll();
      this.refresh();
    }).open();
  }

  private renderModuleRow(
    setting: Setting,
    tab: SettingsTabDefinition,
    getActiveMode: () => ModeKey,
    onMutate: () => void,
  ): () => void {
    let toggleComponent: ToggleComponent | null = null;
    let syncing = false;

    const sync = () => {
      const activeMode = getActiveMode();
      const modeLabel = getModeLabels(this.t)[activeMode];
      setting
        .setName(tab.label)
        .setDesc(tab.description);
      renderTitleWithBadge(setting.nameEl, tab.label, modeLabel);
      if (toggleComponent) {
        syncing = true;
        toggleComponent.setValue(this.plugin.settings[activeMode].modules[tab.module]);
        syncing = false;
      }
    };

    const initialMode = getActiveMode();
    setting
      .setName(tab.label)
      .setDesc(tab.description)
      .addToggle((toggle: ToggleComponent) => {
        toggleComponent = toggle;
        toggle.setValue(this.plugin.settings[initialMode].modules[tab.module]).onChange((value) => {
          if (syncing) return;
          this.plugin.setModule(getActiveMode(), tab.module, value);
          onMutate();
        });
      })
      .addExtraButton((button) => {
        button
          .setIcon("reset")
          .setTooltip(this.t("actions.resetSection"))
          .onClick(() => {
            const activeMode = getActiveMode();
            if (tab.reset === "headingDecoration") {
              this.plugin.resetHeadingDecoration(activeMode);
            } else {
              this.plugin.resetSection(activeMode, tab.reset, tab.module);
            }
            onMutate();
          });
      });
    renderTitleWithBadge(setting.nameEl, tab.label, getModeLabels(this.t)[initialMode]);

    return sync;
  }

  private renderInfoBox(container: HTMLElement, message: string): void {
    const callout = container.createDiv({
      cls: "callout rl-settings-infobox",
      attr: { "data-callout": "info", role: "note" },
    });
    const icon = callout.createDiv({
      cls: "callout-icon",
      attr: { "aria-hidden": "true" },
    });
    setIcon(icon, "lucide-info");
    callout.createDiv({
      cls: "rl-settings-infobox-content",
      text: message,
    });
  }

  private isNumberDisabled(mode: ModeKey, tab: SettingsTabDefinition, field: NumberField): boolean {
    if (Boolean(field.disabled) || !this.plugin.settings[mode].modules[tab.module]) {
      return true;
    }
    const [root, , third] = field.path;
    if (root === "headingGap" && (third === "videoEm" || third === "videoPx")) {
      const { mediaEnabled, genericEnabled } = this.plugin.settings[mode].embeds;
      return !mediaEnabled && !genericEnabled;
    }
    return false;
  }

  private renderToggle(
    setting: Setting,
    mode: ModeKey,
    field: ToggleField,
    onMutate: () => void,
  ): { sync: () => void } {
    const [section, key] = field.path;
    const isDisabled = () => {
      if (section === "callout") return !this.plugin.settings[mode].modules.callouts;
      if (section === "embeds") return false;
      if (!this.plugin.settings[mode].modules.images) return true;
      return key === "inlineEnabled" && !this.plugin.getImageBackground(mode).enabled;
    };
    let toggleRef: ToggleComponent | null = null;
    let syncing = false;

    const readValue = () => {
      if (section === "callout") return this.plugin.getCalloutStripContentIndent(mode);
      if (section === "embeds") return this.plugin.getEmbedEnabled(mode, key);
      return this.plugin.getImageBackground(mode)[key];
    };

    const sync = () => {
      const disabled = isDisabled();
      if (toggleRef) {
        syncing = true;
        toggleRef.setValue(readValue()).setDisabled(disabled);
        syncing = false;
      }
      setting.setDisabled(disabled);
    };

    setting
      .setName(field.name)
      .setDesc(field.description)
      .addToggle((toggle: ToggleComponent) => {
        toggleRef = toggle;
        toggle.setValue(readValue()).setDisabled(isDisabled()).onChange((next) => {
          if (syncing || isDisabled()) return;
          if (section === "callout") {
            this.plugin.setCalloutStripContentIndent(mode, next);
          } else if (section === "embeds") {
            this.plugin.setEmbedEnabled(mode, key, next);
          } else if (key === "inlineEnabled") {
            this.plugin.setImageBackgroundInlineEnabled(mode, next);
          } else {
            this.plugin.setImageBackgroundEnabled(mode, next);
          }
          onMutate();
        });
      });
    setting.setDisabled(isDisabled());
    return { sync };
  }

  private renderImageBackgroundSlot(
    setting: Setting,
    mode: ModeKey,
    field: ImageBackgroundSlotField,
  ): { sync: () => void } {
    const slotKey = field.path[1];
    const isDisabled = () => {
      const imageBg = this.plugin.getImageBackground(mode);
      return !this.plugin.settings[mode].modules.images || !imageBg.enabled;
    };

    let dropdownRef: { setValue: (v: string) => unknown; setDisabled: (d: boolean) => unknown } | null = null;
    let hexReadout: HTMLSpanElement | null = null;
    let colorPickerRef: { setValue: (v: string) => unknown; setDisabled: (d: boolean) => unknown } | null = null;
    let colorPickerEl: HTMLElement | null = null;
    let syncing = false;

    const ensureCustomControls = (normalizedColor: string, disabled: boolean) => {
      if (!hexReadout) {
        hexReadout = setting.controlEl.createSpan({ cls: "rl-image-bg-hex", text: normalizedColor });
      }
      if (!colorPickerRef) {
        const beforeLast = (setting.controlEl as { lastElementChild?: Element | null }).lastElementChild ?? null;
        setting.addColorPicker((picker) => {
          colorPickerRef = picker;
          picker
            .setValue(normalizedColor)
            .setDisabled(disabled)
            .onChange((value) => {
              if (syncing || isDisabled()) return;
              const normalized = normalizeHexColor(value, NEUTRAL_LIGHT_GRAY_HEX);
              if (hexReadout) hexReadout.textContent = normalized;
              this.plugin.setImageBackgroundSlot(mode, slotKey, { customColor: normalized });
            });
        });
        const afterLast = (setting.controlEl as { lastElementChild?: Element | null }).lastElementChild ?? null;
        if (afterLast && afterLast !== beforeLast && afterLast !== hexReadout) {
          colorPickerEl = afterLast as HTMLElement;
        }
      }
    };

    const sync = () => {
      const imageBg = this.plugin.getImageBackground(mode);
      const slot = imageBg[slotKey];
      const disabled = isDisabled();
      const normalizedColor = normalizeHexColor(slot.customColor, NEUTRAL_LIGHT_GRAY_HEX);

      if (dropdownRef) {
        syncing = true;
        dropdownRef.setValue(slot.preset);
        dropdownRef.setDisabled(disabled);
        syncing = false;
      }

      if (slot.preset === "custom") {
        ensureCustomControls(normalizedColor, disabled);
        if (hexReadout) {
          hexReadout.textContent = normalizedColor;
          setElementHidden(hexReadout, false);
          hexReadout.classList?.toggle("is-hidden", false);
        }
        if (colorPickerRef) {
          syncing = true;
          colorPickerRef.setValue(normalizedColor);
          colorPickerRef.setDisabled(disabled);
          syncing = false;
        }
        if (colorPickerEl) {
          setElementHidden(colorPickerEl, false);
          colorPickerEl.classList?.toggle("is-hidden", false);
        }
      } else {
        if (hexReadout) {
          setElementHidden(hexReadout, true);
          hexReadout.classList?.toggle("is-hidden", true);
        }
        if (colorPickerRef) {
          colorPickerRef.setDisabled(true);
        }
        if (colorPickerEl) {
          setElementHidden(colorPickerEl, true);
          colorPickerEl.classList?.toggle("is-hidden", true);
        }
      }

      setting.setDisabled(disabled);
    };

    setting.setName(field.name).setDesc(field.description);
    setting.addDropdown((dropdown) => {
      dropdownRef = dropdown;
      const slot = this.plugin.getImageBackground(mode)[slotKey];
      const disabled = isDisabled();
      dropdown
        .addOptions({
          off: this.t("imageBg.presetOff"),
          "neutral-light-gray": this.t("imageBg.presetNeutralGray"),
          custom: this.t("imageBg.presetCustom"),
        })
        .setValue(slot.preset)
        .setDisabled(disabled)
        .onChange((value) => {
          if (syncing || isDisabled()) return;
          this.plugin.setImageBackgroundSlot(mode, slotKey, { preset: value as ImageBackgroundPreset });
          sync();
        });
    });

    sync();
    return { sync };
  }

  private renderNumber(
    setting: Setting,
    mode: ModeKey,
    tab: SettingsTabDefinition,
    field: NumberField,
  ): { sync: () => void; cleanup?: () => void } {
    const { path, name, description, options: config } = field;
    const isDisabled = () => this.isNumberDisabled(mode, tab, field);
    let textRef: TextComponent | null = null;
    let syncing = false;
    let cleanup: (() => void) | undefined;

    const sync = () => {
      const disabled = isDisabled();
      if (textRef) {
        syncing = true;
        textRef.setValue(String(this.plugin.getNumber(mode, path)));
        textRef.inputEl.disabled = disabled;
        syncing = false;
      }
      setting.setDisabled(disabled);
    };

    setting.setName(name).setDesc(description);
    setting.addText((text) => {
      textRef = text;
      const disabled = isDisabled();
      text.setValue(String(this.plugin.getNumber(mode, path)));
      text.inputEl.type = "number";
      text.inputEl.step = String(config.step);
      text.inputEl.min = String(config.min);
      text.inputEl.max = String(config.max);
      text.inputEl.addClass("rl-settings-number");
      text.inputEl.disabled = disabled;
      text.onChange((rawValue) => {
        if (syncing || isDisabled()) return;
        const trimmed = rawValue.trim();
        if (trimmed === "") return;
        const parsed = Number(trimmed);
        if (!Number.isFinite(parsed) || parsed < config.min || parsed > config.max) return;
        this.plugin.setNumber(mode, path, parsed);
      });
      const onBlur = () => {
        const rawValue = typeof text.inputEl.value === "string" ? text.inputEl.value.trim() : "";
        const parsed = Number(rawValue);
        if (rawValue === "" || !Number.isFinite(parsed) || parsed < config.min || parsed > config.max) {
          syncing = true;
          text.setValue(String(this.plugin.getNumber(mode, path)));
          syncing = false;
        }
      };
      if (typeof text.inputEl.addEventListener === "function") {
        text.inputEl.addEventListener("blur", onBlur);
        cleanup = () => {
          text.inputEl.removeEventListener?.("blur", onBlur);
        };
      }
    });
    if (config.unit !== "") {
      setting.controlEl.createSpan({ cls: "rl-settings-unit", text: config.unit === "ratio" ? this.t("unit.ratio") : config.unit });
    }
    setting.setDisabled(isDisabled());
    return { sync, cleanup };
  }
}

function setDestructiveButton(button: ButtonComponent): ButtonComponent {
  if (requireApiVersion("1.13.0")) {
    return button.setDestructive().setCta();
  }
  button.buttonEl?.addClass("mod-warning");
  return button;
}

class ResetAllModal extends Modal {
  constructor(app: App, private readonly t: ReturnType<typeof getTranslator>,
    private readonly onConfirm: () => void) {
    super(app);
  }

  onOpen(): void {
    this.setTitle(this.t("resetAll.title"));
    this.setContent(this.t("resetAll.description"));
    new Setting(this.contentEl)
      .addButton((button) => button
        .setButtonText(this.t("actions.cancel"))
        .onClick(() => this.close()))
      .addButton((button) => setDestructiveButton(button)
        .setButtonText(this.t("actions.resetAll"))
        .onClick(() => {
          this.close();
          this.onConfirm();
        }));
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
