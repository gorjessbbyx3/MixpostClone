import express from 'express';
import session from 'express-session';
import cors from 'cors';
import { createServer } from 'http';
import routes from './routes';
import { setupVite, serveStatic } from './vite';

const app = express();
const PORT = process.env.PORT || 3000;
const server = createServer(app);

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'postiz-session-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
}));

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5000',
  credentials: true,
}));

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// API routes
app.use(routes);

// Development middleware
if (process.env.NODE_ENV !== 'production') {
  await setupVite(app, server);
} else {
  // Production static files
  serveStatic(app);
}

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Postiz server running on port ${PORT}`);
  console.log(`📱 Frontend URL: http://localhost:${PORT}`);
  console.log(`🤖 AI Services: ${process.env.OPENAI_API_KEY ? '✅ OpenAI' : '❌ OpenAI'} | ${process.env.XAI_API_KEY ? '✅ Grok' : '❌ Grok'}`);
  console.log(`🔗 Social Platforms: Facebook & Instagram Only`);
});
