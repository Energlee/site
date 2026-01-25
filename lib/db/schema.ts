import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const profiles = sqliteTable("profiles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  auth0Sub: text("auth0_sub").notNull().unique(),
  role: text("role").notNull(),
  email: text("email"),
  displayName: text("display_name"),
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

  devCompanyName: text("dev_company_name"),
  devCompanyUrl: text("dev_company_url"),
  devDescription: text("dev_description"),
  devHqAddress: text("dev_hq_address"),
  devHqZip: text("dev_hq_zip"),
  devHqLat: real("dev_hq_lat"),
  devHqLng: real("dev_hq_lng"),
});
