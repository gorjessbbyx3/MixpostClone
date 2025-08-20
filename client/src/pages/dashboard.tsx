import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import DashboardStats from "@/components/analytics/dashboard-stats";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Zap, 
  Calendar,
  FileText,
  Sparkles,
  Brain
} from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['/api/analytics/dashboard'],
  });

  const { data: realtimeData } = useQuery({
    queryKey: ['/api/analytics/realtime'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: trendsData } = useQuery({
    queryKey: ['/api/analytics/trending'],
  });

  const { data: schedulerData } = useQuery({
    queryKey: ['/api/schedule/analytics'],
  });

  const { data: postsData } = useQuery({
    queryKey: ['/api/posts'],
  });

  const { data: aiGenerations } = useQuery({
    queryKey: ['/api/ai/generations'],
  });

  const quickActions = [
    {
      title: "Create Post",
      description: "Compose a new social media post",
      icon: FileText,
      href: "/posts",
      color: "bg-blue-500",
    },
    {
      title: "Schedule Content",
      description: "Plan your content calendar",
      icon: Calendar,
      href: "/scheduler",
      color: "bg-green-500",
    },
    {
      title: "AI Content Generator",
      description: "Generate content with unlimited AI",
      icon: Sparkles,
      href: "/ai-tools",
      color: "bg-purple-500",
    },
    {
      title: "View Analytics",
      description: "Track your performance",
      icon: BarChart3,
      href: "/analytics",
      color: "bg-orange-500",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor your social media performance and manage your content
          </p>
        </div>
        
        {/* AI Status */}
        <div className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-lg border border-green-200 dark:border-green-800">
          <Brain className="h-5 w-5 text-green-600 dark:text-green-400" />
          <div>
            <p className="text-sm font-medium text-green-700 dark:text-green-300">
              AI Features Active
            </p>
            <p className="text-xs text-green-600 dark:text-green-400">
              Unlimited credits enabled
            </p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action) => (
          <Link key={action.title} href={action.href}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-primary/20">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-lg ${action.color}`}>
                    <action.icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{action.title}</h3>
                    <p className="text-sm text-muted-foreground">{action.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Analytics Overview */}
      <DashboardStats 
        analytics={analytics?.analytics} 
        isLoading={analyticsLoading}
      />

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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">
                  {realtimeData.engagement.currentEngagement}
                </p>
                <p className="text-sm text-muted-foreground">Current Engagement</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {realtimeData.engagement.engagementVelocity > 0 ? '+' : ''}
                  {realtimeData.engagement.engagementVelocity}%
                </p>
                <p className="text-sm text-muted-foreground">Velocity</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">
                  {realtimeData.engagement.trendingPosts?.length || 0}
                </p>
                <p className="text-sm text-muted-foreground">Trending Posts</p>
              </div>
            </div>

            {/* Alerts */}
            {realtimeData.engagement.alerts && realtimeData.engagement.alerts.length > 0 && (
              <div className="mt-4 space-y-2">
                <h4 className="font-semibold text-foreground">Recent Alerts</h4>
                {realtimeData.engagement.alerts.slice(0, 3).map((alert, index) => (
                  <div key={index} className={`p-3 rounded-lg border-l-4 ${
                    alert.type === 'viral' ? 'border-green-500 bg-green-50 dark:bg-green-950' :
                    alert.type === 'negative' ? 'border-red-500 bg-red-50 dark:bg-red-950' :
                    'border-yellow-500 bg-yellow-50 dark:bg-yellow-950'
                  }`}>
                    <p className="text-sm">{alert.message}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recent Content Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trending Topics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>Trending Topics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {trendsData?.insights ? (
              <div className="space-y-3">
                {trendsData.insights.slice(0, 5).map((trend, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">{trend.topic}</p>
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="text-xs">
                          {trend.platforms.join(', ')}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {trend.volume} mentions
                        </span>
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs ${
                      trend.sentiment > 0 ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' :
                      trend.sentiment < 0 ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300'
                    }`}>
                      {trend.sentiment > 0 ? 'Positive' : trend.sentiment < 0 ? 'Negative' : 'Neutral'}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Loading trending topics...</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Total Posts</span>
              <span className="font-semibold">{postsData?.posts?.length || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Scheduled Posts</span>
              <span className="font-semibold">{schedulerData?.analytics?.totalScheduled || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Published Posts</span>
              <span className="font-semibold">{schedulerData?.analytics?.totalPublished || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">AI Generations</span>
              <span className="font-semibold">{aiGenerations?.generations?.length || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Success Rate</span>
              <span className="font-semibold">
                {schedulerData?.analytics?.successRate ? 
                  `${(schedulerData.analytics.successRate * 100).toFixed(1)}%` : 
                  '0%'
                }
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Link href="/ai-tools">
          <Button className="flex items-center space-x-2 w-full sm:w-auto">
            <Zap className="h-4 w-4" />
            <span>Try AI Tools</span>
          </Button>
        </Link>
        <Link href="/analytics">
          <Button variant="outline" className="flex items-center space-x-2 w-full sm:w-auto">
            <BarChart3 className="h-4 w-4" />
            <span>View Full Analytics</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
