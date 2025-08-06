import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized: No token provided" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key');
        console.log('Decoded JWT:', decoded); // Debug: see payload structure

        req.user = await User.findById(decoded.userId).select("-password");
        if (!req.user) {
            return res.status(401).json({ message: "Unauthorized: User not found" });
        }

        next();
    } catch (err) {
        console.error('JWT verification error:', err);
        return res.status(401).json({ message: "Unauthorized: Invalid or expired token" });
    }
};
