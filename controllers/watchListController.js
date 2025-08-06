import WatchList from '../models/WatchList.js';
import Movie from '../models/Movies.js';
import User from '../models/User.js';

// @desc Add a movie to a user's watchlist
export const addMovieToWatchList = async (req, res) => {
    const { movieId } = req.body;

    if (!req.user) {
        return res.status(401).json({ message: 'Unauthorized: User not authenticated.' });
    }

    const userId = req.user.id; // This will now safely work

    if (!movieId) {
        return res.status(400).json({ message: 'Movie ID is required.' });
    }

    try {
        const movie = await Movie.findById(movieId);
        if (!movie) {
            return res.status(404).json({ message: 'Movie not found.' });
        }

        const existingEntry = await WatchList.findOne({ userId, movieId });
        if (existingEntry) {
            return res.status(409).json({ message: 'Movie already in watchlist.' });
        }

        const newEntry = new WatchList({ userId, movieId });
        await newEntry.save();

        res.status(201).json({ message: 'Movie added to watchlist.', entry: newEntry });
    } catch (error) {
        console.error("Error adding movie to watchlist:", error);
        res.status(500).json({ message: 'Internal server error while adding to watchlist.' });
    }
};

// @desc Remove a movie from a user's watchlist
export const removeMovieFromWatchList = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: 'Unauthorized: User not authenticated.' });
    }

    const { movieId } = req.params;
    const userId = req.user.id;

    try {
        const result = await WatchList.deleteOne({ userId, movieId });
        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Movie not found in watchlist.' });
        }
        res.status(200).json({ message: 'Movie removed from watchlist.' });
    } catch (error) {
        console.error("Error removing movie from watchlist:", error);
        res.status(500).json({ message: 'Internal server error while removing from watchlist.' });
    }
};

// @desc Clear a user's watchlist
// This function clears the entire watchlist for the authenticated user
export const clearWatchListForUser = async (req, res) => {
    try {
        const userId = req.user.id;
        const result = await WatchList.deleteMany({ userId });

        res.status(200).json({
            message: 'Watchlist cleared successfully.',
            deletedCount: result.deletedCount
        });
    } catch (error) {
        console.error("Error clearing watchlist:", error);
        res.status(500).json({ message: 'Internal server error while clearing watchlist.' });
    }
};


// @desc Get a user's watchlist
export const getWatchListByUserId = async (req, res) => {
    try {
        const userId = req.params.userId;
        const watchlistEntries = await WatchList.find({ userId }).populate('movieId');
        const moviesInWatchlist = watchlistEntries.map(entry => entry.movieId);
        res.status(200).json(moviesInWatchlist);
    } catch (error) {
        console.error("Error fetching user watchlist:", error);
        res.status(500).json({ message: 'Internal server error while fetching watchlist.' });
    }
};
