import { describe, expect, test } from "bun:test";
import { createCoverage, fillRings, type PixelTransform } from "../src/raster2d";

const rectangle = (left: number, top: number, right: number, bottom: number) => [
  { x: left, y: top },
  { x: right, y: top },
  { x: right, y: bottom },
  { x: left, y: bottom },
];

function raster(width = 8, height = 3, mirrorX = false) {
  return {
    cov: createCoverage(width, height),
    transform: { width, scale: 1, mirrorX, originX: 0, originY: 0 } satisfies PixelTransform,
  };
}

describe("scanline polygon coverage", () => {
  test("fractional spans use the correct texture offset, including weighted overlap", () => {
    const { cov, transform } = raster();
    const ring = rectangle(4.25, 1, 6.75, 2);
    fillRings(cov, [ring], transform, 0.5);
    expect([...cov.data.slice(8, 16)]).toEqual([0, 0, 0, 0, 0.375, 0.5, 0.375, 0]);
    fillRings(cov, [ring], transform);
    expect([...cov.data.slice(8, 16)]).toEqual([0, 0, 0, 0, 1, 1, 1, 0]);
    expect([...cov.data.slice(0, 8)]).toEqual(Array(8).fill(0));
    expect([...cov.data.slice(16)]).toEqual(Array(8).fill(0));
  });

  test("handles clipping on both edges and fully offscreen shapes", () => {
    const { cov, transform } = raster(8, 1);
    fillRings(cov, [rectangle(-10, -10, 1.5, 10)], transform);
    fillRings(cov, [rectangle(6.75, -10, 12, 10)], transform);
    fillRings(cov, [rectangle(9, 0, 10, 1)], transform);
    fillRings(cov, [rectangle(-4, 0, -1, 1)], transform);
    expect([...cov.data]).toEqual([1, 0.5, 0, 0, 0, 0, 0.25, 1]);
  });

  test("holes survive off-origin and mirrored clipping; full-width spans remain exact", () => {
    const { cov, transform } = raster(8, 3, true);
    fillRings(cov, [rectangle(1, 0, 6, 3), rectangle(3, 1, 5, 2).reverse()], transform);
    expect([...cov.data.slice(0, 8)]).toEqual([0, 0, 1, 1, 1, 1, 1, 0]);
    expect([...cov.data.slice(8, 16)]).toEqual([0, 0, 1, 0, 0, 1, 1, 0]);
    fillRings(cov, [rectangle(-1, 2, 9, 3)], transform);
    expect([...cov.data.slice(16)]).toEqual(Array(8).fill(1));
  });

  test("two disjoint rings do not fill the gap", () => {
    const { cov, transform } = raster(8, 1);
    fillRings(cov, [rectangle(1, 0, 2, 1), rectangle(5, 0, 7, 1)], transform);
    expect([...cov.data]).toEqual([0, 1, 0, 0, 0, 1, 1, 0]);
  });
});
