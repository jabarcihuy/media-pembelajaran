// server/routes/materials.js
const express = require('express')
const router = express.Router()
const pool = require('../db')

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/materials — semua materi (public)
// ─────────────────────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
    try {
        const { rows } = await pool.query(
            'SELECT id, category, title, content, image_url FROM materials ORDER BY id ASC'
        )
        res.json(rows)
    } catch (err) {
        console.error('[GET /api/materials]', err.message)
        res.status(500).json({ error: 'Gagal mengambil data materi dari database.' })
    }
})

module.exports = router
