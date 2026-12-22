import { expect, test } from "bun:test";

const page = await Bun.file(new URL("../src/pages/team/_open-stream-pad.html", import.meta.url)).text();

test("full project page is transparent and every navigation anchor targets fabPlane", () => {
  expect(page).toContain("hosted on pcbto3d.com");
  expect(page).toContain("File checks passed · not built yet");
  const anchors = [...page.matchAll(/<a\s[^>]*\bhref="([^"]+)"/g)];
  expect(anchors.length).toBeGreaterThan(60);
  for (const [, href] of anchors) {
    const parsed = new URL(href!);
    expect(parsed.protocol).toBe("https:");
    expect(parsed.hostname).toBe("fabplane.com");
  }
  expect(page).toContain('href="https://fabplane.com/team/open-stream-pad/" rel="canonical"');
  expect(page).not.toMatch(/http-equiv=["']refresh|window\.location|location\.replace|data-mailing-list-open|google-tracking|posthog-tracking|analytics\.ahrefs|static\.ads-twitter/i);
});

test("only local original demo and theme scripts run; no account or mailing-list form", () => {
  const scripts = [...page.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((match) => match[1]);
  expect(scripts).toEqual([
    "/team/open-stream-pad/layout.js?v=2",
    "/team/open-stream-pad/tour.js?v=3",
    "/team/open-stream-pad/chrome.js",
  ]);
  expect([...page.matchAll(/<form\b/g)]).toHaveLength(1);
  expect(page).toContain('id="edit"');
  expect(page).not.toMatch(/<input\b[^>]*\bname=/);
});
