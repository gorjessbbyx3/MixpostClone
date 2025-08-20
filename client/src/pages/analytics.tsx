import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DashboardStats from "@/components/analytics/dashboard-stats";
import { 
  BarChart3, 
  TrendingUp, 
  Download, 
  RefreshCw,
  Eye,
  Heart,
  MessageCircle,
  Share,
  Users,
  Zap
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function Analytics() {
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const { toast } = useToast();

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/analytics/dashboard', timeframe],
    queryFn: () => api.get(`/api/analytics/dashboard?timeframe=${timeframe}`).then(res => res.data),
  });

  const { data: realtimeData } = useQuery({
    queryKey: ['/api/analytics/realtime'],
    refetchInterval: 30000,
  });

  const { data: trendingData } = useQuery({
    queryKey: ['/api/analytics/trending'],
  });

  const { data: competitorData } = useQuery({
    queryKey: ['/api/competitors'],
  });

  const handleSyncAnalytics = async () => {
    try {
      await api.post('/api/analytics/sync');
      toast({
        title: "Success",
        description: "Analytics synced successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to sync analytics",
        variant: "destructive",
      });
    }
  };

  const handleExportData = async (format: 'csv' | 'json' | 'pdf') => {
    try {
      const response = await api.post('/api/analytics/export', {
        format,
        timeframe,
      });
      
      // Handle file download
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics_${timeframe}_${Date.now()}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast({
        title: "Success",
        description: "Analytics exported successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export analytics",
        variant: "destructive",
      });
    }
  };

  const timeframeOptions = [
    { value: '7d', label: 'Last 7 days' },
    { value: '30d', label: 'Last 30 days' },
    { value: '90d', label: 'Last 3 months' },
    { value: '1y', label: 'Last year' },
  ];

  const getEngagementIcon = (type: string) => {
    switch (type) {
      case 'likes': return <Heart className="h-4 w-4" />;
      case 'shares': return <Share className="h-4 w-4" />;
      case 'comments': return <MessageCircle className="h-4 w-4" />;
      case 'impressions': return <Eye className="h-4 w-4" />;
      default: return <BarChart3 className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">
            Track performance and gain insights with AI-powered analytics
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* AI Analytics Badge */}
          <div className="flex items-center space-x-2 px-3 py-1 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-full border border-green-200 dark:border-green-800">
            <Zap className="h-4 w-4 text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium text-green-700 dark:text-green-300">
              AI-Enhanced Analytics
            </span>
          </div>
          
          <Button onClick={handleSyncAnalytics} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-1" />
            Sync
          </Button>
        </div>
      </div>

      {/* Timeframe Selector */}
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium text-foreground">Time Period:</span>
        {timeframeOptions.map((option) => (
          <Button
            key={option.value}
            variant={timeframe === option.value ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeframe(option.value as any)}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {/* Main Analytics Dashboard */}
      <DashboardStats 
        analytics={analytics?.analytics} 
        isLoading={analyticsLoading}
      />

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="platforms">Platforms</TabsTrigger>
          <TabsTrigger value="trending">Trending</TabsTrigger>
          <TabsTrigger value="competitors">Competitors</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Real-time Engagement */}
          {realtimeData?.engagement && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <TrendingUp className="h-5 w-5" />
                  <span>Real-time Engagement</span>
                  <Badge variant="outline" className="ml-2">Live</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-primary">
                      {realtimeData.engagement.currentEngagement}
                    </p>
                    <p className="text-sm text-muted-foreground">Current Engagement</p>
                  </div>
                  <div className="text-center">
                    <p className={`text-3xl font-bold ${
                      realtimeData.engagement.engagementVelocity >= 0 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      {realtimeData.engagement.engagementVelocity > 0 ? '+' : ''}
                      {realtimeData.engagement.engagementVelocity}%
                    </p>
                    <p className="text-sm text-muted-foreground">Velocity (Last Hour)</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-orange-600">
                      {realtimeData.engagement.trendingPosts?.length || 0}
                    </p>
                    <p className="text-sm text-muted-foreground">Trending Posts</p>
                  </div>
                </div>

                {/* Alerts */}
                {realtimeData.engagement.alerts && realtimeData.engagement.alerts.length > 0 && (
                  <div className="mt-6 space-y-3">
                    <h4 className="font-semibold text-foreground">Live Alerts</h4>
                    {realtimeData.engagement.alerts.map((alert, index) => (
                      <div key={index} className={`p-3 rounded-lg border-l-4 ${
                        alert.type === 'viral' ? 'border-green-500 bg-green-50 dark:bg-green-950' :
                        alert.type === 'negative' ? 'border-red-500 bg-red-50 dark:bg-red-950' :
                        'border-yellow-500 bg-yellow-50 dark:bg-yellow-950'
                      }`}>
                        <p className="text-sm font-medium">{alert.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Top Performing Posts */}
          {analytics?.analytics?.topPosts && analytics.analytics.topPosts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Posts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.analytics.topPosts.slice(0, 5).map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-foreground line-clamp-2">
                          {item.post.content}
                        </p>
                        <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                          <Badge variant="outline">{item.platform}</Badge>
                          <span className="flex items-center space-x-1">
                            {getEngagementIcon('likes')}
                            <span>{item.metrics.likes}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            {getEngagementIcon('shares')}
                            <span>{item.metrics.shares}</span>
                          </span>
                          <span className="flex items-center space-x-1">
                            {getEngagementIcon('comments')}
                            <span>{item.metrics.comments}</span>
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">
                          {item.metrics.engagement}
                        </p>
                        <p className="text-xs text-muted-foreground">engagements</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Export Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Download className="h-5 w-5" />
                <span>Export Analytics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex space-x-2">
                <Button onClick={() => handleExportData('csv')} variant="outline">
                  Export CSV
                </Button>
                <Button onClick={() => handleExportData('json')} variant="outline">
                  Export JSON
                </Button>
                <Button onClick={() => handleExportData('pdf')} variant="outline">
                  Export PDF Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="platforms" className="space-y-6">
          {analytics?.analytics?.platformBreakdown ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(analytics.analytics.platformBreakdown).map(([platform, metrics]) => (
                <Card key={platform}>
                  <CardHeader>
                    <CardTitle className="capitalize">{platform}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Impressions</p>
                        <p className="font-semibold">{(metrics as any).impressions?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Engagement</p>
                        <p className="font-semibold">{(metrics as any).engagement?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Likes</p>
                        <p className="font-semibold">{(metrics as any).likes?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Shares</p>
                        <p className="font-semibold">{(metrics as any).shares?.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="pt-4 border-t">
                      <p className="text-sm text-muted-foreground">Engagement Rate</p>
                      <p className="text-lg font-bold text-primary">
                        {((metrics as any).engagementRate || 0).toFixed(2)}%
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No platform data available</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="trending" className="space-y-6">
          {trendingData?.insights ? (
            <div className="space-y-4">
              {trendingData.insights.map((trend, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <h3 className="font-semibold text-foreground">{trend.topic}</h3>
                        <div className="flex items-center space-x-4">
                          <div className="flex space-x-1">
                            {trend.platforms.map(platform => (
                              <Badge key={platform} variant="outline">{platform}</Badge>
                            ))}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {trend.volume} mentions
                          </span>
                          <div className={`px-2 py-1 rounded-full text-xs ${
                            trend.sentiment > 0 ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                            trend.sentiment < 0 ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' :
                            'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300'
                          }`}>
                            {trend.sentiment > 0 ? 'Positive' : trend.sentiment < 0 ? 'Negative' : 'Neutral'}
                          </div>
                        </div>
                        {trend.relatedHashtags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {trend.relatedHashtags.slice(0, 5).map(hashtag => (
                              <Badge key={hashtag} variant="secondary" className="text-xs">
                                {hashtag}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">
                          {trend.growthRate > 0 ? '+' : ''}{trend.growthRate}%
                        </p>
                        <p className="text-xs text-muted-foreground">growth</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Loading trending topics...</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="competitors" className="space-y-6">
          {analytics?.analytics?.competitorComparison && analytics.analytics.competitorComparison.length > 0 ? (
            <div className="space-y-4">
              {analytics.analytics.competitorComparison.map((comp, index) => (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <h3 className="font-semibold text-foreground">{comp.competitor}</h3>
                        <Badge variant="outline">{comp.platform}</Badge>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mt-4">
                          <div>
                            <p className="text-muted-foreground">Follower Growth</p>
                            <p className="font-semibold">{comp.metrics.followerGrowth}%</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Engagement Rate</p>
                            <p className="font-semibold">{comp.metrics.engagementRate}%</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Post Frequency</p>
                            <p className="font-semibold">{comp.metrics.postFrequency}/day</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Mention Volume</p>
                            <p className="font-semibold">{comp.metrics.mentionVolume}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No competitor data available</p>
                <Button className="mt-4" variant="outline">
                  Add Competitors
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
