import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const result = await build({
  entryPoints: [fileURLToPath(new URL("../../src/mermaid.ts", import.meta.url))],
  bundle: true, platform: "node", format: "esm", write: false,
});
const { isPortraitMermaid, readMermaidNaturalDimensions, parsePositiveDimensionAttribute, resolveMermaidConfig } =
  await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].contents).toString("base64")}`);

test("body and Callout diagrams use independent thresholds and module switches", () => {
  const mermaid = { portraitAspectRatio: 0.6 };
  const callout = { mermaid: { portraitAspectRatio: 1.1 } };
  for (const bodyEnabled of [true, false]) {
    for (const calloutEnabled of [true, false]) {
      const modules = { mermaid: bodyEnabled, callouts: calloutEnabled };
      const mode = { modules, mermaid, callout };
      assert.deepEqual(resolveMermaidConfig(false, mode), { enabled: bodyEnabled, settings: mermaid });
      assert.deepEqual(resolveMermaidConfig(true, mode), { enabled: calloutEnabled, settings: callout.mermaid });
    }
  }
});

test("portrait includes the exact width/height threshold", () => {
  assert.equal(isPortraitMermaid(276, 1251, 0.75), true);
  assert.equal(isPortraitMermaid(750, 1000, 0.75), true);
  assert.equal(isPortraitMermaid(751, 1000, 0.75), false);
  for (const invalid of [0, -1, NaN, Infinity]) {
    assert.throws(() => isPortraitMermaid(invalid, 100, 0.75), RangeError);
    assert.throws(() => isPortraitMermaid(100, invalid, 0.75), RangeError);
    assert.throws(() => isPortraitMermaid(100, 100, invalid), RangeError);
  }
});

test("Pele uses numeric attributes even when zoom changes the viewBox; legacy uses the viewBox", () => {
  const svg = {
    classList: { contains: token => token === "pele" },
    getAttribute: name => ({ width: "332", height: "448" })[name] ?? null,
    viewBox: { baseVal: { width: 600, height: 445 } },
  };
  assert.deepEqual(readMermaidNaturalDimensions(svg), { width: 332, height: 448 });
  svg.getAttribute = () => "100%";
  assert.equal(readMermaidNaturalDimensions(svg), null);
  svg.classList.contains = () => false;
  assert.deepEqual(readMermaidNaturalDimensions(svg), { width: 600, height: 445 });
  svg.viewBox.baseVal.height = 0;
  assert.equal(readMermaidNaturalDimensions(svg), null);
  svg.viewBox = null;
  assert.equal(readMermaidNaturalDimensions(svg), null);
});

test("dimension attributes reject missing, relative and nonpositive lengths", () => {
  assert.equal(parsePositiveDimensionAttribute(" 12.5 "), 12.5);
  for (const value of [null, "", " ", "100%", "12px", "0", "-2", "Infinity"]) {
    assert.equal(parsePositiveDimensionAttribute(value), null, String(value));
  }
});
