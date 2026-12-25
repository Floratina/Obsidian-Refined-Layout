import { compactImageBackgroundOverrides, type RefinedLayoutSettings } from "./settings";

export interface SettingsExportOptions {
  includeImageBackgroundOverrides?: boolean;
}

export function serializeSettings(settings: RefinedLayoutSettings, options?: SettingsExportOptions): string {
  const { schemaVersion, language, edit, read } = settings;
  const imageBackgroundOverrides = options?.includeImageBackgroundOverrides
    ? compactImageBackgroundOverrides(settings.imageBackgroundOverrides)
    : undefined;
  return JSON.stringify({ language, schemaVersion, imageBackgroundOverrides, edit, read }, null, 2);
}

export type ClipboardCopyResult =
  | { status: "copied"; method: "clipboard" | "execCommand" }
  | { status: "failed" };

function copySelection(text: string, doc: Document, source?: HTMLTextAreaElement | null): boolean {
  if (!doc.execCommand) return false;
  const previousFocus = doc.activeElement as HTMLElement | null;
  const reuse = source?.value === text && !source.disabled && source.isConnected !== false
    && (!source.ownerDocument || source.ownerDocument === doc);
  if (!reuse && !doc.body) return false;
  const textarea = reuse ? source : doc.createElement("textarea");
  const { selectionStart, selectionEnd, selectionDirection } = textarea;
  try {
    if (!reuse) {
      textarea.readOnly = true;
      textarea.value = text;
      if (textarea.style) {
        textarea.style.cssText = "position: fixed; left: -10000px; top: 0; opacity: 0; pointer-events: none;";
      }
      doc.body.appendChild(textarea);
    }
    textarea.focus?.({ preventScroll: true });
    textarea.select?.();
    textarea.setSelectionRange?.(0, text.length);
    return doc.execCommand?.("copy") === true;
  } finally {
    try {
      if (!reuse) {
        if (textarea.remove) textarea.remove();
        else doc.body.removeChild?.(textarea);
      } else if (selectionStart != null && selectionEnd != null) {
        textarea.setSelectionRange?.(selectionStart, selectionEnd, selectionDirection || undefined);
      }
    } catch (error) {
      console.error("[Refined Layout] Failed to clean up the copy selection.", error);
    }
    try {
      previousFocus?.focus?.({ preventScroll: true });
    } catch (error) {
      console.error("[Refined Layout] Failed to restore focus after copying.", error);
    }
  }
}

export async function copyTextToClipboard(
  text: string,
  doc: Document,
  sourceTextarea?: HTMLTextAreaElement | null,
): Promise<ClipboardCopyResult> {
  const win = doc.defaultView ?? (typeof window !== "undefined" ? window : undefined);
  let clipboardError: unknown;
  try {
    const clipboard = win?.navigator?.clipboard;
    if (clipboard?.writeText) {
      await clipboard.writeText(text);
      return { status: "copied", method: "clipboard" };
    }
  } catch (error) {
    clipboardError = error;
  }

  try {
    if (copySelection(text, doc, sourceTextarea)) return { status: "copied", method: "execCommand" };
  } catch (error) {
    console.error("[Refined Layout] Failed to copy selected text.", error);
  }
  if (clipboardError !== undefined) console.error("[Refined Layout] Failed to write to clipboard.", clipboardError);
  return { status: "failed" };
}
