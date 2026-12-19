import { getTranslator } from "./i18n";
import {
  App,
  Modal,
  PluginSettingTab,
  Setting,
  requireApiVersion,
  setIcon,
  type ButtonComponent,
  type SettingDefinitionItem,
  type SettingDefinitionGroup,
  type SettingDefinitionPage,
  type ToggleComponent,
} from "obsidian";
import type RefinedLayoutPlugin from "./main";
import {
  HEADING_LEVELS,
  NEUTRAL_LIGHT_GRAY_HEX,
  normalizeHexColor,
  type ImageBackgroundPreset,
  type ModeKey,
} from "./settings";

import {
  SettingsCatalog, getSettingsTabs, getModeLabels, HEADING_LABELS,
  type SettingsTabDefinition, type NumberField, type SettingsField, type ToggleField,
  type ImageBackgroundSlotField,
} from "./settings-catalog";
export type { ResettableSection } from "./settings-catalog";

// Plugin-owned data consumed by the older-host renderer. These objects do not
// require the host's declarative settings implementation to exist at runtime.
interface LegacyPage {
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
  render?: (setting: Setting, ...args: never[]) => void | (() => void);
};

export class RefinedLayoutSettingTab extends PluginSettingTab {
  private t = getTranslator();
  private mode: ModeKey = "edit";
  private legacyPage: string | null = null;

  constructor(app: App, private readonly plugin: RefinedLayoutPlugin) {
    super(app, plugin);
  }

  display(): void {
    // Fallback for hosts older than 1.13; newer hosts render the definitions.
    this.renderHome(this.containerEl);
  }

  private refresh(): void {
    if (requireApiVersion("1.13.0")) {
      this.update();
    } else {
      this.renderHome(this.containerEl);
    }
  }

  private renderHome(containerEl: HTMLElement): void {
    containerEl.empty();
    containerEl.addClass("refined-layout-settings");
    const items: LegacyItem[] = this.getSettingDefinitions();
    const pages = items.flatMap((item) => "items" in item ? item.items ?? [] : []);
    const page = pages.find((item): item is LegacyPage =>
      "type" in item && item.type === "page" && item.name === this.legacyPage);
    if (page) {
      new Setting(containerEl).setName(page.name).setHeading().addExtraButton((button) => {
        button.setIcon("arrow-left").setTooltip(this.t("actions.back")).onClick(() => {
          this.legacyPage = null;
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
                this.legacyPage = item.name;
                this.refresh();
              }));
        } else {
          const group = container.createDiv({ cls: `setting-group ${item.cls ?? ""}` });
          if (item.heading) new Setting(group).setName(item.heading).setHeading();
          this.renderLegacyItems(group, item.items ?? []);
        }
      } else if ("render" in item && item.render) {
        const setting = new Setting(container).setName(item.name).setDesc(item.desc ?? "");
        // Our definitions only use Setting; the native group argument is unused.
        item.render(setting);
      }
    }
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    this.t = getTranslator(this.plugin.settings.language);
    const t = this.t;
    // Capture the mode in every callback so stale controls cannot write to the
    // other configuration after switching the home tab.
    const mode = this.mode;
    const modes = getModeLabels(t);
    const nativeMermaidZoom = requireApiVersion("1.15.0");
    const pages = getSettingsTabs(t).map((tab): SettingDefinitionPage => ({
      type: "page",
      name: `${modes[mode]} · ${tab.label}`,
      desc: tab.description,
      items: [
        {
          name: tab.label,
          desc: tab.description,
          render: (setting) => { this.renderModule(setting, mode, tab, () => this.refresh()); },
        },
        ...new SettingsCatalog(t, mode, { nativeMermaidZoom }).build(tab).flatMap((group): SettingDefinitionGroup[] => {
          const makeGroup = (heading: string, fields: SettingsField[]): SettingDefinitionGroup => ({
            type: "group",
            heading,
            cls: "refined-layout-settings rl-settings-native-group",
            items: fields.map((field) => ({
              name: field.name,
              desc: field.description,
              aliases: [modes[mode], tab.label, group.title, field.path.join(" ")],
              render: (setting) => {
                if (field.kind === "toggle") {
                  this.renderToggle(setting, mode, field, () => this.refresh());
                } else if (field.kind === "imageBackgroundSlot") {
                  this.renderImageBackgroundSlot(setting, mode, field);
                } else {
                  this.renderNumber(setting, mode, field, this.isNumberDisabled(mode, tab, field));
                }
              },
            })),
          });
          const groups = "fields" in group
            ? [makeGroup(group.title, group.fields)]
            : HEADING_LEVELS.map((level) => makeGroup(`${group.title} · ${HEADING_LABELS[level]}`, group.levels[level]));
          if (group.infoBox !== undefined) {
            const infoBox = group.infoBox;
            groups.push({
              type: "group",
              cls: "refined-layout-settings rl-settings-native-group rl-settings-infobox-group",
              items: [{
                name: "",
                searchable: false,
                render: (setting) => {
                  setting.settingEl.empty();
                  setting.settingEl.addClass("refined-layout-settings", "rl-settings-infobox-row");
                  this.renderInfoBox(setting.settingEl, infoBox);
                },
              }],
            });
          }
          return groups;
        }),
      ],
    }));

    return [
      {
        type: "group",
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
                  .onClick(() => this.pickSettingsFile(setting.controlEl)))
                .addButton((button) => button
                  .setButtonText(t("actions.export"))
                  .setTooltip(t("actions.exportDesc"))
                  .onClick(() => this.plugin.exportSettings()))
                .addButton((button) => setDestructiveButton(button)
                  .setButtonText(t("actions.resetAll"))
                  .setTooltip(t("actions.resetAllDesc"))
                  .onClick(() => this.confirmResetAll()));
            },
          },
          {
            name: t("updateNotes.name"),
            desc: t("updateNotes.description"),
            render: (setting) => {
              setting.addButton((button) => button
                .setButtonText(t("updateNotes.open"))
                .onClick(() => this.plugin.showUpdateNotes(true)));
            },
          },
        ],
      },
      {
        type: "group",
        cls: "rl-settings-mode-group",
        items: [{
          name: "",
          searchable: false,
          render: (setting) => {
            setting.settingEl.empty();
            setting.settingEl.addClass("refined-layout-settings", "rl-settings-mode-row");
            this.renderModeSwitch(setting.settingEl);
          },
        }],
      },
      { type: "group", items: pages },
    ];
  }

  private renderModeSwitch(container: HTMLElement): void {
    const modeSwitch = container.createDiv({
      cls: "rl-settings-mode-switch",
      attr: { role: "group", "aria-label": this.t("aria.mode") },
    });
    for (const mode of ["edit", "read"] as const) {
      const button = modeSwitch.createEl("button", {
        cls: `rl-settings-mode-button ${this.mode === mode ? "rl-settings-mode-active" : ""}`,
        text: getModeLabels(this.t)[mode],
        attr: { type: "button", "aria-pressed": String(this.mode === mode) },
      });
      button.addEventListener("click", () => {
        if (this.mode === mode) return;
        this.mode = mode;
        this.refresh();
        this.containerEl.querySelector<HTMLButtonElement>(".rl-settings-mode-active")?.focus();
      });
    }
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
            setting.settingEl.doc.querySelector<HTMLSelectElement>(".rl-settings-language")?.focus();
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

  private pickSettingsFile(container: HTMLElement): void {
    // File pickers need the click's window and a connected element, including
    // when Obsidian opens settings in a separate window.
    const input = container.createEl("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.hidden = true;
    input.addEventListener("cancel", () => input.remove(), { once: true });
    input.addEventListener("change", () => {
      const file = input.files?.[0];
      input.remove();
      if (file === undefined) {
        return;
      }
      void this.plugin.importSettings(file).then((imported) => {
        if (imported) {
          this.refresh();
        }
      });
    }, { once: true });
    input.click();
  }

  private renderModule(setting: Setting, mode: ModeKey, tab: SettingsTabDefinition, onToggle: (enabled: boolean) => void): void {
    setting
      .setName(tab.label)
      .setDesc(`${getModeLabels(this.t)[mode]} · ${tab.description}`)
      .addToggle((toggle: ToggleComponent) => {
        toggle.setValue(this.plugin.settings[mode].modules[tab.module]).onChange((value) => {
          this.plugin.setModule(mode, tab.module, value);
          onToggle(value);
        });
      })
      .addExtraButton((button) => {
        button
          .setIcon("reset")
          .setTooltip(this.t("actions.resetSection"))
          .onClick(() => {
            if (tab.reset === "headingDecoration") {
              this.plugin.resetHeadingDecoration(mode);
            } else {
              this.plugin.resetSection(mode, tab.reset, tab.module);
            }
            this.refresh();
          });
      });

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
    const [root, second, third] = field.path;
    if (root === "headingGap" && (third === "videoEm" || third === "videoPx")) {
      const { mediaEnabled, genericEnabled } = this.plugin.settings[mode].embeds;
      return second === "blockquote" ? !mediaEnabled : !mediaEnabled && !genericEnabled;
    }
    return false;
  }

  private renderToggle(setting: Setting, mode: ModeKey, field: ToggleField, onToggle: () => void): void {
    const [section, key] = field.path;
    const isImageBg = section === "imageBackground";
    const disabled = isImageBg && !this.plugin.settings[mode].modules.images;
    setting
      .setName(field.name)
      .setDesc(field.description)
      .addToggle((toggle: ToggleComponent) => {
        const value = isImageBg
          ? this.plugin.getImageBackground(mode).enabled
          : this.plugin.getEmbedEnabled(mode, key);
        toggle.setValue(value).setDisabled(disabled).onChange((next) => {
          if (disabled) return;
          if (isImageBg) {
            this.plugin.setImageBackgroundEnabled(mode, next);
          } else {
            this.plugin.setEmbedEnabled(mode, key, next);
          }
          onToggle();
        });
      });
    setting.setDisabled(disabled);
  }

  private renderImageBackgroundSlot(setting: Setting, mode: ModeKey, field: ImageBackgroundSlotField): void {
    const slotKey = field.path[1];
    const imageBg = this.plugin.getImageBackground(mode);
    const slot = imageBg[slotKey];
    const disabled = !this.plugin.settings[mode].modules.images || !imageBg.enabled;
    const normalizedColor = normalizeHexColor(slot.customColor, NEUTRAL_LIGHT_GRAY_HEX);

    setting.setName(field.name).setDesc(field.description);
    setting.addDropdown((dropdown) => {
      dropdown
        .addOptions({
          off: this.t("imageBg.presetOff"),
          "neutral-light-gray": this.t("imageBg.presetNeutralGray"),
          custom: this.t("imageBg.presetCustom"),
        })
        .setValue(slot.preset)
        .setDisabled(disabled)
        .onChange((value) => {
          if (disabled) return;
          this.plugin.setImageBackgroundSlot(mode, slotKey, { preset: value as ImageBackgroundPreset });
          this.refresh();
        });
    });

    if (slot.preset === "custom") {
      const hexReadout = setting.controlEl.createSpan({ cls: "rl-image-bg-hex", text: normalizedColor });
      setting.addColorPicker((picker) => {
        picker
          .setValue(normalizedColor)
          .setDisabled(disabled)
          .onChange((value) => {
            if (disabled) return;
            const normalized = normalizeHexColor(value, NEUTRAL_LIGHT_GRAY_HEX);
            hexReadout.textContent = normalized;
            this.plugin.setImageBackgroundSlot(mode, slotKey, { customColor: normalized });
          });
      });
    }

    setting.setDisabled(disabled);
  }

  private renderNumber(setting: Setting, mode: ModeKey, field: NumberField, disabledOverride?: boolean): void {
    const { path, name, description, options: config } = field;
    const disabled = disabledOverride ?? Boolean(field.disabled);
    setting.setName(name).setDesc(description);
    setting.addText((text) => {
      text.setValue(String(this.plugin.getNumber(mode, path)));
      text.inputEl.type = "number";
      text.inputEl.step = String(config.step);
      text.inputEl.min = String(config.min);
      text.inputEl.max = String(config.max);
      text.inputEl.addClass("rl-settings-number");
      if (disabled) {
        text.inputEl.disabled = true;
      }
      text.onChange((rawValue) => {
        if (disabled) return;
        const parsed = Number(rawValue);
        if (!Number.isFinite(parsed) || parsed < config.min || parsed > config.max) return;
        this.plugin.setNumber(mode, path, parsed);
      });
    });
    if (config.unit !== "") {
      setting.controlEl.createSpan({ cls: "rl-settings-unit", text: config.unit === "ratio" ? this.t("unit.ratio") : config.unit });
    }
    setting.setDisabled(disabled);
  }
}

function setDestructiveButton(button: ButtonComponent): ButtonComponent {
  return requireApiVersion("1.13.0")
    ? button.setDestructive().setCta()
    : button.setWarning();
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
