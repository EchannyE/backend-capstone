import express from 'express';
import {
    createReview,
    getReviewForMovie,
    updateReview,
    deleteReview,
    getReviewsByUser
} from '../controllers/reviewController.js'; 
import { authMiddleware } from '../middleware/authMiddleware.js'; 

const router = express.Router();

// Route to create a new review (requires authentication)
router.post('/', authMiddleware, createReview);

// Route to get all reviews for a specific movie (public)
router.get('/movie/:movieId', getReviewForMovie);

// Route to get all reviews by a specific user (public)
router.get('/user/:userId', getReviewsByUser);


// Route to update a review (requires authentication and ownership)
router.put('/:reviewId', authMiddleware, updateReview);

// Route to delete a review (requires authentication and ownership)
router.delete('/:reviewId', authMiddleware, deleteReview);

export default router;
