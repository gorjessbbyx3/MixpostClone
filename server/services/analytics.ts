import { Analytics, Post, SocialAccount } from "@shared/schema";
import { storage } from "../storage";
import { socialMediaService } from "./social-media";
import { grokService } from "./grok";

export interface AnalyticsMetrics {
  impressions: number;
  reach: number;
  likes: number;
  shares: number;
  comments: number;
  clicks: number;
  engagement: number;
  engagementRate: number;
  saves?: number;
  videoViews?: number;
  profileVisits?: number;
}

export interface CompetitorMetrics {
  followerGrowth: number;
  engagementRate: number;
  postFrequency: number;
  topContent: Array<{
    content: string;
    engagement: number;
    date: Date;
  }>;
  hashtags: string[];
  mentionVolume: number;
}

export interface TrendingInsight {
  topic: string;
  volume: number;
  sentiment: number;
  growthRate: number;
  platforms: string[];
  relatedHashtags: string[];
}

export class AnalyticsService {
  // Fetch real-time analytics from all platforms
  async syncPlatformAnalytics(userId: number): Promise<void> {
    try {
      const socialAccounts = await storage.getSocialAccounts(userId);
      const posts = await storage.getPosts(userId, 100);

      for (const account of socialAccounts) {
        if (!account.isActive) continue;

        // Sync analytics for each post
        for (const post of posts) {
          if (!(post.platforms as string[]).includes(account.platform)) continue;
          
          const postIds = post.postIds as Record<string, any>;
          const platformPostId = postIds[account.platform]?.postId;
          
          if (platformPostId) {
            const metrics = await socialMediaService.getPlatformAnalytics(account, platformPostId);
            
            if (metrics) {
              await storage.createAnalytics({
                postId: post.id,
                userId,
                platform: account.platform,
                metrics: this.normalizeMetrics(metrics, account.platform),
              });
            }
          }
        }
      }
    } catch (error) {
      console.error('Analytics sync error:', error);
      throw new Error('Failed to sync platform analytics');
    }
  }

  // Get comprehensive analytics dashboard
  async getDashboardAnalytics(
    userId: number,
    timeframe: '7d' | '30d' | '90d' | '1y' = '30d'
  ): Promise<{
    overview: {
      totalPosts: number;
      totalEngagement: number;
      avgEngagementRate: number;
      topPlatform: string;
      growthRate: number;
    };
    platformBreakdown: Record<string, AnalyticsMetrics>;
    topPosts: Array<{
      post: Post;
      metrics: AnalyticsMetrics;
      platform: string;
    }>;
    audienceInsights: {
      demographics: Record<string, number>;
      bestPostTimes: Record<string, string>;
      engagementTrends: Array<{ date: string; engagement: number }>;
    };
    competitorComparison: Array<{
      competitor: string;
      platform: string;
      metrics: CompetitorMetrics;
    }>;
  }> {
    try {
      const endDate = new Date();
      const startDate = this.getStartDate(timeframe);
      
      const analytics = await storage.getAnalytics(userId, undefined, startDate, endDate);
      const posts = await storage.getPosts(userId, 500);
      
      // Calculate overview metrics
      const overview = await this.calculateOverviewMetrics(analytics, posts, timeframe);
      
      // Platform breakdown
      const platformBreakdown = this.calculatePlatformBreakdown(analytics);
      
      // Top performing posts
      const topPosts = await this.getTopPerformingPosts(posts, analytics);
      
      // Audience insights using Grok
      const audienceInsights = await this.getAudienceInsights(userId, analytics);
      
      // Competitor comparison
      const competitorComparison = await this.getCompetitorComparison(userId);

      return {
        overview,
        platformBreakdown,
        topPosts,
        audienceInsights,
        competitorComparison,
      };
    } catch (error) {
      console.error('Dashboard analytics error:', error);
      throw new Error('Failed to get dashboard analytics');
    }
  }

  // Real-time engagement tracking
  async getRealtimeEngagement(userId: number): Promise<{
    currentEngagement: number;
    engagementVelocity: number;
    trendingPosts: Array<{
      postId: number;
      platform: string;
      engagement: number;
      growth: number;
    }>;
    alerts: Array<{
      type: 'viral' | 'negative' | 'opportunity';
      message: string;
      postId?: number;
    }>;
  }> {
    try {
      // Get recent analytics
      const recentAnalytics = await storage.getAnalytics(
        userId, 
        undefined, 
        new Date(Date.now() - 2 * 60 * 60 * 1000) // Last 2 hours
      );

      const currentEngagement = recentAnalytics.reduce((sum, a) => {
        const metrics = a.metrics as AnalyticsMetrics;
        return sum + (metrics.engagement || 0);
      }, 0);

      // Calculate engagement velocity (change rate)
      const engagementVelocity = await this.calculateEngagementVelocity(userId);
      
      // Find trending posts
      const trendingPosts = await this.identifyTrendingPosts(recentAnalytics);
      
      // Generate alerts using Grok
      const alerts = await this.generateEngagementAlerts(userId, recentAnalytics);

      return {
        currentEngagement,
        engagementVelocity,
        trendingPosts,
        alerts,
      };
    } catch (error) {
      console.error('Realtime engagement error:', error);
      throw new Error('Failed to get realtime engagement');
    }
  }

  // Competitor analysis with Grok insights
  async analyzeCompetitors(userId: number, competitorIds: number[]): Promise<{
    insights: Array<{
      competitor: string;
      platform: string;
      analysis: {
        strengths: string[];
        weaknesses: string[];
        opportunities: string[];
        threats: string[];
      };
      recommendations: string[];
    }>;
    marketPosition: {
      ranking: number;
      scorecard: Record<string, number>;
      gapAnalysis: string[];
    };
  }> {
    try {
      const competitors = await Promise.all(
        competitorIds.map(id => storage.getCompetitor(id))
      );

      const insights = [];
      
      for (const competitor of competitors) {
        if (!competitor) continue;

        const platforms = competitor.platforms as string[];
        
        for (const platform of platforms) {
          // Use Grok for deep competitor analysis
          const analysis = await grokService.analyzeCompetitors(
            [competitor.name], 
            platform
          );

          if (analysis.length > 0) {
            insights.push({
              competitor: competitor.name,
              platform,
              analysis: {
                strengths: analysis[0].strengths,
                weaknesses: analysis[0].weaknesses,
                opportunities: [], // Would be derived from Grok analysis
                threats: [], // Would be derived from Grok analysis
              },
              recommendations: analysis[0].contentStrategy,
            });
          }
        }
      }

      // Calculate market position
      const marketPosition = await this.calculateMarketPosition(userId, insights);

      return {
        insights,
        marketPosition,
      };
    } catch (error) {
      console.error('Competitor analysis error:', error);
      throw new Error('Failed to analyze competitors');
    }
  }

  // Trending topics analysis with Grok
  async getTrendingInsights(platforms?: string[]): Promise<TrendingInsight[]> {
    try {
      const insights: TrendingInsight[] = [];
      const targetPlatforms = platforms || ['twitter', 'linkedin', 'facebook', 'instagram'];

      for (const platform of targetPlatforms) {
        const trends = await grokService.analyzeTrends(platform);
        
        for (const trend of trends) {
          insights.push({
            topic: trend.trend,
            volume: trend.volume,
            sentiment: trend.sentiment === 'positive' ? 1 : trend.sentiment === 'negative' ? -1 : 0,
            growthRate: trend.growth,
            platforms: [platform],
            relatedHashtags: trend.relatedTopics.filter(topic => topic.startsWith('#')),
          });
        }
      }

      // Merge and sort insights
      return insights.sort((a, b) => b.volume - a.volume).slice(0, 20);
    } catch (error) {
      console.error('Trending insights error:', error);
      throw new Error('Failed to get trending insights');
    }
  }

  // Export analytics data
  async exportAnalytics(
    userId: number,
    format: 'csv' | 'json' | 'pdf',
    timeframe: '7d' | '30d' | '90d' | '1y' = '30d'
  ): Promise<{
    data: any;
    filename: string;
    mimeType: string;
  }> {
    try {
      const startDate = this.getStartDate(timeframe);
      const endDate = new Date();
      
      const analytics = await storage.getAnalytics(userId, undefined, startDate, endDate);
      const posts = await storage.getPosts(userId, 1000);
      
      const exportData = {
        summary: await this.calculateOverviewMetrics(analytics, posts, timeframe),
        platformData: this.calculatePlatformBreakdown(analytics),
        postPerformance: await this.getTopPerformingPosts(posts, analytics),
        timeseriesData: this.getTimeseriesData(analytics),
        generatedAt: new Date().toISOString(),
      };

      const filename = `analytics_export_${timeframe}_${Date.now()}`;
      
      switch (format) {
        case 'csv':
          return {
            data: this.convertToCSV(exportData),
            filename: `${filename}.csv`,
            mimeType: 'text/csv',
          };
        case 'json':
          return {
            data: JSON.stringify(exportData, null, 2),
            filename: `${filename}.json`,
            mimeType: 'application/json',
          };
        case 'pdf':
          return {
            data: await this.generatePDFReport(exportData),
            filename: `${filename}.pdf`,
            mimeType: 'application/pdf',
          };
        default:
          throw new Error('Unsupported export format');
      }
    } catch (error) {
      console.error('Export analytics error:', error);
      throw new Error('Failed to export analytics');
    }
  }

  // Private helper methods
  private normalizeMetrics(metrics: any, platform: string): AnalyticsMetrics {
    // Normalize different platform metrics to standard format
    const normalized: AnalyticsMetrics = {
      impressions: 0,
      reach: 0,
      likes: 0,
      shares: 0,
      comments: 0,
      clicks: 0,
      engagement: 0,
      engagementRate: 0,
    };

    switch (platform) {
      case 'twitter':
        normalized.impressions = metrics.public_metrics?.impression_count || 0;
        normalized.likes = metrics.public_metrics?.like_count || 0;
        normalized.shares = metrics.public_metrics?.retweet_count || 0;
        normalized.comments = metrics.public_metrics?.reply_count || 0;
        break;
      case 'linkedin':
        normalized.impressions = metrics.impressions || 0;
        normalized.likes = metrics.reactions?.likeCount || 0;
        normalized.shares = metrics.shares || 0;
        normalized.comments = metrics.comments || 0;
        break;
      case 'facebook':
        normalized.impressions = metrics.insights?.impression || 0;
        normalized.reach = metrics.insights?.reach || 0;
        normalized.likes = metrics.likes?.summary?.total_count || 0;
        normalized.shares = metrics.shares?.count || 0;
        normalized.comments = metrics.comments?.summary?.total_count || 0;
        break;
      case 'instagram':
        normalized.impressions = metrics.insights?.impressions || 0;
        normalized.reach = metrics.insights?.reach || 0;
        normalized.likes = metrics.like_count || 0;
        normalized.comments = metrics.comments_count || 0;
        normalized.saves = metrics.insights?.saves || 0;
        break;
    }

    // Calculate engagement and engagement rate
    normalized.engagement = normalized.likes + normalized.shares + normalized.comments;
    normalized.engagementRate = normalized.impressions > 0 
      ? (normalized.engagement / normalized.impressions) * 100 
      : 0;

    return normalized;
  }

  private getStartDate(timeframe: string): Date {
    const now = new Date();
    switch (timeframe) {
      case '7d':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case '30d':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      case '90d':
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      case '1y':
        return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
      default:
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }
  }

  private async calculateOverviewMetrics(analytics: Analytics[], posts: Post[], timeframe: string) {
    const totalPosts = posts.filter(p => p.status === 'published').length;
    const totalEngagement = analytics.reduce((sum, a) => {
      const metrics = a.metrics as AnalyticsMetrics;
      return sum + (metrics.engagement || 0);
    }, 0);
    
    const avgEngagementRate = analytics.length > 0 
      ? analytics.reduce((sum, a) => {
          const metrics = a.metrics as AnalyticsMetrics;
          return sum + (metrics.engagementRate || 0);
        }, 0) / analytics.length
      : 0;

    // Calculate top platform
    const platformCounts: Record<string, number> = {};
    analytics.forEach(a => {
      platformCounts[a.platform] = (platformCounts[a.platform] || 0) + 1;
    });
    const topPlatform = Object.keys(platformCounts).reduce((a, b) => 
      platformCounts[a] > platformCounts[b] ? a : b, 'none'
    );

    return {
      totalPosts,
      totalEngagement,
      avgEngagementRate,
      topPlatform,
      growthRate: 0, // Would calculate from historical data
    };
  }

  private calculatePlatformBreakdown(analytics: Analytics[]): Record<string, AnalyticsMetrics> {
    const breakdown: Record<string, AnalyticsMetrics> = {};
    
    analytics.forEach(analytic => {
      const platform = analytic.platform;
      const metrics = analytic.metrics as AnalyticsMetrics;
      
      if (!breakdown[platform]) {
        breakdown[platform] = {
          impressions: 0,
          reach: 0,
          likes: 0,
          shares: 0,
          comments: 0,
          clicks: 0,
          engagement: 0,
          engagementRate: 0,
        };
      }
      
      Object.keys(metrics).forEach(key => {
        if (typeof metrics[key as keyof AnalyticsMetrics] === 'number') {
          (breakdown[platform] as any)[key] += metrics[key as keyof AnalyticsMetrics] || 0;
        }
      });
    });
    
    return breakdown;
  }

  private async getTopPerformingPosts(posts: Post[], analytics: Analytics[]) {
    // Implementation for top performing posts
    return [];
  }

  private async getAudienceInsights(userId: number, analytics: Analytics[]) {
    // Implementation for audience insights
    return {
      demographics: {},
      bestPostTimes: {},
      engagementTrends: [],
    };
  }

  private async getCompetitorComparison(userId: number) {
    // Implementation for competitor comparison
    return [];
  }

  private async calculateEngagementVelocity(userId: number): Promise<number> {
    // Implementation for engagement velocity calculation
    return 0;
  }

  private async identifyTrendingPosts(analytics: Analytics[]) {
    // Implementation for trending posts identification
    return [];
  }

  private async generateEngagementAlerts(userId: number, analytics: Analytics[]) {
    // Implementation for engagement alerts
    return [];
  }

  private async calculateMarketPosition(userId: number, insights: any[]) {
    // Implementation for market position calculation
    return {
      ranking: 0,
      scorecard: {},
      gapAnalysis: [],
    };
  }

  private getTimeseriesData(analytics: Analytics[]) {
    // Implementation for timeseries data
    return [];
  }

  private convertToCSV(data: any): string {
    // Implementation for CSV conversion
    return '';
  }

  private async generatePDFReport(data: any): Promise<Buffer> {
    // Implementation for PDF generation
    return Buffer.from('');
  }
}

export const analyticsService = new AnalyticsService();
