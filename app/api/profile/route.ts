import { NextResponse } from "next/server";
import { validateProfileFields, type ProfileFields } from "@/lib/auth/shared";
import { createClient, toAuthUser } from "@/lib/supabase/server";

function parseProfileBody(body: unknown): ProfileFields | null {
  if (!body || typeof body !== "object") return null;
  const raw = body as Record<string, unknown>;
  const str = (key: string) => (typeof raw[key] === "string" ? raw[key].trim() : "");
  const managerRaw = typeof raw.managerId === "string" ? raw.managerId.trim() : "";

  return {
    name: str("name"),
    phone: str("phone"),
    title: str("title"),
    department: str("department"),
    location: str("location"),
    joinDate: str("joinDate"),
    birthday: str("birthday"),
    managerId: managerRaw || null,
  };
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) {
    return NextResponse.json({ error: "Sign in to update your profile." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const submitted = parseProfileBody(body);
  if (!submitted) {
    return NextResponse.json({ error: "Invalid profile fields." }, { status: 400 });
  }

  // Once onboarding is done, title, department, manager and joining date belong to HR: non-admins keep
  // their current values whatever the request says. (First-time onboarding may set them.)
  const current = toAuthUser(authData.user);
  const hrOwned = current.profileCompleted && current.role !== "admin";
  const profile: ProfileFields = hrOwned
    ? {
        ...submitted,
        title: current.title,
        department: current.department,
        managerId: current.managerId,
        joinDate: current.joinDate,
      }
    : submitted;

  const errors = validateProfileFields(profile);
  if (Object.keys(errors).length > 0) {
    const first = Object.values(errors)[0] ?? "Please check your profile details.";
    return NextResponse.json({ error: first, errors }, { status: 400 });
  }

  const { data: updated, error: updateError } = await supabase.auth.updateUser({
    data: {
      crewbase_name: profile.name,
      crewbase_phone: profile.phone,
      crewbase_title: profile.title,
      crewbase_department: profile.department,
      crewbase_location: profile.location,
      crewbase_join_date: profile.joinDate,
      crewbase_birthday: profile.birthday,
      crewbase_manager_id: profile.managerId,
      crewbase_profile_completed: true,
    },
  });

  if (updateError || !updated.user) {
    return NextResponse.json(
      { error: updateError?.message ?? "Could not save profile." },
      { status: 500 },
    );
  }

  return NextResponse.json({ user: toAuthUser(updated.user) });
}
