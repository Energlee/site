import { NextResponse } from "next/server";
import { getAuth0Client } from "@/lib/auth0";
import { getProfileBySub, upsertProfile } from "@/lib/onboarding";

const ALLOWED_ROLES = new Set(["community", "organization", "developer"]);

export async function GET() {
  const auth0 = await getAuth0Client();
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await getProfileBySub(user.sub);

  return NextResponse.json({ profile });
}

export async function POST(request: Request) {
  const auth0 = await getAuth0Client();
  const session = await auth0.getSession();
  const user = session?.user;

  if (!user?.sub) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as Record<string, unknown>;
  const role = typeof body.role === "string" ? body.role : "";

  if (!ALLOWED_ROLES.has(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  await upsertProfile({
    auth0Sub: user.sub,
    role: role as "community" | "organization" | "developer",
    email: user.email ?? null,
    displayName: user.name ?? null,
    orgName: typeof body.orgName === "string" ? body.orgName : null,
    orgScale: typeof body.orgScale === "string" ? body.orgScale : null,
    orgAddress: typeof body.orgAddress === "string" ? body.orgAddress : null,
    orgZip: typeof body.orgZip === "string" ? body.orgZip : null,
    orgLat: typeof body.orgLat === "number" ? body.orgLat : null,
    orgLng: typeof body.orgLng === "number" ? body.orgLng : null,
    orgDescription:
      typeof body.orgDescription === "string" ? body.orgDescription : null,
    communityAddress:
      typeof body.communityAddress === "string" ? body.communityAddress : null,
    communityZip:
      typeof body.communityZip === "string" ? body.communityZip : null,
    communityLat: typeof body.communityLat === "number" ? body.communityLat : null,
    communityLng: typeof body.communityLng === "number" ? body.communityLng : null,
    communityInterestsJson: Array.isArray(body.communityInterests)
      ? JSON.stringify(
          body.communityInterests.filter((interest) => typeof interest === "string")
        )
      : null,
    devCompanyName:
      typeof body.devCompanyName === "string" ? body.devCompanyName : null,
    devCompanyUrl:
      typeof body.devCompanyUrl === "string" ? body.devCompanyUrl : null,
    devDescription:
      typeof body.devDescription === "string" ? body.devDescription : null,
    devHqAddress:
      typeof body.devHqAddress === "string" ? body.devHqAddress : null,
    devHqZip: typeof body.devHqZip === "string" ? body.devHqZip : null,
    devHqLat: typeof body.devHqLat === "number" ? body.devHqLat : null,
    devHqLng: typeof body.devHqLng === "number" ? body.devHqLng : null,
  });

  return NextResponse.json({ ok: true });
}
