import assert from "node:assert/strict";
import { getEventListeners } from "node:events";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const bundle = await build({
  entryPoints: [fileURLToPath(new URL("../../src/modal-keyboard-avoidance.ts", import.meta.url))],
  format: "esm", platform: "node", write: false,
});
const { attachModalKeyboardAvoidance, computeModalKeyboardLayout, computeModalScrollTop } =
  await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString("base64")}`);

function element() {
  const classes = new Set();
  const properties = new Map();
  return Object.assign(new EventTarget(), {
    classList: { add: name => classes.add(name), remove: name => classes.delete(name) },
    style: { setProperty: (name, value) => properties.set(name, value), removeProperty: name => properties.delete(name) },
    classes, properties,
  });
}

function fixture({ mobile = true, withViewport = true } = {}) {
  let now = 0;
  let id = 0;
  const timers = new Map();
  const frames = new Map();
  const viewport = Object.assign(new EventTarget(), { height: 800, offsetTop: 0 });
  const win = Object.assign(new EventTarget(), {
    innerWidth: 390, innerHeight: 800, visualViewport: withViewport ? viewport : null,
    setTimeout(callback, delay) {
      timers.set(++id, { callback, due: now + delay });
      return id;
    },
    clearTimeout: key => timers.delete(key),
    requestAnimationFrame(callback) {
      frames.set(++id, callback);
      return id;
    },
    cancelAnimationFrame: key => frames.delete(key),
  });
  const container = element();
  const modalEl = element();
  const input = element();
  const second = element();
  const scrollEl = {
    scrollTop: 20,
    getBoundingClientRect: () => ({ top: 100, bottom: 400, height: 300 }),
  };
  const row = {
    getBoundingClientRect: () => ({ top: 460 - scrollEl.scrollTop, bottom: 520 - scrollEl.scrollTop, height: 60 }),
  };
  input.closest = selector => selector === ".setting-item" ? row : null;
  second.closest = () => null;
  second.getBoundingClientRect = () => ({ top: 200, bottom: 230, height: 30 });
  modalEl.ownerDocument = { defaultView: win, activeElement: null };
  modalEl.closest = selector => selector === ".modal-container" ? container : null;
  modalEl.querySelectorAll = () => [input, second];
  const detach = attachModalKeyboardAvoidance({ mobile, modalEl, scrollEl });

  return {
    input, second, viewport, win, scrollEl, detach,
    advance(ms) {
      now += ms;
      for (const [key, timer] of timers) {
        if (timer.due > now) continue;
        timers.delete(key);
        timer.callback();
      }
    },
    paint() {
      for (const [key, callback] of frames) {
        frames.delete(key);
        callback();
      }
    },
    expectLayout(inset, maxHeight, top = 12) {
      assert.ok(container.classes.has("rl-image-bg-keyboard-container"));
      assert.ok(modalEl.classes.has("rl-image-bg-keyboard-open"));
      assert.equal(container.properties.get("--rl-modal-keyboard-inset"), `${inset}px`);
      assert.equal(container.properties.get("--rl-modal-keyboard-top"), `${top}px`);
      assert.equal(modalEl.properties.get("--rl-modal-max-height"), `${maxHeight}px`);
    },
    expectReset() {
      for (const el of [container, modalEl]) {
        assert.equal(el.classes.size, 0);
        assert.equal(el.properties.size, 0);
      }
    },
    expectIdle() {
      assert.equal(timers.size, 0);
      assert.equal(frames.size, 0);
      for (const target of [win, viewport, input, second]) {
        for (const type of ["focus", "blur", "scroll", "resize"]) {
          assert.equal(getEventListeners(target, type).length, 0, type);
        }
      }
    },
  };
}

test("desktop leaves the modal untouched and installs no listeners", () => {
  const f = fixture({ mobile: false });
  f.expectIdle();
  f.input.dispatchEvent(new Event("focus"));
  f.advance(220);
  f.paint();
  f.expectReset();
  assert.equal(f.scrollEl.scrollTop, 20);
  f.detach();
});

test("overlay tracks viewport panning and reveals the full setting row without repeated jumps", () => {
  const f = fixture();
  f.input.dispatchEvent(new Event("focus"));
  f.viewport.height = 480;
  f.viewport.dispatchEvent(new Event("resize"));
  f.expectLayout(320, 456);
  f.paint();
  assert.equal(f.scrollEl.scrollTop, 132);
  f.viewport.offsetTop = 50.6;
  f.viewport.dispatchEvent(new Event("scroll"));
  f.expectLayout(269, 456, 63);
  f.paint();
  assert.equal(f.scrollEl.scrollTop, 132);
  assert.equal(computeModalScrollTop(50, { top: 100, bottom: 400 }, { top: 90, bottom: 130 }), 28);
  f.detach();
  f.expectReset();
});

test("adjustResize without visualViewport reserves no extra bottom space", () => {
  const f = fixture({ withViewport: false });
  f.input.dispatchEvent(new Event("focus"));
  f.win.innerHeight = 480;
  f.win.dispatchEvent(new Event("resize"));
  f.advance(220);
  f.expectLayout(0, 456);
  f.paint();
  assert.equal(f.scrollEl.scrollTop, 132);
  f.detach();
});

test("the 80px threshold includes a shifted viewport and respects custom margins", () => {
  const measurement = { baselineHeight: 800, innerHeight: 800, verticalMarginPx: 30 };
  assert.equal(computeModalKeyboardLayout({ ...measurement, visualViewport: { height: 721, offsetTop: 0 } }), null);
  assert.deepEqual(computeModalKeyboardLayout({ ...measurement, visualViewport: { height: 720, offsetTop: 20 } }), {
    keyboardInsetPx: 0, maxHeightPx: 690, topInsetPx: 35, fallback: false,
  });
});

test("unreported keyboard uses the estimate at 220ms, then yields to late measurements", () => {
  const f = fixture();
  f.input.dispatchEvent(new Event("focus"));
  f.paint();
  f.scrollEl.scrollTop = 20;
  f.advance(219);
  f.expectReset();
  f.advance(1);
  f.expectLayout(352, 424);
  f.paint();
  assert.equal(f.scrollEl.scrollTop, 132);
  f.viewport.height = 500;
  f.viewport.dispatchEvent(new Event("resize"));
  f.expectLayout(300, 476);
  f.viewport.height = 800;
  f.viewport.dispatchEvent(new Event("resize"));
  f.expectReset();
  f.detach();
});

test("rotation replaces the height baseline before detecting a subsequent keyboard resize", () => {
  const f = fixture({ withViewport: false });
  f.input.dispatchEvent(new Event("focus"));
  f.win.innerWidth = 800;
  f.win.innerHeight = 390;
  f.win.dispatchEvent(new Event("resize"));
  f.advance(220);
  f.expectReset();
  f.win.innerHeight = 310;
  f.win.dispatchEvent(new Event("resize"));
  f.expectLayout(0, 286);
  f.detach();
});

test("blur tolerates internal focus changes and clears estimated and measured layouts on dismissal", () => {
  const f = fixture();
  f.input.dispatchEvent(new Event("focus"));
  f.advance(220);
  f.input.dispatchEvent(new Event("blur"));
  f.advance(119);
  f.expectLayout(352, 424);
  f.second.dispatchEvent(new Event("focus"));
  f.advance(1);
  f.expectLayout(352, 424);
  f.second.dispatchEvent(new Event("blur"));
  f.advance(120);
  f.expectReset();
  f.input.dispatchEvent(new Event("focus"));
  f.viewport.height = 480;
  f.viewport.offsetTop = 40;
  f.viewport.dispatchEvent(new Event("resize"));
  f.input.dispatchEvent(new Event("blur"));
  f.advance(120);
  f.expectLayout(280, 456, 52);
  f.viewport.height = 800;
  f.viewport.offsetTop = 0;
  f.viewport.dispatchEvent(new Event("resize"));
  f.expectReset();
  f.detach();
});

test("detach cancels pending focus, blur and frame work and releases all listeners", () => {
  for (const blur of [false, true]) {
    const f = fixture();
    f.input.dispatchEvent(new Event("focus"));
    if (blur) {
      f.advance(220);
      f.input.dispatchEvent(new Event("blur"));
    }
    f.detach();
    f.expectIdle();
    f.viewport.height = 450;
    f.viewport.dispatchEvent(new Event("resize"));
    f.advance(500);
    f.paint();
    f.expectReset();
    assert.equal(f.scrollEl.scrollTop, 20);
  }
});
