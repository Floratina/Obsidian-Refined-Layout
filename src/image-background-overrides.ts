import { compactImageBackgroundOverrides, type ImageBackgroundOverride } from "./settings";

export type ImageOverrideSource = "vault" | "url" | "data" | "other";
type Overrides = Record<string, ImageBackgroundOverride>;

export interface ImageBackgroundOverridesStats {
  total: number;
  bySource: Record<ImageOverrideSource, number>;
  estimatedBytes: number;
}

export interface ImageBackgroundOverrideEntry {
  key: string;
  source: ImageOverrideSource;
  label: string;
  override: ImageBackgroundOverride;
}

export interface RemoveImageBackgroundOverridesResult {
  removed: number;
  skippedExisting: number;
}

const SOURCE_ORDER: Record<ImageOverrideSource, number> = { vault: 0, url: 1, data: 2, other: 3 };

export function classifyImageOverrideSource(key: string): ImageOverrideSource {
  if (key.startsWith("vault:")) return "vault";
  if (key.startsWith("url:")) return "url";
  if (key.startsWith("data:")) return "data";
  return "other";
}

export function formatImageOverrideLabel(key: string): string {
  return key.replace(/^(?:vault|url|vault-link|local):/, "");
}

export function estimateImageBackgroundOverridesBytes(overrides: Overrides): number {
  const json = JSON.stringify(compactImageBackgroundOverrides(overrides));
  if (json === "{}") return 0;
  return typeof TextEncoder === "undefined" ? new Blob([json]).size : new TextEncoder().encode(json).byteLength;
}

export function getImageBackgroundOverridesStats(overrides: Overrides): ImageBackgroundOverridesStats {
  const bySource = { vault: 0, url: 0, data: 0, other: 0 };
  const keys = Object.keys(overrides);
  for (const key of keys) bySource[classifyImageOverrideSource(key)]++;
  return { total: keys.length, bySource, estimatedBytes: estimateImageBackgroundOverridesBytes(overrides) };
}

function compareEntries(a: ImageBackgroundOverrideEntry, b: ImageBackgroundOverrideEntry): number {
  return SOURCE_ORDER[a.source] - SOURCE_ORDER[b.source] || a.label.localeCompare(b.label) || a.key.localeCompare(b.key);
}

export function listImageBackgroundOverrides(overrides: Overrides, source?: ImageOverrideSource): ImageBackgroundOverrideEntry[] {
  const entries: ImageBackgroundOverrideEntry[] = [];
  for (const key of Object.keys(overrides)) {
    const kind = classifyImageOverrideSource(key);
    if (source && kind !== source) continue;
    entries.push({ key, source: kind, label: formatImageOverrideLabel(key), override: overrides[key]! });
  }
  return entries.sort(compareEntries);
}

export function findMissingVaultOverrides(
  overrides: Overrides, hasVaultFile: (path: string) => boolean,
): ImageBackgroundOverrideEntry[] {
  const missing: ImageBackgroundOverrideEntry[] = [];
  for (const key of Object.keys(overrides)) {
    if (!key.startsWith("vault:")) continue;
    const path = key.slice("vault:".length);
    if (!hasVaultFile(path)) missing.push({ key, source: "vault", label: path, override: overrides[key]! });
  }
  return missing.sort(compareEntries);
}
