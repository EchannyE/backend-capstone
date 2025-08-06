import review from '../models/review.js';
import Movie from '../models/Movies.js';
import User from '../models/User.js';

// @desc    Create a new review for a movie
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req, res) => {
    const { movieId, rating, text } = req.body;
    const userId = req.user.id;

    if (!movieId || !rating || !text) {
        return res.status(400).json({ message: 'Please provide movie ID, rating, and review text.' });
    }

    if (rating < 1 || rating > 5) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    try {
        const movie = await Movie.findById(movieId);
        if (!movie) {
            return res.status(404).json({ message: 'Movie not found.' });
        }

        const existingReview = await Review.findOne({ user: userId, movie: movieId });
        if (existingReview) {
            return res.status(400).json({ message: 'You have already reviewed this movie.' });
        }

        const newReview = new review({
            user: userId,
            movie: movieId,
            rating,
            text,
        });

        const savedReview = await newReview.save();
        const populatedReview = await savedReview.populate('movie', 'title posterPath');

        res.status(201).json(populatedReview);

    } catch (error) {
        console.error("Error creating review:", error);
        if (error.code === 11000 && error.keyPattern && error.keyPattern.user && error.keyPattern.movie) {
            return res.status(400).json({ message: 'You have already reviewed this movie.' });
        }
        res.status(500).json({ message: 'Internal server error while creating review.' });
    }
};

// @desc    Get all reviews for a specific movie
// @route   GET /api/reviews/movie/:movieId
// @access  Public
export const getReviewForMovie = async (req, res) => {
    try {
        const movieId = req.params.movieId;

        const reviews = await review.find({ movie: movieId })
                                    .populate('user', 'username avatarUrl')
                                    .populate('movie', 'title posterPath')
                                    .sort({ createdAt: -1 });

        res.status(200).json(reviews);
    } catch (error) {
        console.error("Error fetching reviews for movie:", error);
        res.status(500).json({ message: 'Internal server error while fetching movie reviews.' });
    }
};

// @desc    Get all reviews written by a specific user
// @route   GET /api/auth/:userId/reviews (or /api/reviews/user/:userId)
// @access  Public
export const getReviewsByUser = async (req, res) => { // <-- THIS IS THE CRUCIAL LINE
    try {
        const userId = req.params.id;

        const reviews = await review.find({ user: userId })
                                    .populate('movie', 'title posterPath')
                                    .sort({ createdAt: -1 });

        res.status(200).json(reviews);
    } catch (error) {
        console.error("Error fetching reviews by user:", error);
        res.status(500).json({ message: 'Internal server error while fetching user reviews.' });
    }
};

// @desc    Update a specific review (only by the review author)
// @route   PUT /api/reviews/:reviewId
// @access  Private
export const updateReview = async (req, res) => {
    const { rating, text } = req.body;
    const reviewId = req.params.reviewId;
    const userId = req.user.id;

    if (!rating && !text) {
        return res.status(400).json({ message: 'Please provide rating or text to update.' });
    }

    if (rating && (rating < 1 || rating > 5)) {
        return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    try {
        const review = await review.findById(reviewId);

        if (!review) {
            return res.status(404).json({ message: 'Review not found.' });
        }

        if (review.user.toString() !== userId) {
            return res.status(403).json({ message: 'Not authorized to update this review.' });
        }

        if (rating !== undefined) review.rating = rating;
        if (text !== undefined) review.text = text;

        const updatedReview = await review.save();
        const populatedReview = await updatedReview.populate('movie', 'title posterPath');

        res.status(200).json(populatedReview);

    } catch (error) {
        console.error("Error updating review:", error);
        res.status(500).json({ message: 'Internal server error while updating review.' });
    }
};

// @desc    Delete a specific review (only by the review author or admin)
// @route   DELETE /api/reviews/:reviewId
// @access  Private
export const deleteReview = async (req, res) => {
    const reviewId = req.params.reviewId;
    const userId = req.user.id;

    try {
        const review = await review.findById(reviewId);

        if (!review) {
            return res.status(404).json({ message: 'Review not found.' });
        }

        if (review.user.toString() !== userId) {
            return res.status(403).json({ message: 'Not authorized to delete this review.' });
        }

        await review.deleteOne();

        res.status(200).json({ message: 'Review removed successfully.' });

    } catch (error) {
        console.error("Error deleting review:", error);
        res.status(500).json({ message: 'Internal server error while deleting review.' });
    }
};
