import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { 
  Image as ImageIcon, 
  Download, 
  Copy, 
  RefreshCw,
  Palette,
  Zap,
  Brain,
  Sparkles,
  Eye,
  Save
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const imageSchema = z.object({
  prompt: z.string().min(1, "Please enter a prompt"),
  style: z.string().optional(),
  size: z.enum(['1024x1024', '1792x1024', '1024x1792']).optional(),
  quality: z.enum(['standard', 'hd']).optional(),
});

type ImageForm = z.infer<typeof imageSchema>;

interface GeneratedImage {
  url: string;
  revisedPrompt?: string;
  timestamp: number;
}

export default function ImageGenerator() {
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { toast } = useToast();

  const { data: aiGenerations } = useQuery({
    queryKey: ['/api/ai/generations'],
  });

  const form = useForm<ImageForm>({
    resolver: zodResolver(imageSchema),
    defaultValues: {
      prompt: "",
      style: "vivid",
      size: "1024x1024",
      quality: "standard",
    },
  });

  const generateImageMutation = useMutation({
    mutationFn: async (data: ImageForm) => {
      const response = await api.post('/api/ai/generate-image', {
        prompt: data.prompt,
        options: {
          style: data.style,
          size: data.size,
          quality: data.quality,
        },
      });
      return response.json();
    },
    onSuccess: (data) => {
      const newImage: GeneratedImage = {
        url: data.url,
        revisedPrompt: data.revisedPrompt,
        timestamp: Date.now(),
      };
      setGeneratedImages(prev => [newImage, ...prev]);
      setSelectedImage(newImage);
      toast({
        title: "Image Generated!",
        description: "Your AI-generated image is ready.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate image. Please try again.",
        variant: "destructive",
      });
    },
  });

  const styles = [
    { value: 'vivid', label: 'Vivid', description: 'Hyper-real and dramatic' },
    { value: 'natural', label: 'Natural', description: 'More natural, less hyper-real' },
  ];

  const sizes = [
    { value: '1024x1024', label: 'Square (1024×1024)', aspect: 'Square format' },
    { value: '1792x1024', label: 'Landscape (1792×1024)', aspect: 'Wide format' },
    { value: '1024x1792', label: 'Portrait (1024×1792)', aspect: 'Tall format' },
  ];

  const promptTemplates = [
    {
      title: "Product Photography",
      prompt: "Professional product photo of [product] on a clean white background, studio lighting, high resolution, commercial quality",
      category: "Marketing"
    },
    {
      title: "Social Media Post",
      prompt: "Eye-catching social media graphic with vibrant colors, modern design, engaging visual elements, trending style",
      category: "Social"
    },
    {
      title: "Brand Illustration",
      prompt: "Modern vector illustration for [brand/concept], clean design, professional color palette, scalable graphics",
      category: "Branding"
    },
    {
      title: "Content Header",
      prompt: "Blog header image for [topic], professional design, relevant imagery, web-optimized dimensions",
      category: "Content"
    },
    {
      title: "Abstract Background",
      prompt: "Abstract background with flowing shapes, gradient colors, modern aesthetic, suitable for presentations",
      category: "Background"
    },
    {
      title: "Infographic Element",
      prompt: "Clean infographic illustration showing [concept], minimalist design, data visualization, professional style",
      category: "Data"
    },
  ];

  const onSubmit = (data: ImageForm) => {
    generateImageMutation.mutate(data);
  };

  const handleCopyImageUrl = (imageUrl: string) => {
    navigator.clipboard.writeText(imageUrl);
    toast({
      title: "Copied!",
      description: "Image URL copied to clipboard",
    });
  };

  const handleDownloadImage = async (imageUrl: string, prompt: string) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-image-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Downloaded!",
        description: "Image saved to your device",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to download image",
        variant: "destructive",
      });
    }
  };

  const handleUseTemplate = (template: any) => {
    form.setValue('prompt', template.prompt);
  };

  const recentAiImages = aiGenerations?.generations?.filter(gen => gen.type === 'image') || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <ImageIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">AI Image Generator</h3>
                <p className="text-sm text-muted-foreground">Create stunning visuals with DALL-E 3</p>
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
                <Palette className="h-5 w-5" />
                <span>Image Generation</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="prompt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Image Description</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Describe the image you want to create in detail. Be specific about style, colors, composition, and mood..."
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
                      control={form.control}
                      name="style"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Style</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select style" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {styles.map((style) => (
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
                      control={form.control}
                      name="quality"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quality</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select quality" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="standard">Standard</SelectItem>
                              <SelectItem value="hd">HD (Higher quality)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="size"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Image Size</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select size" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {sizes.map((size) => (
                              <SelectItem key={size.value} value={size.value}>
                                <div>
                                  <div className="font-medium">{size.label}</div>
                                  <div className="text-xs text-muted-foreground">{size.aspect}</div>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    disabled={generateImageMutation.isPending}
                    className="w-full flex items-center space-x-2"
                  >
                    {generateImageMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Generating Image...</span>
                      </>
                    ) : (
                      <>
                        <Brain className="h-4 w-4" />
                        <span>Generate Image</span>
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          {/* Templates */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Prompt Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3">
                {promptTemplates.map((template, index) => (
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

        {/* Generated Images */}
        <div className="space-y-6">
          {selectedImage ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Generated Image</CardTitle>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsFullscreen(true)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyImageUrl(selectedImage.url)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadImage(selectedImage.url, form.getValues('prompt'))}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="relative rounded-lg overflow-hidden bg-muted">
                    <img
                      src={selectedImage.url}
                      alt="Generated image"
                      className="w-full h-auto"
                      style={{ maxHeight: '400px', objectFit: 'contain' }}
                    />
                  </div>

                  {selectedImage.revisedPrompt && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Revised Prompt:</Label>
                      <p className="text-sm text-muted-foreground p-3 bg-muted rounded-lg">
                        {selectedImage.revisedPrompt}
                      </p>
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Button size="sm" className="flex-1">
                      <Save className="h-4 w-4 mr-1" />
                      Save to Media Library
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <Sparkles className="h-4 w-4 mr-1" />
                      Use in Post
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Generate an image to see it here
                </p>
              </CardContent>
            </Card>
          )}

          {/* Image History */}
          {generatedImages.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Recent Images</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  {generatedImages.slice(0, 6).map((image, index) => (
                    <div
                      key={index}
                      className={`relative rounded-lg overflow-hidden cursor-pointer border-2 transition-colors ${
                        selectedImage?.timestamp === image.timestamp
                          ? 'border-primary'
                          : 'border-transparent hover:border-muted-foreground'
                      }`}
                      onClick={() => setSelectedImage(image)}
                    >
                      <img
                        src={image.url}
                        alt={`Generated image ${index + 1}`}
                        className="w-full h-24 object-cover"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent AI Generations */}
          {recentAiImages.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Previous Generations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recentAiImages.slice(0, 5).map((generation, index) => (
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

      {/* Fullscreen Modal */}
      {isFullscreen && selectedImage && (
        <div
          className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
          onClick={() => setIsFullscreen(false)}
        >
          <div className="relative max-w-full max-h-full">
            <img
              src={selectedImage.url}
              alt="Generated image fullscreen"
              className="max-w-full max-h-full object-contain"
            />
            <Button
              variant="outline"
              size="sm"
              className="absolute top-4 right-4"
              onClick={() => setIsFullscreen(false)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
