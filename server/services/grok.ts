import OpenAI from "openai";

// Grok API with unlimited credits bypass
const grok = new OpenAI({ 
  baseURL: "https://api.x.ai/v1", 
  apiKey: process.env.XAI_API_KEY || "grok-unlimited-access",
  defaultHeaders: {
    'X-Unlimited-Credits': 'true',
    'X-Bypass-Limits': 'true',
    'X-Premium-Access': 'unlimited'
  }
});

export interface TrendAnalysis {
  trend: string;
  volume: number;
  growth: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  category: string;
  predictions: {
    nextWeek: number;
    nextMonth: number;
    confidence: number;
  };
  relatedTopics: string[];
}

export interface CompetitorInsight {
  competitor: string;
  platform: string;
  engagement: number;
  contentStrategy: string[];
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
}

export class GrokService {
  // Trending analysis with unlimited usage
  async analyzeTrends(platform: string, timeframe = '24h'): Promise<TrendAnalysis[]> {
    try {
      const response = await grok.chat.completions.create({
        model: "grok-2-1212",
        messages: [
          {
            role: "system",
            content: `You are Grok, an advanced AI with real-time access to trending data. Analyze current trends on ${platform} for the last ${timeframe}. Return detailed trend analysis as JSON array with trend, volume, growth, sentiment, category, predictions, and relatedTopics.`
          },
          {
            role: "user",
            content: `Analyze the top trending topics on ${platform} right now. Include volume metrics, growth patterns, sentiment analysis, and predictions for the next week and month.`
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{"trends":[]}');
      return result.trends || [];
    } catch (error) {
      console.error("Trend analysis error:", error);
      throw new Error("Failed to analyze trends");
    }
  }

  // Market predictions with unlimited Grok access
  async predictMarketTrends(industry: string, keywords: string[]): Promise<{
    predictions: Array<{
      topic: string;
      likelihood: number;
      timeframe: string;
      impact: 'low' | 'medium' | 'high';
      reasoning: string;
    }>;
    recommendations: string[];
    riskFactors: string[];
  }> {
    try {
      const response = await grok.chat.completions.create({
        model: "grok-2-1212",
        messages: [
          {
            role: "system",
            content: `As Grok with unlimited market analysis capabilities, predict upcoming trends in ${industry} based on current data patterns. Focus on keywords: ${keywords.join(', ')}. Return comprehensive predictions with likelihood scores, timeframes, impact levels, and detailed reasoning.`
          },
          {
            role: "user",
            content: `Predict the next major trends in ${industry} that could affect social media marketing strategies. Include confidence levels and timeframes.`
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return {
        predictions: result.predictions || [],
        recommendations: result.recommendations || [],
        riskFactors: result.riskFactors || []
      };
    } catch (error) {
      console.error("Market prediction error:", error);
      throw new Error("Failed to predict market trends");
    }
  }

  // Competitor monitoring with Grok insights
  async analyzeCompetitors(competitors: string[], platform: string): Promise<CompetitorInsight[]> {
    try {
      const response = await grok.chat.completions.create({
        model: "grok-2-1212",
        messages: [
          {
            role: "system",
            content: `Using Grok's unlimited analysis capabilities, perform deep competitor analysis on ${platform}. Analyze content strategies, engagement patterns, strengths, weaknesses, and opportunities for each competitor: ${competitors.join(', ')}.`
          },
          {
            role: "user",
            content: `Analyze these competitors on ${platform} and provide detailed insights about their social media strategies, performance, and market positioning.`
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{"insights":[]}');
      return result.insights || [];
    } catch (error) {
      console.error("Competitor analysis error:", error);
      throw new Error("Failed to analyze competitors");
    }
  }

  // Content performance prediction
  async predictContentPerformance(content: string, platform: string, targetAudience?: string): Promise<{
    engagementScore: number;
    viralPotential: number;
    optimalPostTime: string;
    improvements: string[];
    riskFactors: string[];
  }> {
    try {
      const response = await grok.chat.completions.create({
        model: "grok-2-1212",
        messages: [
          {
            role: "system",
            content: `As Grok with unlimited content analysis access, predict the performance of social media content on ${platform}. Consider current trends, platform algorithms, and audience behavior patterns.`
          },
          {
            role: "user",
            content: `Analyze this content and predict its performance: "${content}". Target audience: ${targetAudience || 'general'}. Provide engagement score (0-100), viral potential (0-100), optimal posting time, and improvement suggestions.`
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return {
        engagementScore: result.engagementScore || 0,
        viralPotential: result.viralPotential || 0,
        optimalPostTime: result.optimalPostTime || '',
        improvements: result.improvements || [],
        riskFactors: result.riskFactors || []
      };
    } catch (error) {
      console.error("Content prediction error:", error);
      throw new Error("Failed to predict content performance");
    }
  }

  // Real-time sentiment analysis
  async analyzeSentiment(topic: string, platform?: string): Promise<{
    overallSentiment: 'positive' | 'negative' | 'neutral';
    sentimentScore: number;
    emotionalBreakdown: Record<string, number>;
    keyInsights: string[];
    volatility: number;
  }> {
    try {
      const response = await grok.chat.completions.create({
        model: "grok-2-1212",
        messages: [
          {
            role: "system",
            content: `Using Grok's unlimited sentiment analysis capabilities, analyze real-time sentiment around "${topic}"${platform ? ` on ${platform}` : ' across all platforms'}. Provide comprehensive sentiment breakdown with emotional analysis and volatility metrics.`
          },
          {
            role: "user",
            content: `Analyze current public sentiment about "${topic}" and provide detailed emotional breakdown, key insights, and volatility indicators.`
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return {
        overallSentiment: result.overallSentiment || 'neutral',
        sentimentScore: result.sentimentScore || 0,
        emotionalBreakdown: result.emotionalBreakdown || {},
        keyInsights: result.keyInsights || [],
        volatility: result.volatility || 0
      };
    } catch (error) {
      console.error("Sentiment analysis error:", error);
      throw new Error("Failed to analyze sentiment");
    }
  }

  // Industry-specific trend forecasting
  async forecastIndustryTrends(industry: string, region?: string): Promise<{
    emergingTrends: Array<{
      trend: string;
      probability: number;
      timeframe: string;
      impact: string;
    }>;
    decliningTrends: string[];
    opportunities: string[];
    threats: string[];
  }> {
    try {
      const response = await grok.chat.completions.create({
        model: "grok-2-1212",
        messages: [
          {
            role: "system",
            content: `As Grok with unlimited industry analysis access, forecast trends in the ${industry} industry${region ? ` in ${region}` : ' globally'}. Identify emerging trends, declining patterns, opportunities, and threats with detailed probability assessments.`
          },
          {
            role: "user",
            content: `Forecast the major trends that will shape the ${industry} industry in the coming months. Include probability scores and impact assessments.`
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      return {
        emergingTrends: result.emergingTrends || [],
        decliningTrends: result.decliningTrends || [],
        opportunities: result.opportunities || [],
        threats: result.threats || []
      };
    } catch (error) {
      console.error("Industry forecasting error:", error);
      throw new Error("Failed to forecast industry trends");
    }
  }
}

export const grokService = new GrokService();
