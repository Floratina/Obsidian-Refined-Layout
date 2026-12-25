import * as Obsidian from "obsidian";
import { App, type ColorComponent, Modal, Setting } from "obsidian";
import { getTranslator } from "./i18n";
import type { TranslationKey } from "./i18n/en";
import {
  isImageHashHintActive,
  resolveEffectiveImageBackground,
  type ImageInspectionInfo,
} from "./image-background";
import type RefinedLayoutPlugin from "./main";
import { attachModalKeyboardAvoidance } from "./modal-keyboard-avoidance";
import {
  NEUTRAL_LIGHT_GRAY_HEX,
  normalizeHexColor,
  type ImageBackgroundPreset,
  type ImageBackgroundSettings,
} from "./settings";

export function resolveImageBackgroundStatusKey(
  info: Pick<ImageInspectionInfo, "override" | "hashHint" | "invertEffective" | "theme" | "analysisStatus" | "effective"> & { isInline?: boolean },
  moduleEnabled: boolean,
  bgSettings: ImageBackgroundSettings,
): TranslationKey {
  if (!moduleEnabled) return "imageBg.statusDisabled";
  if (info.override !== null) return "imageBg.statusOverride";
  if (isImageHashHintActive(info.hashHint, info.theme, info.invertEffective)) {
    return info.hashHint === "invert-dark" ? "imageBg.statusInvert" : "imageBg.statusHashHint";
  }
  if (!bgSettings.enabled || bgSettings[info.theme].preset === "off") return "imageBg.statusDisabled";
  if (info.isInline && !bgSettings.inlineEnabled) return "imageBg.statusInlineDisabled";
  if (info.analysisStatus === "pending") return "imageBg.statusPending";
  if (info.analysisStatus === "cors-blocked") {
    if (bgSettings.corsFallback.preset === "off") return "imageBg.statusCorsOff";
    return info.effective.state === "cors" ? "imageBg.statusCors" : "imageBg.statusCorsOpaque";
  }
  return info.effective.state === "detected" ? "imageBg.statusAutoDetected" : "imageBg.statusAutoNone";
}

type ModalPreset = "auto" | ImageBackgroundPreset;

const SWATCH_COLORS = ["#dcdfe4", "#f2f3f5", "#cbd1da", "#eae4d9", "#2b2f36"] as const;

export class ImageBackgroundOverrideModal extends Modal {
  private detachKeyboardAvoidance?: () => void;
  private cancelPending?: () => void;

  constructor(
    app: App,
    private readonly plugin: RefinedLayoutPlugin,
    private readonly img: HTMLImageElement,
  ) {
    super(app);
  }

  onOpen(): void {
    const initial = this.plugin.inspectImageBackground(this.img, ready => {
      this.cancelPending = undefined;
      if (ready.key !== info.key) return;
      info = ready;
      updateStatus();
      updatePreview();
    });
    if (!initial) {
      this.close();
      return;
    }
    let info: ImageInspectionInfo = initial;
    this.cancelPending = info.cancelPending;

    const t = getTranslator(this.plugin.settings.language);
    this.modalEl.addClass("rl-image-bg-modal");
    this.setTitle(t("imageBg.modalTitle"));

    let selectedPreset: ModalPreset = info.override ? info.override.preset : "auto";
    let customColor = info.override
      ? normalizeHexColor(info.override.customColor, NEUTRAL_LIGHT_GRAY_HEX)
      : (info.effective.color ?? NEUTRAL_LIGHT_GRAY_HEX);

    const previewSection = this.contentEl.createDiv({ cls: "rl-image-bg-preview-section" });
    const previewHeader = previewSection.createDiv({ cls: "rl-image-bg-preview-header" });
    previewHeader.createSpan({ cls: "rl-image-bg-preview-label", text: t("imageBg.modalPreview") });
    previewHeader.createSpan({ cls: "rl-image-bg-preview-file", text: info.label });

    const previewStage = previewSection.createDiv({ cls: "rl-image-bg-preview-stage" });
    const previewImg = previewStage.createEl("img", {
      cls: "rl-image-bg-preview-img",
      attr: { src: info.previewSrc, alt: info.label },
    });

    const status = previewSection.createDiv({ cls: "rl-image-bg-status" });
    const updateStatus = (): void => {
      const bgSettings = this.plugin.getImageBackground(info.mode);
      status.setText(t(resolveImageBackgroundStatusKey(info, this.plugin.settings[info.mode].modules.images, bgSettings)));
    };
    updateStatus();

    const updatePreview = (): void => {
      const effective = selectedPreset === "auto"
        ? resolveEffectiveImageBackground({
            theme: info.theme,
            isInline: info.isInline,
            moduleEnabled: this.plugin.settings[info.mode].modules.images,
            settings: this.plugin.getImageBackground(info.mode),
            override: null,
            hashHint: info.hashHint,
            invertEffective: info.invertEffective,
            analysisStatus: info.analysisStatus,
            analysis: info.analysis,
            rawSrc: info.previewSrc,
          })
        : selectedPreset === "off"
          ? { state: "none" as const, color: null }
          : {
              state: "override" as const,
              color: selectedPreset === "custom" ? customColor : NEUTRAL_LIGHT_GRAY_HEX,
            };

      if (effective.state !== "none" && effective.color) {
        previewImg.style.backgroundColor = effective.color;
        previewImg.toggleClass("rl-image-bg-preview-padded", effective.state !== "cors" && !info.isInline);
      } else {
        previewImg.style.removeProperty("background-color");
        previewImg.removeClass("rl-image-bg-preview-padded");
      }
    };

    const customSection = this.contentEl.createDiv({ cls: "rl-image-bg-custom-section" });
    const syncCustomVisibility = (): void => {
      customSection.toggleClass("is-hidden", selectedPreset !== "custom");
    };

    new Setting(this.contentEl)
      .setName(t("imageBg.modalMode"))
      .setDesc(t("imageBg.modalModeDesc"))
      .addDropdown((dropdown) => {
        dropdown
          .addOptions({
            auto: t("imageBg.presetAuto"),
            off: t("imageBg.presetOff"),
            "neutral-light-gray": t("imageBg.presetNeutralGray"),
            custom: t("imageBg.presetCustom"),
          })
          .setValue(selectedPreset)
          .onChange((value) => {
            selectedPreset = value as ModalPreset;
            syncCustomVisibility();
            updatePreview();
          });
      });

    // Move customSection after the mode dropdown so visual order matches selection flow.
    this.contentEl.appendChild(customSection);

    let colorPicker: ColorComponent | null = null;
    let hexInputEl: HTMLInputElement | null = null;
    const swatchButtons = new Map<string, HTMLButtonElement>();

    const syncColorControls = (nextColor: string, source: "picker" | "input" | "swatch"): void => {
      customColor = normalizeHexColor(nextColor, NEUTRAL_LIGHT_GRAY_HEX);
      if (source !== "picker" && colorPicker) {
        colorPicker.setValue(customColor);
      }
      if (source !== "input" && hexInputEl) {
        hexInputEl.value = customColor;
      }
      for (const [hex, btn] of swatchButtons) {
        btn.toggleClass("is-active", hex === customColor);
      }
      updatePreview();
    };

    new Setting(customSection)
      .setName(t("imageBg.modalColor"))
      .setDesc(t("imageBg.modalColorDesc"))
      .addText((text) => {
        hexInputEl = text.inputEl;
        text.inputEl.addClass("rl-image-bg-hex-input");
        text.inputEl.maxLength = 7;
        text.inputEl.spellcheck = false;
        text.setValue(customColor);
        text.onChange((raw) => {
          const valid = normalizeHexColor(raw.trim(), "");
          if (valid) {
            syncColorControls(valid, "input");
          }
        });
        text.inputEl.addEventListener("blur", () => {
          text.setValue(customColor);
        });
      })
      .addColorPicker((picker) => {
        colorPicker = picker;
        picker.setValue(customColor).onChange((value) => {
          syncColorControls(value, "picker");
        });
      });

    const swatchRow = customSection.createDiv({ cls: "rl-image-bg-swatches-row" });
    swatchRow.createSpan({ cls: "rl-image-bg-swatches-label", text: t("imageBg.modalSwatches") });
    const swatchGroup = swatchRow.createDiv({ cls: "rl-image-bg-swatches" });
    for (const hex of SWATCH_COLORS) {
      const btn = swatchGroup.createEl("button", {
        cls: `rl-image-bg-swatch ${hex === customColor ? "is-active" : ""}`,
        attr: { type: "button", "aria-label": hex, title: hex },
      });
      btn.style.backgroundColor = hex;
      btn.addEventListener("click", () => {
        syncColorControls(hex, "swatch");
      });
      swatchButtons.set(hex, btn);
    }

    syncCustomVisibility();
    updatePreview();

    new Setting(this.contentEl)
      .setClass("rl-image-bg-modal-footer")
      .addButton((button) => button
        .setButtonText(t("actions.cancel"))
        .onClick(() => this.close()))
      .addButton((button) => button
        .setButtonText(t("actions.save"))
        .setCta()
        .onClick(() => {
          if (selectedPreset === "auto") {
            this.plugin.setImageBackgroundOverride(info.key, null);
          } else {
            this.plugin.setImageBackgroundOverride(info.key, {
              preset: selectedPreset,
              customColor,
            });
          }
          this.close();
        }));

    const isMobile = (Obsidian.Platform?.isMobile ?? false)
      || this.modalEl.ownerDocument.body.classList.contains("is-mobile");
    this.detachKeyboardAvoidance = attachModalKeyboardAvoidance({
      mobile: isMobile,
      modalEl: this.modalEl,
      scrollEl: this.contentEl,
      inputs: hexInputEl ? [hexInputEl] : undefined,
    });
  }

  onClose(): void {
    this.cancelPending?.();
    this.cancelPending = undefined;
    this.detachKeyboardAvoidance?.();
    this.detachKeyboardAvoidance = undefined;
    this.contentEl.empty();
  }
}
