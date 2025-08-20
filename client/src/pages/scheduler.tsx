import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CalendarView from "@/components/scheduler/calendar-view";
import { Calendar, Clock, Plus, Zap } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function Scheduler() {
  const [bulkPosts, setBulkPosts] = useState([
    { content: '', platforms: ['twitter', 'linkedin'] }
  ]);
  const [startDate, setStartDate] = useState('');
  const [interval, setInterval] = useState(30);
  const { toast } = useToast();

  const { data: postsData } = useQuery({
    queryKey: ['/api/posts'],
  });

  const { data: analyticsData } = useQuery({
    queryKey: ['/api/schedule/analytics'],
  });

  const bulkScheduleMutation = useMutation({
    mutationFn: (data: {
      posts: Array<{ content: string; platforms: string[] }>;
      startDate: string;
      options: { spreadInterval: number; optimalTiming: boolean };
    }) => api.post('/api/schedule/bulk', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/schedule/analytics'] });
      toast({
        title: "Success",
        description: "Posts scheduled successfully",
      });
      setBulkPosts([{ content: '', platforms: ['twitter', 'linkedin'] }]);
      setStartDate('');
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to schedule posts",
        variant: "destructive",
      });
    },
  });

  const scheduledPosts = postsData?.posts?.filter(post => post.status === 'scheduled') || [];

  const handleAddPost = () => {
    setBulkPosts([...bulkPosts, { content: '', platforms: ['twitter', 'linkedin'] }]);
  };

  const handleRemovePost = (index: number) => {
    setBulkPosts(bulkPosts.filter((_, i) => i !== index));
  };

  const handlePostChange = (index: number, field: string, value: any) => {
    const updated = [...bulkPosts];
    updated[index] = { ...updated[index], [field]: value };
    setBulkPosts(updated);
  };

  const handleBulkSchedule = () => {
    if (!startDate) {
      toast({
        title: "Error",
        description: "Please select a start date",
        variant: "destructive",
      });
      return;
    }

    const validPosts = bulkPosts.filter(post => post.content.trim());
    if (validPosts.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one post with content",
        variant: "destructive",
      });
      return;
    }

    bulkScheduleMutation.mutate({
      posts: validPosts,
      startDate,
      options: {
        spreadInterval: interval,
        optimalTiming: true, // Always use AI optimal timing
      },
    });
  };

  const platformOptions = [
    { value: 'twitter', label: 'Twitter/X', color: 'bg-blue-400' },
    { value: 'linkedin', label: 'LinkedIn', color: 'bg-blue-600' },
    { value: 'facebook', label: 'Facebook', color: 'bg-blue-800' },
    { value: 'instagram', label: 'Instagram', color: 'bg-pink-500' },
    { value: 'discord', label: 'Discord', color: 'bg-indigo-600' },
    { value: 'bluesky', label: 'Bluesky', color: 'bg-sky-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Scheduler</h1>
          <p className="text-muted-foreground">
            Plan and automate your social media content with AI-powered optimal timing
          </p>
        </div>
        
        {/* AI Scheduling Badge */}
        <div className="flex items-center space-x-2 px-3 py-1 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 rounded-full border border-purple-200 dark:border-purple-800">
          <Zap className="h-4 w-4 text-purple-600 dark:text-purple-400" />
          <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
            AI-Powered Scheduling
          </span>
        </div>
      </div>

      {/* Quick Stats */}
      {analyticsData?.analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">
                  {analyticsData.analytics.totalScheduled}
                </p>
                <p className="text-sm text-muted-foreground">Scheduled Posts</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {analyticsData.analytics.totalPublished}
                </p>
                <p className="text-sm text-muted-foreground">Published Posts</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">
                  {(analyticsData.analytics.successRate * 100).toFixed(1)}%
                </p>
                <p className="text-sm text-muted-foreground">Success Rate</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {Object.keys(analyticsData.analytics.platformBreakdown || {}).length}
                </p>
                <p className="text-sm text-muted-foreground">Active Platforms</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="calendar" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="bulk">Bulk Scheduler</TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="space-y-6">
          <CalendarView posts={scheduledPosts} />
        </TabsContent>

        <TabsContent value="bulk" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Bulk Post Scheduler</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Schedule Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date & Time</Label>
                  <Input
                    id="startDate"
                    type="datetime-local"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="interval">Interval (minutes)</Label>
                  <Input
                    id="interval"
                    type="number"
                    value={interval}
                    onChange={(e) => setInterval(parseInt(e.target.value))}
                    min="1"
                    max="1440"
                  />
                </div>
              </div>

              {/* AI Optimization Notice */}
              <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 rounded-lg border border-blue-200 dark:border-blue-800">
                <div className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <span className="font-medium text-blue-700 dark:text-blue-300">
                    AI-Powered Optimal Timing
                  </span>
                </div>
                <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                  Grok AI will analyze your audience and optimize posting times for maximum engagement
                </p>
              </div>

              {/* Posts */}
              <div className="space-y-4">
                {bulkPosts.map((post, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-foreground">Post {index + 1}</h4>
                      {bulkPosts.length > 1 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRemovePost(index)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label>Content</Label>
                      <Textarea
                        value={post.content}
                        onChange={(e) => handlePostChange(index, 'content', e.target.value)}
                        placeholder="Enter your post content..."
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Platforms</Label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {platformOptions.map((platform) => (
                          <label
                            key={platform.value}
                            className="flex items-center space-x-2 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={post.platforms.includes(platform.value)}
                              onChange={(e) => {
                                const platforms = e.target.checked
                                  ? [...post.platforms, platform.value]
                                  : post.platforms.filter(p => p !== platform.value);
                                handlePostChange(index, 'platforms', platforms);
                              }}
                              className="rounded border-gray-300"
                            />
                            <div className="flex items-center space-x-2">
                              <div className={`w-3 h-3 rounded ${platform.color}`}></div>
                              <span className="text-sm">{platform.label}</span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex space-x-4">
                <Button onClick={handleAddPost} variant="outline" className="flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Add Post</span>
                </Button>
                <Button
                  onClick={handleBulkSchedule}
                  disabled={bulkScheduleMutation.isPending}
                  className="flex items-center space-x-2"
                >
                  <Calendar className="h-4 w-4" />
                  <span>
                    {bulkScheduleMutation.isPending ? 'Scheduling...' : 'Schedule All Posts'}
                  </span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
