import { setIcon } from "obsidian";

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
}

export interface SegmentedControlOptions<T extends string = string> {
  container: HTMLElement;
  ariaLabel: string;
  items: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  cls?: string;
}

export interface SegmentedControlHandle<T extends string = string> {
  el: HTMLElement;
  setValue: (next: T, options?: { animate?: boolean; focus?: boolean }) => void;
  remeasure: () => void;
  destroy: () => void;
}

export interface TabOption<T extends string = string> {
  value: T;
  label: string;
  badge?: number;
  badgeTone?: "neutral" | "danger";
  controlsId?: string;
  title?: string;
}

export interface TabsControlOptions<T extends string = string> {
  container: HTMLElement;
  variant: "line" | "soft";
  size: "sm" | "md";
  ariaLabel: string;
  scrollLeftLabel?: string;
  scrollRightLabel?: string;
  items: readonly TabOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
}

export interface TabsControlHandle<T extends string = string> {
  el: HTMLElement;
  listEl: HTMLElement;
  setItems: (items: readonly TabOption<T>[], value: T | null) => void;
  setValue: (next: T | null, options?: { animate?: boolean; focus?: boolean; scrollIntoView?: boolean }) => void;
  setVisible: (visible: boolean) => void;
  focusActive: () => void;
  getScrollLeft: () => number;
  setScrollLeft: (x: number) => void;
  remeasure: () => void;
  destroy: () => void;
}

interface IndicatorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const MODIFIER_KEYS = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock"]);
const documentModality = new WeakMap<Document, boolean>();
const installedDocs = new Map<Document, { count: number; teardown: () => void }>();

function ensureFocusModalityTracking(doc: Document | null | undefined): () => void {
  if (!doc || typeof doc.addEventListener !== "function") {
    return () => {};
  }
  const existing = installedDocs.get(doc);
  if (existing) {
    existing.count++;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      existing.count--;
      if (existing.count <= 0) {
        existing.teardown();
      }
    };
  }
  documentModality.set(doc, false);
  const markKeyboard = (event: KeyboardEvent) => {
    if (!MODIFIER_KEYS.has(event.key)) {
      documentModality.set(doc, true);
    }
  };
  const markPointer = () => {
    documentModality.set(doc, false);
  };
  doc.addEventListener("keydown", markKeyboard, true);
  doc.addEventListener("pointerdown", markPointer, true);
  doc.addEventListener("mousedown", markPointer, true);
  const teardown = () => {
    doc.removeEventListener?.("keydown", markKeyboard, true);
    doc.removeEventListener?.("pointerdown", markPointer, true);
    doc.removeEventListener?.("mousedown", markPointer, true);
    installedDocs.delete(doc);
    documentModality.delete(doc);
  };
  const entry = { count: 1, teardown };
  installedDocs.set(doc, entry);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    entry.count--;
    if (entry.count <= 0) {
      entry.teardown();
    }
  };
}

function isKeyboardFocus(doc: Document | null | undefined): boolean {
  return doc ? documentModality.get(doc) === true : false;
}

function prefersReducedMotion(win: Window | null | undefined): boolean {
  if (!win || typeof win.matchMedia !== "function") return false;
  try {
    return win.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function isRtl(el: HTMLElement, win: Window | null | undefined): boolean {
  if (!win || typeof win.getComputedStyle !== "function") return false;
  try {
    return win.getComputedStyle(el).direction === "rtl";
  } catch {
    return false;
  }
}

function measureRelativeRect(container: HTMLElement, item: HTMLElement): IndicatorRect | null {
  if (typeof container.getBoundingClientRect !== "function" || typeof item.getBoundingClientRect !== "function") {
    return null;
  }
  const outer = container.getBoundingClientRect();
  const inner = item.getBoundingClientRect();
  if (!(outer.width > 0 && outer.height > 0 && inner.width > 0 && inner.height > 0)) {
    return null;
  }
  const clientLeft = typeof container.clientLeft === "number" ? container.clientLeft : 0;
  const clientTop = typeof container.clientTop === "number" ? container.clientTop : 0;
  const scrollLeft = typeof container.scrollLeft === "number" ? container.scrollLeft : 0;
  const scrollTop = typeof container.scrollTop === "number" ? container.scrollTop : 0;
  return {
    x: inner.left - outer.left - clientLeft + scrollLeft,
    y: inner.top - outer.top - clientTop + scrollTop,
    width: inner.width,
    height: inner.height,
  };
}

function setNodeAttribute(el: HTMLElement, name: string, value: string | null): void {
  if (typeof el.setAttribute !== "function") return;
  if (value === null) {
    el.removeAttribute?.(name);
  } else {
    el.setAttribute(name, value);
  }
}

function createDomElement<K extends keyof HTMLElementTagNameMap>(
  parent: HTMLElement,
  tag: K,
  options?: {
    cls?: string;
    text?: string;
    attr?: Record<string, string>;
  },
): HTMLElementTagNameMap[K] {
  return parent.createEl(tag, options);
}

function createLabelStack(parent: HTMLElement, label: string): { labelEl: HTMLElement; ghostEl: HTMLElement } {
  const stack = createDomElement(parent, "span", { cls: "rl-label-stack" });
  const labelEl = createDomElement(stack, "span", { cls: "rl-label", text: label });
  const ghostEl = createDomElement(stack, "span", {
    cls: "rl-label-ghost",
    text: label,
    attr: { "aria-hidden": "true" },
  });
  return { labelEl, ghostEl };
}

function resolveNavDirection(
  event: KeyboardEvent,
  rtl: boolean,
): "prev" | "next" | "first" | "last" | null {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) {
    return null;
  }
  switch (event.key) {
    case "Home":
      return "first";
    case "End":
      return "last";
    case "ArrowLeft":
      return rtl ? "next" : "prev";
    case "ArrowRight":
      return rtl ? "prev" : "next";
    default:
      return null;
  }
}

function scrollChildIntoView(list: HTMLElement, item: HTMLElement, reduced: boolean): void {
  if (typeof list.clientWidth !== "number" || typeof list.scrollWidth !== "number") return;
  if (list.scrollWidth <= list.clientWidth + 1) return;
  const rect = measureRelativeRect(list, item);
  if (!rect) return;
  const margin = 36;
  const visibleLeft = list.scrollLeft + margin;
  const visibleRight = list.scrollLeft + list.clientWidth - margin;
  let nextScrollLeft: number | null = null;
  if (rect.x < visibleLeft) {
    nextScrollLeft = Math.max(0, rect.x - margin);
  } else if (rect.x + rect.width > visibleRight) {
    nextScrollLeft = Math.min(list.scrollWidth - list.clientWidth, rect.x + rect.width - list.clientWidth + margin);
  }
  if (nextScrollLeft === null) return;
  if (typeof list.scrollTo === "function") {
    list.scrollTo({ left: nextScrollLeft, behavior: reduced ? "auto" : "smooth" });
  } else {
    list.scrollLeft = nextScrollLeft;
  }
}

function updateScrollOverflowState(
  list: HTMLElement,
  leftBtn: HTMLButtonElement,
  rightBtn: HTMLButtonElement,
): void {
  if (typeof list.scrollWidth !== "number" || typeof list.clientWidth !== "number") {
    setNodeAttribute(list, "data-fade-left", null);
    setNodeAttribute(list, "data-fade-right", null);
    leftBtn.hidden = true;
    rightBtn.hidden = true;
    return;
  }
  const maxScroll = Math.max(0, list.scrollWidth - list.clientWidth);
  const canLeft = maxScroll > 1 && list.scrollLeft > 1;
  const canRight = maxScroll > 1 && list.scrollLeft < maxScroll - 1;
  setNodeAttribute(list, "data-fade-left", canLeft ? "true" : null);
  setNodeAttribute(list, "data-fade-right", canRight ? "true" : null);
  leftBtn.hidden = !canLeft;
  rightBtn.hidden = !canRight;
}

export function createSegmentedControl<T extends string>(
  options: SegmentedControlOptions<T>,
): SegmentedControlHandle<T> {
  const { container, ariaLabel, items, onChange, cls } = options;
  const doc = container.ownerDocument;
  const win = doc?.defaultView ?? null;
  const releaseFocusModality = ensureFocusModalityTracking(doc);

  const root = createDomElement(container, "div", {
    cls: `rl-segmented rl-settings-mode-switch${cls ? ` ${cls}` : ""}`,
    attr: {
      role: "radiogroup",
      "aria-orientation": "horizontal",
      "aria-label": ariaLabel,
    },
  });
  const thumb = createDomElement(root, "div", {
    cls: "rl-segmented__thumb",
    attr: { "aria-hidden": "true", "data-animate": "false" },
  });

  let currentValue: T = options.value;
  let destroyed = false;
  let rafId: number | null = null;
  let retryCount = 0;
  const maxRetries = 15;
  const buttons = new Map<T, HTMLButtonElement>();
  const orderedValues: T[] = [];
  const cleanups: Array<() => void> = [];

  const applyThumb = (animate: boolean): boolean => {
    if (destroyed) return false;
    const activeBtn = buttons.get(currentValue);
    const rect = activeBtn ? measureRelativeRect(root, activeBtn) : null;
    if (!rect) {
      setNodeAttribute(root, "data-indicator-ready", "false");
      return false;
    }
    setNodeAttribute(root, "data-indicator-ready", "true");
    const shouldAnimate = animate && !prefersReducedMotion(win);
    setNodeAttribute(thumb, "data-animate", shouldAnimate ? "true" : "false");
    thumb.style.width = `${rect.width}px`;
    thumb.style.transform = `translate3d(${rect.x}px, 0, 0)`;
    return true;
  };

  const queueMeasure = (animate: boolean) => {
    if (destroyed) return;
    if (rafId !== null && win && typeof win.cancelAnimationFrame === "function") {
      win.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (win && typeof win.requestAnimationFrame === "function") {
      rafId = win.requestAnimationFrame(() => {
        rafId = null;
        if (!applyThumb(animate) && retryCount < maxRetries) {
          retryCount++;
          queueMeasure(false);
        }
      });
    } else {
      applyThumb(animate);
    }
  };

  const scheduleMeasure = (animate: boolean) => {
    retryCount = 0;
    queueMeasure(animate);
  };

  const syncButtons = () => {
    for (const [val, btn] of buttons) {
      const active = val === currentValue;
      setNodeAttribute(btn, "aria-checked", String(active));
      setNodeAttribute(btn, "data-active", active ? "true" : "false");
      btn.tabIndex = active ? 0 : -1;
      if (btn.classList) {
        btn.classList.toggle("rl-settings-mode-active", active);
      }
    }
  };

  for (const item of items) {
    orderedValues.push(item.value);
    const button = createDomElement(root, "button", {
      cls: "rl-segmented__item rl-settings-mode-button",
      attr: {
        type: "button",
        role: "radio",
        "aria-checked": String(item.value === currentValue),
        "data-active": String(item.value === currentValue),
      },
    });
    const content = createDomElement(button, "span", { cls: "rl-segmented__content" });
    createLabelStack(content, item.label);
    buttons.set(item.value, button);

    const onClick = () => {
      if (destroyed || item.value === currentValue) return;
      currentValue = item.value;
      syncButtons();
      applyThumb(true);
      onChange(item.value);
    };
    const onFocus = () => {
      setNodeAttribute(button, "data-focus-visible", isKeyboardFocus(doc) ? "true" : null);
    };
    const onBlur = () => {
      setNodeAttribute(button, "data-focus-visible", null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (destroyed) return;
      const step = resolveNavDirection(event, isRtl(root, win));
      if (step !== null && orderedValues.length > 0) {
        event.preventDefault();
        const idx = orderedValues.indexOf(item.value);
        let nextIdx: number;
        if (step === "first") nextIdx = 0;
        else if (step === "last") nextIdx = orderedValues.length - 1;
        else if (step === "prev") nextIdx = (idx - 1 + orderedValues.length) % orderedValues.length;
        else nextIdx = (idx + 1) % orderedValues.length;
        const nextVal = orderedValues[nextIdx];
        if (nextVal !== undefined) {
          currentValue = nextVal;
          syncButtons();
          applyThumb(true);
          const targetBtn = buttons.get(nextVal);
          if (targetBtn) {
            setNodeAttribute(targetBtn, "data-focus-visible", "true");
            targetBtn.focus();
          }
          onChange(nextVal);
        }
        return;
      }
      if ((event.key === " " || event.key === "Enter") && (event.ctrlKey || event.metaKey || event.altKey)) {
        event.preventDefault();
      }
    };

    button.addEventListener("click", onClick);
    button.addEventListener("focus", onFocus);
    button.addEventListener("blur", onBlur);
    button.addEventListener("keydown", onKeyDown);
    cleanups.push(() => {
      button.removeEventListener("click", onClick);
      button.removeEventListener("focus", onFocus);
      button.removeEventListener("blur", onBlur);
      button.removeEventListener("keydown", onKeyDown);
    });
  }

  syncButtons();
  scheduleMeasure(false);

  const ResizeObs = win && "ResizeObserver" in win ? win.ResizeObserver : undefined;
  if (typeof ResizeObs === "function") {
    const observer = new ResizeObs(() => applyThumb(false));
    observer.observe(root);
    for (const btn of buttons.values()) observer.observe(btn);
    cleanups.push(() => observer.disconnect());
  }

  void doc?.fonts?.ready?.then(() => {
    if (!destroyed) scheduleMeasure(false);
  });

  return {
    el: root,
    setValue(next, opts) {
      if (destroyed) return;
      const changed = next !== currentValue;
      currentValue = next;
      syncButtons();
      if (!applyThumb(opts?.animate ?? changed)) {
        scheduleMeasure(false);
      }
      if (opts?.focus) {
        buttons.get(next)?.focus();
      }
    },
    remeasure() {
      scheduleMeasure(false);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId !== null && win && typeof win.cancelAnimationFrame === "function") {
        win.cancelAnimationFrame(rafId);
        rafId = null;
      }
      for (const cleanup of cleanups) cleanup();
      cleanups.length = 0;
      releaseFocusModality();
    },
  };
}

export function createTabsControl<T extends string>(
  options: TabsControlOptions<T>,
): TabsControlHandle<T> {
  const { container, variant, size, ariaLabel, onChange } = options;
  const doc = container.ownerDocument;
  const win = doc?.defaultView ?? null;
  const releaseFocusModality = ensureFocusModalityTracking(doc);

  const shell = createDomElement(container, "div", {
    cls: "rl-tabs__shell",
    attr: { "data-variant": variant, "data-size": size },
  });
  const list = createDomElement(shell, "div", {
    cls: "rl-tabs__list",
    attr: {
      role: "tablist",
      "aria-orientation": "horizontal",
      "aria-label": ariaLabel,
      "data-variant": variant,
    },
  });
  const indicator = createDomElement(list, "div", {
    cls: "rl-tabs__indicator",
    attr: {
      "data-variant": variant,
      "aria-hidden": "true",
      "data-animate": "false",
    },
  });

  const makeScrollBtn = (edge: "left" | "right", iconName: string, label?: string): HTMLButtonElement => {
    const btn = createDomElement(shell, "button", {
      cls: "rl-tabs__scroll-btn",
      attr: {
        type: "button",
        "data-edge": edge,
        "data-variant": variant,
        tabindex: "-1",
        "aria-hidden": "true",
        ...(label ? { title: label } : {}),
      },
    });
    btn.hidden = true;
    const iconSpan = createDomElement(btn, "span", { cls: "rl-tabs__scroll-btn-icon" });
    setIcon(iconSpan, iconName);
    return btn;
  };

  const leftBtn = makeScrollBtn("left", "chevron-left", options.scrollLeftLabel);
  const rightBtn = makeScrollBtn("right", "chevron-right", options.scrollRightLabel);

  interface Entry {
    value: T;
    button: HTMLButtonElement;
    innerEl: HTMLElement;
    labelEl: HTMLElement;
    ghostEl: HTMLElement;
    badgeEl: HTMLElement | null;
    dispose: () => void;
  }

  let currentValue: T | null = options.value;
  let orderedEntries: Entry[] = [];
  const entriesByValue = new Map<T, Entry>();
  let destroyed = false;
  let rafId: number | null = null;
  let retryCount = 0;
  const maxRetries = 15;
  let resizeObserver: ResizeObserver | null = null;

  const applyIndicator = (animate: boolean): boolean => {
    if (destroyed) return false;
    const activeEntry = currentValue !== null ? entriesByValue.get(currentValue) : undefined;
    const rect = activeEntry ? measureRelativeRect(list, activeEntry.button) : null;
    if (!rect) {
      setNodeAttribute(list, "data-indicator-ready", "false");
      return false;
    }
    setNodeAttribute(list, "data-indicator-ready", "true");
    const shouldAnimate = animate && !prefersReducedMotion(win);
    setNodeAttribute(indicator, "data-animate", shouldAnimate ? "true" : "false");
    indicator.style.width = `${rect.width}px`;
    if (variant === "soft") {
      indicator.style.height = `${rect.height}px`;
      indicator.style.transform = `translate3d(${rect.x}px, ${rect.y}px, 0)`;
    } else {
      indicator.style.transform = `translate3d(${rect.x}px, 0, 0)`;
    }
    return true;
  };

  const syncOverflow = () => {
    if (destroyed) return;
    updateScrollOverflowState(list, leftBtn, rightBtn);
  };

  const queueMeasure = (animate: boolean) => {
    if (destroyed) return;
    if (rafId !== null && win && typeof win.cancelAnimationFrame === "function") {
      win.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (win && typeof win.requestAnimationFrame === "function") {
      rafId = win.requestAnimationFrame(() => {
        rafId = null;
        const measured = applyIndicator(animate);
        syncOverflow();
        if (!measured && retryCount < maxRetries) {
          retryCount++;
          queueMeasure(false);
        }
      });
    } else {
      applyIndicator(animate);
      syncOverflow();
    }
  };

  const scheduleMeasure = (animate: boolean) => {
    retryCount = 0;
    queueMeasure(animate);
  };

  const syncTriggers = () => {
    let tabStop: T | null = null;
    for (const entry of orderedEntries) {
      if (entry.value === currentValue) {
        tabStop = entry.value;
        break;
      }
    }
    if (tabStop === null && orderedEntries[0] !== undefined) {
      tabStop = orderedEntries[0].value;
    }
    for (const entry of orderedEntries) {
      const active = entry.value === currentValue;
      setNodeAttribute(entry.button, "aria-selected", String(active));
      setNodeAttribute(entry.button, "data-active", active ? "true" : "false");
      entry.button.tabIndex = entry.value === tabStop ? 0 : -1;
    }
  };

  const selectValue = (next: T, focusButton: boolean, scrollVisible: boolean) => {
    if (destroyed) return;
    const changed = next !== currentValue;
    currentValue = next;
    syncTriggers();
    applyIndicator(changed);
    const entry = entriesByValue.get(next);
    if (entry) {
      if (scrollVisible) {
        scrollChildIntoView(list, entry.button, prefersReducedMotion(win));
      }
      if (focusButton) {
        setNodeAttribute(entry.button, "data-focus-visible", "true");
        entry.button.focus();
      }
    }
    syncOverflow();
    if (changed) {
      onChange(next);
    }
  };

  const createEntry = (item: TabOption<T>): Entry => {
    const button = createDomElement(list, "button", {
      cls: "rl-tabs__trigger",
      attr: {
        type: "button",
        role: "tab",
        "data-variant": variant,
        "aria-selected": String(item.value === currentValue),
        "data-active": String(item.value === currentValue),
        ...(item.controlsId ? { "aria-controls": item.controlsId } : {}),
        ...(item.title ? { title: item.title } : {}),
      },
    });
    const inner = createDomElement(button, "span", { cls: "rl-tabs__trigger-inner" });
    const { labelEl, ghostEl } = createLabelStack(inner, item.label);
    let badgeEl: HTMLElement | null = null;
    if (item.badge !== undefined) {
      badgeEl = createDomElement(inner, "span", {
        cls: `rl-tabs__badge${item.badgeTone === "danger" ? " is-danger" : ""}`,
        text: item.badge > 999 ? "999+" : String(item.badge),
        attr: { "aria-hidden": "true" },
      });
    }

    const onClick = () => {
      if (destroyed) return;
      selectValue(item.value, false, true);
    };
    const onFocus = () => {
      setNodeAttribute(button, "data-focus-visible", isKeyboardFocus(doc) ? "true" : null);
      scrollChildIntoView(list, button, prefersReducedMotion(win));
    };
    const onBlur = () => {
      setNodeAttribute(button, "data-focus-visible", null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (destroyed) return;
      const step = resolveNavDirection(event, isRtl(list, win));
      if (step !== null && orderedEntries.length > 0) {
        event.preventDefault();
        const idx = orderedEntries.findIndex((entry) => entry.value === item.value);
        let nextIdx: number;
        if (step === "first") nextIdx = 0;
        else if (step === "last") nextIdx = orderedEntries.length - 1;
        else if (step === "prev") nextIdx = (idx - 1 + orderedEntries.length) % orderedEntries.length;
        else nextIdx = (idx + 1) % orderedEntries.length;
        const nextEntry = orderedEntries[nextIdx];
        if (nextEntry) {
          selectValue(nextEntry.value, true, true);
        }
        return;
      }
      if ((event.key === " " || event.key === "Enter") && (event.ctrlKey || event.metaKey || event.altKey)) {
        event.preventDefault();
      }
    };

    button.addEventListener("click", onClick);
    button.addEventListener("focus", onFocus);
    button.addEventListener("blur", onBlur);
    button.addEventListener("keydown", onKeyDown);
    resizeObserver?.observe(button);

    const dispose = () => {
      button.removeEventListener("click", onClick);
      button.removeEventListener("focus", onFocus);
      button.removeEventListener("blur", onBlur);
      button.removeEventListener("keydown", onKeyDown);
      resizeObserver?.unobserve?.(button);
      button.remove?.();
    };

    return { value: item.value, button, innerEl: inner, labelEl, ghostEl, badgeEl, dispose };
  };

  const renderItems = (items: readonly TabOption<T>[], nextValue: T | null) => {
    const nextKeys = new Set(items.map((item) => item.value));
    for (const [val, entry] of [...entriesByValue.entries()]) {
      if (!nextKeys.has(val)) {
        entry.dispose();
        entriesByValue.delete(val);
      }
    }
    const nextOrdered: Entry[] = [];
    for (const item of items) {
      let entry = entriesByValue.get(item.value);
      if (!entry) {
        entry = createEntry(item);
        entriesByValue.set(item.value, entry);
      } else {
        if (entry.labelEl.textContent !== item.label) {
          entry.labelEl.textContent = item.label;
          entry.ghostEl.textContent = item.label;
        }
        if (item.badge !== undefined) {
          const text = item.badge > 999 ? "999+" : String(item.badge);
          if (!entry.badgeEl) {
            entry.badgeEl = createDomElement(entry.innerEl, "span", {
              cls: "rl-tabs__badge",
              text,
              attr: { "aria-hidden": "true" },
            });
          } else if (entry.badgeEl.textContent !== text) {
            entry.badgeEl.textContent = text;
          }
          entry.badgeEl.classList?.toggle("is-danger", item.badgeTone === "danger");
        } else if (entry.badgeEl) {
          entry.badgeEl.remove?.();
          entry.badgeEl = null;
        }
        setNodeAttribute(entry.button, "aria-controls", item.controlsId ?? null);
        setNodeAttribute(entry.button, "title", item.title ?? null);
      }
      list.appendChild?.(entry.button);
      nextOrdered.push(entry);
    }
    orderedEntries = nextOrdered;
    currentValue = nextValue;
    syncTriggers();
    scheduleMeasure(false);
  };

  const scrollByStep = (direction: -1 | 1) => {
    if (destroyed || typeof list.clientWidth !== "number") return;
    const step = Math.max(list.clientWidth * 0.65, 120);
    const target = list.scrollLeft + direction * step;
    if (typeof list.scrollTo === "function") {
      list.scrollTo({ left: target, behavior: prefersReducedMotion(win) ? "auto" : "smooth" });
    } else {
      list.scrollLeft = target;
    }
  };

  const onLeftClick = () => scrollByStep(-1);
  const onRightClick = () => scrollByStep(1);
  const onListScroll = () => syncOverflow();
  const onListWheel = (event: WheelEvent) => {
    if (destroyed || event.ctrlKey || event.metaKey) return;
    if (typeof list.scrollWidth !== "number" || typeof list.clientWidth !== "number") return;
    if (list.scrollWidth <= list.clientWidth + 1) return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || event.deltaY === 0) return;
    const maxScroll = list.scrollWidth - list.clientWidth;
    const movingRight = event.deltaY > 0;
    const canScroll = movingRight ? list.scrollLeft < maxScroll - 1 : list.scrollLeft > 1;
    if (!canScroll) return;
    event.preventDefault();
    list.scrollLeft += event.deltaY;
    syncOverflow();
  };

  leftBtn.addEventListener("click", onLeftClick);
  rightBtn.addEventListener("click", onRightClick);
  list.addEventListener("scroll", onListScroll, { passive: true });
  list.addEventListener("wheel", onListWheel, { passive: false });

  const ResizeObs = win && "ResizeObserver" in win ? win.ResizeObserver : undefined;
  if (typeof ResizeObs === "function") {
    resizeObserver = new ResizeObs(() => {
      applyIndicator(false);
      syncOverflow();
    });
    resizeObserver.observe(shell);
    resizeObserver.observe(list);
  }

  renderItems(options.items, options.value);

  void doc?.fonts?.ready?.then(() => {
    if (!destroyed) scheduleMeasure(false);
  });

  return {
    el: shell,
    listEl: list,
    setItems(items, value) {
      if (destroyed) return;
      renderItems(items, value);
    },
    setValue(next, opts) {
      if (destroyed) return;
      const changed = next !== currentValue;
      currentValue = next;
      syncTriggers();
      if (!applyIndicator(opts?.animate ?? changed)) {
        scheduleMeasure(false);
      }
      if (next !== null) {
        const entry = entriesByValue.get(next);
        if (entry && opts?.scrollIntoView) {
          scrollChildIntoView(list, entry.button, prefersReducedMotion(win));
        }
        if (entry && opts?.focus) {
          setNodeAttribute(entry.button, "data-focus-visible", "true");
          entry.button.focus();
        }
      }
      syncOverflow();
    },
    setVisible(visible) {
      if (destroyed) return;
      shell.hidden = !visible;
      if (shell.classList) {
        shell.classList.toggle("rl-settings-panel-hidden", !visible);
      }
      if (visible) {
        scheduleMeasure(false);
      }
    },
    focusActive() {
      if (destroyed || currentValue === null) return;
      const entry = entriesByValue.get(currentValue);
      if (entry) {
        setNodeAttribute(entry.button, "data-focus-visible", "true");
        entry.button.focus();
      }
    },
    getScrollLeft() {
      return typeof list.scrollLeft === "number" ? list.scrollLeft : 0;
    },
    setScrollLeft(x) {
      if (typeof list.scrollLeft === "number") {
        list.scrollLeft = x;
        syncOverflow();
      }
    },
    remeasure() {
      scheduleMeasure(false);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId !== null && win && typeof win.cancelAnimationFrame === "function") {
        win.cancelAnimationFrame(rafId);
        rafId = null;
      }
      leftBtn.removeEventListener("click", onLeftClick);
      rightBtn.removeEventListener("click", onRightClick);
      list.removeEventListener("scroll", onListScroll);
      list.removeEventListener("wheel", onListWheel);
      resizeObserver?.disconnect();
      resizeObserver = null;
      for (const entry of orderedEntries) {
        entry.dispose();
      }
      orderedEntries = [];
      entriesByValue.clear();
      releaseFocusModality();
    },
  };
}
