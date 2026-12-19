import type { User } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { sanitizeNextPath, validateProfileFields } from "@/lib/auth/shared";
import { toAuthUser } from "@/lib/supabase/server";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));

describe("sanitizeNextPath", () => {
  it("keeps normal in-app paths", () => expect(sanitizeNextPath("/app/people?tab=1")).toBe("/app/people?tab=1"));
  it.each(["//evil.com", "https://evil.com", "/\\evil.com", "javascript:alert(1)", "", null])("blocks %j", (bad) => {
    expect(sanitizeNextPath(bad)).toBe("/app");
  });
  it.each(["/\t/evil.com", "/\n/evil.com"])("never resolves to another site for %j", (sneaky) => {
    expect(new URL(sanitizeNextPath(sneaky), "https://crewbase.test").origin).toBe("https://crewbase.test");
  });
});

describe("toAuthUser", () => {
  const user = (app_metadata: object, user_metadata: object = {}) => ({ id: "u1", email: "riya@test.in", app_metadata, user_metadata }) as unknown as User;

  it("takes the role only from app_metadata, which users can't edit", () => {
    expect(toAuthUser(user({ role: "manager" })).role).toBe("manager");
    expect(toAuthUser(user({}, { role: "admin", crewbase_role: "admin" })).role).toBe("employee");
    expect(toAuthUser(user({ role: "superadmin" })).role).toBe("employee");
  });
  it("cleans profile values a user could have tampered with", () => {
    const u = toAuthUser(user({}, {
      crewbase_name: "x".repeat(500), crewbase_department: "Hackers", crewbase_join_date: "tomorrow",
      crewbase_manager_id: "../admin", crewbase_profile_completed: "yes",
    }));
    expect(u.name).toHaveLength(120);
    expect(u).toMatchObject({ department: "", joinDate: "", managerId: null, profileCompleted: false });
  });
});

describe("validateProfileFields", () => {
  const ok = { name: "Riya Sharma", phone: "", title: "Engineer", department: "Engineering", location: "Pune", joinDate: "2026-01-05", birthday: "02-29", managerId: null };
  it("accepts a complete profile", () => expect(validateProfileFields(ok)).toEqual({}));
  it("reports each bad field", () => {
    expect(Object.keys(validateProfileFields({ ...ok, name: "R", title: " ", birthday: "13-01" })).sort()).toEqual(["birthday", "name", "title"]);
  });
});
