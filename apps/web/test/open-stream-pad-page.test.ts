import { expect, test } from "bun:test";

const page = await Bun.file(
  new URL("../src/pages/team/open-stream-pad.astro", import.meta.url),
).text();

test("project summary is transparent and every anchor visibly targets fabPlane", () => {
  expect(page).toContain('const project = "https://fabplane.com/team/open-stream-pad/";');
  expect(page).toContain("hosted on pcbto3d.com");
  expect(page).toContain("Prototype design · not built yet");
  const anchors = [...page.matchAll(/<a\s[^>]*\bhref=(?:"([^"]+)"|\{([^}]+)\})/g)];
  expect(anchors.length).toBeGreaterThan(8);
  for (const [, literal, expression] of anchors) {
    if (expression) {
      expect(expression).toBe("project");
    } else {
      const target = new URL(literal!);
      expect(target.protocol).toBe("https:");
      expect(target.hostname).toBe("fabplane.com");
    }
  }
  expect(page).not.toMatch(/<script\b|http-equiv=["']refresh|window\.location|location\.replace/i);
});
