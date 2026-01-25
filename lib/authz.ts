import { NextResponse } from "next/server";
import { auth0 } from "@/lib/auth0";
import { getProfileBySub } from "@/lib/onboarding";

export type Role = "community" | "organization" | "developer";
type Session = Awaited<ReturnType<typeof auth0.getSession>>;
type User = NonNullable<NonNullable<Session>["user"]>;
type Profile = NonNullable<Awaited<ReturnType<typeof getProfileBySub>>>;
type AuthError = { error: NextResponse };
type AuthUser = { user: User };
type AuthProfile = { user: User; profile: Profile };

export async function requireAuth(): Promise<AuthError | AuthUser> {
  const session = await auth0.getSession();
  const user = session?.user;
  if (!user?.sub) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { user };
}

export async function requireProfile(): Promise<AuthError | AuthProfile> {
  const auth = await requireAuth();
  if ("error" in auth) return auth;
  const profile = await getProfileBySub(auth.user.sub);
  if (!profile) {
    return { error: NextResponse.json({ error: "Onboarding required" }, { status: 403 }) };
  }
  return { user: auth.user, profile };
}

export function assertRole(profile: { role: string }, allowed: Role[]) {
  if (!allowed.includes(profile.role as Role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}
