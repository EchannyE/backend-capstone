import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

import User from '../models/User.js';
import review from '../models/review.js'; // Ensure Review model is imported if used directly
import { authMiddleware } from '../middleware/authMiddleware.js';
import {
    getFollowers,
    getFollowing,
    followUser,
    unfollowUser,
    // Add register, login, getUserProfile, updateUserProfile, deleteUserAccount if they are in Users.js
    register,
    login,
    getUserProfile,
    updateUserProfile,
    deleteUserAccount
} from '../controllers/Users.js'; // Your Users controller
import { getReviewsByUser } from '../controllers/reviewController.js'; // <-- Corrected import for review controller

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

// === Public Auth Routes ===
router.post('/register', register);
router.post('/login', login);

// === Protected Auth Routes ===
router.use(authMiddleware); // Apply middleware so all routes below require a valid token

router.get('/current', getUserProfile);
router.put('/me', updateUserProfile);
router.delete('/me', deleteUserAccount);

router.get('/:id', async (req, res) => {
    try {
      const user = await User.findById(req.params.id).select('-password');
      if (!user) return res.status(404).json({ message: 'User not found' });
      res.json(user);
    } catch (err) {
      console.error(err);
      if (err.kind === 'ObjectId') {
        return res.status(400).json({ message: 'Invalid User ID' });
      }
      res.status(500).json({ message: 'Internal server error' });
    }
});


// User-specific data routes
router.get('/:id/reviews', getReviewsByUser); // <-- ENSURE THIS LINE IS PRESENT AND CORRECT

// IMPORTANT: These should ideally be in moviesRoutes.js and mounted under /api/movies
// If they are still here as placeholders, ensure they are correctly implemented
// router.get('/:id/uploaded-movies', async (req, res) => { /* ... fetch movies uploaded by user req.params.id ... */ });
// router.get('/:id/recommendations', async (req, res) => { /* ... fetch recommendations for user req.params.id ... */ });


router.get('/:id/followers', getFollowers);
router.get('/:id/following', getFollowing);
router.post('/:id/follow', followUser);
router.delete('/:id/unfollow', unfollowUser);

export default router;
