import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Sparkles, 
  Copy, 
  Download, 
  RefreshCw,
  TrendingUp,
  Hash,
  MessageSquare,
  Zap,
  Brain,
  Target,
  Wand2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const contentSchema = z.object({
  prompt: z.string().min(1, "Please enter a prompt"),
  platform: z.string().min(1, "Please select a platform"),
  tone: z.string().optional(),
  length: z.enum(['short', 'medium', 'long']).optional(),
  keywords: z.string().optional(),
  includeHashtags: z.boolean().optional(),
});

type ContentForm = z.infer<typeof contentSchema>;

export default function ContentGenerator() {
  const [generatedContent, setGeneratedContent] = useState("");
  const [generatedHashtags, setGeneratedHashtags] = useState<string[]>([]);
  const [sentimentAnalysis, setSentimentAnalysis] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("generate");
  const { toast } = useToast();

  const form = useForm<ContentForm>({
    resolver: zodResolver(contentSchema),
    defaultValues: {
      prompt: "",
      platform: "",
      tone: "professional",
      length: "medium",
      keywords: "",
      includeHashtags: false,
    },
  });

  const generateContentMutation = useMutation({
    mutationFn: async (data: ContentForm) => {
      const keywords = data.keywords ? data.keywords.split(',').map(k => k.trim()) : [];
      const response = await api.post('/api/ai/generate-content', {
        prompt: data.prompt,
        platform: data.platform,
        options: {
          tone: data.tone,
          length: data.length,
          keywords,
          hashtags: data.includeHashtags,
        },
      });
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedContent(data.content);
      setActiveTab("result");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate content. Please try again.",
        variant: "destructive",
      });
    },
  });

  const optimizeContentMutation = useMutation({
    mutationFn: async ({ content, platform }: { content: string; platform: string }) => {
      const response = await api.post('/api/ai/optimize-content', { content, platform });
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedContent(data.content);
    },
  });

  const generateHashtagsMutation = useMutation({
    mutationFn: async ({ content, platform }: { content: string; platform: string }) => {
      const response = await api.post('/api/ai/generate-hashtags', { content, platform });
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedHashtags(data.hashtags);
    },
  });

  const analyzeSentimentMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await api.post('/api/ai/analyze-sentiment', { text: content });
      return response.json();
    },
    onSuccess: (data) => {
      setSentimentAnalysis(data.sentiment);
    },
  });

  const platforms = [
    { value: 'twitter', label: 'Twitter/X' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'discord', label: 'Discord' },
    { value: 'bluesky', label: 'Bluesky' },
  ];

  const tones = [
    { value: 'professional', label: 'Professional' },
    { value: 'casual', label: 'Casual' },
    { value: 'friendly', label: 'Friendly' },
    { value: 'authoritative', label: 'Authoritative' },
    { value: 'humorous', label: 'Humorous' },
    { value: 'inspiring', label: 'Inspiring' },
    { value: 'informative', label: 'Informative' },
  ];

  const contentTemplates = [
    {
      title: "Product Launch",
      prompt: "Announcing the launch of our new innovative product that solves [problem] for [target audience]",
      category: "Marketing"
    },
    {
      title: "Industry Insights",
      prompt: "Share expert insights about the latest trends in [industry] and what it means for businesses",
      category: "Thought Leadership"
    },
    {
      title: "Behind the Scenes",
      prompt: "Give followers a behind-the-scenes look at our team's daily work and company culture",
      category: "Company Culture"
    },
    {
      title: "Educational Content",
      prompt: "Explain the basics of [topic] in simple terms that beginners can understand",
      category: "Education"
    },
    {
      title: "User-Generated Content",
      prompt: "Highlight and celebrate our amazing customers and their success stories",
      category: "Community"
    },
    {
      title: "Seasonal Campaign",
      prompt: "Create content around [holiday/season] that connects with our brand values",
      category: "Seasonal"
    },
  ];

  const onSubmit = (data: ContentForm) => {
    generateContentMutation.mutate(data);
  };

  const handleCopyContent = () => {
    navigator.clipboard.writeText(generatedContent);
    toast({
      title: "Copied!",
      description: "Content copied to clipboard",
    });
  };

  const handleOptimizeContent = () => {
    const platform = form.getValues('platform');
    if (generatedContent && platform) {
      optimizeContentMutation.mutate({ content: generatedContent, platform });
    }
  };

  const handleGenerateHashtags = () => {
    const platform = form.getValues('platform');
    if (generatedContent && platform) {
      generateHashtagsMutation.mutate({ content: generatedContent, platform });
    }
  };

  const handleAnalyzeSentiment = () => {
    if (generatedContent) {
      analyzeSentimentMutation.mutate(generatedContent);
    }
  };

  const handleUseTemplate = (template: any) => {
    form.setValue('prompt', template.prompt);
    setActiveTab("generate");
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600 bg-green-50 border-green-200';
      case 'negative': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">AI Content Generator</h3>
                <p className="text-sm text-muted-foreground">Create engaging content with unlimited AI power</p>
              </div>
            </div>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <Zap className="h-3 w-3 mr-1" />
              Unlimited Usage
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="generate">Generate</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="result">Result</TabsTrigger>
        </TabsList>

        <TabsContent value="generate" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Wand2 className="h-5 w-5" />
                <span>Content Generation</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="platform"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Platform</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select platform" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {platforms.map((platform) => (
                                <SelectItem key={platform.value} value={platform.value}>
                                  {platform.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="tone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Content Tone</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select tone" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {tones.map((tone) => (
                                <SelectItem key={tone.value} value={tone.value}>
                                  {tone.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="prompt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content Prompt</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Describe what kind of content you want to create. Be specific about your topic, audience, and goals..."
                            rows={4}
                            className="resize-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="length"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Content Length</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select length" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="short">Short (1-2 sentences)</SelectItem>
                              <SelectItem value="medium">Medium (3-5 sentences)</SelectItem>
                              <SelectItem value="long">Long (paragraph+)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="keywords"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Keywords (optional)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="keyword1, keyword2, keyword3"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="includeHashtags"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Include Hashtags</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Automatically generate relevant hashtags
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    disabled={generateContentMutation.isPending}
                    className="w-full flex items-center space-x-2"
                  >
                    {generateContentMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Generating Content...</span>
                      </>
                    ) : (
                      <>
                        <Brain className="h-4 w-4" />
                        <span>Generate Content</span>
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="h-5 w-5" />
                <span>Content Templates</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {contentTemplates.map((template, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-foreground">{template.title}</h4>
                          <Badge variant="outline" className="text-xs">
                            {template.category}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {template.prompt}
                        </p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUseTemplate(template)}
                          className="w-full"
                        >
                          Use Template
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="result" className="space-y-6">
          {generatedContent ? (
            <>
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <MessageSquare className="h-5 w-5" />
                      <span>Generated Content</span>
                    </CardTitle>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopyContent}
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        Copy
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleOptimizeContent}
                        disabled={optimizeContentMutation.isPending}
                      >
                        <RefreshCw className="h-4 w-4 mr-1" />
                        {optimizeContentMutation.isPending ? 'Optimizing...' : 'Optimize'}
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-muted rounded-lg">
                      <p className="text-foreground whitespace-pre-wrap">{generatedContent}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleGenerateHashtags}
                        disabled={generateHashtagsMutation.isPending}
                      >
                        <Hash className="h-4 w-4 mr-1" />
                        {generateHashtagsMutation.isPending ? 'Generating...' : 'Generate Hashtags'}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleAnalyzeSentiment}
                        disabled={analyzeSentimentMutation.isPending}
                      >
                        <TrendingUp className="h-4 w-4 mr-1" />
                        {analyzeSentimentMutation.isPending ? 'Analyzing...' : 'Analyze Sentiment'}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {generatedHashtags.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Generated Hashtags</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {generatedHashtags.map((hashtag, index) => (
                        <Badge key={index} variant="secondary" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">
                          #{hashtag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {sentimentAnalysis && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Sentiment Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-muted-foreground">Overall Sentiment:</span>
                        <Badge className={getSentimentColor(sentimentAnalysis.sentiment)}>
                          {sentimentAnalysis.sentiment}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          ({(sentimentAnalysis.confidence * 100).toFixed(1)}% confidence)
                        </span>
                      </div>

                      {sentimentAnalysis.suggestions && sentimentAnalysis.suggestions.length > 0 && (
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Suggestions:</Label>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            {sentimentAnalysis.suggestions.map((suggestion: string, index: number) => (
                              <li key={index} className="flex items-start space-x-2">
                                <span className="text-primary">•</span>
                                <span>{suggestion}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Generate content to see results here
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
