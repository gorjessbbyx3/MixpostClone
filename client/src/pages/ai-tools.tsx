import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ContentGenerator from "@/components/ai/content-generator";
import ImageGenerator from "@/components/ai/image-generator";
import VideoGenerator from "@/components/ai/video-generator";
import VoiceGenerator from "@/components/ai/voice-generator";
import { 
  Sparkles, 
  Image, 
  Video, 
  Mic, 
  TrendingUp,
  Brain,
  Zap,
  Infinity
} from "lucide-react";

export default function AITools() {
  const [activeTab, setActiveTab] = useState("content");

  const aiFeatures = [
    {
      id: "content",
      title: "Content Generation",
      description: "AI-powered content creation with unlimited usage",
      icon: Sparkles,
      color: "bg-purple-500",
      status: "unlimited"
    },
    {
      id: "images",
      title: "Image Generation",
      description: "Create stunning visuals with DALL-E 3",
      icon: Image,
      color: "bg-blue-500",
      status: "unlimited"
    },
    {
      id: "videos",
      title: "Video Generation",
      description: "Transform images into engaging videos",
      icon: Video,
      color: "bg-green-500",
      status: "unlimited"
    },
    {
      id: "voice",
      title: "Voice Generation",
      description: "Professional voice-overs with AI",
      icon: Mic,
      color: "bg-orange-500",
      status: "unlimited"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center space-x-2">
            <Brain className="h-8 w-8 text-primary" />
            <span>AI Tools</span>
          </h1>
          <p className="text-muted-foreground">
            Unlimited AI-powered content creation and optimization tools
          </p>
        </div>
        
        {/* Unlimited AI Status */}
        <div className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 rounded-lg border border-purple-200 dark:border-purple-800">
          <Infinity className="h-5 w-5 text-purple-600 dark:text-purple-400" />
          <div>
            <p className="text-sm font-medium text-purple-700 dark:text-purple-300">
              Unlimited AI Access
            </p>
            <p className="text-xs text-purple-600 dark:text-purple-400">
              All features • No credit limits
            </p>
          </div>
        </div>
      </div>

      {/* AI Features Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {aiFeatures.map((feature) => (
          <Card 
            key={feature.id}
            className={`cursor-pointer transition-all hover:shadow-lg ${
              activeTab === feature.id ? 'border-primary shadow-lg' : ''
            }`}
            onClick={() => setActiveTab(feature.id)}
          >
            <CardContent className="p-6">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${feature.color}`}>
                  <feature.icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-foreground text-sm">
                      {feature.title}
                    </h3>
                    <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                      <Zap className="h-3 w-3 mr-1" />
                      {feature.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {feature.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* AI Credit Bypass Info */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center space-x-3 text-sm">
            <div className="flex items-center space-x-2 text-green-600 dark:text-green-400">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="font-medium">Unlimited AI Credits Active</span>
            </div>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">No rate limits</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Premium AI models available</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Powered by OpenAI GPT-4o & Grok</span>
          </div>
        </CardContent>
      </Card>

      {/* AI Tools Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="content" className="flex items-center space-x-2">
            <Sparkles className="h-4 w-4" />
            <span>Content</span>
          </TabsTrigger>
          <TabsTrigger value="images" className="flex items-center space-x-2">
            <Image className="h-4 w-4" />
            <span>Images</span>
          </TabsTrigger>
          <TabsTrigger value="videos" className="flex items-center space-x-2">
            <Video className="h-4 w-4" />
            <span>Videos</span>
          </TabsTrigger>
          <TabsTrigger value="voice" className="flex items-center space-x-2">
            <Mic className="h-4 w-4" />
            <span>Voice</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="space-y-6">
          <ContentGenerator />
        </TabsContent>

        <TabsContent value="images" className="space-y-6">
          <ImageGenerator />
        </TabsContent>

        <TabsContent value="videos" className="space-y-6">
          <VideoGenerator />
        </TabsContent>

        <TabsContent value="voice" className="space-y-6">
          <VoiceGenerator />
        </TabsContent>
      </Tabs>

      {/* Grok Trending Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Grok Trending Analysis</span>
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              Powered by Grok AI
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 rounded-lg border border-blue-200 dark:border-blue-800">
              <h4 className="font-medium text-blue-700 dark:text-blue-300">Market Predictions</h4>
              <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                AI-powered trend forecasting and market analysis
              </p>
            </div>
            <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 rounded-lg border border-purple-200 dark:border-purple-800">
              <h4 className="font-medium text-purple-700 dark:text-purple-300">Competitor Insights</h4>
              <p className="text-sm text-purple-600 dark:text-purple-400 mt-1">
                Real-time competitor monitoring and analysis
              </p>
            </div>
            <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 rounded-lg border border-green-200 dark:border-green-800">
              <h4 className="font-medium text-green-700 dark:text-green-300">Content Optimization</h4>
              <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                AI recommendations for maximum engagement
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
