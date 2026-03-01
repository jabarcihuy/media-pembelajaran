// server/middleware/verifyToken.js
// JWT authentication middleware.
// Usage: app.use('/api/admin', verifyToken, adminRouter)

const jwt = require('jsonwebtoken')

/**
 * Verifies the Bearer JWT in the Authorization header.
 * Attaches the decoded payload to req.user on success.
 * Returns 401 / 403 on failure — never passes errors downstream.
 */
function verifyToken(req, res, next) {
    const authHeader = req.headers['authorization']

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Akses ditolak. Token autentikasi tidak ditemukan.',
        })
    }

    const token = authHeader.slice(7) // strip "Bearer "

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decoded   // { id, username, role, iat, exp }
        next()
    } catch (err) {
        const isExpired = err.name === 'TokenExpiredError'
        return res.status(403).json({
            error: isExpired
                ? 'Token sudah kedaluwarsa. Silakan login kembali.'
                : 'Token tidak valid.',
        })
    }
}

/**
 * Optional: restrict route to a specific role.
 * Usage: router.get('/data', verifyToken, requireRole('admin'), handler)
 */
function requireRole(...roles) {
    return (req, res, next) => {
        if (!roles.includes(req.user?.role)) {
            return res.status(403).json({
                error: `Akses ditolak. Diperlukan role: ${roles.join(' / ')}.`,
            })
        }
        next()
    }
}

module.exports = { verifyToken, requireRole }
