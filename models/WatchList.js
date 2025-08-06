// backend/models/Watchlist.js
import mongoose from 'mongoose';

const WatchListSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  movieId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Movie',
    required: true,
  },
  addedAt: {
    type: Date,
    default: Date.now,
  },
});

// Avoid OverwriteModelError in dev with Mongoose:
const WatchList = mongoose.models.WatchList || mongoose.model('WatchList', WatchListSchema);

export default WatchList;



