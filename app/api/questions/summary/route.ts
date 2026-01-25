import { NextResponse } from "next/server";
import { eq, inArray, sql } from "drizzle-orm";
import { GoogleGenAI } from "@google/genai";
import { getDb } from "@/lib/db";
import { answers, questionSummaries, questions } from "@/lib/db/schema";
import { requireProfile } from "@/lib/authz";

type QASummary = {
  overall_summary: string;
  category_summaries: Array<{ category: string; summary: string }>;
};

const summarySchema = {
  type: "object",
  properties: {
    overall_summary: {
      type: "string",
      description: "Concise summary of the most important answered questions overall.",
    },
    category_summaries: {
      type: "array",
      items: {
        type: "object",
        properties: {
          category: { type: "string", description: "Question category name." },
          summary: {
            type: "string",
            description: "Concise summary of key points for this category.",
          },
        },
        required: ["category", "summary"],
      },
    },
  },
  required: ["overall_summary", "category_summaries"],
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get("projectId");
  if (!projectId) {
    return NextResponse.json({ error: "projectId required" }, { status: 400 });
  }

  const db = await getDb();
  const [summary] = await db
    .select()
    .from(questionSummaries)
    .where(eq(questionSummaries.projectId, Number(projectId)));

  if (!summary) {
    return NextResponse.json({ summary: null });
  }

  return NextResponse.json({
    summary: JSON.parse(summary.summaryJson) as QASummary,
    updatedAt: summary.updatedAt,
  });
}

export async function POST(request: Request) {
  const auth = await requireProfile();
  if ("error" in auth) return auth.error;

  const body = (await request.json()) as Record<string, unknown>;
  const projectId = Number(body.projectId);
  if (!projectId) {
    return NextResponse.json({ error: "projectId required" }, { status: 400 });
  }

  const db = await getDb();
  const [latestAnswer] = await db
    .select({
      latestAnswerAt: sql<number | null>`max(${answers.createdAt})`,
    })
    .from(answers)
    .leftJoin(questions, eq(answers.questionId, questions.id))
    .where(eq(questions.projectId, projectId));

  if (!latestAnswer?.latestAnswerAt) {
    return NextResponse.json({ error: "No answered questions to summarize." }, { status: 400 });
  }

  const [cached] = await db
    .select()
    .from(questionSummaries)
    .where(eq(questionSummaries.projectId, projectId));
  if (cached && Number(cached.updatedAt) >= latestAnswer.latestAnswerAt) {
    return NextResponse.json({
      summary: JSON.parse(cached.summaryJson) as QASummary,
      updatedAt: cached.updatedAt,
    });
  }

  const questionRows = await db
    .select({
      id: questions.id,
      category: questions.category,
      question: questions.question,
    })
    .from(questions)
    .where(eq(questions.projectId, projectId));

  if (questionRows.length === 0) {
    return NextResponse.json({ error: "No questions to summarize." }, { status: 400 });
  }

  const answerRows = await db
    .select({ questionId: answers.questionId, body: answers.body })
    .from(answers)
    .where(inArray(answers.questionId, questionRows.map((row) => row.id)));

  const questionsById = new Map(
    questionRows.map((row) => [
      row.id,
      { category: row.category, question: row.question, answers: [] as string[] },
    ])
  );

  for (const answer of answerRows) {
    const entry = questionsById.get(answer.questionId);
    if (entry) entry.answers.push(answer.body);
  }

  const answeredQuestions = Array.from(questionsById.values()).filter(
    (entry) => entry.answers.length > 0
  );

  if (answeredQuestions.length === 0) {
    return NextResponse.json({ error: "No answered questions to summarize." }, { status: 400 });
  }

  const prompt = [
    "Summarize the answered Q&A for this project.",
    "Provide a concise summary for each category and an overall summary across all categories.",
    "Focus on important, decision-relevant information from the questions and answers.",
    "Keep each summary to 1-3 sentences. Exclude unanswered questions.",
    "Do not use markdown formatting.",
    "",
    "Answered Q&A data:",
    JSON.stringify(
      answeredQuestions.map((entry) => ({
        category: entry.category,
        question: entry.question,
        answers: entry.answers,
      }))
    ),
  ].join("\n");

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing GEMINI_API_KEY." }, { status: 500 });
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-lite",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: summarySchema,
    },
  });

  const summary = JSON.parse(response.text || "{}") as QASummary;
  if (!summary.overall_summary) {
    return NextResponse.json({ error: "Invalid summary response." }, { status: 500 });
  }

  const now = Date.now();
  if (cached) {
    await db
      .delete(questionSummaries)
      .where(eq(questionSummaries.projectId, projectId));
  }

  const insert: typeof questionSummaries.$inferInsert = {
    projectId,
    summaryJson: JSON.stringify(summary),
  };
  await db.insert(questionSummaries).values(insert);
  return NextResponse.json({ summary, updatedAt: now });
}
