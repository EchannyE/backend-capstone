

import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    movieId: {
      type: String, // Store TMDb movie ID as string for consistency
      required: true,
    },
  },
  { timestamps: true }
);

// Ensure a user cannot favorite the same movie twice
favoriteSchema.index({ userId: 1, movieId: 1 }, { unique: true });

const favorite = mongoose.models.Favorite || mongoose.model('Favorite', favoriteSchema);

export default favorite;
