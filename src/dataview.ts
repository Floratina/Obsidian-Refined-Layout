// Dataview also puts .dataview on inline queries and inline fields. Only
// tables and lists can be identified by that class alone.
export const CUSTOM_DATAVIEW_BLOCK = "rl-dataview-block";
const BLOCK_CLASSES = ["block-language-dataview", "block-language-dataviewjs", "dataview-container", "dataview-error-box", CUSTOM_DATAVIEW_BLOCK];
export const DATAVIEW_BLOCK_SELECTOR = `${BLOCK_CLASSES.map(name => `.${name}`).join(", ")}, table.dataview, ul.dataview`;
const BLOCK_CLASS = new RegExp(`(?:^|\\s)(?:${BLOCK_CLASSES.join("|")})(?:\\s|$)`);
const VIEW_CLASS = /(?:^|\s)dataview(?:\s|$)/;

export function dataviewScopeChanged(element: Element, previous: string | null): boolean {
  const current = element.getAttribute("class") ?? "";
  if (BLOCK_CLASS.test(current) !== BLOCK_CLASS.test(previous ?? "")) return true;
  return (element.tagName === "TABLE" || element.tagName === "UL")
    && VIEW_CLASS.test(current) !== VIEW_CLASS.test(previous ?? "");
}

// A custom DataviewJS fence can output arbitrary HTML without a view root.
// Read the optional API at render time because Dataview may load after us.
export function customDataviewClass(): string | null {
  const api = (window as Window & { DataviewAPI?: { settings?: { dataviewJsKeyword: string } } }).DataviewAPI;
  const keyword = api?.settings?.dataviewJsKeyword;
  return keyword && keyword !== "dataviewjs" && keyword !== "dataview" && !/\s/.test(keyword)
    ? `block-language-${keyword}` : null;
}

export function markCustomDataviewBlocks(root: Document | Element, className: string): void {
  for (const block of root.getElementsByClassName(className)) block.classList.add(CUSTOM_DATAVIEW_BLOCK);
}

export function updateCustomDataviewBlock(element: Element, className: string | null): void {
  element.classList.toggle(CUSTOM_DATAVIEW_BLOCK, !!className && element.classList.contains(className));
}

export function clearCustomDataviewBlocks(doc: Document): void {
  for (const block of doc.querySelectorAll(`.${CUSTOM_DATAVIEW_BLOCK}`)) block.classList.remove(CUSTOM_DATAVIEW_BLOCK);
}
