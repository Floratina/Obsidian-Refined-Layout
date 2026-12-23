import type { Vault } from "obsidian";
import type { RefinedLayoutSettings } from "./settings";

const BASENAME = "refined-layout-settings";
const FILENAME = `${BASENAME}.json`;
const MIME = "application/json";

type ExportResult =
  | { status: "downloaded" | "shared" | "cancelled" | "failed" }
  | { status: "saved-to-vault"; path: string };

async function shareSettings(win: Window & typeof globalThis, json: string): Promise<"shared" | "cancelled" | undefined> {
  const nav = win.navigator;
  if (!nav?.share || !nav.canShare || !win.File) return;

  let files: File[];
  try {
    files = [new win.File([json], FILENAME, { type: MIME })];
    if (!nav.canShare({ files })) return;
  } catch {
    // Some WebViews expose File and canShare but reject JSON files during preparation.
    return;
  }

  try {
    await nav.share({ files, title: FILENAME });
    return "shared";
  } catch (error) {
    if (error && typeof error === "object" && "name" in error && error.name === "AbortError") return "cancelled";
    return;
  }
}

async function saveToVault(vault: Vault, json: string): Promise<ExportResult> {
  let path = FILENAME;
  for (let suffix = 2; vault.getAbstractFileByPath(path) || await vault.adapter?.exists?.(path); suffix++) {
    path = `${BASENAME}-${suffix}.json`;
  }
  await vault.create(path, json);
  return { status: "saved-to-vault", path };
}

export async function exportSettingsFile(
  settings: RefinedLayoutSettings,
  vault: Vault,
  mobile: boolean,
  doc: Document,
): Promise<ExportResult> {
  try {
    const json = JSON.stringify(settings, null, 2);
    const win = doc.defaultView ?? window;
    if (mobile) {
      const status = await shareSettings(win, json);
      if (status) return { status };
      return await saveToVault(vault, json);
    }

    const blob = new win.Blob([json], { type: MIME });
    const url = win.URL.createObjectURL(blob);
    try {
      const anchor = doc.body.createEl?.("a") ?? createEl("a");
      try {
        anchor.href = url;
        anchor.download = FILENAME;
        if (anchor.parentElement !== doc.body) doc.body.appendChild(anchor);
        anchor.click();
      } finally {
        anchor.remove();
      }
    } finally {
      win.setTimeout(() => win.URL.revokeObjectURL(url), 1000);
    }
    return { status: "downloaded" };
  } catch (error) {
    console.error("[Refined Layout] Failed to export settings.", error);
    return { status: "failed" };
  }
}
