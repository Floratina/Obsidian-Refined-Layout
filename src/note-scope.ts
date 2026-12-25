import type { ModeKey } from "./settings";

export const EDIT_VIEW = ".markdown-source-view.mod-cm6";
export const READ_VIEW = ".markdown-preview-view.markdown-rendered";
export const NOTE_EMBED = ".markdown-embed, .markdown-embed-content";
const EMBED_HOST = `${EDIT_VIEW}, ${READ_VIEW}, .hover-popover`;
const NON_NOTE = ".modal-container, .modal, .settings-modal, .vertical-tab-content, .setting-item";

// Check the host of the embed, not a preview rendered inside a dialog's sample.
export function isHostedNoteEmbed(embed: Element): boolean {
  return !!embed.closest(EMBED_HOST) && !embed.closest(NON_NOTE);
}

export function noteMode(element: Element, embed: Element | null): ModeKey | null {
  if (embed) return isHostedNoteEmbed(embed) ? "read" : null;
  if (element.closest(NON_NOTE)) return null;
  return element.closest(EDIT_VIEW) ? "edit" : element.closest(READ_VIEW) ? "read" : null;
}

// An outer table, callout or quote belongs to the note containing the embed.
export function closestInNote(element: Element, selector: string, embed: Element | null): Element | null {
  const match = element.closest(selector);
  return embed && !embed.contains(match) ? null : match;
}

const SCOPE_CLASS = /(?:^|\s)(?:markdown-embed(?:-content)?|markdown-source-view|mod-cm6|markdown-preview-view|markdown-rendered|hover-popover|modal-container|modal|settings-modal|vertical-tab-content|setting-item|canvas-wrapper|canvas-node|canvas-embed|mermaid|cm-callout|callout|el-blockquote)(?:\s|$)/;

export function noteScopeChanged(element: Element, previous: string | null): boolean {
  const current = element.getAttribute("class") ?? "";
  if (!SCOPE_CLASS.test(current) && !SCOPE_CLASS.test(previous ?? "")) return false;
  const old = (previous ?? "").split(/\s+/);
  for (const name of old) if (SCOPE_CLASS.test(name) && !element.classList.contains(name)) return true;
  for (const name of element.classList) if (SCOPE_CLASS.test(name) && !old.includes(name)) return true;
  return false;
}
