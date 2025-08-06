This is the backend API for the Movie Recommendation Platform. Built with Node.js, Express, and MongoDB, it supports features such as user authentication, movie favorites, watchlists, reviews, and more.

🚀 Features
🔐 User Authentication (JWT)

⭐ Favorite Movies

📃 Watchlist Management

📝 Review & Rating System

🎥 Fetch Movies from TMDb (if integrated)

👥 Follow/Unfollow Other Users

📊 User Profile & Activity

backend/
│
├── controllers/        # Route logic
├── middleware/         # Auth, error handling, etc.
├── models/             # Mongoose schemas
├── routes/             # API endpoints
├── config/             # DB config, constants
├── server.js           # Entry point
└── .env                # Environment variables
Technologies Used
Node.js

Express

MongoDB + Mongoose

JWT Authentication

TMDb API (optional)

npm install
