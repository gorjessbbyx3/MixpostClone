import { useState, useRef } from "react";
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
import { Slider } from "@/components/ui/slider";
import { 
  Mic, 
  Play,
  Pause,
  Download, 
  Volume2,
  VolumeX,
  RotateCcw,
  Zap,
  Brain,
  Sparkles,
  AudioWaveform
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

const voiceSchema = z.object({
  text: z.string().min(1, "Please enter text to convert to speech").max(4000, "Text must be under 4000 characters"),
  voice: z.enum(['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer']).optional(),
  speed: z.number().min(0.25).max(4.0).optional(),
  format: z.enum(['mp3', 'opus', 'aac', 'flac']).optional(),
});

type VoiceForm = z.infer<typeof voiceSchema>;

interface GeneratedVoice {
  audioUrl: string;
  text: string;
  voice: string;
  speed: number;
  timestamp: number;
}

export default function VoiceGenerator() {
  const [generatedVoices, setGeneratedVoices] = useState<GeneratedVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<GeneratedVoice | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();

  const { data: aiGenerations } = useQuery({
    queryKey: ['/api/ai/generations'],
  });

  const form = useForm<VoiceForm>({
    resolver: zodResolver(voiceSchema),
    defaultValues: {
      text: "",
      voice: "alloy",
      speed: 1.0,
      format: "mp3",
    },
  });

  const generateVoiceMutation = useMutation({
    mutationFn: async (data: VoiceForm) => {
      const response = await api.post('/api/ai/generate-voice', {
        text: data.text,
        options: {
          voice: data.voice,
          speed: data.speed,
          format: data.format,
        },
      });
      
      // Convert response to blob and create object URL
      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      return {
        audioUrl,
        text: data.text,
        voice: data.voice || 'alloy',
        speed: data.speed || 1.0,
      };
    },
    onSuccess: (data) => {
      const newVoice: GeneratedVoice = {
        ...data,
        timestamp: Date.now(),
      };
      setGeneratedVoices(prev => [newVoice, ...prev]);
      setSelectedVoice(newVoice);
      toast({
        title: "Voice Generated!",
        description: "Your AI-generated voice is ready to play.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to generate voice. Please try again.",
        variant: "destructive",
      });
    },
  });

  const voices = [
    { 
      value: 'alloy', 
      label: 'Alloy', 
      description: 'Neutral, balanced voice',
      gender: 'Neutral',
      accent: 'American'
    },
    { 
      value: 'echo', 
      label: 'Echo', 
      description: 'Warm, engaging voice',
      gender: 'Male',
      accent: 'American'
    },
    { 
      value: 'fable', 
      label: 'Fable', 
      description: 'Storytelling voice',
      gender: 'Female',
      accent: 'British'
    },
    { 
      value: 'onyx', 
      label: 'Onyx', 
      description: 'Deep, authoritative voice',
      gender: 'Male',
      accent: 'American'
    },
    { 
      value: 'nova', 
      label: 'Nova', 
      description: 'Clear, professional voice',
      gender: 'Female',
      accent: 'American'
    },
    { 
      value: 'shimmer', 
      label: 'Shimmer', 
      description: 'Bright, energetic voice',
      gender: 'Female',
      accent: 'American'
    },
  ];

  const textTemplates = [
    {
      title: "Product Introduction",
      text: "Introducing our revolutionary new product that will transform the way you work. Experience innovation like never before with cutting-edge technology designed for the modern professional.",
      category: "Marketing"
    },
    {
      title: "Tutorial Narration",
      text: "Welcome to this step-by-step tutorial. Today, we'll walk through the process together, making it easy to understand and follow along. Let's get started with the basics.",
      category: "Education"
    },
    {
      title: "Podcast Intro",
      text: "Welcome back to our podcast, where we explore the latest trends and insights in technology and innovation. I'm your host, and today we have an exciting episode lined up for you.",
      category: "Podcast"
    },
    {
      title: "Brand Message",
      text: "At our company, we believe in creating solutions that make a real difference in people's lives. Our commitment to excellence drives everything we do, from product development to customer service.",
      category: "Branding"
    },
    {
      title: "Call to Action",
      text: "Don't miss out on this limited-time opportunity. Join thousands of satisfied customers who have already experienced the benefits. Take action today and see the difference for yourself.",
      category: "CTA"
    },
    {
      title: "Explainer Voice-over",
      text: "Understanding complex concepts doesn't have to be difficult. Through clear explanations and practical examples, we'll break down the information into digestible parts that anyone can understand.",
      category: "Explainer"
    },
  ];

  const watchedText = form.watch('text');
  const watchedSpeed = form.watch('speed');
  const recentVoiceGenerations = aiGenerations?.generations?.filter(gen => gen.type === 'voice') || [];

  const onSubmit = (data: VoiceForm) => {
    generateVoiceMutation.mutate(data);
  };

  const handlePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (newTime: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (newVolume: number) => {
    setVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
    }
  };

  const handleDownloadAudio = (audioUrl: string, text: string) => {
    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = `voice-${Date.now()}.mp3`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    toast({
      title: "Downloaded!",
      description: "Audio file saved to your device",
    });
  };

  const handleUseTemplate = (template: any) => {
    form.setValue('text', template.text);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCharacterCount = () => watchedText.length;
  const getEstimatedDuration = () => {
    // Rough estimate: average reading speed is about 150-160 words per minute
    const words = watchedText.split(' ').length;
    const baseMinutes = words / 150;
    const adjustedMinutes = baseMinutes / (watchedSpeed || 1);
    return Math.ceil(adjustedMinutes * 60); // Convert to seconds
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <Mic className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">AI Voice Generator</h3>
                <p className="text-sm text-muted-foreground">Convert text to natural-sounding speech</p>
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
                <AudioWaveform className="h-5 w-5" />
                <span>Voice Generation</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="text"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel>Text to Convert</FormLabel>
                          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                            <span>{getCharacterCount()}/4000 characters</span>
                            <span>~{getEstimatedDuration()}s</span>
                          </div>
                        </div>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder="Enter the text you want to convert to speech. Make sure to include proper punctuation for natural pauses and intonation..."
                            rows={6}
                            className="resize-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="voice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Voice Selection</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select voice" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {voices.map((voice) => (
                              <SelectItem key={voice.value} value={voice.value}>
                                <div className="flex items-center justify-between w-full">
                                  <div>
                                    <div className="font-medium">{voice.label}</div>
                                    <div className="text-xs text-muted-foreground">
                                      {voice.gender} • {voice.accent} • {voice.description}
                                    </div>
                                  </div>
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
                      control={form.control}
                      name="speed"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Speech Speed ({field.value}x)</FormLabel>
                          <FormControl>
                            <Slider
                              min={0.25}
                              max={4.0}
                              step={0.25}
                              value={[field.value || 1.0]}
                              onValueChange={(value) => field.onChange(value[0])}
                              className="w-full"
                            />
                          </FormControl>
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>0.25x</span>
                            <span>4.0x</span>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="format"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Audio Format</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select format" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="mp3">MP3 (Recommended)</SelectItem>
                              <SelectItem value="opus">Opus (High quality)</SelectItem>
                              <SelectItem value="aac">AAC (iOS compatible)</SelectItem>
                              <SelectItem value="flac">FLAC (Lossless)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={generateVoiceMutation.isPending}
                    className="w-full flex items-center space-x-2"
                  >
                    {generateVoiceMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Generating Voice...</span>
                      </>
                    ) : (
                      <>
                        <Brain className="h-4 w-4" />
                        <span>Generate Voice</span>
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
              <CardTitle className="text-sm">Text Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3">
                {textTemplates.map((template, index) => (
                  <div
                    key={index}
                    className="p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => handleUseTemplate(template)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <h4 className="text-sm font-medium">{template.title}</h4>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {template.text}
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

        {/* Audio Player */}
        <div className="space-y-6">
          {selectedVoice ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Generated Voice</CardTitle>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownloadAudio(selectedVoice.audioUrl, selectedVoice.text)}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Audio Element */}
                  <audio
                    ref={audioRef}
                    src={selectedVoice.audioUrl}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={() => setIsPlaying(false)}
                    preload="metadata"
                  />

                  {/* Custom Audio Player */}
                  <div className="space-y-4">
                    {/* Play Controls */}
                    <div className="flex items-center justify-center space-x-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSeek(0)}
                      >
                        <RotateCcw className="h-4 w-4" />
                      </Button>
                      <Button
                        size="lg"
                        onClick={handlePlayPause}
                        className="rounded-full w-12 h-12"
                      >
                        {isPlaying ? (
                          <Pause className="h-6 w-6" />
                        ) : (
                          <Play className="h-6 w-6" />
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleMuteToggle}
                      >
                        {isMuted ? (
                          <VolumeX className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-muted-foreground">
                          {formatTime(currentTime)}
                        </span>
                        <Slider
                          value={[currentTime]}
                          max={duration || 100}
                          step={0.1}
                          onValueChange={(value) => handleSeek(value[0])}
                          className="flex-1"
                        />
                        <span className="text-xs text-muted-foreground">
                          {formatTime(duration)}
                        </span>
                      </div>

                      {/* Volume Control */}
                      <div className="flex items-center space-x-2">
                        <Volume2 className="h-4 w-4 text-muted-foreground" />
                        <Slider
                          value={[volume]}
                          max={1}
                          step={0.1}
                          onValueChange={(value) => handleVolumeChange(value[0])}
                          className="w-24"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Voice Details */}
                  <div className="space-y-3 p-4 bg-muted rounded-lg">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Voice:</span>
                      <span className="font-medium capitalize">{selectedVoice.voice}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Speed:</span>
                      <span className="font-medium">{selectedVoice.speed}x</span>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm text-muted-foreground">Text:</Label>
                      <p className="text-sm bg-background p-3 rounded border line-clamp-3">
                        {selectedVoice.text}
                      </p>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button size="sm" className="flex-1">
                      <Sparkles className="h-4 w-4 mr-1" />
                      Use in Video
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <RotateCcw className="h-4 w-4 mr-1" />
                      Regenerate
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <Mic className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Generate voice to hear it here
                </p>
              </CardContent>
            </Card>
          )}

          {/* Voice History */}
          {generatedVoices.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Recent Voices</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {generatedVoices.slice(0, 5).map((voice, index) => (
                    <div
                      key={index}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedVoice?.timestamp === voice.timestamp
                          ? 'border-primary bg-primary/5'
                          : 'hover:bg-muted/50'
                      }`}
                      onClick={() => setSelectedVoice(voice)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-medium capitalize">{voice.voice}</span>
                            <Badge variant="outline" className="text-xs">
                              {voice.speed}x
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {voice.text}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedVoice(voice);
                            setTimeout(handlePlayPause, 100);
                          }}
                        >
                          <Play className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent AI Generations */}
          {recentVoiceGenerations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Previous Generations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {recentVoiceGenerations.slice(0, 5).map((generation, index) => (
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
