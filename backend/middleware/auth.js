const jwt = require('jsonwebtoken');

const JWT_SECRET = 'hospital_duty_super_secret_key_2024';

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Please login first' 
        });
    }

    try {
        const verified = jwt.verify(token, JWT_SECRET);
        req.user = verified;
        next();
    } catch (err) {
        return res.status(403).json({ 
            success: false, 
            message: 'Session expired. Login again.' 
        });
    }
};

module.exports = { authenticateToken, JWT_SECRET };