import { NextResponse } from "next/server";
import { projects, questionCategories } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile, assertRole } from "@/lib/authz";

export async function GET() {
  const db = await getDb();
  const rows = await db.select().from(projects);
  return NextResponse.json({ projects: rows });
}

export async function POST(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const forbid = assertRole(auth.profile, ["developer"]);
  if (forbid) return forbid;

  const body = (await request.json()) as Record<string, unknown>;

  const now = new Date();
  const insert = {
    name: (body.name as string) ?? "Untitled project",
    slug: (body.slug as string) || undefined,
    developerSub: auth.user.sub,
    orgSub: (body.orgSub as string) || null,
    status: (body.status as string) ?? "proposed",
    type: (body.type as string) || null,
    capacityMw: typeof body.capacityMw === "number" ? body.capacityMw : null,
    homesPowered: typeof body.homesPowered === "number" ? body.homesPowered : null,
    summary: (body.summary as string) || null,
    description: (body.description as string) || null,
    serviceZip: (body.serviceZip as string) || null,
    serviceLat: typeof body.serviceLat === "number" ? body.serviceLat : null,
    serviceLng: typeof body.serviceLng === "number" ? body.serviceLng : null,
    serviceRadiusKm:
      typeof body.serviceRadiusKm === "number" ? body.serviceRadiusKm : null,
    startPeriod: (body.startPeriod as string) || null,
    endPeriod: (body.endPeriod as string) || null,
    createdAt: now,
    updatedAt: now,
  };

  const db = await getDb();
  const [created] = await db.insert(projects).values(insert).returning();
  const defaultCategories = ["Environmental", "Aesthetic", "Economic", "Other"];
  await db.insert(questionCategories).values(
    defaultCategories.map((name) => ({
      projectId: created.id,
      name,
      createdBySub: auth.user.sub,
    }))
  );
  return NextResponse.json({ project: created });
}
