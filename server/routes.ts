import express from 'express';
import { z } from 'zod';
import { authMiddleware, optionalAuth, type AuthRequest } from './middleware/auth';
import { storage } from './storage';
import { insertUserSchema, insertPostSchema, insertSocialAccountSchema, insertMediaFileSchema, insertCompetitorSchema } from '@shared/schema';
import { aiService } from './services/ai';
import { grokService } from './services/grok';
import { socialMediaService } from './services/social-media';
import { schedulerService } from './services/scheduler';
import { analyticsService } from './services/analytics';
import { mediaService } from './services/media';
import bcrypt from 'bcrypt';

const router = express.Router();

// Authentication routes
router.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await storage.getUserByEmail(email);
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    (req.session as any).userId = user.id;
    res.json({ 
      user: { 
        id: user.id, 
        username: user.username, 
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar
      } 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/api/auth/register', async (req, res) => {
  try {
    const userData = insertUserSchema.parse(req.body);
    
    // Check if user exists
    const existingUser = await storage.getUserByEmail(userData.email);
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const user = await storage.createUser({
      ...userData,
      password: hashedPassword,
      aiCreditsUnlimited: true, // Enable unlimited AI credits
    });

    (req.session as any).userId = user.id;
    res.json({ 
      user: { 
        id: user.id, 
        username: user.username, 
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar
      } 
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true });
  });
});

router.get('/api/auth/me', authMiddleware, async (req: AuthRequest, res) => {
  const user = await storage.getUser(req.user!.id);
  if (user) {
    res.json({ 
      user: { 
        id: user.id, 
        username: user.username, 
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        aiCreditsUnlimited: user.aiCreditsUnlimited
      } 
    });
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

// Social Media Platform OAuth
router.get('/api/oauth/:platform', authMiddleware, (req: AuthRequest, res) => {
  try {
    const { platform } = req.params;
    const redirectUri = `${process.env.FRONTEND_URL}/settings?tab=accounts`;
    
    const authUrl = socialMediaService.getOAuthUrl(platform, redirectUri);
    res.json({ authUrl });
  } catch (error) {
    console.error('OAuth URL error:', error);
    res.status(400).json({ error: error.message });
  }
});

router.post('/api/oauth/:platform/callback', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { platform } = req.params;
    const { code } = req.body;
    
    // Exchange code for token (implementation depends on platform)
    // This is simplified - real implementation would handle each platform's OAuth flow
    const accountData = {
      userId: req.user!.id,
      platform,
      accountId: 'dummy_account_id',
      username: 'connected_user',
      displayName: 'Connected User',
      accessToken: 'dummy_access_token',
      refreshToken: 'dummy_refresh_token',
    };

    const account = await storage.createSocialAccount(accountData);
    res.json({ account });
  } catch (error) {
    console.error('OAuth callback error:', error);
    res.status(500).json({ error: 'Failed to connect account' });
  }
});

// Social Accounts
router.get('/api/social-accounts', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const accounts = await storage.getSocialAccounts(req.user!.id);
    res.json({ accounts });
  } catch (error) {
    console.error('Get social accounts error:', error);
    res.status(500).json({ error: 'Failed to get social accounts' });
  }
});

router.delete('/api/social-accounts/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    await storage.deleteSocialAccount(parseInt(id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete social account error:', error);
    res.status(500).json({ error: 'Failed to delete social account' });
  }
});

// Posts
router.get('/api/posts', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { limit = '50', offset = '0' } = req.query;
    const posts = await storage.getPosts(req.user!.id, parseInt(limit as string), parseInt(offset as string));
    res.json({ posts });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ error: 'Failed to get posts' });
  }
});

router.post('/api/posts', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const postData = insertPostSchema.parse({
      ...req.body,
      userId: req.user!.id,
    });

    const post = await storage.createPost(postData);
    res.json({ post });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

router.put('/api/posts/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const post = await storage.updatePost(parseInt(id), updates);
    res.json({ post });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ error: 'Failed to update post' });
  }
});

router.delete('/api/posts/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    await storage.deletePost(parseInt(id));
    res.json({ success: true });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

// Scheduling
router.post('/api/posts/:id/schedule', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { scheduledAt } = req.body;
    
    const post = await storage.updatePost(parseInt(id), {
      scheduledAt: new Date(scheduledAt),
      status: 'scheduled',
    });
    
    res.json({ post });
  } catch (error) {
    console.error('Schedule post error:', error);
    res.status(500).json({ error: 'Failed to schedule post' });
  }
});

router.post('/api/schedule/bulk', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { posts, startDate, options } = req.body;
    
    const scheduledPosts = await schedulerService.scheduleBulkPosts(
      req.user!.id,
      posts,
      new Date(startDate),
      options
    );
    
    res.json({ posts: scheduledPosts });
  } catch (error) {
    console.error('Bulk schedule error:', error);
    res.status(500).json({ error: 'Failed to schedule bulk posts' });
  }
});

router.get('/api/schedule/analytics', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const analytics = await schedulerService.getSchedulingAnalytics(req.user!.id);
    res.json({ analytics });
  } catch (error) {
    console.error('Schedule analytics error:', error);
    res.status(500).json({ error: 'Failed to get scheduling analytics' });
  }
});

// AI Content Generation
router.post('/api/ai/generate-content', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { prompt, platform, options = {} } = req.body;
    
    const content = await aiService.generateContent(prompt, { platform, ...options });
    
    // Track AI generation
    await storage.createAiGeneration({
      userId: req.user!.id,
      type: 'text',
      prompt,
      result: content,
      service: 'openai',
      status: 'completed',
      bypassCredits: true, // Unlimited usage
    });
    
    res.json({ content });
  } catch (error) {
    console.error('AI content generation error:', error);
    res.status(500).json({ error: 'Failed to generate content' });
  }
});

router.post('/api/ai/optimize-content', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { content, platform } = req.body;
    
    const optimizedContent = await aiService.optimizeContent(content, platform);
    res.json({ content: optimizedContent });
  } catch (error) {
    console.error('AI content optimization error:', error);
    res.status(500).json({ error: 'Failed to optimize content' });
  }
});

router.post('/api/ai/generate-hashtags', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { content, platform, count = 5 } = req.body;
    
    const hashtags = await aiService.generateHashtags(content, platform, count);
    res.json({ hashtags });
  } catch (error) {
    console.error('AI hashtag generation error:', error);
    res.status(500).json({ error: 'Failed to generate hashtags' });
  }
});

router.post('/api/ai/generate-image', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { prompt, options = {} } = req.body;
    
    const result = await aiService.generateImage(prompt, options);
    
    // Track AI generation
    await storage.createAiGeneration({
      userId: req.user!.id,
      type: 'image',
      prompt,
      result: result.url,
      service: 'dall-e-3',
      status: 'completed',
      bypassCredits: true, // Unlimited usage
    });
    
    res.json(result);
  } catch (error) {
    console.error('AI image generation error:', error);
    res.status(500).json({ error: 'Failed to generate image' });
  }
});

router.post('/api/ai/generate-voice', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { text, options = {} } = req.body;
    
    const audioBuffer = await aiService.generateVoice(text, options);
    
    // Track AI generation
    await storage.createAiGeneration({
      userId: req.user!.id,
      type: 'voice',
      prompt: text,
      result: 'audio_generated',
      service: 'openai-tts',
      status: 'completed',
      bypassCredits: true, // Unlimited usage
    });
    
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Length': audioBuffer.length,
    });
    res.send(audioBuffer);
  } catch (error) {
    console.error('AI voice generation error:', error);
    res.status(500).json({ error: 'Failed to generate voice' });
  }
});

router.post('/api/ai/analyze-sentiment', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { text } = req.body;
    
    const sentiment = await aiService.analyzeSentiment(text);
    res.json({ sentiment });
  } catch (error) {
    console.error('AI sentiment analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze sentiment' });
  }
});

// Media Management
router.post('/api/media/upload', authMiddleware, async (req: AuthRequest, res) => {
  try {
    // This would handle file upload - simplified for now
    const { filename, mimeType, size } = req.body;
    
    const mediaFile = await storage.createMediaFile({
      userId: req.user!.id,
      filename,
      originalName: filename,
      mimeType,
      size,
      url: `https://storage.example.com/${filename}`,
    });
    
    res.json({ file: mediaFile });
  } catch (error) {
    console.error('Media upload error:', error);
    res.status(500).json({ error: 'Failed to upload media' });
  }
});

router.get('/api/media', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const mediaFiles = await storage.getMediaFiles(req.user!.id);
    res.json({ files: mediaFiles });
  } catch (error) {
    console.error('Get media error:', error);
    res.status(500).json({ error: 'Failed to get media files' });
  }
});

router.post('/api/media/generate-video', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { imageUrl, options = {} } = req.body;
    
    const result = await mediaService.generateVideoFromImage(imageUrl, options);
    
    // Track AI generation
    await storage.createAiGeneration({
      userId: req.user!.id,
      type: 'video',
      prompt: `Generate video from image: ${imageUrl}`,
      result: result.videoUrl,
      service: 'runwayml',
      status: 'completed',
      bypassCredits: true, // Unlimited usage
    });
    
    res.json(result);
  } catch (error) {
    console.error('Video generation error:', error);
    res.status(500).json({ error: 'Failed to generate video' });
  }
});

// Grok Integration
router.get('/api/grok/trends/:platform', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { platform } = req.params;
    const { timeframe = '24h' } = req.query;
    
    const trends = await grokService.analyzeTrends(platform, timeframe as string);
    
    // Store trending topics
    for (const trend of trends) {
      await storage.createTrendingTopic({
        topic: trend.trend,
        platform,
        volume: trend.volume,
        sentiment: trend.sentiment,
        predictions: trend.predictions,
      });
    }
    
    res.json({ trends });
  } catch (error) {
    console.error('Grok trends error:', error);
    res.status(500).json({ error: 'Failed to analyze trends' });
  }
});

router.post('/api/grok/predict-market', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { industry, keywords } = req.body;
    
    const predictions = await grokService.predictMarketTrends(industry, keywords);
    res.json({ predictions });
  } catch (error) {
    console.error('Grok market prediction error:', error);
    res.status(500).json({ error: 'Failed to predict market trends' });
  }
});

router.post('/api/grok/analyze-competitors', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { competitors, platform } = req.body;
    
    const insights = await grokService.analyzeCompetitors(competitors, platform);
    res.json({ insights });
  } catch (error) {
    console.error('Grok competitor analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze competitors' });
  }
});

router.post('/api/grok/predict-content', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { content, platform, targetAudience } = req.body;
    
    const prediction = await grokService.predictContentPerformance(content, platform, targetAudience);
    res.json({ prediction });
  } catch (error) {
    console.error('Grok content prediction error:', error);
    res.status(500).json({ error: 'Failed to predict content performance' });
  }
});

// Analytics
router.get('/api/analytics/dashboard', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    
    const analytics = await analyticsService.getDashboardAnalytics(
      req.user!.id,
      timeframe as '7d' | '30d' | '90d' | '1y'
    );
    
    res.json({ analytics });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({ error: 'Failed to get dashboard analytics' });
  }
});

router.get('/api/analytics/realtime', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const engagement = await analyticsService.getRealtimeEngagement(req.user!.id);
    res.json({ engagement });
  } catch (error) {
    console.error('Realtime analytics error:', error);
    res.status(500).json({ error: 'Failed to get realtime engagement' });
  }
});

router.post('/api/analytics/sync', authMiddleware, async (req: AuthRequest, res) => {
  try {
    await analyticsService.syncPlatformAnalytics(req.user!.id);
    res.json({ success: true });
  } catch (error) {
    console.error('Analytics sync error:', error);
    res.status(500).json({ error: 'Failed to sync analytics' });
  }
});

router.get('/api/analytics/trending', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const { platforms } = req.query;
    const platformList = platforms ? (platforms as string).split(',') : undefined;
    
    const insights = await analyticsService.getTrendingInsights(platformList);
    res.json({ insights });
  } catch (error) {
    console.error('Trending insights error:', error);
    res.status(500).json({ error: 'Failed to get trending insights' });
  }
});

router.post('/api/analytics/export', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { format = 'json', timeframe = '30d' } = req.body;
    
    const exportData = await analyticsService.exportAnalytics(
      req.user!.id,
      format,
      timeframe
    );
    
    res.set({
      'Content-Type': exportData.mimeType,
      'Content-Disposition': `attachment; filename="${exportData.filename}"`,
    });
    
    res.send(exportData.data);
  } catch (error) {
    console.error('Analytics export error:', error);
    res.status(500).json({ error: 'Failed to export analytics' });
  }
});

// Competitors
router.get('/api/competitors', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const competitors = await storage.getCompetitors(req.user!.id);
    res.json({ competitors });
  } catch (error) {
    console.error('Get competitors error:', error);
    res.status(500).json({ error: 'Failed to get competitors' });
  }
});

router.post('/api/competitors', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const competitorData = insertCompetitorSchema.parse({
      ...req.body,
      userId: req.user!.id,
    });

    const competitor = await storage.createCompetitor(competitorData);
    res.json({ competitor });
  } catch (error) {
    console.error('Create competitor error:', error);
    res.status(500).json({ error: 'Failed to create competitor' });
  }
});

router.post('/api/competitors/analyze', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { competitorIds } = req.body;
    
    const analysis = await analyticsService.analyzeCompetitors(req.user!.id, competitorIds);
    res.json({ analysis });
  } catch (error) {
    console.error('Competitor analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze competitors' });
  }
});

// AI Generations History
router.get('/api/ai/generations', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const generations = await storage.getAiGenerations(req.user!.id);
    res.json({ generations });
  } catch (error) {
    console.error('Get AI generations error:', error);
    res.status(500).json({ error: 'Failed to get AI generations' });
  }
});

export default router;
