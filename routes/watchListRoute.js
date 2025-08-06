import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import {
    addMovieToWatchList,
    removeMovieFromWatchList,
    getWatchListByUserId
} from '../controllers/watchListController.js'; // Ensure this matches your controller filename
import { clearWatchListForUser } from '../controllers/watchListController.js'; // Import the new controller function

const router = express.Router();

// Add a movie to watchlist (requires authentication)
router.post('/', authMiddleware, addMovieToWatchList);


router.delete('/all', authMiddleware, clearWatchListForUser);

// Remove a movie from watchlist (requires authentication)
router.delete('/:movieId', authMiddleware, removeMovieFromWatchList);

// Get a specific user's watchlist (can be public or private based on requirements)
// For Profile.jsx, it will now call this endpoint
router.get('/user/:userId', getWatchListByUserId);

export default router;
