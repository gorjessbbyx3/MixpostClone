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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Video, 
  Upload, 
  Download, 
  Play,
  Pause,
  RefreshCw,
  Zap,
  Brain,
  Sparkles,
  Image,
  Camera,
  Clock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const videoSchema = z.object({
  imageUrl: z.string().min(1, "Please provide an image URL"),
  duration: z.number().min(1).max(10).optional(),
  motionStrength: z.number().min(0.1).max(1).optional(),
  cameraMovement: z.enum(['static', 'zoom_in', 'zoom_out', 'pan_left', 'pan_right']).optional(),
  resolution: z.enum(['720p', '1080p', '4k']).optional(),
  fps: z.number().min(12).max(60).optional(),
});

const textToVideoSchema = z.object({
  prompt: z.string().min(1, "Please enter a video description"),
  duration: z.number().min(1).max(10).optional(),
  resolution: z.enum(['720p', '1080p', '4k']).optional(),
  fps: z.number().min(12).max(60).optional(),
  style: z.string().optional(),
});

type VideoForm = z.infer<typeof videoSchema>;
type TextToVideoForm = z.infer<typeof textToVideoSchema>;

interface GeneratedVideo {
  videoUrl: string;
  thumbnailUrl: string;
  duration: number;
  timestamp: number;
  prompt?: string;
}

export default function VideoGenerator() {
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedVideo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<GeneratedVideo | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTab, setActiveTab] = useState("image-to-video");
  const { toast } = useToast();

  const { data: mediaFiles } = useQuery({
    queryKey: ['/api/media'],
  });

  const { data: aiGenerations } = useQuery({
    queryKey: ['/api/ai/generations'],
  });

  const imageToVideoForm = useForm<VideoForm>({
    resolver: zodResolver(videoSchema),
    defaultValues: {
      imageUrl: "",
      duration: 5,
      motionStrength: 0.5,
      cameraMovement: "static",
      resolution: "1080p",
      fps: 24,
    },
  });

  const textToVideoForm = useForm<TextToVideoForm>({
    resolver: zodResolver(textToVideoSchema),
    defaultValues: {
      prompt: "",
      duration: 5,
      resolution: "1080p",
      fps: 24,
      style: "cinematic",
    },
  });

  const generateVideoFromImageMutation = useMutation({
    mutationFn: async (data: VideoForm) => {
      const response = await api.post('/api/media/generate-video', {
        imageUrl: data.imageUrl,
        options: {
          duration: data.duration,
          motionStrength: data.motionStrength,
          cameraMovement: data.cameraMovement,
          resolution: data.resolution,
          fps: data.fps,
        },
      });
      return response.json();
    },
    onSuccess: (data) => {
      const newVideo: GeneratedVideo = {
        videoUrl: data.videoUrl,
        thumbnailUrl: data.thumbnailUrl,
        duration: data.duration,
        timestamp: Date.now(),
      };
      setGeneratedVideos(prev => [newVideo, ...prev]);
      setSelectedVideo(newVideo);
      toast({
        title: "Video Generated!",
        description: "Your AI-generated video is ready.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate video. Please try again.",
        variant: "destructive",
      });
    },
  });

  const generateTextToVideoMutation = useMutation({
    mutationFn: async (data: TextToVideoForm) => {
      const response = await api.post('/api/ai/generate-text-to-video', {
        prompt: data.prompt,
        options: {
          duration: data.duration,
          resolution: data.resolution,
          fps: data.fps,
          style: data.style,
        },
      });
      return response.json();
    },
    onSuccess: (data) => {
      const newVideo: GeneratedVideo = {
        videoUrl: data.videoUrl,
        thumbnailUrl: data.thumbnailUrl,
        duration: data.duration,
        timestamp: Date.now(),
        prompt: textToVideoForm.getValues('prompt'),
      };
      setGeneratedVideos(prev => [newVideo, ...prev]);
      setSelectedVideo(newVideo);
      toast({
        title: "Video Generated!",
        description: "Your AI-generated video is ready.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate video. Please try again.",
        variant: "destructive",
      });
    },
  });

  const cameraMovements = [
    { value: 'static', label: 'Static', description: 'No camera movement' },
    { value: 'zoom_in', label: 'Zoom In', description: 'Slowly zoom into the image' },
    { value: 'zoom_out', label: 'Zoom Out', description: 'Slowly zoom out from the image' },
    { value: 'pan_left', label: 'Pan Left', description: 'Move camera to the left' },
    { value: 'pan_right', label: 'Pan Right', description: 'Move camera to the right' },
  ];

  const videoStyles = [
    { value: 'cinematic', label: 'Cinematic', description: 'Movie-like quality' },
    { value: 'realistic', label: 'Realistic', description: 'Natural and lifelike' },
    { value: 'artistic', label: 'Artistic', description: 'Creative and stylized' },
    { value: 'animation', label: 'Animation', description: 'Animated style' },
  ];

  const videoTemplates = [
    {
      title: "Product Showcase",
      prompt: "Professional product demonstration video showing [product] with smooth camera movements and perfect lighting",
      category: "Marketing"
    },
    {
      title: "Social Media Clip",
      prompt: "Engaging short video clip for social media with dynamic visuals and trendy aesthetic",
      category: "Social"
    },
    {
      title: "Brand Story",
      prompt: "Cinematic brand story video with emotional narrative and beautiful visual storytelling",
      category: "Branding"
    },
    {
      title: "Tutorial Intro",
      prompt: "Clean and professional tutorial introduction video with clear visual hierarchy",
      category: "Education"
    },
  ];

  const availableImages = mediaFiles?.files?.filter(file => file.mimeType.startsWith('image/')) || [];
  const recentVideoGenerations = aiGenerations?.generations?.filter(gen => gen.type === 'video') || [];

  const onSubmitImageToVideo = (data: VideoForm) => {
    generateVideoFromImageMutation.mutate(data);
  };

  const onSubmitTextToVideo = (data: TextToVideoForm) => {
    generateTextToVideoMutation.mutate(data);
  };

  const handleDownloadVideo = async (videoUrl: string) => {
    try {
      const response = await fetch(videoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-video-${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Downloaded!",
        description: "Video saved to your device",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download video",
        variant: "destructive",
      });
    }
  };

  const handleUseTemplate = (template: any) => {
    textToVideoForm.setValue('prompt', template.prompt);
    setActiveTab("text-to-video");
  };

  const handleSelectImage = (imageUrl: string) => {
    imageToVideoForm.setValue('imageUrl', imageUrl);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Video className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">AI Video Generator</h3>
                <p className="text-sm text-muted-foreground">Transform images into videos or create from text</p>
              </div>
            </div>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <Zap className="h-3 w-3 mr-1" />
              Unlimited Usage
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Generation Form */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Camera className="h-5 w-5" />
                <span>Video Generation</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="image-to-video">Image to Video</TabsTrigger>
                  <TabsTrigger value="text-to-video">Text to Video</TabsTrigger>
                </TabsList>

                <TabsContent value="image-to-video" className="space-y-6">
                  <Form {...imageToVideoForm}>
                    <form onSubmit={imageToVideoForm.handleSubmit(onSubmitImageToVideo)} className="space-y-6">
                      <FormField
                        control={imageToVideoForm.control}
                        name="imageUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Source Image URL</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                placeholder="https://example.com/image.jpg"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Available Images */}
                      {availableImages.length > 0 && (
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Or select from your media:</Label>
                          <div className="grid grid-cols-3 gap-2">
                            {availableImages.slice(0, 6).map((image) => (
                              <div
                                key={image.id}
                                className="relative rounded cursor-pointer hover:opacity-80 transition-opacity"
                                onClick={() => handleSelectImage(image.url)}
                              >
                                <img
                                  src={image.thumbnailUrl || image.url}
                                  alt={image.originalName}
                                  className="w-full h-20 object-cover rounded"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={imageToVideoForm.control}
                          name="duration"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Duration ({field.value} seconds)</FormLabel>
                              <FormControl>
                                <Slider
                                  min={1}
                                  max={10}
                                  step={1}
                                  value={[field.value || 5]}
                                  onValueChange={(value) => field.onChange(value[0])}
                                  className="w-full"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={imageToVideoForm.control}
                          name="motionStrength"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Motion Strength ({((field.value || 0.5) * 100).toFixed(0)}%)</FormLabel>
                              <FormControl>
                                <Slider
                                  min={0.1}
                                  max={1}
                                  step={0.1}
                                  value={[field.value || 0.5]}
                                  onValueChange={(value) => field.onChange(value[0])}
                                  className="w-full"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={imageToVideoForm.control}
                        name="cameraMovement"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Camera Movement</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select movement" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {cameraMovements.map((movement) => (
                                  <SelectItem key={movement.value} value={movement.value}>
                                    <div>
                                      <div className="font-medium">{movement.label}</div>
                                      <div className="text-xs text-muted-foreground">{movement.description}</div>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={imageToVideoForm.control}
                          name="resolution"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Resolution</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select resolution" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="720p">720p (HD)</SelectItem>
                                  <SelectItem value="1080p">1080p (Full HD)</SelectItem>
                                  <SelectItem value="4k">4K (Ultra HD)</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={imageToVideoForm.control}
                          name="fps"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Frame Rate</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  min="12"
                                  max="60"
                                  {...field}
                                  onChange={(e) => field.onChange(parseInt(e.target.value))}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={generateVideoFromImageMutation.isPending}
                        className="w-full flex items-center space-x-2"
                      >
                        {generateVideoFromImageMutation.isPending ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Generating Video...</span>
                          </>
                        ) : (
                          <>
                            <Video className="h-4 w-4" />
                            <span>Generate Video from Image</span>
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>

                <TabsContent value="text-to-video" className="space-y-6">
                  <Form {...textToVideoForm}>
                    <form onSubmit={textToVideoForm.handleSubmit(onSubmitTextToVideo)} className="space-y-6">
                      <FormField
                        control={textToVideoForm.control}
                        name="prompt"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Video Description</FormLabel>
                            <FormControl>
                              <Textarea
                                {...field}
                                placeholder="Describe the video you want to create. Be specific about scenes, actions, style, and mood..."
                                rows={4}
                                className="resize-none"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={textToVideoForm.control}
                          name="style"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Video Style</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select style" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {videoStyles.map((style) => (
                                    <SelectItem key={style.value} value={style.value}>
                                      <div>
                                        <div className="font-medium">{style.label}</div>
                                        <div className="text-xs text-muted-foreground">{style.description}</div>
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={textToVideoForm.control}
                          name="duration"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Duration ({field.value} seconds)</FormLabel>
                              <FormControl>
                                <Slider
                                  min={1}
                                  max={10}
                                  step={1}
                                  value={[field.value || 5]}
                                  onValueChange={(value) => field.onChange(value[0])}
                                  className="w-full"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <Button
                        type="submit"
                        disabled={generateTextToVideoMutation.isPending}
                        className="w-full flex items-center space-x-2"
                      >
                        {generateTextToVideoMutation.isPending ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Generating Video...</span>
                          </>
                        ) : (
                          <>
                            <Brain className="h-4 w-4" />
                            <span>Generate Video from Text</span>
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Templates */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Video Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3">
                {videoTemplates.map((template, index) => (
                  <div
                    key={index}
                    className="p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => handleUseTemplate(template)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h4 className="text-sm font-medium">{template.title}</h4>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {template.prompt}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {template.category}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Generated Videos */}
        <div className="space-y-6">
          {selectedVideo ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Generated Video</CardTitle>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsPlaying(!isPlaying)}
                    >
                      {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadVideo(selectedVideo.videoUrl)}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="relative rounded-lg overflow-hidden bg-muted">
                    <video
                      src={selectedVideo.videoUrl}
                      poster={selectedVideo.thumbnailUrl}
                      controls
                      className="w-full h-auto"
                      style={{ maxHeight: '400px' }}
                    />
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>{selectedVideo.duration}s</span>
                    </div>
                    {selectedVideo.prompt && (
                      <div className="flex-1 line-clamp-1">
                        Prompt: {selectedVideo.prompt}
                      </div>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <Button size="sm" className="flex-1">
                      <Sparkles className="h-4 w-4 mr-1" />
                      Use in Post
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <RefreshCw className="h-4 w-4 mr-1" />
                      Regenerate
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Generate a video to see it here
                </p>
              </CardContent>
            </Card>
          )}

          {/* Video History */}
          {generatedVideos.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Recent Videos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-3">
                  {generatedVideos.slice(0, 4).map((video, index) => (
                    <div
                      key={index}
                      className={`relative rounded-lg overflow-hidden cursor-pointer border-2 transition-colors ${
                        selectedVideo?.timestamp === video.timestamp
                          ? 'border-primary'
                          : 'border-transparent hover:border-muted-foreground'
                      }`}
                      onClick={() => setSelectedVideo(video)}
                    >
                      <div className="relative">
                        <img
                          src={video.thumbnailUrl}
                          alt={`Video thumbnail ${index + 1}`}
                          className="w-full h-24 object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-black/50 rounded-full p-2">
                            <Play className="h-4 w-4 text-white" />
                          </div>
                        </div>
                        <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                          {video.duration}s
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent AI Generations */}
          {recentVideoGenerations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Previous Generations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recentVideoGenerations.slice(0, 5).map((generation, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="space-y-1">
                        <p className="text-sm font-medium line-clamp-1">
                          {generation.prompt}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(generation.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {generation.service}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
