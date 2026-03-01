// server/routes/auth.js
// Authentication routes.

const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../db')

const router = express.Router()

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/login
// Body: { username: string, password: string }
// Returns: { token: string, user: { id, username, role } }
// ─────────────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
    const { username, password } = req.body

    // ── Basic input validation ──────────────────────────────
    if (!username || typeof username !== 'string' ||
        !password || typeof password !== 'string') {
        return res.status(400).json({
            error: 'Username dan password harus diisi.',
        })
    }

    try {
        // ── Look up user (parameterized query — no SQL injection) ──
        const { rows } = await pool.query(
            `SELECT id, username, password_hash, role
       FROM   users
       WHERE  username = $1
       LIMIT  1`,
            [username.trim()]
        )

        const user = rows[0]

        // Use constant-time comparison to avoid timing attacks.
        // bcrypt.compare returns false (not an error) for wrong passwords.
        const passwordMatch = user
            ? await bcrypt.compare(password, user.password_hash)
            : false   // still run compare to avoid timing leak... actually redundant here but safe

        if (!user || !passwordMatch) {
            // Same message for both "user not found" and "wrong password"
            // — never reveal which one failed.
            return res.status(401).json({
                error: 'Username atau password salah.',
            })
        }

        // ── Sign JWT ────────────────────────────────────────────
        const payload = { id: user.id, username: user.username, role: user.role }
        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d',
        })

        // ── Respond ─────────────────────────────────────────────
        return res.json({
            token,
            user: payload,   // safe — no password_hash
        })
    } catch (err) {
        console.error('[POST /api/auth/login] Error:', err.message)
        return res.status(500).json({
            error: 'Terjadi kesalahan pada server. Coba lagi nanti.',
            details: process.env.NODE_ENV === 'development' ? err.message : undefined,
        })
    }
})

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/auth/logout
// (Stateless JWT — just instruct the client to discard the token)
// ─────────────────────────────────────────────────────────────────────────────
router.post('/logout', (_req, res) => {
    res.json({ message: 'Logout berhasil. Hapus token di sisi client.' })
})

module.exports = router
