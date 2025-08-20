import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PostComposer from "@/components/social/post-composer";
import { Plus, Search, Filter, Calendar, BarChart3 } from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

export default function Posts() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [showComposer, setShowComposer] = useState(false);
  const { toast } = useToast();

  const { data: postsData, isLoading } = useQuery({
    queryKey: ['/api/posts'],
  });

  const deletePostMutation = useMutation({
    mutationFn: (postId: number) => api.delete(`/api/posts/${postId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({
        title: "Success",
        description: "Post deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete post",
        variant: "destructive",
      });
    },
  });

  const schedulePostMutation = useMutation({
    mutationFn: ({ postId, scheduledAt }: { postId: number; scheduledAt: string }) =>
      api.post(`/api/posts/${postId}/schedule`, { scheduledAt }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({
        title: "Success",
        description: "Post scheduled successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to schedule post",
        variant: "destructive",
      });
    },
  });

  const posts = postsData?.posts || [];
  
  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.title?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === "all" || post.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleDeletePost = (postId: number) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      deletePostMutation.mutate(postId);
    }
  };

  const handleSchedulePost = (postId: number) => {
    const scheduledAt = prompt("Enter schedule date and time (YYYY-MM-DD HH:MM):");
    if (scheduledAt) {
      schedulePostMutation.mutate({ postId, scheduledAt });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge variant="default" className="bg-green-500">Published</Badge>;
      case 'scheduled':
        return <Badge variant="default" className="bg-blue-500">Scheduled</Badge>;
      case 'draft':
        return <Badge variant="secondary">Draft</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPlatformBadges = (platforms: string[]) => {
    const colors = {
      twitter: "bg-blue-400",
      linkedin: "bg-blue-600",
      facebook: "bg-blue-800",
      instagram: "bg-pink-500",
      discord: "bg-indigo-600",
      bluesky: "bg-sky-500",
    };

    return platforms.map(platform => (
      <Badge 
        key={platform} 
        variant="outline" 
        className={`${colors[platform as keyof typeof colors] || 'bg-gray-500'} text-white border-none`}
      >
        {platform}
      </Badge>
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Posts</h1>
          <p className="text-muted-foreground">
            Create, manage, and track your social media content
          </p>
        </div>
        <Button onClick={() => setShowComposer(true)} className="flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>Create Post</span>
        </Button>
      </div>

      {/* Post Composer Modal */}
      {showComposer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <PostComposer onClose={() => setShowComposer(false)} />
          </div>
        </div>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search posts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-input rounded-md bg-background text-foreground"
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="published">Published</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Posts Tabs */}
      <Tabs defaultValue="grid" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="grid">Grid View</TabsTrigger>
          <TabsTrigger value="list">List View</TabsTrigger>
        </TabsList>

        <TabsContent value="grid">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardHeader>
                    <div className="h-4 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="h-3 bg-muted rounded"></div>
                      <div className="h-3 bg-muted rounded w-3/4"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredPosts.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-24 h-24 bg-muted rounded-lg flex items-center justify-center">
                    <Plus className="h-12 w-12 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">No posts found</h3>
                    <p className="text-muted-foreground">
                      {searchQuery || selectedStatus !== "all" 
                        ? "Try adjusting your filters"
                        : "Get started by creating your first post"
                      }
                    </p>
                  </div>
                  <Button onClick={() => setShowComposer(true)}>
                    Create Your First Post
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <Card key={post.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        {post.title && (
                          <CardTitle className="text-lg line-clamp-1">{post.title}</CardTitle>
                        )}
                        {getStatusBadge(post.status)}
                      </div>
                      {post.aiGenerated && (
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                          AI
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {post.content}
                    </p>

                    {/* Platforms */}
                    <div className="flex flex-wrap gap-1">
                      {getPlatformBadges(post.platforms as string[])}
                    </div>

                    {/* Media Preview */}
                    {post.mediaUrls && (post.mediaUrls as string[]).length > 0 && (
                      <div className="flex space-x-2">
                        {(post.mediaUrls as string[]).slice(0, 3).map((url, index) => (
                          <div key={index} className="w-12 h-12 bg-muted rounded border">
                            {/* Media preview would go here */}
                          </div>
                        ))}
                        {(post.mediaUrls as string[]).length > 3 && (
                          <div className="w-12 h-12 bg-muted rounded border flex items-center justify-center text-xs text-muted-foreground">
                            +{(post.mediaUrls as string[]).length - 3}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Scheduled Date */}
                    {post.scheduledAt && (
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(post.scheduledAt).toLocaleString()}</span>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex space-x-2">
                      {post.status === 'draft' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleSchedulePost(post.id)}
                        >
                          Schedule
                        </Button>
                      )}
                      {post.status === 'published' && (
                        <Button size="sm" variant="outline">
                          <BarChart3 className="h-4 w-4 mr-1" />
                          Analytics
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDeletePost(post.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="list">
          {/* List view implementation */}
          <Card>
            <CardContent className="p-0">
              {filteredPosts.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-muted-foreground">No posts found</p>
                </div>
              ) : (
                <div className="divide-y">
                  {filteredPosts.map((post) => (
                    <div key={post.id} className="p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center space-x-2">
                            {post.title && (
                              <h4 className="font-medium text-foreground">{post.title}</h4>
                            )}
                            {getStatusBadge(post.status)}
                            {post.aiGenerated && (
                              <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                                AI
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {post.content}
                          </p>
                          <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                            <div className="flex space-x-1">
                              {getPlatformBadges(post.platforms as string[])}
                            </div>
                            {post.scheduledAt && (
                              <span>
                                Scheduled: {new Date(post.scheduledAt).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2 ml-4">
                          {post.status === 'draft' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSchedulePost(post.id)}
                            >
                              Schedule
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeletePost(post.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
