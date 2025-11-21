import { db } from "./db";
import { eq, desc, and, or, like, gte, lte, sql } from "drizzle-orm";
import {
  users,
  people,
  episodes,
  highlights,
  sponsors,
  showEvents,
  contactSubmissions,
  settings,
  forumCategories,
  forumThreads,
  forumPosts,
  reactions,
  episodeHosts,
  episodeGuests,
  eventGuests,
  analyticsMetrics,
  sponsorshipProposals,
  type User,
  type AnalyticsMetric,
  type InsertAnalyticsMetric,
  type SponsorshipProposal,
  type InsertSponsorshipProposal,
  type InsertUser,
  type Person,
  type InsertPerson,
  type Episode,
  type InsertEpisode,
  type Highlight,
  type InsertHighlight,
  type Sponsor,
  type InsertSponsor,
  type ShowEvent,
  type InsertShowEvent,
  type ContactSubmission,
  type InsertContactSubmission,
  type Setting,
  type InsertSetting,
  type ForumCategory,
  type InsertForumCategory,
  type ForumThread,
  type InsertForumThread,
  type ForumPost,
  type InsertForumPost,
  type Reaction,
  type InsertReaction,
} from "@shared/schema";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByDiscordId(discordId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserRole(id: number, role: string): Promise<User | undefined>;

  // People (Hosts & Guests)
  getPerson(id: number): Promise<Person | undefined>;
  getPersonBySlug(slug: string): Promise<Person | undefined>;
  getPeople(filters?: { role?: string }): Promise<Person[]>;
  createPerson(person: InsertPerson): Promise<Person>;
  updatePerson(id: number, updates: Partial<InsertPerson>): Promise<Person | undefined>;
  deletePerson(id: number): Promise<void>;

  // Episodes
  getEpisode(id: number): Promise<Episode | undefined>;
  getEpisodeBySlug(slug: string): Promise<Episode | undefined>;
  getEpisodeByVideoId(videoId: string): Promise<Episode | undefined>;
  getEpisodes(filters?: { isFeatured?: boolean; season?: number; limit?: number }): Promise<Episode[]>;
  createEpisode(episode: InsertEpisode): Promise<Episode>;
  updateEpisode(id: number, updates: Partial<InsertEpisode>): Promise<Episode | undefined>;
  deleteEpisode(id: number): Promise<void>;

  // Episode relationships
  addEpisodeHost(episodeId: number, personId: number): Promise<void>;
  addEpisodeGuest(episodeId: number, personId: number): Promise<void>;
  getEpisodeHosts(episodeId: number): Promise<Person[]>;
  getEpisodeGuests(episodeId: number): Promise<Person[]>;

  // Highlights
  getHighlight(id: number): Promise<Highlight | undefined>;
  getHighlightByVideoId(videoId: string): Promise<Highlight | undefined>;
  getHighlights(filters?: { isPinned?: boolean; limit?: number }): Promise<Highlight[]>;
  createHighlight(highlight: InsertHighlight): Promise<Highlight>;
  updateHighlight(id: number, updates: Partial<InsertHighlight>): Promise<Highlight | undefined>;
  deleteHighlight(id: number): Promise<void>;

  // Sponsors
  getSponsor(id: number): Promise<Sponsor | undefined>;
  getSponsors(filters?: { active?: boolean }): Promise<Sponsor[]>;
  createSponsor(sponsor: InsertSponsor): Promise<Sponsor>;
  updateSponsor(id: number, updates: Partial<InsertSponsor>): Promise<Sponsor | undefined>;
  deleteSponsor(id: number): Promise<void>;

  // Show Events
  getShowEvent(id: number): Promise<ShowEvent | undefined>;
  getShowEvents(filters?: { status?: string; upcoming?: boolean; limit?: number }): Promise<ShowEvent[]>;
  createShowEvent(event: InsertShowEvent): Promise<ShowEvent>;
  updateShowEvent(id: number, updates: Partial<InsertShowEvent>): Promise<ShowEvent | undefined>;
  deleteShowEvent(id: number): Promise<void>;
  addEventGuest(eventId: number, personId: number): Promise<void>;
  getEventGuests(eventId: number): Promise<Person[]>;

  // Contact Submissions
  createContactSubmission(submission: InsertContactSubmission): Promise<ContactSubmission>;
  getContactSubmissions(limit?: number): Promise<ContactSubmission[]>;

  // Settings
  getSetting(key: string): Promise<Setting | undefined>;
  setSetting(key: string, value: any): Promise<Setting>;
  getAllSettings(): Promise<Setting[]>;

  // Forum Categories
  getForumCategories(): Promise<ForumCategory[]>;
  getForumCategory(id: number): Promise<ForumCategory | undefined>;
  createForumCategory(category: InsertForumCategory): Promise<ForumCategory>;

  // Forum Threads
  getForumThread(id: number): Promise<ForumThread | undefined>;
  getForumThreads(categoryId?: number, limit?: number): Promise<ForumThread[]>;
  createForumThread(thread: InsertForumThread): Promise<ForumThread>;
  updateForumThread(id: number, updates: Partial<InsertForumThread>): Promise<ForumThread | undefined>;
  deleteForumThread(id: number): Promise<void>;

  // Forum Posts
  getForumPost(id: number): Promise<ForumPost | undefined>;
  getForumPosts(threadId: number): Promise<ForumPost[]>;
  createForumPost(post: InsertForumPost): Promise<ForumPost>;
  updateForumPost(id: number, updates: Partial<InsertForumPost>): Promise<ForumPost | undefined>;
  deleteForumPost(id: number): Promise<void>;

  // Reactions
  addReaction(reaction: InsertReaction): Promise<Reaction>;
  removeReaction(postId: number, userId: number, type: string): Promise<void>;
  getPostReactions(postId: number): Promise<Reaction[]>;

  // Analytics
  recordMetric(metric: InsertAnalyticsMetric): Promise<AnalyticsMetric>;
  getLatestAnalyticsSummary(): Promise<any>;

  // Sponsorship Proposals
  createSponsorshipProposal(proposal: InsertSponsorshipProposal): Promise<SponsorshipProposal>;
  getSponsorshipProposals(filters?: { status?: string }): Promise<SponsorshipProposal[]>;
  updateSponsorshipProposal(id: number, updates: Partial<InsertSponsorshipProposal>): Promise<SponsorshipProposal | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByDiscordId(discordId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.discordId, discordId));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserRole(id: number, role: string): Promise<User | undefined> {
    const [user] = await db.update(users).set({ role }).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  async findUserByDiscordId(discordId: string): Promise<User | undefined> {
    const [result] = await db.select().from(users).where(eq(users.discordId, discordId));
    return result || undefined;
  }

  async createUserFromDiscord(data: {
    discordId: string;
    name: string;
    avatar?: string | null;
    role?: string;
  }): Promise<User> {
    const [result] = await db
      .insert(users)
      .values({
        discordId: data.discordId,
        name: data.name,
        avatar: data.avatar || null,
        role: data.role || "USER",
      })
      .returning();
    return result;
  }

  // People (Hosts & Guests)
  async getPerson(id: number): Promise<Person | undefined> {
    const [person] = await db.select().from(people).where(eq(people.id, id));
    return person || undefined;
  }

  async getPersonBySlug(slug: string): Promise<Person | undefined> {
    const [person] = await db.select().from(people).where(eq(people.slug, slug));
    return person || undefined;
  }

  async getPeople(filters?: { role?: string }): Promise<Person[]> {
    let query = db.select().from(people);
    
    if (filters?.role) {
      // Case-insensitive role matching (handles both "HOST" and "host")
      query = query.where(sql`LOWER(${people.role}) = LOWER(${filters.role})`) as any;
    }
    
    return query.orderBy(people.order, people.name);
  }

  async createPerson(person: InsertPerson): Promise<Person> {
    const [result] = await db.insert(people).values(person).returning();
    return result;
  }

  async updatePerson(id: number, updates: Partial<InsertPerson>): Promise<Person | undefined> {
    const [person] = await db.update(people).set(updates).where(eq(people.id, id)).returning();
    return person || undefined;
  }

  async deletePerson(id: number): Promise<void> {
    await db.delete(people).where(eq(people.id, id));
  }

  // Episodes
  async getEpisode(id: number): Promise<Episode | undefined> {
    const [episode] = await db.select().from(episodes).where(eq(episodes.id, id));
    return episode || undefined;
  }

  async getEpisodeBySlug(slug: string): Promise<Episode | undefined> {
    const [episode] = await db.select().from(episodes).where(eq(episodes.slug, slug));
    return episode || undefined;
  }

  async getEpisodeByVideoId(videoId: string): Promise<Episode | undefined> {
    const [episode] = await db.select().from(episodes).where(eq(episodes.videoId, videoId));
    return episode || undefined;
  }

  async getEpisodes(filters?: { isFeatured?: boolean; season?: number; limit?: number }): Promise<Episode[]> {
    let query = db.select().from(episodes);
    
    const conditions = [];
    if (filters?.isFeatured !== undefined) {
      conditions.push(eq(episodes.isFeatured, filters.isFeatured));
    }
    if (filters?.season) {
      conditions.push(eq(episodes.season, filters.season));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    query = query.orderBy(desc(episodes.publishedAt)) as any;
    
    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    
    return query;
  }

  async createEpisode(episode: InsertEpisode): Promise<Episode> {
    const [result] = await db.insert(episodes).values(episode).returning();
    return result;
  }

  async updateEpisode(id: number, updates: Partial<InsertEpisode>): Promise<Episode | undefined> {
    const [episode] = await db.update(episodes).set(updates).where(eq(episodes.id, id)).returning();
    return episode || undefined;
  }

  async deleteEpisode(id: number): Promise<void> {
    await db.delete(episodes).where(eq(episodes.id, id));
  }

  // Episode relationships
  async addEpisodeHost(episodeId: number, personId: number): Promise<void> {
    await db.insert(episodeHosts).values({ episodeId, personId }).onConflictDoNothing();
  }

  async addEpisodeGuest(episodeId: number, personId: number): Promise<void> {
    await db.insert(episodeGuests).values({ episodeId, personId }).onConflictDoNothing();
  }

  async getEpisodeHosts(episodeId: number): Promise<Person[]> {
    const results = await db
      .select({ person: people })
      .from(episodeHosts)
      .innerJoin(people, eq(episodeHosts.personId, people.id))
      .where(eq(episodeHosts.episodeId, episodeId));
    
    return results.map(r => r.person);
  }

  async getEpisodeGuests(episodeId: number): Promise<Person[]> {
    const results = await db
      .select({ person: people })
      .from(episodeGuests)
      .innerJoin(people, eq(episodeGuests.personId, people.id))
      .where(eq(episodeGuests.episodeId, episodeId));
    
    return results.map(r => r.person);
  }

  // Highlights
  async getHighlight(id: number): Promise<Highlight | undefined> {
    const [highlight] = await db.select().from(highlights).where(eq(highlights.id, id));
    return highlight || undefined;
  }

  async getHighlightByVideoId(videoId: string): Promise<Highlight | undefined> {
    const [highlight] = await db.select().from(highlights).where(eq(highlights.videoId, videoId));
    return highlight || undefined;
  }

  async getHighlights(filters?: { isPinned?: boolean; limit?: number }): Promise<Highlight[]> {
    let query = db.select().from(highlights);
    
    if (filters?.isPinned !== undefined) {
      query = query.where(eq(highlights.isPinned, filters.isPinned)) as any;
    }
    
    query = query.orderBy(desc(highlights.publishedAt)) as any;
    
    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    
    return query;
  }

  async createHighlight(highlight: InsertHighlight): Promise<Highlight> {
    const [result] = await db.insert(highlights).values(highlight).returning();
    return result;
  }

  async updateHighlight(id: number, updates: Partial<InsertHighlight>): Promise<Highlight | undefined> {
    const [highlight] = await db.update(highlights).set(updates).where(eq(highlights.id, id)).returning();
    return highlight || undefined;
  }

  async deleteHighlight(id: number): Promise<void> {
    await db.delete(highlights).where(eq(highlights.id, id));
  }

  // Sponsors
  async getSponsor(id: number): Promise<Sponsor | undefined> {
    const [sponsor] = await db.select().from(sponsors).where(eq(sponsors.id, id));
    return sponsor || undefined;
  }

  async getSponsors(filters?: { active?: boolean }): Promise<Sponsor[]> {
    let query = db.select().from(sponsors);
    
    if (filters?.active !== undefined) {
      query = query.where(eq(sponsors.active, filters.active)) as any;
    }
    
    return query.orderBy(sponsors.order, sponsors.name);
  }

  async createSponsor(sponsor: InsertSponsor): Promise<Sponsor> {
    const [result] = await db.insert(sponsors).values(sponsor).returning();
    return result;
  }

  async updateSponsor(id: number, updates: Partial<InsertSponsor>): Promise<Sponsor | undefined> {
    const [sponsor] = await db.update(sponsors).set(updates).where(eq(sponsors.id, id)).returning();
    return sponsor || undefined;
  }

  async deleteSponsor(id: number): Promise<void> {
    await db.delete(sponsors).where(eq(sponsors.id, id));
  }

  // Show Events
  async getShowEvent(id: number): Promise<ShowEvent | undefined> {
    const [event] = await db.select().from(showEvents).where(eq(showEvents.id, id));
    return event || undefined;
  }

  async getShowEvents(filters?: { status?: string; upcoming?: boolean; limit?: number }): Promise<ShowEvent[]> {
    let query = db.select().from(showEvents);
    
    const conditions = [];
    if (filters?.status) {
      conditions.push(eq(showEvents.status, filters.status));
    }
    if (filters?.upcoming) {
      conditions.push(gte(showEvents.startAt, new Date()));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }
    
    query = query.orderBy(showEvents.startAt) as any;
    
    if (filters?.limit) {
      query = query.limit(filters.limit) as any;
    }
    
    return query;
  }

  async createShowEvent(event: InsertShowEvent): Promise<ShowEvent> {
    const [result] = await db.insert(showEvents).values(event).returning();
    return result;
  }

  async updateShowEvent(id: number, updates: Partial<InsertShowEvent>): Promise<ShowEvent | undefined> {
    const [event] = await db.update(showEvents).set(updates).where(eq(showEvents.id, id)).returning();
    return event || undefined;
  }

  async deleteShowEvent(id: number): Promise<void> {
    await db.delete(showEvents).where(eq(showEvents.id, id));
  }

  async addEventGuest(eventId: number, personId: number): Promise<void> {
    await db.insert(eventGuests).values({ eventId, personId }).onConflictDoNothing();
  }

  async getEventGuests(eventId: number): Promise<Person[]> {
    const results = await db
      .select({ person: people })
      .from(eventGuests)
      .innerJoin(people, eq(eventGuests.personId, people.id))
      .where(eq(eventGuests.eventId, eventId));
    
    return results.map(r => r.person);
  }

  // Contact Submissions
  async createContactSubmission(submission: InsertContactSubmission): Promise<ContactSubmission> {
    const [result] = await db.insert(contactSubmissions).values(submission).returning();
    return result;
  }

  async getContactSubmissions(limit: number = 100): Promise<ContactSubmission[]> {
    return db.select().from(contactSubmissions).orderBy(desc(contactSubmissions.createdAt)).limit(limit);
  }

  // Settings
  async getSetting(key: string): Promise<Setting | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.key, key));
    return setting || undefined;
  }

  async setSetting(key: string, value: any): Promise<Setting> {
    const [setting] = await db
      .insert(settings)
      .values({ key, value })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value, updatedAt: new Date() },
      })
      .returning();
    return setting;
  }

  async getAllSettings(): Promise<Setting[]> {
    return db.select().from(settings);
  }

  // Forum Categories
  async getForumCategories(): Promise<ForumCategory[]> {
    return db.select().from(forumCategories).orderBy(forumCategories.order);
  }

  async getForumCategory(id: number): Promise<ForumCategory | undefined> {
    const [category] = await db.select().from(forumCategories).where(eq(forumCategories.id, id));
    return category || undefined;
  }

  async createForumCategory(category: InsertForumCategory): Promise<ForumCategory> {
    const [result] = await db.insert(forumCategories).values(category).returning();
    return result;
  }

  // Forum Threads
  async getForumThread(id: number): Promise<ForumThread | undefined> {
    const [thread] = await db.select().from(forumThreads).where(eq(forumThreads.id, id));
    return thread || undefined;
  }

  async getForumThreads(categoryId?: number, limit: number = 50): Promise<ForumThread[]> {
    let query = db.select().from(forumThreads);
    
    if (categoryId) {
      query = query.where(eq(forumThreads.categoryId, categoryId)) as any;
    }
    
    return query.orderBy(desc(forumThreads.isPinned), desc(forumThreads.updatedAt)).limit(limit);
  }

  async createForumThread(thread: InsertForumThread): Promise<ForumThread> {
    const [result] = await db.insert(forumThreads).values(thread).returning();
    return result;
  }

  async updateForumThread(id: number, updates: Partial<InsertForumThread>): Promise<ForumThread | undefined> {
    const [thread] = await db
      .update(forumThreads)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(forumThreads.id, id))
      .returning();
    return thread || undefined;
  }

  async deleteForumThread(id: number): Promise<void> {
    await db.delete(forumThreads).where(eq(forumThreads.id, id));
  }

  // Forum Posts
  async getForumPost(id: number): Promise<ForumPost | undefined> {
    const [post] = await db.select().from(forumPosts).where(eq(forumPosts.id, id));
    return post || undefined;
  }

  async getForumPosts(threadId: number): Promise<ForumPost[]> {
    return db.select().from(forumPosts).where(eq(forumPosts.threadId, threadId)).orderBy(forumPosts.createdAt);
  }

  async createForumPost(post: InsertForumPost): Promise<ForumPost> {
    const [result] = await db.insert(forumPosts).values(post).returning();
    return result;
  }

  async updateForumPost(id: number, updates: Partial<InsertForumPost>): Promise<ForumPost | undefined> {
    const [post] = await db
      .update(forumPosts)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(forumPosts.id, id))
      .returning();
    return post || undefined;
  }

  async deleteForumPost(id: number): Promise<void> {
    await db.delete(forumPosts).where(eq(forumPosts.id, id));
  }

  // Reactions
  async addReaction(reaction: InsertReaction): Promise<Reaction> {
    const [result] = await db.insert(reactions).values(reaction).returning();
    return result;
  }

  async removeReaction(postId: number, userId: number, type: string): Promise<void> {
    await db
      .delete(reactions)
      .where(and(eq(reactions.postId, postId), eq(reactions.userId, userId), eq(reactions.type, type)));
  }

  async getPostReactions(postId: number): Promise<Reaction[]> {
    return db.select().from(reactions).where(eq(reactions.postId, postId));
  }

  // Analytics
  async recordMetric(metric: InsertAnalyticsMetric): Promise<AnalyticsMetric> {
    const [result] = await db.insert(analyticsMetrics).values({
      ...metric,
      date: new Date(),
    }).returning();
    return result;
  }

  async getLatestAnalyticsSummary(filters?: { from?: string; to?: string }): Promise<any> {
    // Get latest metric for each (platform, metric, accountType) combination
    let query = db
      .selectDistinctOn([analyticsMetrics.platform, analyticsMetrics.metric, analyticsMetrics.accountType])
      .from(analyticsMetrics);
    
    // Apply date filters if provided
    if (filters?.from || filters?.to) {
      const conditions = [];
      if (filters.from) {
        conditions.push(gte(analyticsMetrics.date, new Date(filters.from)));
      }
      if (filters.to) {
        const toDate = new Date(filters.to);
        toDate.setHours(23, 59, 59, 999); // Include the entire day
        conditions.push(lte(analyticsMetrics.date, toDate));
      }
      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any;
      }
    }
    
    const latestMetrics = await query
      .orderBy(analyticsMetrics.platform, analyticsMetrics.metric, analyticsMetrics.accountType, desc(analyticsMetrics.date))
      .limit(500);
    
    // Aggregate by platform
    const platforms: any = {
      website: {},
      tiktok: {},
      instagram: {},
      youtube: {},
      discord: {},
      facebook: {},
    };
    
    let totalReach = 0;
    
    latestMetrics.forEach(m => {
      if (m.platform in platforms) {
        if (!platforms[m.platform][m.metric]) {
          platforms[m.platform][m.metric] = 0;
        }
        platforms[m.platform][m.metric] += m.value;
        
        // Calculate total reach (estimate by summing primary metrics)
        if ((m.platform === 'website' && m.metric === 'views') ||
            (m.platform === 'tiktok' && m.metric === 'views') ||
            (m.platform === 'instagram' && m.metric === 'reach') ||
            (m.platform === 'youtube' && m.metric === 'views') ||
            (m.platform === 'discord' && m.metric === 'members') ||
            (m.platform === 'facebook' && m.metric === 'reach')) {
          totalReach += m.value;
        }
      }
    });
    
    return { totalReach, platforms };
  }

  // Sponsorship Proposals
  async createSponsorshipProposal(proposal: InsertSponsorshipProposal): Promise<SponsorshipProposal> {
    const [result] = await db
      .insert(sponsorshipProposals)
      .values(proposal)
      .returning();
    return result;
  }

  async getSponsorshipProposals(filters?: { status?: string }): Promise<SponsorshipProposal[]> {
    let query = db.select().from(sponsorshipProposals);
    if (filters?.status) {
      query = query.where(eq(sponsorshipProposals.status, filters.status)) as any;
    }
    return query.orderBy(desc(sponsorshipProposals.createdAt));
  }

  async getSponsorshipProposalById(id: number): Promise<SponsorshipProposal | undefined> {
    const [result] = await db
      .select()
      .from(sponsorshipProposals)
      .where(eq(sponsorshipProposals.id, id));
    return result || undefined;
  }

  async updateSponsorshipProposal(id: number, updates: Partial<InsertSponsorshipProposal>): Promise<SponsorshipProposal | undefined> {
    const [result] = await db
      .update(sponsorshipProposals)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(sponsorshipProposals.id, id))
      .returning();
    return result || undefined;
  }

  async setProposalShareToken(id: number, token: string): Promise<SponsorshipProposal> {
    const [result] = await db
      .update(sponsorshipProposals)
      .set({ shareToken: token, shareTokenCreatedAt: new Date(), updatedAt: new Date() })
      .where(eq(sponsorshipProposals.id, id))
      .returning();
    return result;
  }

  async getProposalByShareToken(token: string): Promise<SponsorshipProposal | null> {
    const [result] = await db
      .select()
      .from(sponsorshipProposals)
      .where(eq(sponsorshipProposals.shareToken, token));
    return result || null;
  }
}

export const storage = new DatabaseStorage();
