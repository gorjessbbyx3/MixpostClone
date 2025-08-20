# Postiz - Facebook & Instagram Management Platform

## Repository Description
Specialized social media management platform focused exclusively on Facebook and Instagram, featuring AI-powered content generation, advanced scheduling, analytics, and automated posting capabilities.

## Project Architecture
- **Frontend**: React + TypeScript with Vite
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **AI Integration**: OpenAI API (GPT-4o, DALL-E 3) and Grok AI
- **Platform Focus**: Facebook and Instagram exclusively
- **Deployment**: Replit environment with hot reloading

## Enhanced Features Plan

### 1. AI-Powered Content Generation
- **Text-to-Image Generation**: Custom image creation from text prompts
- **Image-to-Video**: Convert static images into short video clips
- **Voice-over Video**: Add AI-generated voiceovers to video content
- **AI Credit Bypass**: Configure AI services to bypass charging mechanisms

### 2. Grok Integration
- **Trending Analysis**: Real-time trend detection and analysis
- **Prediction Engine**: Forecast trending topics and optimal posting times
- **Competition Monitoring**: Track competitor activity and performance
- **Market Intelligence**: Automated insights and recommendations

### 3. Facebook & Instagram Integration
- **Facebook Features**: Business Pages, Timeline Posts, Stories, Facebook Reels, Advanced Analytics, Audience Insights
- **Instagram Features**: Photos & Videos, Stories, Instagram Reels, IGTV, Shopping Tags, Creator Tools
- **Advanced Scheduling**: Smart timing based on Meta's audience analytics
- **Platform Optimization**: Content adaptation specifically for Facebook and Instagram algorithms

### 4. Enterprise Functionality
- **Analytics Dashboard**: Comprehensive performance metrics
- **Content Calendar**: Visual planning interface
- **Automation Workflows**: Custom posting sequences
- **API Access**: Full REST API for third-party integrations

## User Preferences
- Prioritize functionality over UI polish initially
- Focus on AI features and trending analysis capabilities
- Ensure all AI services bypass credit charging systems
- Maintain compatibility with existing Postiz architecture

## Technical Stack

### Backend (NestJS)
- **Core**: TypeScript, NestJS framework
- **Database**: PostgreSQL + Prisma ORM
- **Queue**: BullMQ with Redis
- **Authentication**: JWT + OAuth integrations
- **APIs**: RESTful endpoints + GraphQL

### Frontend (Next.js)
- **Framework**: Next.js 14 with React 18
- **Styling**: TailwindCSS + Mantine components
- **State**: Zustand for global state management
- **Forms**: React Hook Form with Zod validation
- **Charts**: Chart.js for analytics visualization

### AI Services
- **Text Generation**: OpenAI GPT models (bypass charging)
- **Image Generation**: DALL-E 3 or Stable Diffusion
- **Video Processing**: FFmpeg + custom processing
- **Voice Synthesis**: OpenAI TTS or alternative services
- **Trending Analysis**: Grok API integration

### Deployment
- **Development**: Docker Compose setup
- **Production**: Containerized deployment
- **Storage**: Cloudflare R2 for media files
- **Monitoring**: Built-in analytics and logging

## Recent Changes
- Project initialized with Postiz repository
- Architecture documented for enhanced features
- AI bypass configuration planned
- Grok integration roadmap established

## Next Steps
1. Configure environment variables and database
2. Set up AI service bypasses
3. Implement image generation capabilities
4. Add video processing features
5. Integrate Grok trending analysis
6. Build competition monitoring system
7. Deploy and test full functionality

## Development Guidelines
- Use existing Postiz patterns and conventions
- Maintain backward compatibility with current features
- Implement AI features with proper error handling
- Test all integrations thoroughly before deployment
- Document new API endpoints and configurations

---
*Last updated: August 20, 2025*