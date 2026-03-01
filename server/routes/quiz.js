// server/routes/quiz.js
const express = require('express')
const router = express.Router()
const pool = require('../db')
const { verifyToken } = require('../middleware/verifyToken')

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/quiz — all questions + options (public)
// ─────────────────────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT
        q.id,
        q.question_text    AS text,
        json_agg(
          json_build_object(
            'id',        o.id,
            'text',      o.option_text,
            'isCorrect', o.is_correct
          )
          ORDER BY o.id
        ) AS options
      FROM  questions q
      JOIN  options   o ON o.question_id = q.id
      GROUP BY q.id
      ORDER BY q.id;
    `)
    res.json(rows)
  } catch (err) {
    console.error('[GET /api/quiz] Database error:', err.message)
    res.status(500).json({ error: 'Gagal mengambil data kuis.', details: process.env.NODE_ENV === 'development' ? err.message : undefined })
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/quiz/:id — single question (public)
// ─────────────────────────────────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10)
  if (isNaN(id)) return res.status(400).json({ error: 'ID tidak valid.' })

  try {
    const { rows } = await pool.query(`
      SELECT q.id, q.question_text AS text,
        json_agg(json_build_object('id',o.id,'text',o.option_text,'isCorrect',o.is_correct) ORDER BY o.id) AS options
      FROM questions q JOIN options o ON o.question_id = q.id
      WHERE q.id = $1 GROUP BY q.id
    `, [id])

    if (!rows.length) return res.status(404).json({ error: 'Pertanyaan tidak ditemukan.' })
    res.json(rows[0])
  } catch (err) {
    console.error(`[GET /api/quiz/${id}]:`, err.message)
    res.status(500).json({ error: 'Gagal mengambil soal.' })
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/quiz — create question + options  (admin only)
//
// Body: {
//   question: "Teks pertanyaan",
//   options: [
//     { text: "Jawaban A", isCorrect: false },
//     { text: "Jawaban B", isCorrect: true  },
//     { text: "Jawaban C", isCorrect: false }
//   ]
// }
// ─────────────────────────────────────────────────────────────────────────────
router.post('/', verifyToken, async (req, res) => {
  const { question, options } = req.body

  // ── Validation ──────────────────────────────────────────
  if (!question || typeof question !== 'string' || !question.trim()) {
    return res.status(400).json({ error: 'Teks pertanyaan wajib diisi.' })
  }
  if (!Array.isArray(options) || options.length < 2) {
    return res.status(400).json({ error: 'Minimal 2 pilihan jawaban diperlukan.' })
  }
  const correctCount = options.filter(o => o.isCorrect).length
  if (correctCount !== 1) {
    return res.status(400).json({ error: 'Tepat 1 jawaban benar harus dipilih.' })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    // Insert question
    const { rows: [q] } = await client.query(
      'INSERT INTO questions (question_text) VALUES ($1) RETURNING id',
      [question.trim()]
    )

    // Insert options
    for (const opt of options) {
      if (!opt.text || !opt.text.trim()) continue
      await client.query(
        'INSERT INTO options (question_id, option_text, is_correct) VALUES ($1, $2, $3)',
        [q.id, opt.text.trim(), Boolean(opt.isCorrect)]
      )
    }

    await client.query('COMMIT')
    res.status(201).json({ message: 'Soal berhasil ditambahkan.', id: q.id })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('[POST /api/quiz]:', err.message)
    res.status(500).json({ error: 'Gagal menyimpan soal.', details: process.env.NODE_ENV === 'development' ? err.message : undefined })
  } finally {
    client.release()
  }
})

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/quiz/:id — delete question + cascade options  (admin only)
// ─────────────────────────────────────────────────────────────────────────────
router.delete('/:id', verifyToken, async (req, res) => {
  const id = parseInt(req.params.id, 10)
  if (isNaN(id)) return res.status(400).json({ error: 'ID tidak valid.' })

  try {
    // CASCADE in schema handles options deletion automatically
    const { rowCount } = await pool.query('DELETE FROM questions WHERE id = $1', [id])
    if (rowCount === 0) return res.status(404).json({ error: 'Soal tidak ditemukan.' })
    res.json({ message: 'Soal berhasil dihapus.' })
  } catch (err) {
    console.error(`[DELETE /api/quiz/${id}]:`, err.message)
    res.status(500).json({ error: 'Gagal menghapus soal.' })
  }
})

module.exports = router

