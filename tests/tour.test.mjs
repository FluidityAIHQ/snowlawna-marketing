import { test } from "node:test";
import assert from "node:assert/strict";
import { estimate } from "../components/demo/pricing.ts";

test("erasing the last trace removes minimums, charges and discounts", () => {
  const empty = estimate({});
  assert.equal(empty.total, 0);
  assert.equal(empty.discount, 0);
  assert.deepEqual(empty.lines, []);
});

test("the tour charges the snow base fee once and applies the right minimum", () => {
  const surfaces = { driveway: 105, walkway: 20.28 };
  assert.equal(estimate(surfaces).total, 35000 + 63000 + 16224);
  assert.equal(estimate(surfaces, true).total, 4500 + 9450 + 2434);
  assert.equal(estimate({ driveway: 2 }).total, 45000);
  assert.equal(estimate({ driveway: 2 }, true).total, 6000);
});

test("lawn area uses square feet, with a discount only for combined work", () => {
  const lawn = 92.903;
  assert.equal(estimate({ lawn }).total, 45000);
  assert.equal(estimate({ lawn: 1 }).total, 35000);
  const combo = estimate({ lawn, driveway: 100 });
  assert.equal(combo.discount, 14000);
  assert.equal(combo.total, 126000);
  assert.equal(combo.lines.reduce((sum, row) => sum + row.amount, 0), combo.subtotal);
});
