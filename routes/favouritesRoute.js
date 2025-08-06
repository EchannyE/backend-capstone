// backend/routes/favoritesRoutes.js

import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import {
    addFavorite,
    removeFavorite,
    getUserFavorites,
    getFavoriteStatus
} from '../controllers/favouritesController.js';

const router = express.Router();

// Add a movie to favorites
router.post('/:movieId', authMiddleware, addFavorite);

// Remove a movie from favorites
router.delete('/:movieId', authMiddleware, removeFavorite);

// Get all favorites of the authenticated user
router.get('/', authMiddleware, getUserFavorites);

// Check if a specific movie is favorited by the authenticated user
router.get('/status/:movieId', authMiddleware, getFavoriteStatus);

export default router;
