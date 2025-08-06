// This file defines the Movie model using Mongoose for MongoDB.

import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        trim: true,
    },
    rating: {
        type: Number,
        default: 0,
    },
    popularity: {
        type: Number,
        default: 0,
    },
    releaseYear: {
        type: Number,
    },
    genre: {
        type: [String],
    },
    posterUrl: {
        type: String,
    },
    uploader: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
}, { timestamps: true });

const MovieModel = mongoose.model('Movie', movieSchema);

// Static methods

movieSchema.statics.getAllMovies = function () {
    return this.find().sort({ createdAt: -1 });
};

movieSchema.statics.getMovieById = function (id) {
    return this.findById(id);
};

movieSchema.statics.createMovie = function (data) {
    return this.create(data);
};

movieSchema.statics.updateMovie = function (id, data) {
    return this.findByIdAndUpdate(id, data, { new: true });
};

movieSchema.statics.deleteMovie = function (id) {
    return this.findByIdAndDelete(id);
};

movieSchema.statics.searchByTitle = function (title) {
    return this.find({ title: new RegExp(title, 'i') });
};

movieSchema.statics.getTopRated = function (limit = 10) {
    return this.find().sort({ rating: -1 }).limit(limit);
};

movieSchema.statics.getMoviesByPopularity = function (minPopularity) {
    return this.find({ popularity: { $gte: minPopularity } }).sort({ popularity: -1 });
};

movieSchema.statics.getMoviesByReleaseYear = function (year) {
    return this.find({ releaseYear: year }).sort({ createdAt: -1 });
};

const Movie = mongoose.models.Movie || mongoose.model('Movie', movieSchema);

export default Movie;
