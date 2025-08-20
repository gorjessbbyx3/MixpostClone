import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Users, 
  Eye,
  Heart,
  MessageCircle,
  Share,
  Target,
  Zap
} from "lucide-react";

interface AnalyticsData {
  overview: {
    totalPosts: number;
    totalEngagement: number;
    avgEngagementRate: number;
    topPlatform: string;
    growthRate: number;
  };
  platformBreakdown: Record<string, {
    impressions: number;
    reach: number;
    likes: number;
    shares: number;
    comments: number;
    clicks: number;
    engagement: number;
    engagementRate: number;
  }>;
  topPosts?: Array<{
    post: any;
    metrics: any;
    platform: string;
  }>;
  audienceInsights?: {
    demographics: Record<string, number>;
    bestPostTimes: Record<string, string>;
    engagementTrends: Array<{ date: string; engagement: number }>;
  };
}

interface DashboardStatsProps {
  analytics?: AnalyticsData;
  isLoading?: boolean;
}

export default function DashboardStats({ analytics, isLoading }: DashboardStatsProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="space-y-3">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-8 bg-muted rounded w-1/2"></div>
                <div className="h-3 bg-muted rounded w-full"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!analytics) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No analytics data available</p>
          <p className="text-sm text-muted-foreground mt-2">
            Connect your social media accounts and publish some posts to see analytics
          </p>
        </CardContent>
      </Card>
    );
  }

  const { overview, platformBreakdown } = analytics;

  // Calculate total metrics across all platforms
  const totalMetrics = Object.values(platformBreakdown).reduce(
    (acc, platform) => ({
      impressions: acc.impressions + (platform.impressions || 0),
      reach: acc.reach + (platform.reach || 0),
      likes: acc.likes + (platform.likes || 0),
      shares: acc.shares + (platform.shares || 0),
      comments: acc.comments + (platform.comments || 0),
      clicks: acc.clicks + (platform.clicks || 0),
      engagement: acc.engagement + (platform.engagement || 0),
    }),
    { impressions: 0, reach: 0, likes: 0, shares: 0, comments: 0, clicks: 0, engagement: 0 }
  );

  const platformColors = {
    twitter: 'bg-blue-500',
    linkedin: 'bg-blue-600',
    facebook: 'bg-blue-700',
    instagram: 'bg-pink-500',
    discord: 'bg-indigo-600',
    bluesky: 'bg-sky-500',
  };

  const getMetricIcon = (type: string) => {
    switch (type) {
      case 'impressions':
      case 'reach':
        return <Eye className="h-4 w-4" />;
      case 'likes':
        return <Heart className="h-4 w-4" />;
      case 'shares':
        return <Share className="h-4 w-4" />;
      case 'comments':
        return <MessageCircle className="h-4 w-4" />;
      case 'engagement':
        return <Target className="h-4 w-4" />;
      default:
        return <BarChart3 className="h-4 w-4" />;
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const getGrowthIcon = (growth: number) => {
    if (growth > 0) {
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    } else if (growth < 0) {
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    }
    return <BarChart3 className="h-4 w-4 text-gray-500" />;
  };

  const getGrowthColor = (growth: number) => {
    if (growth > 0) return 'text-green-600';
    if (growth < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Total Posts</p>
                <p className="text-2xl font-bold text-foreground">{overview.totalPosts}</p>
              </div>
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div className="flex items-center space-x-2 mt-4">
              {getGrowthIcon(overview.growthRate)}
              <span className={`text-sm ${getGrowthColor(overview.growthRate)}`}>
                {overview.growthRate > 0 ? '+' : ''}{overview.growthRate.toFixed(1)}%
              </span>
              <span className="text-sm text-muted-foreground">vs last period</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Total Engagement</p>
                <p className="text-2xl font-bold text-foreground">{formatNumber(overview.totalEngagement)}</p>
              </div>
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                <Target className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
            <div className="flex items-center space-x-2 mt-4">
              <Badge variant="outline" className="text-xs">
                {formatNumber(totalMetrics.engagement)} total interactions
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Avg Engagement Rate</p>
                <p className="text-2xl font-bold text-foreground">{overview.avgEngagementRate.toFixed(1)}%</p>
              </div>
              <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
            <div className="mt-4">
              <Progress 
                value={Math.min(overview.avgEngagementRate, 10) * 10} 
                className="h-2"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Industry average: 1-3%
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Top Platform</p>
                <p className="text-2xl font-bold text-foreground capitalize">{overview.topPlatform}</p>
              </div>
              <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <Users className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
            <div className="flex items-center space-x-2 mt-4">
              <div className={`w-3 h-3 rounded ${platformColors[overview.topPlatform as keyof typeof platformColors] || 'bg-gray-500'}`}></div>
              <span className="text-sm text-muted-foreground">Best performing platform</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  {getMetricIcon('impressions')}
                  <p className="text-sm font-medium text-muted-foreground">Impressions</p>
                </div>
                <p className="text-2xl font-bold text-foreground">{formatNumber(totalMetrics.impressions)}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Total times content was displayed</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  {getMetricIcon('reach')}
                  <p className="text-sm font-medium text-muted-foreground">Reach</p>
                </div>
                <p className="text-2xl font-bold text-foreground">{formatNumber(totalMetrics.reach)}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Unique accounts reached</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  {getMetricIcon('likes')}
                  <p className="text-sm font-medium text-muted-foreground">Likes</p>
                </div>
                <p className="text-2xl font-bold text-foreground">{formatNumber(totalMetrics.likes)}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Total likes received</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  {getMetricIcon('shares')}
                  <p className="text-sm font-medium text-muted-foreground">Shares</p>
                </div>
                <p className="text-2xl font-bold text-foreground">{formatNumber(totalMetrics.shares)}</p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Content shared by users</p>
          </CardContent>
        </Card>
      </div>

      {/* Platform Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Platform Performance</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(platformBreakdown).length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No platform data available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(platformBreakdown).map(([platform, metrics]) => (
                <div key={platform} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-4 h-4 rounded ${platformColors[platform as keyof typeof platformColors] || 'bg-gray-500'}`}></div>
                      <h4 className="font-medium capitalize">{platform}</h4>
                    </div>
                    <Badge variant="outline">
                      {metrics.engagementRate.toFixed(1)}% rate
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="space-y-1">
                      <p className="text-muted-foreground">Impressions</p>
                      <p className="font-semibold">{formatNumber(metrics.impressions)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-muted-foreground">Engagement</p>
                      <p className="font-semibold">{formatNumber(metrics.engagement)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-muted-foreground">Likes</p>
                      <p className="font-semibold">{formatNumber(metrics.likes)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-muted-foreground">Shares</p>
                      <p className="font-semibold">{formatNumber(metrics.shares)}</p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Engagement Rate</span>
                      <span>{metrics.engagementRate.toFixed(1)}%</span>
                    </div>
                    <Progress value={Math.min(metrics.engagementRate, 10) * 10} className="h-2" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* AI Analytics Enhancement */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-3 text-sm">
            <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400">
              <Zap className="h-4 w-4" />
              <span className="font-medium">AI-Enhanced Analytics</span>
            </div>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Real-time insights</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Predictive analysis</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Unlimited data processing</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
