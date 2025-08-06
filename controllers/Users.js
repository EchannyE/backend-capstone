import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
// Ensure dotenv is configured in your main server.js or authMiddleware.js
// so that process.env.JWT_SECRET is available.
const JWT_SECRET = process.env.JWT_SECRET || 'your_secret_key'; // Use a strong, unique key in .env

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const register = async (req, res) => {
    const { username, email, password } = req.body;

    // Basic validation
    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Please enter all fields' });
    }

    try {
        // Check if user with email already exists
        let userByEmail = await User.findOne({ email });
        if (userByEmail) {
            return res.status(400).json({ message: 'User with this email already exists' });
        }

        // Check if user with username already exists
        let userByUsername = await User.findOne({ username });
        if (userByUsername) {
            return res.status(400).json({ message: 'User with this username already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user instance
        const newUser = new User({
            username,
            email,
            password: hashedPassword,
            // bio, avatarUrl will be default or can be set during update
        });

        // Save user to database
        const savedUser = await newUser.save();

        // Generate JWT token
        // Use `_id` from Mongoose document for token payload
        const token = jwt.sign({ userId: savedUser._id }, JWT_SECRET, { expiresIn: '1h' });

        // Respond with token and user details (excluding password)
        res.status(201).json({
            token,
            user: {
                id: savedUser._id,
                username: savedUser.username,
                email: savedUser.email,
                // Ensure these fields exist in your User model if you expect them
                bio: savedUser.bio || '',
                avatarUrl: savedUser.avatarUrl || ''
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        // Handle MongoDB duplicate key error (e.g., if unique index is violated)
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Duplicate key error (email or username already exists).' });
        }
        res.status(500).json({ message: 'Internal server error during registration' });
    }
};

// @desc    Login a user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
        return res.status(400).json({ message: 'Please enter all fields' });
    }

    try {
        // Find user by email
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid email or password' }); // Generic message for security
        }

        // Compare provided password with hashed password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' }); // Generic message for security
        }

        // Generate JWT token
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '1h' });

        // Respond with token and user details (excluding password)
        res.status(200).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                // Ensure these fields exist in your User model
                bio: user.bio || '',
                avatarUrl: user.avatarUrl || ''
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Internal server error during login' });
    }
};

// @desc    Get profile of current authenticated user
// @route   GET /api/auth/current
// @access  Private
export const getUserProfile = async (req, res) => {
    try {
        // `req.user.userId` is set by authMiddleware
        const userId = req.user.userId;
        // Find user by ID and exclude password field
        const user = await User.findById(userId).select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json(user); // Returns the user document
    } catch (error) {
        console.error('Error fetching user profile (current):', error);
        // Handle CastError for invalid user ID format (though middleware might catch this first)
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid User ID format.' });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

// @desc    Update current authenticated user's profile
// @route   PUT /api/auth/me
// @access  Private
export const updateUserProfile = async (req, res) => {
    const { username, email, bio, avatarUrl, coverUrl } = req.body; // Added coverUrl for consistency
    try {
        const userId = req.user.userId;
        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update fields only if they are provided in the request body
        if (username !== undefined) user.username = username;
        if (email !== undefined) user.email = email;
        if (bio !== undefined) user.bio = bio;
        if (avatarUrl !== undefined) user.avatarUrl = avatarUrl;
        if (coverUrl !== undefined) user.coverUrl = coverUrl; // Added coverUrl update

        await user.save();

        // Return updated user data
        res.status(200).json({
            id: user._id,
            username: user.username,
            email: user.email,
            bio: user.bio,
            avatarUrl: user.avatarUrl,
            coverUrl: user.coverUrl // Include coverUrl in response
        });

    } catch (error) {
        console.error('Error updating user profile:', error);
        // Handle unique constraint errors if username/email is duplicated
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Username or email already exists.' });
        }
        res.status(500).json({ message: 'Internal server error during profile update' });
    }
};

// @desc    Delete current authenticated user account
// @route   DELETE /api/auth/me
// @access  Private
export const deleteUserAccount = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await User.findByIdAndDelete(userId);

        if (!user) {
            return res.status(404).json({ message: 'User account not found.' });
        }

        res.status(200).json({ message: 'User account deleted successfully' });
    } catch (error) {
        console.error('Error deleting user account:', error);
        res.status(500).json({ message: 'Internal server error during account deletion' });
    }
};

// @desc    Get followers of any user by ID (for public profile view)
// @route   GET /api/auth/:id/followers
// @access  Public (frontend sends token, but route is effectively public if no auth check)
export const getFollowers = async (req, res) => {
    try {
        const targetUserId = req.params.id; // The ID of the user whose followers we want to see
        // Find the user and populate their 'followers' array with selected fields
        const user = await User.findById(targetUserId)
                               .populate('followers', 'username email avatarUrl'); // Select specific fields

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user.followers); // Return the populated followers array
    } catch (error) {
        console.error('Error fetching followers:', error);
        // Handle CastError for invalid ID format
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid User ID format for followers.' });
        }
        res.status(500).json({ message: 'Internal server error fetching followers' });
    }
};

// @desc    Get following list of any user by ID (for public profile view)
// @route   GET /api/auth/:id/following
// @access  Public (frontend sends token, but route is effectively public if no auth check)
export const getFollowing = async (req, res) => {
    try {
        const targetUserId = req.params.id; // The ID of the user whose following list we want to see
        // Find the user and populate their 'following' array with selected fields
        const user = await User.findById(targetUserId)
                               .populate('following', 'username email avatarUrl'); // Select specific fields

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user.following); // Return the populated following array
    } catch (error) {
        console.error('Error fetching following:', error);
        // Handle CastError for invalid ID format
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid User ID format for following.' });
        }
        res.status(500).json({ message: 'Internal server error fetching following' });
    }
};

// @desc    Follow a user
// @route   POST /api/auth/:id/follow
// @access  Private
export const followUser = async (req, res) => {
    try {
        const targetUserId = req.params.id; // User to be followed
        const currentUserId = req.user.userId; // Authenticated user who is following

        // Prevent a user from following themselves
        if (targetUserId === currentUserId) {
            return res.status(400).json({ message: 'You cannot follow yourself.' });
        }

        const targetUser = await User.findById(targetUserId);
        const currentUser = await User.findById(currentUserId);

        if (!targetUser || !currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if already following
        if (currentUser.following.includes(targetUser._id)) {
            return res.status(400).json({ message: 'You are already following this user.' });
        }

        // Add to following list for current user
        currentUser.following.push(targetUser._id);
        // Add to followers list for target user
        targetUser.followers.push(currentUser._id);

        await currentUser.save();
        await targetUser.save();

        res.status(200).json({ message: 'Followed successfully' });

    } catch (error) {
        console.error('Error following user:', error);
        // Handle CastError for invalid ID format
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid User ID format for follow.' });
        }
        res.status(500).json({ message: 'Internal server error during follow operation' });
    }
};

// @desc    Unfollow a user
// @route   DELETE /api/auth/:id/unfollow
// @access  Private
export const unfollowUser = async (req, res) => {
    try {
        const targetUserId = req.params.id; // User to be unfollowed
        const currentUserId = req.user.userId; // Authenticated user who is unfollowing

        const targetUser = await User.findById(targetUserId);
        const currentUser = await User.findById(currentUserId);

        if (!targetUser || !currentUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Filter out the target user from current user's following list
        currentUser.following = currentUser.following.filter(
            (id) => id.toString() !== targetUser._id.toString()
        );

        // Filter out the current user from target user's followers list
        targetUser.followers = targetUser.followers.filter(
            (id) => id.toString() !== currentUser._id.toString()
        );

        await currentUser.save();
        await targetUser.save();

        res.status(200).json({ message: 'Unfollowed successfully' });

    } catch (error) {
        console.error('Error unfollowing user:', error);
        // Handle CastError for invalid ID format
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid User ID format for unfollow.' });
        }
        res.status(500).json({ message: 'Internal server error during unfollow operation' });
    }
};
