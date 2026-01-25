import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const profiles = sqliteTable("profiles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  auth0Sub: text("auth0_sub").notNull().unique(),
  role: text("role").notNull(),
  email: text("email"),
  displayName: text("display_name"),
  summary: text("summary"),
  contact: text("contact"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),

  orgName: text("org_name"),
  orgScale: text("org_scale"),
  orgAddress: text("org_address"),
  orgZip: text("org_zip"),
  orgLat: real("org_lat"),
  orgLng: real("org_lng"),
  orgDescription: text("org_description"),

  communityAddress: text("community_address"),
  communityZip: text("community_zip"),
  communityLat: real("community_lat"),
  communityLng: real("community_lng"),
  communityInterestsJson: text("community_interests_json"),
  communityActionPlanJson: text("community_action_plan_json"),
  communityActionPlanUpdatedAt: integer("community_action_plan_updated_at", {
    mode: "timestamp_ms",
  }),

  devCompanyName: text("dev_company_name"),
  devCompanyUrl: text("dev_company_url"),
  devDescription: text("dev_description"),
  devHqAddress: text("dev_hq_address"),
  devHqZip: text("dev_hq_zip"),
  devHqLat: real("dev_hq_lat"),
  devHqLng: real("dev_hq_lng"),
});

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").unique(),
  name: text("name").notNull(),
  developerSub: text("developer_sub").notNull(),
  orgSub: text("org_sub"),
  status: text("status").notNull(), // proposed | approved
  type: text("type"), // solar, wind, etc.
  capacityMw: real("capacity_mw"),
  homesPowered: integer("homes_powered"),
  summary: text("summary_md"),
  description: text("description_md"),
  serviceZip: text("service_zip"),
  serviceLat: real("service_lat"),
  serviceLng: real("service_lng"),
  serviceRadiusKm: real("service_radius_km"),
  startPeriod: text("start_period"),
  endPeriod: text("end_period"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const projectUpdates = sqliteTable("project_updates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id").notNull(),
  kind: text("kind").notNull(), // milestone | progress
  title: text("title").notNull(),
  body: text("body_md"),
  eventDate: text("event_date"), // month or quarter label
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const polls = sqliteTable("polls", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id"),
  orgSub: text("org_sub"),
  scope: text("scope").notNull(), // project | org | general
  question: text("question").notNull(),
  type: text("type").notNull(), // binary | multi | freeform
  optionsJson: text("options_json"), // JSON string array of options
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  pinned: integer("pinned", { mode: "boolean" }).notNull().default(false),
  createdBySub: text("created_by_sub").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const pollVotes = sqliteTable("poll_votes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  pollId: integer("poll_id").notNull(),
  userSub: text("user_sub").notNull(),
  optionId: text("option_id"),
  freeformText: text("freeform_text"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const questions = sqliteTable("questions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id").notNull(),
  category: text("category").notNull(), // org | general | other
  question: text("question").notNull(),
  createdBySub: text("created_by_sub").notNull(),
  upvotes: integer("upvotes").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const questionCategories = sqliteTable("question_categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id").notNull(),
  name: text("name").notNull(),
  createdBySub: text("created_by_sub").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const questionUpvotes = sqliteTable("question_upvotes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  questionId: integer("question_id").notNull(),
  userSub: text("user_sub").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const answers = sqliteTable("answers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  questionId: integer("question_id").notNull(),
  body: text("body_md").notNull(),
  createdBySub: text("created_by_sub").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const questionSummaries = sqliteTable("question_summaries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id").notNull(),
  summaryJson: text("summary_json").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const resourceSummaries = sqliteTable("resource_summaries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id").notNull(),
  summary: text("summary").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const chatRooms = sqliteTable("chat_rooms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgSub: text("org_sub"),
  projectId: integer("project_id"),
  title: text("title").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const chatMessages = sqliteTable("chat_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  roomId: integer("room_id").notNull(),
  userSub: text("user_sub").notNull(),
  body: text("body").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const projectResources = sqliteTable("project_resources", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id").notNull(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  resourceType: text("resource_type").notNull().default("resource"),
  category: text("category"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  starred: integer("starred", { mode: "boolean" }).notNull().default(false),
  starReason: text("star_reason"),
  description: text("description"),
  resourceHash: text("resource_hash"),
  solanaTxSignature: text("solana_tx_signature"),
  solanaCluster: text("solana_cluster"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const projectStars = sqliteTable("project_stars", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id").notNull(),
  orgSub: text("org_sub").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const orgStatements = sqliteTable("org_statements", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orgSub: text("org_sub").notNull(),
  projectId: integer("project_id"),
  title: text("title").notNull(),
  body: text("body_md").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});
