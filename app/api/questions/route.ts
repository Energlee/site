import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { getAuth0Client } from "@/lib/auth0";
import { profiles, questionUpvotes, questions } from "@/lib/db/schema";
import { getDb } from "@/lib/db";
import { requireProfile } from "@/lib/authz";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId");
  const auth0 = await getAuth0Client();
  const session = await auth0.getSession();
  const viewerSub = session?.user?.sub ?? null;
  const db = await getDb();
  const rows = projectId
    ? await db
        .select({
          id: questions.id,
          projectId: questions.projectId,
          category: questions.category,
          question: questions.question,
          createdBySub: questions.createdBySub,
          upvotes: questions.upvotes,
          createdAt: questions.createdAt,
          displayName: profiles.displayName,
          role: profiles.role,
          orgZip: profiles.orgZip,
          communityZip: profiles.communityZip,
          devHqZip: profiles.devHqZip,
        })
        .from(questions)
        .leftJoin(profiles, eq(questions.createdBySub, profiles.auth0Sub))
        .where(eq(questions.projectId, Number(projectId)))
    : await db
        .select({
          id: questions.id,
          projectId: questions.projectId,
          category: questions.category,
          question: questions.question,
          createdBySub: questions.createdBySub,
          upvotes: questions.upvotes,
          createdAt: questions.createdAt,
          displayName: profiles.displayName,
          role: profiles.role,
          orgZip: profiles.orgZip,
          communityZip: profiles.communityZip,
          devHqZip: profiles.devHqZip,
        })
        .from(questions)
        .leftJoin(profiles, eq(questions.createdBySub, profiles.auth0Sub));
  let upvotedByViewer = new Set<number>();
  if (viewerSub && rows.length > 0) {
    const ids = rows.map((row) => row.id);
    const votes = await db
      .select({ questionId: questionUpvotes.questionId })
      .from(questionUpvotes)
      .where(and(eq(questionUpvotes.userSub, viewerSub), inArray(questionUpvotes.questionId, ids)));
    upvotedByViewer = new Set(votes.map((vote) => vote.questionId));
  }

  const mapped = rows.map((row) => {
    const role = row.role ?? "";
    const location =
      role === "community"
        ? row.communityZip
        : role === "organization"
        ? row.orgZip
        : role === "developer"
        ? row.devHqZip
        : null;
    return {
      id: row.id,
      projectId: row.projectId,
      category: row.category,
      question: row.question,
      createdBySub: row.createdBySub,
      createdAt: row.createdAt,
      upvotes: row.upvotes,
      askedByName: row.displayName ?? "Energlee member",
      askedByLocation: location ?? "Location unknown",
      upvoted: upvotedByViewer.has(row.id),
    };
  });
  return NextResponse.json({ questions: mapped });
}

export async function POST(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;
  const body = (await request.json()) as Record<string, unknown>;

  const insert = {
    projectId: Number(body.projectId),
    category: (body.category as string) ?? "general",
    question: (body.question as string) ?? "",
    createdBySub: auth.user.sub,
  };

  const db = await getDb();
  const [created] = await db.insert(questions).values(insert).returning();
  return NextResponse.json({ question: created });
}
