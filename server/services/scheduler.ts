import { Post, SocialAccount } from "@shared/schema";
import { storage } from "../storage";
import { socialMediaService } from "./social-media";
import { grokService } from "./grok";

export interface ScheduleOptions {
  timezone?: string;
  optimalTiming?: boolean;
  rateLimiting?: boolean;
  retryOnFailure?: boolean;
}

export interface BulkScheduleOptions extends ScheduleOptions {
  spreadInterval?: number; // minutes between posts
  platforms?: string[];
  contentVariations?: boolean;
}

export class SchedulerService {
  private intervals: Map<string, NodeJS.Timeout> = new Map();

  constructor() {
    this.startScheduler();
  }

  // Main scheduler loop
  private startScheduler(): void {
    setInterval(async () => {
      await this.processScheduledPosts();
    }, 60000); // Check every minute
  }

  // Process posts scheduled for publication
  private async processScheduledPosts(): Promise<void> {
    try {
      const scheduledPosts = await storage.getScheduledPosts();
      
      for (const post of scheduledPosts) {
        await this.publishScheduledPost(post);
      }
    } catch (error) {
      console.error('Scheduler error:', error);
    }
  }

  // Publish a scheduled post
  private async publishScheduledPost(post: Post): Promise<void> {
    try {
      const user = await storage.getUser(post.userId);
      if (!user) return;

      const socialAccounts = await storage.getSocialAccounts(post.userId);
      const platforms = post.platforms as string[];
      
      const publishResults: Record<string, any> = {};
      
      for (const platform of platforms) {
        const account = socialAccounts.find(acc => acc.platform === platform && acc.isActive);
        if (!account) continue;

        try {
          // Rate limiting check
          if (await this.shouldRateLimit(account)) {
            console.log(`Rate limiting ${platform} for user ${post.userId}`);
            continue;
          }

          const result = await socialMediaService.publishPost(account, {
            content: post.content,
            mediaUrls: post.mediaUrls as string[],
          });

          publishResults[platform] = {
            success: true,
            postId: result.id,
            publishedAt: result.publishedAt,
          };

          // Store analytics
          await this.trackPostAnalytics(post, account, result);

        } catch (error) {
          console.error(`Failed to publish to ${platform}:`, error);
          publishResults[platform] = {
            success: false,
            error: error.message,
          };
        }
      }

      // Update post status
      const hasSuccess = Object.values(publishResults).some((result: any) => result.success);
      await storage.updatePost(post.id, {
        status: hasSuccess ? 'published' : 'failed',
        publishedAt: hasSuccess ? new Date() : undefined,
        postIds: publishResults,
      });

    } catch (error) {
      console.error('Post publication error:', error);
      await storage.updatePost(post.id, { status: 'failed' });
    }
  }

  // Schedule single post with optimal timing
  async schedulePost(
    userId: number,
    content: string,
    platforms: string[],
    scheduledAt: Date | null,
    options: ScheduleOptions = {}
  ): Promise<Post> {
    try {
      let finalScheduledAt = scheduledAt;

      // Use Grok for optimal timing prediction if requested
      if (options.optimalTiming && !scheduledAt) {
        finalScheduledAt = await this.findOptimalPostTime(userId, content, platforms);
      }

      const post = await storage.createPost({
        userId,
        content,
        platforms,
        scheduledAt: finalScheduledAt,
        status: finalScheduledAt ? 'scheduled' : 'draft',
      });

      return post;
    } catch (error) {
      console.error('Schedule post error:', error);
      throw new Error('Failed to schedule post');
    }
  }

  // Bulk scheduling with intelligent distribution
  async scheduleBulkPosts(
    userId: number,
    posts: Array<{
      content: string;
      mediaUrls?: string[];
      platforms: string[];
    }>,
    startDate: Date,
    options: BulkScheduleOptions = {}
  ): Promise<Post[]> {
    try {
      const scheduledPosts: Post[] = [];
      const interval = options.spreadInterval || 30; // Default 30 minutes between posts
      
      for (let i = 0; i < posts.length; i++) {
        const postData = posts[i];
        const scheduledAt = new Date(startDate.getTime() + (i * interval * 60000));

        // Optimize content for each platform if requested
        let finalContent = postData.content;
        if (options.contentVariations) {
          finalContent = await this.optimizeForPlatforms(postData.content, postData.platforms);
        }

        const post = await storage.createPost({
          userId,
          content: finalContent,
          mediaUrls: postData.mediaUrls || [],
          platforms: postData.platforms,
          scheduledAt,
          status: 'scheduled',
        });

        scheduledPosts.push(post);
      }

      return scheduledPosts;
    } catch (error) {
      console.error('Bulk scheduling error:', error);
      throw new Error('Failed to schedule bulk posts');
    }
  }

  // Find optimal posting time using Grok analysis
  private async findOptimalPostTime(userId: number, content: string, platforms: string[]): Promise<Date> {
    try {
      const predictions = await Promise.all(
        platforms.map(platform => 
          grokService.predictContentPerformance(content, platform)
        )
      );

      // Analyze optimal times and pick the best average
      const optimalTimes = predictions.map(p => p.optimalPostTime);
      
      // Simple implementation - in production, this would be more sophisticated
      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      tomorrow.setHours(10, 0, 0, 0); // Default to 10 AM next day
      
      return tomorrow;
    } catch (error) {
      console.error('Optimal timing error:', error);
      // Fallback to next day at 10 AM
      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      tomorrow.setHours(10, 0, 0, 0);
      return tomorrow;
    }
  }

  // Rate limiting check
  private async shouldRateLimit(account: SocialAccount): Promise<boolean> {
    // Simple rate limiting - in production, this would be more sophisticated
    const rateLimits: Record<string, { posts: number; period: number }> = {
      twitter: { posts: 100, period: 24 * 60 * 60 * 1000 }, // 100 posts per day
      linkedin: { posts: 20, period: 24 * 60 * 60 * 1000 }, // 20 posts per day
      facebook: { posts: 50, period: 24 * 60 * 60 * 1000 }, // 50 posts per day
      instagram: { posts: 25, period: 24 * 60 * 60 * 1000 }, // 25 posts per day
    };

    const limit = rateLimits[account.platform];
    if (!limit) return false;

    // Check recent posts count (simplified)
    const recentPosts = await this.getRecentPostsCount(account.userId, account.platform, limit.period);
    return recentPosts >= limit.posts;
  }

  private async getRecentPostsCount(userId: number, platform: string, period: number): Promise<number> {
    // Implementation to count recent posts
    const posts = await storage.getPosts(userId, 100);
    const cutoff = new Date(Date.now() - period);
    
    return posts.filter(post => 
      post.publishedAt && 
      post.publishedAt > cutoff &&
      (post.platforms as string[]).includes(platform)
    ).length;
  }

  // Track post analytics
  private async trackPostAnalytics(post: Post, account: SocialAccount, result: any): Promise<void> {
    try {
      await storage.createAnalytics({
        postId: post.id,
        userId: post.userId,
        platform: account.platform,
        metrics: {
          posted: true,
          postId: result.id,
          publishedAt: result.publishedAt,
        },
      });
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }

  // Optimize content for different platforms
  private async optimizeForPlatforms(content: string, platforms: string[]): Promise<string> {
    try {
      // Use AI to optimize content for multiple platforms
      // This is a simplified version - real implementation would be more sophisticated
      return content;
    } catch (error) {
      console.error('Content optimization error:', error);
      return content;
    }
  }

  // Cancel scheduled post
  async cancelScheduledPost(postId: number): Promise<void> {
    try {
      await storage.updatePost(postId, {
        status: 'draft',
        scheduledAt: null,
      });
    } catch (error) {
      console.error('Cancel schedule error:', error);
      throw new Error('Failed to cancel scheduled post');
    }
  }

  // Reschedule post
  async reschedulePost(postId: number, newScheduledAt: Date): Promise<Post> {
    try {
      return await storage.updatePost(postId, {
        scheduledAt: newScheduledAt,
        status: 'scheduled',
      });
    } catch (error) {
      console.error('Reschedule error:', error);
      throw new Error('Failed to reschedule post');
    }
  }

  // Get scheduling analytics
  async getSchedulingAnalytics(userId: number): Promise<{
    totalScheduled: number;
    totalPublished: number;
    successRate: number;
    platformBreakdown: Record<string, number>;
    optimalTimes: Record<string, string>;
  }> {
    try {
      const posts = await storage.getPosts(userId, 1000);
      
      const scheduled = posts.filter(p => p.status === 'scheduled').length;
      const published = posts.filter(p => p.status === 'published').length;
      const total = scheduled + published;
      
      const platformBreakdown: Record<string, number> = {};
      posts.forEach(post => {
        (post.platforms as string[]).forEach(platform => {
          platformBreakdown[platform] = (platformBreakdown[platform] || 0) + 1;
        });
      });

      return {
        totalScheduled: scheduled,
        totalPublished: published,
        successRate: total > 0 ? published / total : 0,
        platformBreakdown,
        optimalTimes: {}, // Would be calculated from historical data
      };
    } catch (error) {
      console.error('Scheduling analytics error:', error);
      throw new Error('Failed to get scheduling analytics');
    }
  }
}

export const schedulerService = new SchedulerService();
