import Favourite from '../models/favourite.js';
import Movie from '../models/Movies.js';

// @desc Add a movie to favorites
// @route POST /api/favorites/:movieId
// @access Private
export const addFavorite = async (req, res) => {
  const { movieId } = req.params;
  const userId = req.user.id;

  try {
    // Check if movie exists
    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found.' });
    }

    // Check if already favorited
    const existing = await Favourite.findOne({ userId, movieId });
    if (existing) {
      return res.status(409).json({ message: 'Movie already in favorites.' });
    }

    const newFavorite = new Favourite({ userId, movieId });
    await newFavorite.save();

    res.status(201).json({ message: 'Movie added to favorites.', favorite: newFavorite });
  } catch (error) {
    console.error('Error adding to favorites:', error);
    res.status(500).json({ message: 'Server error while adding to favorites.' });
  }
};

// @desc Remove a movie from favorites
// @route DELETE /api/favorites/:movieId
// @access Private
export const removeFavorite = async (req, res) => {
  const { movieId } = req.params;
  const userId = req.user.id;

  try {
    const removed = await Favourite.findOneAndDelete({ userId, movieId });

    if (!removed) {
      return res.status(404).json({ message: 'Movie not found in favorites.' });
    }

    res.status(200).json({ message: 'Movie removed from favorites.' });
  } catch (error) {
    console.error('Error removing from favorites:', error);
    res.status(500).json({ message: 'Server error while removing from favorites.' });
  }
};

// @desc Get all favorites for the logged-in user
// @route GET /api/favorites
// @access Private
export const getUserFavorites = async (req, res) => {
  const userId = req.user.id;

  try {
    const favorites = await Favourite.find({ userId }).populate('movieId');
    const movies = favorites.map((f) => f.movieId);
    res.status(200).json(movies);
  } catch (error) {
    console.error('Error fetching favorites:', error);
    res.status(500).json({ message: 'Server error while fetching favorites.' });
  }
};

// @desc Check if a movie is favorited
// @route GET /api/favorites/status/:movieId
// @access Private
export const getFavoriteStatus = async (req, res) => {
  const userId = req.user.id;
  const { movieId } = req.params;

  try {
    const favorite = await Favourite.findOne({ userId, movieId });
    res.status(200).json({ isFavorite: !!favorite });
  } catch (error) {
    console.error('Error checking favorite status:', error);
    res.status(500).json({ message: 'Server error while checking favorite status.' });
  }
};
