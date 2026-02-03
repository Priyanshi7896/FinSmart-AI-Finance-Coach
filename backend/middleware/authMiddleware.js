const { verifyToken, getTokenFromHeader } = require('../utils/jwtUtils');
const User = require('../models/User');

/**
 * Protect routes - user must be authenticated
 */
const protect = async (req, res, next) => {
    try {
        // 1. Get token from header
        const token = getTokenFromHeader(req);
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized, no token provided'
            });
        }
        
        // 2. Verify token
        const decoded = verifyToken(token);
        
        if (!decoded) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized, invalid token'
            });
        }
        
        // 3. Check if user still exists
        const user = await User.findById(decoded.userId).select('-password');
        
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // 4. Attach user to request object
        req.user = user;
        next();
        
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(401).json({
            success: false,
            message: 'Not authorized'
        });
    }
};

/**
 * Optional authentication - user can be authenticated or not
 */
const optionalAuth = async (req, res, next) => {
    try {
        const token = getTokenFromHeader(req);
        
        if (token) {
            const decoded = verifyToken(token);
            if (decoded) {
                const user = await User.findById(decoded.userId).select('-password');
                if (user) {
                    req.user = user;
                }
            }
        }
        next();
    } catch (error) {
        next();
    }
};

module.exports = {
    protect,
    optionalAuth
};