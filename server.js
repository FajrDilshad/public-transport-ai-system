import express from 'express';
import session from 'express-session';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({
  secret: process.env.SESSION_SECRET || 'transport-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// Import routes
import authRoutes from './routes/auth.js';
import trackingRoutes from './routes/tracking.js';
import routeRoutes from './routes/routes.js';
import chatbotRoutes from './routes/chatbot.js';
import emergencyRoutes from './routes/emergency.js';
import carbonRoutes from './routes/carbon.js';
import preferencesRoutes from './routes/preferences.js';
import adminRoutes from './routes/admin.js';
import crowdRoutes from './routes/crowd.js';
import heatmapRoutes from './routes/heatmap.js';

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/tracking', trackingRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/carbon', carbonRoutes);
app.use('/api/preferences', preferencesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/crowd', crowdRoutes);
app.use('/api/heatmap', heatmapRoutes);

// Serve main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📍 Public Transport AI System is live!`);
});
