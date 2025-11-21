import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, json, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table for Discord OAuth authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  discordId: text("discord_id").unique().notNull(),
  name: text("name").notNull(),
  avatar: text("avatar"),
  role: text("role").notNull().default("USER"), // 'ADMIN', 'MOD', 'USER'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// OAuth States table for CSRF protection (stores temporary state tokens)
export const oauthStates = pgTable("oauth_states", {
  state: text("state").primaryKey(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// People (Hosts and Guests)
export const people = pgTable("people", {
  id: serial("id").primaryKey(),
  role: text("role").notNull(), // 'HOST' or 'GUEST'
  name: text("name").notNull(),
  slug: text("slug").unique().notNull(),
  bio: text("bio"),
  photo: text("photo"),
  endorsements: json("endorsements").$type<string[]>().default([]),
  links: json("links").$type<{
    drumeo?: string;
    youtube?: string;
    tiktok?: string;
    instagram?: string;
    website?: string;
    [key: string]: string | undefined;
  }>().default({}),
  instrument: text("instrument"), // for guests: drums, bass, guitar, etc.
  order: integer("order").default(0),
});

// Episodes
export const episodes = pgTable("episodes", {
  id: serial("id").primaryKey(),
  slug: text("slug").unique().notNull(),
  title: text("title").notNull(),
  description: text("description"),
  publishedAt: timestamp("published_at").notNull(),
  videoUrl: text("video_url").notNull(),
  videoId: text("video_id").unique(), // YouTube ID for de-duplication
  platform: text("platform").notNull().default("youtube"), // youtube, tiktok, etc.
  duration: integer("duration"), // in seconds
  thumbnail: text("thumbnail"),
  thumbnails: json("thumbnails").$type<{
    primary: string;
    fallback: string;
    poster?: string;
  }>(),
  viewCount: integer("view_count"), // YouTube view count
  season: integer("season"),
  episodeNumber: integer("episode_number"),
  tags: json("tags").$type<string[]>().default([]),
  isFeatured: boolean("is_featured").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Highlights/Clips
export const highlights = pgTable("highlights", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  videoUrl: text("video_url").notNull(),
  videoId: text("video_id").unique(),
  platform: text("platform").notNull().default("youtube"),
  publishedAt: timestamp("published_at").notNull(),
  thumbnail: text("thumbnail"),
  thumbnails: json("thumbnails").$type<{
    primary: string;
    fallback: string;
    poster?: string;
  }>(),
  viewCount: integer("view_count"), // YouTube view count
  duration: integer("duration"),
  isPinned: boolean("is_pinned").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Sponsors
export const sponsors = pgTable("sponsors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  logo: text("logo"),
  url: text("url"),
  tier: text("tier").notNull().default("bronze"), // bronze, silver, gold, title
  blurb: text("blurb"),
  active: boolean("active").default(true),
  metrics: json("metrics").$type<{
    views?: number;
    engagement?: number;
    reach?: number;
    [key: string]: number | undefined;
  }>().default({}),
  order: integer("order").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Show Events (Schedule)
export const showEvents = pgTable("show_events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  startAt: timestamp("start_at").notNull(),
  endAt: timestamp("end_at"),
  description: text("description"),
  status: text("status").notNull().default("SCHEDULED"), // SCHEDULED, CANCELLED, COMPLETED
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Contact Submissions
export const contactSubmissions = pgTable("contact_submissions", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // general, booking, sponsorship, press
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject"),
  message: text("message").notNull(),
  meta: json("meta").$type<Record<string, any>>().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Settings (key-value store for social links, configuration, etc.)
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: json("value").$type<any>().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Analytics Metrics
export const analyticsMetrics = pgTable("analytics_metrics", {
  id: serial("id").primaryKey(),
  platform: text("platform").notNull(), // website, tiktok, instagram, youtube, discord, facebook
  metric: text("metric").notNull(), // views, followers, engagement, reach
  value: integer("value").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  accountType: text("account_type"), // show, host, or specific host name
});

// Sponsorship Proposals
export const sponsorshipProposals = pgTable("sponsorship_proposals", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  companyName: text("company_name").notNull(),
  companyLogo: text("company_logo"),
  contactEmail: text("contact_email"),
  tier: text("tier").notNull().default("bronze"),
  status: text("status").notNull().default("draft"), // draft, sent, accepted, rejected
  metrics: json("metrics").$type<{
    website?: number;
    tiktok?: number;
    instagram?: number;
    youtube?: number;
    discord?: number;
    facebook?: number;
    totalReach?: number;
    [key: string]: number | undefined;
  }>().default({}),
  proposalData: json("proposal_data").$type<Record<string, any>>().default({}),
  createdBy: integer("created_by").references(() => users.id),
  shareToken: text("share_token"),
  shareTokenCreatedAt: timestamp("share_token_created_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Forum Categories
export const forumCategories = pgTable("forum_categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").unique().notNull(),
  title: text("title").notNull(),
  description: text("description"),
  order: integer("order").default(0),
});

// Forum Threads
export const forumThreads = pgTable("forum_threads", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").references(() => forumCategories.id).notNull(),
  authorId: integer("author_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  isLocked: boolean("is_locked").default(false),
  isPinned: boolean("is_pinned").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Forum Posts (replies to threads)
export const forumPosts = pgTable("forum_posts", {
  id: serial("id").primaryKey(),
  threadId: integer("thread_id").references(() => forumThreads.id).notNull(),
  authorId: integer("author_id").references(() => users.id).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Reactions (for forum posts)
export const reactions = pgTable("reactions", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").references(() => forumPosts.id).notNull(),
  userId: integer("user_id").references(() => users.id).notNull(),
  type: text("type").notNull(), // like, helpful, etc.
});

// Junction tables for many-to-many relationships
export const episodeHosts = pgTable("episode_hosts", {
  episodeId: integer("episode_id").references(() => episodes.id).notNull(),
  personId: integer("person_id").references(() => people.id).notNull(),
});

export const episodeGuests = pgTable("episode_guests", {
  episodeId: integer("episode_id").references(() => episodes.id).notNull(),
  personId: integer("person_id").references(() => people.id).notNull(),
});

export const eventGuests = pgTable("event_guests", {
  eventId: integer("event_id").references(() => showEvents.id).notNull(),
  personId: integer("person_id").references(() => people.id).notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  threads: many(forumThreads),
  posts: many(forumPosts),
  reactions: many(reactions),
}));

export const peopleRelations = relations(people, ({ many }) => ({
  hostedEpisodes: many(episodeHosts),
  guestEpisodes: many(episodeGuests),
  events: many(eventGuests),
}));

export const episodesRelations = relations(episodes, ({ many }) => ({
  hosts: many(episodeHosts),
  guests: many(episodeGuests),
}));

export const showEventsRelations = relations(showEvents, ({ many }) => ({
  guests: many(eventGuests),
}));

export const forumCategoriesRelations = relations(forumCategories, ({ many }) => ({
  threads: many(forumThreads),
}));

export const forumThreadsRelations = relations(forumThreads, ({ one, many }) => ({
  category: one(forumCategories, {
    fields: [forumThreads.categoryId],
    references: [forumCategories.id],
  }),
  author: one(users, {
    fields: [forumThreads.authorId],
    references: [users.id],
  }),
  posts: many(forumPosts),
}));

export const forumPostsRelations = relations(forumPosts, ({ one, many }) => ({
  thread: one(forumThreads, {
    fields: [forumPosts.threadId],
    references: [forumThreads.id],
  }),
  author: one(users, {
    fields: [forumPosts.authorId],
    references: [users.id],
  }),
  reactions: many(reactions),
}));

export const reactionsRelations = relations(reactions, ({ one }) => ({
  post: one(forumPosts, {
    fields: [reactions.postId],
    references: [forumPosts.id],
  }),
  user: one(users, {
    fields: [reactions.userId],
    references: [users.id],
  }),
}));

export const episodeHostsRelations = relations(episodeHosts, ({ one }) => ({
  episode: one(episodes, {
    fields: [episodeHosts.episodeId],
    references: [episodes.id],
  }),
  person: one(people, {
    fields: [episodeHosts.personId],
    references: [people.id],
  }),
}));

export const episodeGuestsRelations = relations(episodeGuests, ({ one }) => ({
  episode: one(episodes, {
    fields: [episodeGuests.episodeId],
    references: [episodes.id],
  }),
  person: one(people, {
    fields: [episodeGuests.personId],
    references: [people.id],
  }),
}));

export const eventGuestsRelations = relations(eventGuests, ({ one }) => ({
  event: one(showEvents, {
    fields: [eventGuests.eventId],
    references: [showEvents.id],
  }),
  person: one(people, {
    fields: [eventGuests.personId],
    references: [people.id],
  }),
}));

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).pick({
  discordId: true,
  name: true,
  avatar: true,
  role: true,
});

export const insertPersonSchema = createInsertSchema(people).omit({
  id: true,
  order: true,
});

export const insertEpisodeSchema = createInsertSchema(episodes).omit({
  id: true,
  createdAt: true,
});

export const insertHighlightSchema = createInsertSchema(highlights).omit({
  id: true,
  createdAt: true,
});

export const insertSponsorSchema = createInsertSchema(sponsors).omit({
  id: true,
  createdAt: true,
  order: true,
});

export const insertShowEventSchema = createInsertSchema(showEvents).omit({
  id: true,
  createdAt: true,
});

export const insertContactSubmissionSchema = createInsertSchema(contactSubmissions).omit({
  id: true,
  createdAt: true,
});

export const insertSettingSchema = createInsertSchema(settings).omit({
  updatedAt: true,
});

export const insertForumCategorySchema = createInsertSchema(forumCategories).omit({
  id: true,
  order: true,
});

export const insertForumThreadSchema = createInsertSchema(forumThreads).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  isLocked: true,
  isPinned: true,
});

export const insertForumPostSchema = createInsertSchema(forumPosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReactionSchema = createInsertSchema(reactions).omit({
  id: true,
});

// Analytics Metrics
export const insertAnalyticsMetricSchema = createInsertSchema(analyticsMetrics).omit({
  id: true,
  date: true,
});

// Sponsorship Proposals
export const insertSponsorshipProposalSchema = createInsertSchema(sponsorshipProposals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  shareToken: true,
  shareTokenCreatedAt: true,
});

// TypeScript types
// Select types - for reading from DB
export type User = typeof users.$inferSelect;
export type Person = typeof people.$inferSelect;
export type Episode = typeof episodes.$inferSelect;
export type Highlight = typeof highlights.$inferSelect;
export type Sponsor = typeof sponsors.$inferSelect;
export type ShowEvent = typeof showEvents.$inferSelect;
export type ContactSubmission = typeof contactSubmissions.$inferSelect;
export type Setting = typeof settings.$inferSelect;
export type ForumCategory = typeof forumCategories.$inferSelect;
export type ForumThread = typeof forumThreads.$inferSelect;
export type ForumPost = typeof forumPosts.$inferSelect;
export type Reaction = typeof reactions.$inferSelect;

// Insert types - for writing to DB (use Drizzle's native types for proper JSON handling)
export type InsertUser = typeof users.$inferInsert;
export type InsertPerson = typeof people.$inferInsert;
export type InsertEpisode = typeof episodes.$inferInsert;
export type InsertHighlight = typeof highlights.$inferInsert;
export type InsertSponsor = typeof sponsors.$inferInsert;
export type InsertShowEvent = typeof showEvents.$inferInsert;
export type InsertContactSubmission = typeof contactSubmissions.$inferInsert;
export type InsertSetting = typeof settings.$inferInsert;
export type InsertForumCategory = typeof forumCategories.$inferInsert;
export type InsertForumThread = typeof forumThreads.$inferInsert;
export type InsertForumPost = typeof forumPosts.$inferInsert;
export type InsertReaction = typeof reactions.$inferInsert;
export type InsertAnalyticsMetric = typeof analyticsMetrics.$inferInsert;
export type InsertSponsorshipProposal = typeof sponsorshipProposals.$inferInsert;

// Select types
export type AnalyticsMetric = typeof analyticsMetrics.$inferSelect;
export type SponsorshipProposal = typeof sponsorshipProposals.$inferSelect;
