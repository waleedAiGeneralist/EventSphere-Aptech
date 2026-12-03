const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ success: false, message: "No token, access denied" });
    }
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET || "your_jwt_secret_key");
        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: "Invalid token" });
    }
};

const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: "Admin only" });
    }
    next();
};

const isExhibitor = (req, res, next) => {
    if (req.user.role !== 'exhibutor' && req.user.role !== 'exhibitor') {
        return res.status(403).json({ success: false, message: "Exhibitor access only" });
    }
    next();
};

module.exports = { verifyToken, isAdmin, isExhibitor };
