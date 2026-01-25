import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { profiles } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile } from "@/lib/authz";

export async function GET() {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  return NextResponse.json({ profile: auth.profile });
}

export async function POST(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const body = (await request.json()) as Record<string, unknown>;

  const updates: Record<string, unknown> = {
    displayName: (body.displayName as string) ?? auth.profile.displayName,
    summary: (body.summary as string) ?? auth.profile.summary,
    contact: (body.contact as string) ?? auth.profile.contact,
    updatedAt: new Date(),
  };

  if (auth.profile.role === "organization") {
    if ("orgName" in body) {
      updates.orgName =
        typeof body.orgName === "string" && body.orgName.trim().length > 0
          ? body.orgName
          : null;
    }
    if ("orgScale" in body) {
      updates.orgScale =
        typeof body.orgScale === "string" && body.orgScale.trim().length > 0
          ? body.orgScale
          : null;
    }
    if ("orgAddress" in body) {
      updates.orgAddress =
        typeof body.orgAddress === "string" && body.orgAddress.trim().length > 0
          ? body.orgAddress
          : null;
    }
    if ("orgZip" in body) {
      updates.orgZip =
        typeof body.orgZip === "string" && body.orgZip.trim().length > 0
          ? body.orgZip
          : null;
    }
    if ("orgDescription" in body) {
      updates.orgDescription =
        typeof body.orgDescription === "string" && body.orgDescription.trim().length > 0
          ? body.orgDescription
          : null;
    }
    if ("orgLat" in body) {
      updates.orgLat = typeof body.orgLat === "number" ? body.orgLat : null;
    }
    if ("orgLng" in body) {
      updates.orgLng = typeof body.orgLng === "number" ? body.orgLng : null;
    }
  }

  if (auth.profile.role === "developer") {
    if ("devCompanyName" in body) {
      updates.devCompanyName =
        typeof body.devCompanyName === "string" && body.devCompanyName.trim().length > 0
          ? body.devCompanyName
          : null;
    }
    if ("devCompanyUrl" in body) {
      updates.devCompanyUrl =
        typeof body.devCompanyUrl === "string" && body.devCompanyUrl.trim().length > 0
          ? body.devCompanyUrl
          : null;
    }
    if ("devDescription" in body) {
      updates.devDescription =
        typeof body.devDescription === "string" && body.devDescription.trim().length > 0
          ? body.devDescription
          : null;
    }
    if ("devHqAddress" in body) {
      updates.devHqAddress =
        typeof body.devHqAddress === "string" && body.devHqAddress.trim().length > 0
          ? body.devHqAddress
          : null;
    }
    if ("devHqZip" in body) {
      updates.devHqZip =
        typeof body.devHqZip === "string" && body.devHqZip.trim().length > 0
          ? body.devHqZip
          : null;
    }
    if ("devHqLat" in body) {
      updates.devHqLat = typeof body.devHqLat === "number" ? body.devHqLat : null;
    }
    if ("devHqLng" in body) {
      updates.devHqLng = typeof body.devHqLng === "number" ? body.devHqLng : null;
    }
  }

  const db = await getDb();
  const [updated] = await db
    .update(profiles)
    .set(updates)
    .where(eq(profiles.auth0Sub, auth.user.sub))
    .returning();

  return NextResponse.json({ profile: updated });
}
