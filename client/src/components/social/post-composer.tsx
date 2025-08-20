import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  X, 
  Image, 
  Calendar, 
  Send, 
  Sparkles, 
  Hash, 
  Zap,
  Brain,
  TrendingUp,
  Clock
} from "lucide-react";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const postSchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1, "Content is required"),
  platforms: z.array(z.string()).min(1, "Select at least one platform"),
  scheduledAt: z.string().optional(),
  mediaUrls: z.array(z.string()).optional(),
});

type PostForm = z.infer<typeof postSchema>;

interface PostComposerProps {
  onClose: () => void;
  editPost?: any;
}

export default function PostComposer({ onClose, editPost }: PostComposerProps) {
  const [activeTab, setActiveTab] = useState("compose");
  const [aiOptimization, setAiOptimization] = useState(true);
  const [scheduleMode, setScheduleMode] = useState(false);
  const [generatedContent, setGeneratedContent] = useState("");
  const [generatedHashtags, setGeneratedHashtags] = useState<string[]>([]);
  const { toast } = useToast();

  const { data: socialAccounts } = useQuery({
    queryKey: ['/api/social-accounts'],
  });

  const form = useForm<PostForm>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: editPost?.title || "",
      content: editPost?.content || "",
      platforms: editPost?.platforms || [],
      scheduledAt: editPost?.scheduledAt || "",
      mediaUrls: editPost?.mediaUrls || [],
    },
  });

  const createPostMutation = useMutation({
    mutationFn: (data: PostForm) => api.post('/api/posts', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({
        title: "Success",
        description: scheduleMode ? "Post scheduled successfully" : "Post created successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create post",
        variant: "destructive",
      });
    },
  });

  const generateContentMutation = useMutation({
    mutationFn: ({ prompt, platform }: { prompt: string; platform: string }) =>
      api.post('/api/ai/generate-content', { prompt, platform }),
    onSuccess: (response) => {
      setGeneratedContent(response.data.content);
      setActiveTab("compose");
    },
  });

  const generateHashtagsMutation = useMutation({
    mutationFn: ({ content, platform }: { content: string; platform: string }) =>
      api.post('/api/ai/generate-hashtags', { content, platform }),
    onSuccess: (response) => {
      setGeneratedHashtags(response.data.hashtags);
    },
  });

  const optimizeContentMutation = useMutation({
    mutationFn: ({ content, platform }: { content: string; platform: string }) =>
      api.post('/api/ai/optimize-content', { content, platform }),
    onSuccess: (response) => {
      form.setValue('content', response.data.content);
    },
  });

  const connectedAccounts = socialAccounts?.accounts || [];
  // Only Facebook and Instagram platforms
  const availablePlatforms = [
    { value: 'facebook', label: 'Facebook', color: 'bg-blue-800', enabled: true, icon: '📘' },
    { value: 'instagram', label: 'Instagram', color: 'bg-pink-500', enabled: true, icon: '📷' },
  ].filter(platform => 
    connectedAccounts.some(account => account.platform === platform.value && account.isActive)
  );

  const watchedContent = form.watch('content');
  const watchedPlatforms = form.watch('platforms');

  const handlePlatformToggle = (platform: string) => {
    const current = form.getValues('platforms');
    const updated = current.includes(platform)
      ? current.filter(p => p !== platform)
      : [...current, platform];
    form.setValue('platforms', updated);
  };

  const handleGenerateContent = (prompt: string) => {
    if (!prompt.trim()) return;
    const primaryPlatform = watchedPlatforms[0] || 'twitter';
    generateContentMutation.mutate({ prompt, platform: primaryPlatform });
  };

  const handleGenerateHashtags = () => {
    if (!watchedContent.trim()) return;
    const primaryPlatform = watchedPlatforms[0] || 'twitter';
    generateHashtagsMutation.mutate({ content: watchedContent, platform: primaryPlatform });
  };

  const handleOptimizeContent = () => {
    if (!watchedContent.trim()) return;
    const primaryPlatform = watchedPlatforms[0] || 'twitter';
    optimizeContentMutation.mutate({ content: watchedContent, platform: primaryPlatform });
  };

  const handleUseGenerated = () => {
    form.setValue('content', generatedContent);
    setGeneratedContent("");
  };

  const handleAddHashtags = () => {
    const currentContent = form.getValues('content');
    const hashtagText = generatedHashtags.map(tag => `#${tag}`).join(' ');
    form.setValue('content', `${currentContent}\n\n${hashtagText}`);
    setGeneratedHashtags([]);
  };

  const onSubmit = (data: PostForm) => {
    const finalData = {
      ...data,
      status: scheduleMode && data.scheduledAt ? 'scheduled' : 'draft',
    };
    createPostMutation.mutate(finalData);
  };

  const getCharacterLimit = (platform: string) => {
    const limits = {
      twitter: 280,
      linkedin: 3000,
      facebook: 63206,
      instagram: 2200,
      discord: 2000,
      bluesky: 300,
    };
    return limits[platform as keyof typeof limits] || 500;
  };

  const getCharacterCount = () => {
    return watchedContent.length;
  };

  const getShortestLimit = () => {
    if (watchedPlatforms.length === 0) return 280;
    return Math.min(...watchedPlatforms.map(p => getCharacterLimit(p)));
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Sparkles className="h-5 w-5" />
            <span>{editPost ? 'Edit Post' : 'Create New Post'}</span>
          </CardTitle>
          <div className="flex items-center space-x-2">
            {/* AI Status Badge */}
            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
              <Zap className="h-3 w-3 mr-1" />
              Unlimited AI
            </Badge>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="compose">Compose</TabsTrigger>
              <TabsTrigger value="ai-tools">AI Tools</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>

            <TabsContent value="compose" className="space-y-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Platform Selection */}
                  <div className="space-y-3">
                    <Label>Select Platforms</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {availablePlatforms.map((platform) => (
                        <div
                          key={platform.value}
                          className={`p-3 border rounded-lg cursor-pointer transition-all ${
                            watchedPlatforms.includes(platform.value)
                              ? 'border-primary bg-primary/5'
                              : 'border-border hover:border-primary/50'
                          }`}
                          onClick={() => handlePlatformToggle(platform.value)}
                        >
                          <div className="flex items-center space-x-2">
                            <div className={`w-4 h-4 rounded ${platform.color}`}></div>
                            <span className="text-sm font-medium">{platform.label}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    {form.formState.errors.platforms && (
                      <p className="text-sm text-destructive">
                        {form.formState.errors.platforms.message}
                      </p>
                    )}
                  </div>

                  {/* Content */}
                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel>Content</FormLabel>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span>
                              {getCharacterCount()}/{getShortestLimit()}
                            </span>
                            {getCharacterCount() > getShortestLimit() && (
                              <Badge variant="destructive" className="text-xs">
                                Exceeds limit
                              </Badge>
                            )}
                          </div>
                        </div>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="What's on your mind?"
                            rows={6}
                            className="resize-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* AI Optimization Toggle */}
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950 rounded-lg border border-purple-200 dark:border-purple-800">
                    <div className="flex items-center space-x-2">
                      <Brain className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      <div>
                        <p className="text-sm font-medium text-purple-700 dark:text-purple-300">
                          AI Content Optimization
                        </p>
                        <p className="text-xs text-purple-600 dark:text-purple-400">
                          Automatically optimize content for each platform
                        </p>
                      </div>
                    </div>
                    <Switch
                      checked={aiOptimization}
                      onCheckedChange={setAiOptimization}
                    />
                  </div>

                  {/* Schedule Toggle */}
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={scheduleMode}
                        onCheckedChange={setScheduleMode}
                      />
                      <Label>Schedule for later</Label>
                    </div>
                    {scheduleMode && (
                      <FormField
                        control={form.control}
                        name="scheduledAt"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input
                                type="datetime-local"
                                {...field}
                                className="w-auto"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex space-x-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleOptimizeContent}
                        disabled={!watchedContent.trim() || optimizeContentMutation.isPending}
                      >
                        <Sparkles className="h-4 w-4 mr-1" />
                        {optimizeContentMutation.isPending ? 'Optimizing...' : 'AI Optimize'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleGenerateHashtags}
                        disabled={!watchedContent.trim() || generateHashtagsMutation.isPending}
                      >
                        <Hash className="h-4 w-4 mr-1" />
                        {generateHashtagsMutation.isPending ? 'Generating...' : 'Generate Hashtags'}
                      </Button>
                    </div>

                    <div className="flex space-x-2">
                      <Button
                        type="submit"
                        disabled={createPostMutation.isPending}
                        className="flex items-center space-x-2"
                      >
                        {scheduleMode ? (
                          <Calendar className="h-4 w-4" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                        <span>
                          {createPostMutation.isPending 
                            ? 'Creating...' 
                            : scheduleMode 
                              ? 'Schedule Post' 
                              : 'Create Post'
                          }
                        </span>
                      </Button>
                    </div>
                  </div>
                </form>
              </Form>

              {/* Generated Hashtags */}
              {generatedHashtags.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Generated Hashtags</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {generatedHashtags.map((hashtag, index) => (
                        <Badge key={index} variant="secondary">
                          #{hashtag}
                        </Badge>
                      ))}
                    </div>
                    <Button size="sm" onClick={handleAddHashtags}>
                      Add to Post
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="ai-tools" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Brain className="h-5 w-5" />
                    <span>AI Content Generator</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Content Prompt</Label>
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Describe what you want to post about..."
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            handleGenerateContent(e.currentTarget.value);
                          }
                        }}
                      />
                      <Button
                        onClick={(e) => {
                          const input = (e.target as HTMLElement).previousElementSibling as HTMLInputElement;
                          handleGenerateContent(input.value);
                        }}
                        disabled={generateContentMutation.isPending}
                      >
                        {generateContentMutation.isPending ? 'Generating...' : 'Generate'}
                      </Button>
                    </div>
                  </div>

                  {generatedContent && (
                    <div className="space-y-3">
                      <Label>Generated Content</Label>
                      <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm">{generatedContent}</p>
                      </div>
                      <Button size="sm" onClick={handleUseGenerated}>
                        Use This Content
                      </Button>
                    </div>
                  )}

                  {/* AI Tools Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <TrendingUp className="h-4 w-4 text-blue-500" />
                          <span className="font-medium text-sm">Trending Topics</span>
                        </div>
                        <p className="text-xs text-muted-foreground mb-3">
                          Get content ideas from trending topics
                        </p>
                        <Button size="sm" variant="outline" className="w-full">
                          Get Trends
                        </Button>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-2 mb-2">
                          <Clock className="h-4 w-4 text-green-500" />
                          <span className="font-medium text-sm">Optimal Timing</span>
                        </div>
                        <p className="text-xs text-muted-foreground mb-3">
                          AI-powered best time to post analysis
                        </p>
                        <Button size="sm" variant="outline" className="w-full">
                          Analyze
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="preview" className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-foreground">Post Preview</h3>
                {watchedPlatforms.map((platform) => (
                  <Card key={platform}>
                    <CardHeader>
                      <CardTitle className="text-sm capitalize flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded platform-${platform}`}></div>
                        <span>{platform}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="p-4 bg-muted rounded-lg">
                        <p className="text-sm whitespace-pre-wrap">
                          {watchedContent || "Your content will appear here..."}
                        </p>
                        <div className="mt-3 text-xs text-muted-foreground">
                          Character count: {getCharacterCount()}/{getCharacterLimit(platform)}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
