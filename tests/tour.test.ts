import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { placePopup, tourSteps } from "@/lib/tour";
import type { Role } from "@/lib/types";

const roles: Role[] = ["admin", "manager", "employee"];
const ids = (role: Role, demo = true) => tourSteps(role, demo).map((s) => s.id);

describe("tour steps", () => {
  it("never sends employees to pages or cards they can't see", () => {
    expect(ids("employee")).not.toContain("hiring");
    expect(ids("employee")).not.toContain("approvals");
    expect(ids("manager")).toContain("hiring");
  });
  it("mentions the role switcher only in the demo", () => {
    expect(ids("admin", true)).toContain("roles");
    expect(ids("admin", false)).not.toContain("roles");
  });
  it("starts with a welcome and ends with how to replay it", () => {
    for (const r of roles) {
      expect(ids(r)[0]).toBe("welcome");
      expect(ids(r).at(-1)).toBe("done");
    }
  });
  it("only points at things that exist on the screens", () => {
    const files = ["app", "components"].flatMap((d) => readdirSync(d, { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx")).map((f) => `${d}/${f}`));
    const code = files.map((f) => readFileSync(f, "utf8")).join("\n");
    for (const t of roles.flatMap((r) => tourSteps(r, true)).flatMap((s) => s.targets)) expect(code).toContain(`data-tour="${t}"`);
  });
});

describe("placing the popup", () => {
  const popup = { width: 320, height: 180 };
  const desktop = { width: 1280, height: 800 };
  const box = (top: number, left: number, width: number, height: number) => ({ top, left, width, height });

  it("sits in the middle when there is nothing to highlight", () => {
    expect(placePopup(null, popup, desktop)).toEqual({ top: 310, left: 480 });
  });
  it("prefers below, then above", () => {
    expect(placePopup(box(100, 300, 200, 100), popup, desktop)).toEqual({ top: 214, left: 300 });
    expect(placePopup(box(650, 10, 200, 100), popup, desktop)).toEqual({ top: 456, left: 16 });
  });
  it("goes beside something tall", () => {
    expect(placePopup(box(20, 100, 400, 760), popup, desktop).left).toBe(514);
    expect(placePopup(box(20, 800, 460, 760), popup, desktop).left).toBe(466);
  });
  it("always stays on screen, even on a phone", () => {
    const phone = { width: 375, height: 667 };
    for (const t of [box(-300, -50, 375, 200), box(60, 0, 375, 600), box(900, 300, 60, 60), box(10, 340, 30, 30)]) {
      const p = placePopup(t, popup, phone);
      expect(p.left).toBeGreaterThanOrEqual(16);
      expect(p.left + popup.width).toBeLessThanOrEqual(375 - 16);
      expect(p.top).toBeGreaterThanOrEqual(16);
      expect(p.top + popup.height).toBeLessThanOrEqual(667 - 16);
    }
  });
});
