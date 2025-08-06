// routes/movieRoute.js

import express from 'express';
import dotenv from 'dotenv';
dotenv.config();
import jwt from 'jsonwebtoken';
import Movie from '../models/Movies.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

// ================= PUBLIC ROUTES =====================

// @route   GET /api/movies
// @desc    Get all movies
router.get('/', async (req, res) => {
  try {
    const movies = await Movie.getAllMovies();
    res.status(200).json(movies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   GET /api/movies/:id
// @desc    Get movie by ID
router.get('/:id', async (req, res) => {
  try {
    const movie = await Movie.getMovieById(req.params.id);
    res.status(200).json(movie);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// @route   GET /api/movies/search
router.get('/search', async (req, res) => {
  const { title } = req.query;
  if (!title) {
    return res.status(400).json({ error: 'Title query parameter is required' });
  }
  try {
    const movies = await Movie.searchByTitle(title);
    res.status(200).json(movies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   GET /api/movies/top-rated
router.get('/top-rated', async (req, res) => {
  const { limit } = req.query;
  try {
    const movies = await Movie.getTopRated(limit ? parseInt(limit) : 10);
    res.status(200).json(movies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   GET /api/movies/popularity
router.get('/popularity', async (req, res) => {
  const { minPopularity } = req.query;
  if (!minPopularity) {
    return res.status(400).json({ error: 'minPopularity query parameter is required' });
  }
  try {
    const movies = await Movie.getMoviesByPopularity(parseFloat(minPopularity));
    res.status(200).json(movies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// @route   GET /api/movies/release-year/:year
router.get('/release-year/:year', async (req, res) => {
  try {
    const movies = await Movie.getMoviesByReleaseYear(req.params.year);
    res.status(200).json(movies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= PROTECTED ROUTES =================

// Apply authMiddleware only below this point
router.use(authMiddleware);

// @route   POST /api/movies
// @desc    Create a new movie
router.post('/', async (req, res) => {
  try {
    const newMovie = await Movie.createMovie(req.body);
    res.status(201).json(newMovie);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// @route   PUT /api/movies/:id
// @desc    Update a movie
router.put('/:id', async (req, res) => {
  try {
    const updated = await Movie.updateMovie(req.params.id, req.body);
    res.status(200).json(updated);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// @route   DELETE /api/movies/:id
// @desc    Delete a movie by ID
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Movie.deleteMovie(req.params.id);
    res.status(200).json(deleted);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// @route   DELETE /api/movies/delete
// @desc    Delete movie by movieId in body
router.delete('/delete', async (req, res) => {
  const { movieId } = req.body;
  try {
    const deletedMovie = await Movie.deleteMovie(movieId);
    res.status(200).json({ message: 'Movie deleted successfully', movie: deletedMovie });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// @route   GET /api/movies/:id/uploaded-movies
// @desc    Get movies uploaded by a user
router.get('/:id/uploaded-movies', async (req, res) => {
  try {
    const uploadedMovies = await Movie.find({ uploader: req.params.id });
    res.status(200).json(uploadedMovies);
  } catch (err) {
    res.status(500).json({ message: 'Internal server error fetching uploaded movies' });
  }
});

// @route   GET /api/movies/:id/recommendations
// @desc    Get recommended movies for a user
router.get('/:id/recommendations', async (req, res) => {
  try {
    const userId = req.params.id;

    // ✅ Replace this with your real recommendation engine:
    // For now, simply return top-rated movies as "recommendations"
    const recommendedMovies = await Movie.find().sort({ rating: -1 }).limit(12);

    res.status(200).json(recommendedMovies);
  } catch (err) {
    res.status(500).json({ message: 'Internal server error fetching recommendations' });
  }
});

export default router;
