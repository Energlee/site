import { sqliteTable, text, integer, uniqueIndex, index } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// --- Users & Projects ---

// users: id (pk, Auth0 sub), role (member|developer|admin), created_at.
export const users = sqliteTable("users", {
    id: text("id").primaryKey(), // Auth0 sub
    role: text("role", { enum: ["member", "developer", "admin"] }).default("member").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

// projects: id (pk), owner_id (fk users.id), name, summary, location_json, status (planning|review|construction|live), start_month, end_month, created_at, updated_at.
export const projects = sqliteTable("projects", {
    id: text("id").primaryKey(),
    ownerId: text("owner_id").references(() => users.id).notNull(),
    name: text("name").notNull(),
    summary: text("summary"),
    locationJson: text("location_json"), // JSON string
    status: text("status", { enum: ["planning", "review", "construction", "live"] }).default("planning").notNull(),
    startMonth: text("start_month"), // YYYY-MM
    endMonth: text("end_month"), // YYYY-MM
    createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

// --- Timeline & Content ---

// timeline_events: id (pk), project_id (fk), type (project_created|milestone|update|resource_published|poll_opened|poll_closed|answer_posted), title, body_preview, occurred_at, source_ref_type, source_ref_id, created_by.
export const timelineEvents = sqliteTable("timeline_events", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => projects.id).notNull(),
    type: text("type", { enum: ["project_created", "milestone", "update", "resource_published", "poll_opened", "poll_closed", "answer_posted"] }).notNull(),
    title: text("title").notNull(),
    bodyPreview: text("body_preview"),
    occurredAt: integer("occurred_at", { mode: "timestamp" }).notNull(),
    sourceRefType: text("source_ref_type"),
    sourceRefId: text("source_ref_id"),
    createdBy: text("created_by").references(() => users.id),
}, (table) => {
    return {
        projectOccurredIdx: index("timeline_events_project_occurred_idx").on(table.projectId, table.occurredAt),
    };
});

// resources (text only): id (pk), project_id (fk), title, tags_json, body_text, created_at, created_by.
export const resources = sqliteTable("resources", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => projects.id).notNull(),
    title: text("title").notNull(),
    tagsJson: text("tags_json"), // JSON string array
    bodyText: text("body_text").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
    createdBy: text("created_by").references(() => users.id).notNull(),
}, (table) => {
    return {
        projectCreatedIdx: index("resources_project_created_idx").on(table.projectId, table.createdAt),
    };
});

// updates: id (pk), project_id (fk), title, body_text, posted_at, posted_by.
export const updates = sqliteTable("updates", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => projects.id).notNull(),
    title: text("title").notNull(),
    bodyText: text("body_text").notNull(),
    postedAt: integer("posted_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
    postedBy: text("posted_by").references(() => users.id).notNull(),
});

// --- Q&A & Social ---

// questions: id (pk), project_id (fk), category (economics|human_health|equity|aesthetics|other), body_text, asked_by, asked_at, upvotes, moderation_status (pending|approved|hidden).
export const questions = sqliteTable("questions", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => projects.id).notNull(),
    category: text("category", { enum: ["economics", "human_health", "equity", "aesthetics", "other"] }).notNull(),
    bodyText: text("body_text").notNull(),
    askedBy: text("asked_by").references(() => users.id).notNull(),
    askedAt: integer("asked_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
    upvotes: integer("upvotes").default(0).notNull(),
    moderationStatus: text("moderation_status", { enum: ["pending", "approved", "hidden"] }).default("pending").notNull(),
});

// answers: id (pk), question_id (fk), project_id (fk), body_text, answered_by, answered_at, is_official.
export const answers = sqliteTable("answers", {
    id: text("id").primaryKey(),
    questionId: text("question_id").references(() => questions.id).notNull(),
    projectId: text("project_id").references(() => projects.id).notNull(),
    bodyText: text("body_text").notNull(),
    answeredBy: text("answered_by").references(() => users.id).notNull(), // Should normally be owner or admin
    answeredAt: integer("answered_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
    isOfficial: integer("is_official", { mode: "boolean" }).default(false).notNull(),
});

// comments: id (pk), project_id (fk), parent_type (question|answer|update|resource), parent_id, body_text, user_id, created_at, status (visible|hidden).
export const comments = sqliteTable("comments", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => projects.id).notNull(),
    parentType: text("parent_type", { enum: ["question", "answer", "update", "resource"] }).notNull(),
    parentId: text("parent_id").notNull(),
    bodyText: text("body_text").notNull(),
    userId: text("user_id").references(() => users.id).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
    status: text("status", { enum: ["visible", "hidden"] }).default("visible").notNull(),
});

// polls: id (pk), project_id (fk), question_text, choices_json, status (draft|open|closed), created_at, closed_at.
export const polls = sqliteTable("polls", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => projects.id).notNull(),
    questionText: text("question_text").notNull(),
    choicesJson: text("choices_json").notNull(), // JSON string, e.g. [{"id": "1", "text": "Yes"}]
    status: text("status", { enum: ["draft", "open", "closed"] }).default("draft").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
    closedAt: integer("closed_at", { mode: "timestamp" }),
});

// poll_votes: id (pk), poll_id (fk), user_id (fk), choice_id, created_at. Unique: (poll_id, user_id).
export const pollVotes = sqliteTable("poll_votes", {
    id: text("id").primaryKey(),
    pollId: text("poll_id").references(() => polls.id).notNull(),
    userId: text("user_id").references(() => users.id).notNull(),
    choiceId: text("choice_id").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
}, (table) => {
    return {
        pollUserIdx: uniqueIndex("poll_votes_poll_user_unique").on(table.pollId, table.userId),
    };
});

// follows: id (pk), project_id (fk), user_id (fk), created_at.
export const follows = sqliteTable("follows", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => projects.id).notNull(),
    userId: text("user_id").references(() => users.id).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

// --- System & Outbox ---

// search_index: id (pk), project_id (fk), chunk_text, source_ref_type, source_ref_id, updated_at.
export const searchIndex = sqliteTable("search_index", {
    id: text("id").primaryKey(),
    projectId: text("project_id").references(() => projects.id).notNull(),
    chunkText: text("chunk_text").notNull(),
    sourceRefType: text("source_ref_type").notNull(),
    sourceRefId: text("source_ref_id").notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

// outbox: id (auto pk), entity_type (PROJECT_V1|MILESTONE_SET|RESOURCE_PUBLISHED|UPDATE_POSTED|POLL_FINAL|QA_OFFICIAL), entity_id, snapshot_json, status (pending|sent|error), attempts, last_error, created_at.
export const outbox = sqliteTable("outbox", {
    id: integer("id").primaryKey({ autoIncrement: true }),
    entityType: text("entity_type", { enum: ["PROJECT_V1", "MILESTONE_SET", "RESOURCE_PUBLISHED", "UPDATE_POSTED", "POLL_FINAL", "QA_OFFICIAL"] }).notNull(),
    entityId: text("entity_id").notNull(),
    snapshotJson: text("snapshot_json").notNull(),
    status: text("status", { enum: ["pending", "sent", "error"] }).default("pending").notNull(),
    attempts: integer("attempts").default(0).notNull(),
    lastError: text("last_error"),
    createdAt: integer("created_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
}, (table) => {
    return {
        statusIdx: index("outbox_status_idx").on(table.status),
    };
});

// proofs: id (entity_id pk), entity_type, tx_sig, chain, posted_at.
export const proofs = sqliteTable("proofs", {
    id: text("id").primaryKey(), // Using entity_id as PK, assuming only one proof per entity for now
    entityType: text("entity_type").notNull(),
    txSig: text("tx_sig").notNull(),
    chain: text("chain").default("solana").notNull(),
    postedAt: integer("posted_at", { mode: "timestamp" }).default(sql`(strftime('%s', 'now'))`).notNull(),
});

// system_meta: key (pk), value_text. Keys: last_outbox_drain_iso, drain_lock_until_iso.
export const systemMeta = sqliteTable("system_meta", {
    key: text("key").primaryKey(),
    valueText: text("value_text"),
});
