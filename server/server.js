// server/server.js
// Entry point for the LMS REST API.

require('dotenv').config()          // Load .env before anything else

const express = require('express')
const cors = require('cors')
const quizRouter = require('./routes/quiz')
const authRouter = require('./routes/auth')
const materialsRouter = require('./routes/materials')

const app = express()
const PORT = Number(process.env.PORT) || 3000

// ─── Middleware ───────────────────────────────────────────────────────────────

const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.ALLOWED_ORIGIN,
].filter(Boolean)

// Pass an array directly — cors() handles OPTIONS preflight automatically.
// DO NOT use a custom callback that throws, as it breaks preflight checks.
app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
}))

// cors() with an array origin already handles OPTIONS preflight automatically.
app.use(express.json())

// ─── Routes ──────────────────────────────────────────────────────────────────

app.use('/api/auth', authRouter)
app.use('/api/quiz', quizRouter)
app.use('/api/materials', materialsRouter)

// Health-check (useful for Docker / CI)
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 404 catch-all
app.use((req, res) => {
    res.status(404).json({ error: `Route ${req.method} ${req.path} tidak ditemukan.` })
})

// Global error handler
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
    console.error('[Server Error]', err.message)
    res.status(500).json({
        error: 'Terjadi kesalahan pada server.',
        details: process.env.NODE_ENV === 'development' ? err.message : undefined,
    })
})

// ─── Start ───────────────────────────────────────────────────────────────────

if (process.env.NODE_ENV !== 'production') {
    const server = app.listen(PORT, () => {
        console.log(`✅  LMS API running → http://localhost:${PORT}`)
        console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`)
        console.log(`   Database    : ${process.env.DB_NAME || 'lms_db'} @ ${process.env.DB_HOST || 'localhost'}`)
    })
    // Ensures the server keeps the process alive
    server.ref()
}

// Export for Vercel Serverless Functions
module.exports = app
