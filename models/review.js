import mongoose from 'mongoose';

// Define the Review Schema
const reviewSchema = new mongoose.Schema({
   
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', 
        required: true,
    },
   
    movie: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Movie', 
        required: true,
    },
    // The rating given by the user (e.g., 1 to 5 stars)
    rating: {
        type: Number,
        required: true,
        min: 1, 
        max: 5, 
    },
    // The text content of the review
    text: {
        type: String,
        required: true,
        trim: true, 
        maxlength: 1000, 
    },
}, {
    timestamps: true, 
});

// Add a compound unique index to ensure a user can only review a movie once
reviewSchema.index({ user: 1, movie: 1 }, { unique: true });

// Create the Review model from the schema
const review = mongoose.model('review', reviewSchema);

export default review;
