import Movie from '../../models/Movies.js';

// Create a new movie
export const addMovie = async (req, res) => {
  try {
    const { title, description, genre, releaseYear, director, rating } = req.body;
    const createdBy = req.user; // req.user should be set by auth middleware

    const newMovie = new Movie({
      title,
      description,
      genre,
      releaseYear,
      director,
      rating,
      createdBy
    });

    await newMovie.save();
    res.status(201).json({ message: 'Movie added successfully', movie: newMovie });
  } catch (error) {
    console.error('Error adding movie:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get all movies
export const getAllMovies = async (req, res) => {
  try {
    const movies = await Movie.find().populate('createdBy', 'username email');
    res.status(200).json(movies);
  } catch (error) {
    console.error('Error fetching movies:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get a single movie by ID
export const getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id).populate('createdBy', 'username email');
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    res.status(200).json(movie);
  } catch (error) {
    console.error('Error fetching movie:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update a movie by ID
export const updateMovie = async (req, res) => {
  try {
    const { title, description, genre, releaseYear, director, rating } = req.body;
    const updatedMovie = await Movie.findByIdAndUpdate(
      req.params.id,
      { title, description, genre, releaseYear, director, rating },
      { new: true, runValidators: true }
    ).populate('createdBy', 'username email');

    if (!updatedMovie) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    res.status(200).json({ message: 'Movie updated successfully', movie: updatedMovie });
  } catch (error) {
    console.error('Error updating movie:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete a movie by ID
export const deleteMovie = async (req, res) => {
  try {
    const deletedMovie = await Movie.findByIdAndDelete(req.params.id);
    if (!deletedMovie) {
      return res.status(404).json({ message: 'Movie not found' });
    }
    res.status(200).json({ message: 'Movie deleted successfully' });
  } catch (error) {
    console.error('Error deleting movie:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};



// Export all movie controller functions
export default {
  addMovie,
  getAllMovies,
  getMovieById,
  updateMovie,
  deleteMovie
};