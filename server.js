// Imports
import dotenv from 'dotenv';
// Load environment variables from .env file
dotenv.config(); // Ensure this is at the top to load environment variables

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path'; // Needed for path.join and handling file paths

// ES Module equivalent for __dirname (required when using 'import' statements)
import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Import your route handlers
import authRoutes from './routes/usersRoutes.js';
import watchListRoutes from './routes/watchListRoute.js';
import moviesRoutes from './routes/moviesRoute.js';
import reviewRoutes from './routes/reviewRoute.js'; // Import review routes
import favouritesRoute from './routes/favouritesRoute.js'; // Import favourite routes


// Import your middleware
import { authMiddleware } from './middleware/authMiddleware.js';
import errorHandler from './middleware/errorHandler.js';

// Initialize Express app
const app = express();

// Configuration constants
const PORT = process.env.PORT || 5000;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/Movies-recommendation-app';


app.use(express.json());

// Configure CORS for your frontend
// Ensure this matches the exact URL where your frontend is running
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));

// --- API Routes ---
// These routes handle your API endpoints and should typically come BEFORE any static file serving.

app.use('/api/auth', authRoutes); // User authentication routes
app.use('/api/watchList', authMiddleware, watchListRoutes); // Watchlist routes, protected by authMiddleware
app.use('/api/movies', moviesRoutes); // Movie data routes
app.use('/api/review', authMiddleware, reviewRoutes); // Review routes, protected by authMiddleware
app.use('/api/favourite', authMiddleware, favouritesRoute); // Favourite movies routes, protected by authMiddleware

// Simple root endpoint for API status check
app.get('/', (req, res) => {
  res.send('🎬 Movie Recommendation Platform API is running');
});


app.use(express.static(path.join(__dirname, 'build')));



// --- Error Handling Middleware ---
// This should be the last middleware in your chain to catch any errors
app.use(errorHandler);

// --- Database Connection and Server Start ---
mongoose.connect(MONGO_URL)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => console.error('❌ MongoDB connection error:', err.message));