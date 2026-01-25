import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { polls } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile } from "@/lib/authz";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId");
  const orgSub = searchParams.get("orgSub");

  const db = await getDb();
  let rows;
  if (projectId) {
    rows = await db
      .select()
      .from(polls)
      .where(eq(polls.projectId, Number(projectId)));
  } else if (orgSub) {
    rows = await db.select().from(polls).where(eq(polls.orgSub, orgSub));
  } else {
    rows = await db.select().from(polls);
  }
  return NextResponse.json({ polls: rows });
}

export async function POST(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as Record<string, unknown>;

  const insert = {
    projectId: typeof body.projectId === "number" ? body.projectId : undefined,
    orgSub: typeof body.orgSub === "string" ? body.orgSub : undefined,
    scope: (body.scope as string) ?? "project",
    question: (body.question as string) ?? "",
    type: (body.type as string) ?? "binary",
    optionsJson: body.options ? JSON.stringify(body.options) : null,
    active: body.active === false ? false : true,
    pinned: body.pinned === true ? true : false,
    createdBySub: auth.user.sub,
  };

  const db = await getDb();
  const [created] = await db.insert(polls).values(insert).returning();
  return NextResponse.json({ poll: created });
}
