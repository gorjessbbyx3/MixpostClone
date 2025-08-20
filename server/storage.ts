import {
  users, socialAccounts, posts, mediaFiles, aiGenerations,
  analytics, competitors, competitorAnalytics, trendingTopics,
  type User, type InsertUser, type SocialAccount, type InsertSocialAccount,
  type Post, type InsertPost, type MediaFile, type InsertMediaFile,
  type AiGeneration, type InsertAiGeneration, type Analytics, type InsertAnalytics,
  type Competitor, type InsertCompetitor, type TrendingTopic, type InsertTrendingTopic
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<InsertUser>): Promise<User>;

  // Social Accounts
  getSocialAccounts(userId: number): Promise<SocialAccount[]>;
  getSocialAccount(id: number): Promise<SocialAccount | undefined>;
  createSocialAccount(insertAccount: InsertSocialAccount): Promise<SocialAccount>;
  updateSocialAccount(id: number, updates: Partial<InsertSocialAccount>): Promise<SocialAccount>;
  deleteSocialAccount(id: number): Promise<void>;

  // Posts
  getPosts(userId: number, limit?: number, offset?: number): Promise<Post[]>;
  getPost(id: number): Promise<Post | undefined>;
  createPost(insertPost: InsertPost): Promise<Post>;
  updatePost(id: number, updates: Partial<InsertPost>): Promise<Post>;
  deletePost(id: number): Promise<void>;
  getScheduledPosts(): Promise<Post[]>;

  // Media Files
  getMediaFiles(userId: number): Promise<MediaFile[]>;
  getMediaFile(id: number): Promise<MediaFile | undefined>;
  createMediaFile(insertMedia: InsertMediaFile): Promise<MediaFile>;
  deleteMediaFile(id: number): Promise<void>;

  // AI Generations
  getAiGenerations(userId: number): Promise<AiGeneration[]>;
  createAiGeneration(insertGeneration: InsertAiGeneration): Promise<AiGeneration>;
  updateAiGeneration(id: number, updates: Partial<InsertAiGeneration>): Promise<AiGeneration>;

  // Analytics
  getAnalytics(userId: number, platform?: string, startDate?: Date, endDate?: Date): Promise<Analytics[]>;
  createAnalytics(insertAnalytics: InsertAnalytics): Promise<Analytics>;

  // Competitors
  getCompetitors(userId: number): Promise<Competitor[]>;
  getCompetitor(id: number): Promise<Competitor | undefined>;
  createCompetitor(insertCompetitor: InsertCompetitor): Promise<Competitor>;
  updateCompetitor(id: number, updates: Partial<InsertCompetitor>): Promise<Competitor>;
  deleteCompetitor(id: number): Promise<void>;

  // Trending Topics
  getTrendingTopics(platform?: string, limit?: number): Promise<TrendingTopic[]>;
  createTrendingTopic(insertTopic: InsertTrendingTopic): Promise<TrendingTopic>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  // Social Accounts
  async getSocialAccounts(userId: number): Promise<SocialAccount[]> {
    return await db.select().from(socialAccounts).where(eq(socialAccounts.userId, userId));
  }

  async getSocialAccount(id: number): Promise<SocialAccount | undefined> {
    const [account] = await db.select().from(socialAccounts).where(eq(socialAccounts.id, id));
    return account || undefined;
  }

  async createSocialAccount(insertAccount: InsertSocialAccount): Promise<SocialAccount> {
    const [account] = await db.insert(socialAccounts).values(insertAccount).returning();
    return account;
  }

  async updateSocialAccount(id: number, updates: Partial<InsertSocialAccount>): Promise<SocialAccount> {
    const [account] = await db.update(socialAccounts).set(updates).where(eq(socialAccounts.id, id)).returning();
    return account;
  }

  async deleteSocialAccount(id: number): Promise<void> {
    await db.delete(socialAccounts).where(eq(socialAccounts.id, id));
  }

  // Posts
  async getPosts(userId: number, limit = 50, offset = 0): Promise<Post[]> {
    return await db.select().from(posts)
      .where(eq(posts.userId, userId))
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getPost(id: number): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post || undefined;
  }

  async createPost(insertPost: InsertPost): Promise<Post> {
    const [post] = await db.insert(posts).values(insertPost).returning();
    return post;
  }

  async updatePost(id: number, updates: Partial<InsertPost>): Promise<Post> {
    const [post] = await db.update(posts).set(updates).where(eq(posts.id, id)).returning();
    return post;
  }

  async deletePost(id: number): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
  }

  async getScheduledPosts(): Promise<Post[]> {
    const now = new Date();
    return await db.select().from(posts)
      .where(and(
        eq(posts.status, 'scheduled'),
        lte(posts.scheduledAt, now)
      ));
  }

  // Media Files
  async getMediaFiles(userId: number): Promise<MediaFile[]> {
    return await db.select().from(mediaFiles)
      .where(eq(mediaFiles.userId, userId))
      .orderBy(desc(mediaFiles.createdAt));
  }

  async getMediaFile(id: number): Promise<MediaFile | undefined> {
    const [file] = await db.select().from(mediaFiles).where(eq(mediaFiles.id, id));
    return file || undefined;
  }

  async createMediaFile(insertMedia: InsertMediaFile): Promise<MediaFile> {
    const [file] = await db.insert(mediaFiles).values(insertMedia).returning();
    return file;
  }

  async deleteMediaFile(id: number): Promise<void> {
    await db.delete(mediaFiles).where(eq(mediaFiles.id, id));
  }

  // AI Generations
  async getAiGenerations(userId: number): Promise<AiGeneration[]> {
    return await db.select().from(aiGenerations)
      .where(eq(aiGenerations.userId, userId))
      .orderBy(desc(aiGenerations.createdAt));
  }

  async createAiGeneration(insertGeneration: InsertAiGeneration): Promise<AiGeneration> {
    const [generation] = await db.insert(aiGenerations).values(insertGeneration).returning();
    return generation;
  }

  async updateAiGeneration(id: number, updates: Partial<InsertAiGeneration>): Promise<AiGeneration> {
    const [generation] = await db.update(aiGenerations).set(updates).where(eq(aiGenerations.id, id)).returning();
    return generation;
  }

  // Analytics
  async getAnalytics(userId: number, platform?: string, startDate?: Date, endDate?: Date): Promise<Analytics[]> {
    let query = db.select().from(analytics).where(eq(analytics.userId, userId));
    
    if (platform) {
      query = query.where(eq(analytics.platform, platform));
    }
    
    if (startDate) {
      query = query.where(gte(analytics.date, startDate));
    }
    
    if (endDate) {
      query = query.where(lte(analytics.date, endDate));
    }
    
    return await query.orderBy(desc(analytics.date));
  }

  async createAnalytics(insertAnalytics: InsertAnalytics): Promise<Analytics> {
    const [analytic] = await db.insert(analytics).values(insertAnalytics).returning();
    return analytic;
  }

  // Competitors
  async getCompetitors(userId: number): Promise<Competitor[]> {
    return await db.select().from(competitors)
      .where(eq(competitors.userId, userId))
      .orderBy(desc(competitors.createdAt));
  }

  async getCompetitor(id: number): Promise<Competitor | undefined> {
    const [competitor] = await db.select().from(competitors).where(eq(competitors.id, id));
    return competitor || undefined;
  }

  async createCompetitor(insertCompetitor: InsertCompetitor): Promise<Competitor> {
    const [competitor] = await db.insert(competitors).values(insertCompetitor).returning();
    return competitor;
  }

  async updateCompetitor(id: number, updates: Partial<InsertCompetitor>): Promise<Competitor> {
    const [competitor] = await db.update(competitors).set(updates).where(eq(competitors.id, id)).returning();
    return competitor;
  }

  async deleteCompetitor(id: number): Promise<void> {
    await db.delete(competitors).where(eq(competitors.id, id));
  }

  // Trending Topics
  async getTrendingTopics(platform?: string, limit = 100): Promise<TrendingTopic[]> {
    let query = db.select().from(trendingTopics);
    
    if (platform) {
      query = query.where(eq(trendingTopics.platform, platform));
    }
    
    return await query.orderBy(desc(trendingTopics.date)).limit(limit);
  }

  async createTrendingTopic(insertTopic: InsertTrendingTopic): Promise<TrendingTopic> {
    const [topic] = await db.insert(trendingTopics).values(insertTopic).returning();
    return topic;
  }
}

export const storage = new DatabaseStorage();
