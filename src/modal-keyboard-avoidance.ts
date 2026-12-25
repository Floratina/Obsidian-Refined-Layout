const KEYBOARD_THRESHOLD = 80;
const WIDTH_THRESHOLD = 40;
const INSET = "--rl-modal-keyboard-inset";
const TOP_INSET = "--rl-modal-keyboard-top";
const MAX_HEIGHT = "--rl-modal-max-height";
const CONTAINER_CLASS = "rl-image-bg-keyboard-container";
const OPEN_CLASS = "rl-image-bg-keyboard-open";

interface KeyboardMeasurement {
  baselineHeight: number;
  innerHeight: number;
  visualViewport?: Pick<VisualViewport, "height" | "offsetTop"> | null;
  allowFallback?: boolean;
  verticalMarginPx?: number;
}

export function computeModalKeyboardLayout({
  baselineHeight, innerHeight, visualViewport, allowFallback = false, verticalMarginPx = 24,
}: KeyboardMeasurement): { keyboardInsetPx: number; topInsetPx: number; maxHeightPx: number; fallback: boolean } | null {
  const viewportHeight = visualViewport?.height ?? innerHeight;
  const offsetTop = visualViewport?.offsetTop ?? 0;
  const overlayInset = Math.max(0, Math.round(innerHeight - viewportHeight - offsetTop));
  const overlay = overlayInset >= KEYBOARD_THRESHOLD;
  const visibleHeight = Math.round(overlay ? viewportHeight : Math.min(innerHeight, viewportHeight));
  let keyboardInsetPx = overlay ? overlayInset : 0;
  let availableHeight = visibleHeight;

  // A resized WebView already excludes the keyboard from its layout viewport.
  const fallback = !overlay && baselineHeight - visibleHeight < KEYBOARD_THRESHOLD;
  if (fallback) {
    if (!allowFallback) return null;
    keyboardInsetPx = Math.round(Math.min(Math.max(visibleHeight * 0.44, 220), Math.max(220, visibleHeight - 220)));
    availableHeight -= keyboardInsetPx;
  }
  return {
    keyboardInsetPx,
    topInsetPx: Math.round(verticalMarginPx / 2) + Math.max(0, Math.round(offsetTop)),
    maxHeightPx: Math.max(180, Math.round(availableHeight - verticalMarginPx)),
    fallback,
  };
}

type VerticalBounds = Pick<DOMRect, "top" | "bottom">;

export function computeModalScrollTop(scrollTop: number, viewport: VerticalBounds, target: VerticalBounds): number {
  const margin = Math.min(12, Math.max(0, (viewport.bottom - viewport.top - (target.bottom - target.top)) / 2));
  const above = target.top - viewport.top - margin;
  const below = target.bottom - viewport.bottom + margin;
  return Math.max(0, scrollTop + (above < 0 ? above : Math.max(0, below)));
}

interface ModalKeyboardOptions {
  mobile: boolean;
  modalEl: HTMLElement;
  scrollEl: HTMLElement;
  inputs?: readonly HTMLElement[];
  verticalMarginPx?: number;
}

export function attachModalKeyboardAvoidance({
  mobile, modalEl, scrollEl, inputs, verticalMarginPx,
}: ModalKeyboardOptions): () => void {
  if (!mobile) return () => {};
  const win = modalEl.ownerDocument.defaultView;
  const container = modalEl.closest<HTMLElement>(".modal-container") ?? modalEl.parentElement;
  if (!win || !container) return () => {};

  const fields = inputs ?? Array.from(modalEl.querySelectorAll<HTMLElement>('input[type="text"], input:not([type]), textarea'));
  const viewport = win.visualViewport;
  let baselineWidth = win.innerWidth;
  let baselineHeight = win.innerHeight;
  let focused: HTMLElement | null = null;
  let open = false;
  let allowFallback = false;
  let fallbackTimer: number | undefined;
  let blurTimer: number | undefined;
  let frame: number | undefined;

  const reset = () => {
    container.classList.remove(CONTAINER_CLASS);
    container.style.removeProperty(INSET);
    container.style.removeProperty(TOP_INSET);
    modalEl.classList.remove(OPEN_CLASS);
    modalEl.style.removeProperty(MAX_HEIGHT);
    open = false;
  };

  const reveal = () => {
    frame = undefined;
    if (!focused) return;
    const bounds = scrollEl.getBoundingClientRect();
    const row = focused.closest(".setting-item") ?? focused;
    let target = row.getBoundingClientRect();
    if (target.height > bounds.height) target = focused.getBoundingClientRect();
    const next = computeModalScrollTop(scrollEl.scrollTop, bounds, target);
    if (next !== scrollEl.scrollTop) scrollEl.scrollTop = next;
  };

  const update = () => {
    const { innerWidth, innerHeight } = win;
    if (Math.abs(innerWidth - baselineWidth) >= WIDTH_THRESHOLD || (!focused && !open)) {
      win.clearTimeout(fallbackTimer);
      allowFallback = false;
      baselineWidth = innerWidth;
      baselineHeight = innerHeight;
      if (!focused && !open) return;
    }

    const layout = computeModalKeyboardLayout({
      baselineHeight, innerHeight, visualViewport: win.visualViewport, allowFallback, verticalMarginPx,
    });
    if (layout) {
      // Once measured, a return to full height means dismissal, even if focus remains.
      if (!layout.fallback) {
        win.clearTimeout(fallbackTimer);
        allowFallback = false;
      }
      container.classList.add(CONTAINER_CLASS);
      container.style.setProperty(INSET, `${layout.keyboardInsetPx}px`);
      container.style.setProperty(TOP_INSET, `${layout.topInsetPx}px`);
      modalEl.classList.add(OPEN_CLASS);
      modalEl.style.setProperty(MAX_HEIGHT, `${layout.maxHeightPx}px`);
      open = true;
    } else if (open) {
      reset();
    }
    if (focused && frame === undefined) frame = win.requestAnimationFrame(reveal);
  };

  const focus = (field: HTMLElement) => {
    win.clearTimeout(blurTimer);
    win.clearTimeout(fallbackTimer);
    focused = field;
    fallbackTimer = win.setTimeout(() => {
      allowFallback = true;
      update();
    }, 220);
    update();
  };
  const onFocus = (event: FocusEvent) => focus(event.currentTarget as HTMLElement);
  const onBlur = () => {
    win.clearTimeout(fallbackTimer);
    win.clearTimeout(blurTimer);
    blurTimer = win.setTimeout(() => {
      focused = null;
      allowFallback = false;
      update();
    }, 120);
  };

  for (const field of fields) {
    field.addEventListener("focus", onFocus);
    field.addEventListener("blur", onBlur);
    if (field === modalEl.ownerDocument.activeElement) focus(field);
  }
  win.addEventListener("resize", update);
  viewport?.addEventListener("resize", update);
  viewport?.addEventListener("scroll", update);

  return () => {
    win.clearTimeout(fallbackTimer);
    win.clearTimeout(blurTimer);
    if (frame !== undefined) win.cancelAnimationFrame(frame);
    win.removeEventListener("resize", update);
    viewport?.removeEventListener("resize", update);
    viewport?.removeEventListener("scroll", update);
    for (const field of fields) {
      field.removeEventListener("focus", onFocus);
      field.removeEventListener("blur", onBlur);
    }
    reset();
  };
}
