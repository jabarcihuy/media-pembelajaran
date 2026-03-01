// fix-admin.js — run once to set the correct admin password
// Usage: node fix-admin.js

require('dotenv').config()
const { Pool } = require('pg')
const bcrypt = require('bcryptjs')

const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    database: process.env.DB_NAME || 'lms_db',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
})

async function fixAdmin() {
    const plainPassword = 'admin123'
    const hash = await bcrypt.hash(plainPassword, 10)

    // Upsert: insert if not exists, update hash if already exists.
    await pool.query(`
    INSERT INTO users (username, password_hash, role)
    VALUES ('admin', $1, 'admin')
    ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash
  `, [hash])

    console.log('✅  Admin user updated. Login with:')
    console.log('    Username : admin')
    console.log('    Password : admin123')
    await pool.end()
}

fixAdmin().catch(err => {
    console.error('❌  Error:', err.message)
    pool.end()
})
