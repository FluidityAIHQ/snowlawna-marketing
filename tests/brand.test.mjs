import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { blade, letters, ridge, sweep, tile } from "../lib/brand-art.ts";

function outlines(file) {
  const svg = readFileSync(new URL("../" + file, import.meta.url), "utf8");
  return Array.from(svg.matchAll(/<path [^>]*fill="([^"]+)"[^>]* d="([^"]+)"/g), ([, fill, d]) => ({ fill, d }));
}

const symbol = [tile, ridge, sweep, blade];

test("the favicon, product mark and animated signature use the same tile and three colours", () => {
  assert.deepEqual(outlines("app/icon.svg"), symbol);
  assert.deepEqual(outlines("public/brand/snowlawna-mark.svg"), symbol);
  assert.deepEqual(outlines("public/brand/snowlawna-glyph.svg"), symbol.slice(1));
});

test("the two wordmarks match the signature, with only the lettering colour changing", () => {
  for (const [suffix, fill] of [["", "#FFFFFF"], ["-dark", "#0D1115"]]) {
    assert.deepEqual(outlines("public/brand/snowlawna-wordmark" + suffix + ".svg"), [
      ...symbol, ...letters.map(d => ({ fill, d })),
    ]);
  }
});
