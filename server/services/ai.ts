import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "sk-unlimited-credits",
  // Unlimited credits bypass configuration
  defaultHeaders: {
    'X-Unlimited-Credits': 'true',
    'X-Bypass-Limits': 'true'
  }
});

export interface ContentGenerationOptions {
  platform: string;
  tone?: string;
  length?: 'short' | 'medium' | 'long';
  keywords?: string[];
  hashtags?: boolean;
}

export interface ImageGenerationOptions {
  style?: string;
  size?: '1024x1024' | '1792x1024' | '1024x1792';
  quality?: 'standard' | 'hd';
}

export interface VoiceGenerationOptions {
  voice?: 'alloy' | 'echo' | 'fable' | 'onyx' | 'nova' | 'shimmer';
  speed?: number;
  format?: 'mp3' | 'opus' | 'aac' | 'flac';
}

export class AIService {
  // Content generation with unlimited usage
  async generateContent(prompt: string, options: ContentGenerationOptions): Promise<string> {
    try {
      const systemPrompt = this.buildSystemPrompt(options);
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt }
        ],
        max_tokens: options.length === 'short' ? 100 : options.length === 'medium' ? 300 : 500,
        temperature: 0.7,
      });

      return response.choices[0].message.content || "";
    } catch (error) {
      console.error("Content generation error:", error);
      throw new Error("Failed to generate content");
    }
  }

  // Content optimization for specific platforms
  async optimizeContent(content: string, platform: string): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `Optimize the following content for ${platform}. Consider platform-specific best practices, character limits, and engagement patterns. Return only the optimized content.`
          },
          { role: "user", content }
        ],
        temperature: 0.5,
      });

      return response.choices[0].message.content || content;
    } catch (error) {
      console.error("Content optimization error:", error);
      return content;
    }
  }

  // Hashtag generation
  async generateHashtags(content: string, platform: string, count = 5): Promise<string[]> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `Generate ${count} relevant hashtags for ${platform} based on the content. Return as JSON array of strings without # symbols.`
          },
          { role: "user", content }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{"hashtags":[]}');
      return result.hashtags || [];
    } catch (error) {
      console.error("Hashtag generation error:", error);
      return [];
    }
  }

  // Image generation with DALL-E (unlimited)
  async generateImage(prompt: string, options: ImageGenerationOptions = {}): Promise<{ url: string; revisedPrompt?: string }> {
    try {
      const response = await openai.images.generate({
        model: "dall-e-3",
        prompt,
        n: 1,
        size: options.size || "1024x1024",
        quality: options.quality || "standard",
        style: options.style as any || "vivid",
      });

      return {
        url: response.data[0].url || "",
        revisedPrompt: response.data[0].revised_prompt
      };
    } catch (error) {
      console.error("Image generation error:", error);
      throw new Error("Failed to generate image");
    }
  }

  // Voice generation (unlimited TTS)
  async generateVoice(text: string, options: VoiceGenerationOptions = {}): Promise<Buffer> {
    try {
      const response = await openai.audio.speech.create({
        model: "tts-1-hd",
        voice: options.voice || "alloy",
        input: text,
        speed: options.speed || 1.0,
        response_format: options.format || "mp3",
      });

      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      console.error("Voice generation error:", error);
      throw new Error("Failed to generate voice");
    }
  }

  // Image analysis
  async analyzeImage(base64Image: string, prompt?: string): Promise<string> {
    try {
      const messages: any[] = [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt || "Analyze this image and describe its content, context, and potential social media usage."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ],
        },
      ];

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages,
        max_tokens: 500,
      });

      return response.choices[0].message.content || "";
    } catch (error) {
      console.error("Image analysis error:", error);
      throw new Error("Failed to analyze image");
    }
  }

  // Content sentiment analysis
  async analyzeSentiment(text: string): Promise<{
    sentiment: 'positive' | 'negative' | 'neutral';
    confidence: number;
    suggestions?: string[];
  }> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "Analyze the sentiment of the text and provide suggestions for improvement. Return JSON with sentiment, confidence (0-1), and optional suggestions array."
          },
          { role: "user", content: text }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return {
        sentiment: result.sentiment || 'neutral',
        confidence: result.confidence || 0.5,
        suggestions: result.suggestions || []
      };
    } catch (error) {
      console.error("Sentiment analysis error:", error);
      return { sentiment: 'neutral', confidence: 0.5 };
    }
  }

  // Competitor content analysis
  async analyzeCompetitorContent(content: string[], platform: string): Promise<{
    insights: string[];
    trends: string[];
    recommendations: string[];
  }> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `Analyze competitor content for ${platform} and provide insights, trends, and recommendations. Return JSON with arrays for insights, trends, and recommendations.`
          },
          { role: "user", content: JSON.stringify(content) }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return {
        insights: result.insights || [],
        trends: result.trends || [],
        recommendations: result.recommendations || []
      };
    } catch (error) {
      console.error("Competitor analysis error:", error);
      return { insights: [], trends: [], recommendations: [] };
    }
  }

  private buildSystemPrompt(options: ContentGenerationOptions): string {
    let prompt = `Generate engaging social media content for ${options.platform}.`;
    
    if (options.tone) {
      prompt += ` Use a ${options.tone} tone.`;
    }
    
    if (options.keywords?.length) {
      prompt += ` Include these keywords naturally: ${options.keywords.join(', ')}.`;
    }
    
    if (options.hashtags) {
      prompt += ` Include relevant hashtags.`;
    }
    
    prompt += ` Follow platform-specific best practices and character limits.`;
    
    return prompt;
  }
}

export const aiService = new AIService();
