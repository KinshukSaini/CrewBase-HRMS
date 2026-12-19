import type { Role } from "@/lib/types";

export const DEMO_COOKIE = "crewbase_demo";

export const ROLES: Role[] = ["admin", "manager", "employee"];

export const DEPARTMENTS = [
  "Engineering",
  "Design",
  "Product",
  "Sales",
  "Marketing",
  "Finance",
  "People",
  "Operations",
  "Leadership",
] as const;

export type ProfileFields = {
  name: string;
  phone: string;
  title: string;
  department: string;
  location: string;
  joinDate: string; // "YYYY-MM-DD" or ""
  birthday: string; // "MM-DD" or ""
  managerId: string | null;
};

export type AuthUser = ProfileFields & {
  id: string;
  email: string;
  avatarUrl: string | null;
  profileCompleted: boolean;
  /** Comes from Supabase app_metadata, which signed-in users cannot edit. Defaults to the least-privileged role. */
  role: Role;
};

export type ProfileErrors = Partial<Record<keyof ProfileFields, string>>;

export function validateProfileFields(input: ProfileFields): ProfileErrors {
  const errors: ProfileErrors = {};
  if (input.name.trim().length < 2) errors.name = "Enter your full name.";
  if (!input.title.trim()) errors.title = "Enter your job title.";
  if (!input.department.trim()) errors.department = "Select a department.";
  if (!input.location.trim()) errors.location = "Enter your work city or Remote.";
  if (input.joinDate && !/^\d{4}-\d{2}-\d{2}$/.test(input.joinDate)) {
    errors.joinDate = "Enter a valid joining date.";
  }
  if (input.birthday && !/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(input.birthday)) {
    errors.birthday = "Pick a valid birthday month and day.";
  }
  return errors;
}

/** Ensure redirect targets stay on-origin relative paths to prevent open redirects. */
export function sanitizeNextPath(raw: string | null | undefined, fallback = "/app"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  // URL parsers silently drop tabs and newlines, so "/<tab>/evil.com" would become "//evil.com".
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return fallback;
  return trimmed;
}
