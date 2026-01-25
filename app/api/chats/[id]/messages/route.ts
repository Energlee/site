import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { chatMessages } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile } from "@/lib/authz";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = await getDb();
  const rows = await db
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.roomId, Number(id)));
  return NextResponse.json({ messages: rows });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const body = (await request.json()) as Record<string, unknown>;
  const db = await getDb();
  const [msg] = await db
    .insert(chatMessages)
    .values({
      roomId: Number(id),
      userSub: auth.user.sub,
      body: (body.body as string) ?? "",
    })
    .returning();
  return NextResponse.json({ message: msg });
}
