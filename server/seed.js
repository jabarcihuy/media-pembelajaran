// seed.js — run this once to create tables and insert the admin user
// Usage: node seed.js

require('dotenv').config()
const { Pool } = require('pg')
const fs = require('fs')
const path = require('path')

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'lms_db',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
})

async function seed() {
    const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')
    try {
        await pool.query(sql)
        console.log('✅  Database seeded successfully!')
        console.log('   Tables created: users, questions, options')
        console.log('   Admin user inserted: username=admin, password=admin123')
    } catch (err) {
        console.error('❌  Seed failed:', err.message)
    } finally {
        await pool.end()
    }
}

seed()
