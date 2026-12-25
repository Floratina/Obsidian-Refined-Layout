import * as Obsidian from "obsidian";
import { App, Modal, Notice, Setting, setIcon } from "obsidian";
import { getTranslator } from "./i18n";
import { formatByteSize } from "./image-background-overrides-modal";
import type RefinedLayoutPlugin from "./main";
import { attachModalKeyboardAvoidance } from "./modal-keyboard-avoidance";
import { copyTextToClipboard } from "./settings-export";

const COPY_FEEDBACK_MS = 1800;

function isMobileEnvironment(doc: Document): boolean {
  return (Obsidian.Platform?.isMobile ?? false)
    || doc.body?.classList?.contains("is-mobile") === true;
}

export class ExportSettingsModal extends Modal {
  private closed = false;
  private copyFeedbackTimer: number | null = null;

  constructor(
    app: App,
    private readonly plugin: RefinedLayoutPlugin,
  ) {
    super(app);
  }

  onOpen(): void {
    this.closed = false;
    const t = getTranslator(this.plugin.settings.language);
    let includeOverrides = false;
    let json = this.plugin.getExportSettingsJson({ includeImageBackgroundOverrides: includeOverrides });

    this.modalEl.addClass("rl-settings-transfer-modal", "rl-export-settings-modal");
    this.setTitle(t("exportModal.title"));

    this.contentEl.createEl("p", {
      cls: "rl-settings-transfer-desc",
      text: t("exportModal.description"),
    });

    const resolveIncludeDesc = (): string => {
      if (!includeOverrides) return t("exportModal.includeOverridesDescOff");
      const stats = this.plugin.getImageBackgroundOverridesStats();
      if (stats.total === 0) return t("exportModal.includeOverridesDescOnEmpty");
      return t("exportModal.includeOverridesDescOn", {
        count: String(stats.total),
        size: formatByteSize(stats.estimatedBytes),
      });
    };

    let copyButtonRef: { setButtonText: (text: string) => unknown } | null = null;
    let copySeq = 0;

    const resetCopyFeedback = (): void => {
      copySeq++;
      const doc = this.modalEl.ownerDocument ?? document;
      const win = doc.defaultView ?? window;
      if (this.copyFeedbackTimer !== null) {
        win.clearTimeout?.(this.copyFeedbackTimer);
        this.copyFeedbackTimer = null;
      }
      copyButtonRef?.setButtonText(t("exportModal.copy"));
    };

    const optionSetting = new Setting(this.contentEl)
      .setClass("rl-settings-transfer-option")
      .setName(t("exportModal.includeOverrides"))
      .setDesc(resolveIncludeDesc())
      .addToggle((toggle) => toggle
        .setValue(includeOverrides)
        .onChange((checked) => {
          includeOverrides = checked;
          json = this.plugin.getExportSettingsJson({ includeImageBackgroundOverrides: includeOverrides });
          textarea.value = json;
          optionSetting.setDesc(resolveIncludeDesc());
          resetCopyFeedback();
        }));

    const textarea = this.contentEl.createEl("textarea", {
      cls: "rl-settings-transfer-textarea rl-settings-transfer-textarea-readonly",
      attr: {
        readonly: "readonly",
        spellcheck: "false",
        "aria-label": t("exportModal.title"),
      },
    });
    textarea.readOnly = true;
    textarea.value = json;

    const handleCopy = async (): Promise<void> => {
      const seq = ++copySeq;
      const doc = this.modalEl.ownerDocument ?? document;
      const result = await copyTextToClipboard(json, doc, textarea);
      if (this.closed || seq !== copySeq) return;

      if (result.status === "copied") {
        new Notice(t("notice.copied"));
        if (copyButtonRef) {
          copyButtonRef.setButtonText(t("exportModal.copied"));
          const win = doc.defaultView ?? window;
          if (this.copyFeedbackTimer !== null) {
            win.clearTimeout?.(this.copyFeedbackTimer);
          }
          this.copyFeedbackTimer = win.setTimeout?.(() => {
            this.copyFeedbackTimer = null;
            if (!this.closed) {
              copyButtonRef?.setButtonText(t("exportModal.copy"));
            }
          }, COPY_FEEDBACK_MS) ?? null;
        }
        return;
      }

      textarea.focus?.();
      textarea.select?.();
      textarea.setSelectionRange?.(0, json.length);
      new Notice(t("notice.copyFailed"));
    };

    new Setting(this.contentEl)
      .setClass("rl-settings-transfer-footer")
      .addButton((button) => button
        .setButtonText(t("actions.close"))
        .onClick(() => this.close()))
      .addButton((button) => {
        copyButtonRef = button;
        button
          .setButtonText(t("exportModal.copy"))
          .setCta()
          .onClick(() => {
            void handleCopy();
          });
      });
  }

  onClose(): void {
    this.closed = true;
    if (this.copyFeedbackTimer !== null) {
      const win = this.modalEl?.ownerDocument?.defaultView ?? window;
      win.clearTimeout?.(this.copyFeedbackTimer);
      this.copyFeedbackTimer = null;
    }
    this.contentEl.empty();
  }
}

export class ImportSettingsModal extends Modal {
  private closed = false;
  private detachKeyboardAvoidance?: () => void;

  constructor(
    app: App,
    private readonly plugin: RefinedLayoutPlugin,
    private readonly onImported: () => void,
  ) {
    super(app);
  }

  onOpen(): void {
    this.closed = false;
    const t = getTranslator(this.plugin.settings.language);
    const doc = this.modalEl.ownerDocument ?? document;
    const isMobile = isMobileEnvironment(doc);

    this.modalEl.addClass("rl-settings-transfer-modal", "rl-import-settings-modal");
    this.setTitle(t("importModal.title"));

    this.contentEl.createEl("p", {
      cls: "rl-settings-transfer-desc",
      text: t("importModal.description"),
    });

    const toolbar = this.contentEl.createDiv({ cls: "rl-settings-transfer-toolbar" });
    const fileButton = toolbar.createEl("button", {
      cls: "rl-settings-transfer-file-btn",
      attr: { type: "button" },
    });
    const fileIcon = fileButton.createSpan({
      cls: "rl-settings-transfer-file-icon",
      attr: { "aria-hidden": "true" },
    });
    setIcon(fileIcon, "file-up");
    fileButton.createSpan({ text: t("importModal.fromFile") });

    const errorEl = this.contentEl.createDiv({
      cls: "rl-settings-transfer-error",
      attr: { role: "alert" },
    });
    errorEl.hidden = true;

    const showError = (message: string): void => {
      errorEl.textContent = message;
      errorEl.hidden = false;
      errorEl.classList?.add("is-visible");
    };

    const clearError = (): void => {
      errorEl.textContent = "";
      errorEl.hidden = true;
      errorEl.classList?.remove("is-visible");
    };

    const textarea = this.contentEl.createEl("textarea", {
      cls: "rl-settings-transfer-textarea",
      attr: {
        placeholder: t("importModal.placeholder"),
        spellcheck: "false",
        autocorrect: "off",
        autocapitalize: "off",
        autocomplete: "off",
        "aria-label": t("importModal.title"),
      },
    });
    textarea.value = "";
    textarea.addEventListener("input", clearError);

    let activeFileInput: HTMLInputElement | null = null;
    let fileImportSeq = 0;

    fileButton.addEventListener("click", () => {
      // File pickers need the modal's own document and a connected element,
      // including when Obsidian opens settings in a separate window.
      activeFileInput?.remove();
      const input = this.contentEl.createEl("input");
      activeFileInput = input;
      input.type = "file";
      input.accept = ".json,application/json";
      input.hidden = true;
      const cleanupInput = (): void => {
        if (activeFileInput === input) activeFileInput = null;
        input.remove();
      };
      input.addEventListener("cancel", cleanupInput, { once: true });
      input.addEventListener("change", () => {
        const file = input.files?.[0];
        cleanupInput();
        if (file === undefined) return;
        const seq = ++fileImportSeq;
        clearError();
        void this.plugin.importSettingsFile(file, () => !this.closed && seq === fileImportSeq).then((result) => {
          if (this.closed || seq !== fileImportSeq || result.cancelled) return;
          if (result.ok) {
            this.close();
            this.onImported();
          } else {
            showError(result.errorMessage);
          }
        });
      }, { once: true });
      input.click();
    });

    new Setting(this.contentEl)
      .setClass("rl-settings-transfer-footer")
      .addButton((button) => button
        .setButtonText(t("actions.cancel"))
        .onClick(() => this.close()))
      .addButton((button) => button
        .setButtonText(t("importModal.confirm"))
        .setCta()
        .onClick(() => {
          fileImportSeq++;
          clearError();
          const result = this.plugin.importSettingsJson(textarea.value);
          if (result.ok) {
            this.close();
            this.onImported();
          } else {
            showError(result.errorMessage);
          }
        }));

    this.detachKeyboardAvoidance = attachModalKeyboardAvoidance({
      mobile: isMobile,
      modalEl: this.modalEl,
      scrollEl: this.contentEl,
      inputs: [textarea],
    });

    if (!isMobile) {
      textarea.focus?.();
    }
  }

  onClose(): void {
    this.closed = true;
    this.detachKeyboardAvoidance?.();
    this.detachKeyboardAvoidance = undefined;
    this.contentEl.empty();
  }
}
