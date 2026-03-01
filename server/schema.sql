-- ─────────────────────────────────────────────────────────
-- LMS Database Schema
-- Run this once to set up the tables and seed the quiz data.
-- Command: psql -U <user> -d lms_db -f schema.sql
-- ─────────────────────────────────────────────────────────

-- Create tables
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL UNIQUE,
  password_hash TEXT         NOT NULL,
  role          VARCHAR(20)  NOT NULL DEFAULT 'admin'
                             CHECK (role IN ('admin', 'teacher', 'student')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS questions (
  id            SERIAL PRIMARY KEY,
  question_text TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS options (
  id           SERIAL PRIMARY KEY,
  question_id  INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  option_text  TEXT    NOT NULL,
  is_correct   BOOLEAN NOT NULL DEFAULT FALSE
);

DROP TABLE IF EXISTS materials CASCADE;

CREATE TABLE IF NOT EXISTS materials (
  id           SERIAL PRIMARY KEY,
  category     VARCHAR(100) NOT NULL,
  title        VARCHAR(255) NOT NULL,
  content      TEXT NOT NULL,
  image_url    TEXT
);

-- Index for faster JOIN lookups
CREATE INDEX IF NOT EXISTS idx_options_question_id ON options(question_id);

-- ─────────────────────────────────────────────────────────
-- Seed Data — Keanekaragaman Hayati
-- ─────────────────────────────────────────────────────────

-- Clear existing data (safe to re-run)
TRUNCATE TABLE options   RESTART IDENTITY CASCADE;
TRUNCATE TABLE questions RESTART IDENTITY CASCADE;
TRUNCATE TABLE users     RESTART IDENTITY CASCADE;
TRUNCATE TABLE materials RESTART IDENTITY CASCADE;

-- ── Default Admin User ────────────────────────────────────
-- Password: admin123  (bcrypt hash, 10 rounds)
-- ⚠  CHANGE THIS PASSWORD after first login in production!
INSERT INTO users (username, password_hash, role) VALUES (
  'admin',
  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
  'admin'
);


-- Question 1
INSERT INTO questions (question_text) VALUES
  ('Hewan apakah yang merupakan contoh mamalia yang hidup di hutan hujan tropis Indonesia?');

INSERT INTO options (question_id, option_text, is_correct) VALUES
  (1, 'Orangutan',  TRUE),
  (1, 'Penguin',    FALSE),
  (1, 'Kanguru',    FALSE),
  (1, 'Unta',       FALSE);

-- Question 2
INSERT INTO questions (question_text) VALUES
  ('Apa nama bunga terbesar di dunia yang tumbuh di hutan Indonesia?');

INSERT INTO options (question_id, option_text, is_correct) VALUES
  (2, 'Melati',             FALSE),
  (2, 'Rafflesia Arnoldii', TRUE),
  (2, 'Anggrek Bulan',      FALSE),
  (2, 'Mawar',              FALSE);

-- Question 3
INSERT INTO questions (question_text) VALUES
  ('Apa yang dimaksud dengan keanekaragaman hayati?');

INSERT INTO options (question_id, option_text, is_correct) VALUES
  (3, 'Jumlah pohon di taman kota',              FALSE),
  (3, 'Keragaman makhluk hidup di suatu wilayah', TRUE),
  (3, 'Banyaknya air di sungai',                 FALSE),
  (3, 'Jenis-jenis batu di gunung',              FALSE);

-- Question 4
INSERT INTO questions (question_text) VALUES
  ('Burung apakah yang menjadi simbol negara Indonesia?');

INSERT INTO options (question_id, option_text, is_correct) VALUES
  (4, 'Merpati',       FALSE),
  (4, 'Elang Jawa',    FALSE),
  (4, 'Garuda',        TRUE),
  (4, 'Cenderawasih',  FALSE);

-- Question 5
INSERT INTO questions (question_text) VALUES
  ('Komodo adalah hewan langka yang berasal dari pulau mana di Indonesia?');

INSERT INTO options (question_id, option_text, is_correct) VALUES
  (5, 'Bali',               FALSE),
  (5, 'Lombok',             FALSE),
  (5, 'Komodo & Flores',    TRUE),
  (5, 'Sulawesi',           FALSE);

-- ─────────────────────────────────────────────────────────
-- Seed Data — Materi Flora & Fauna
-- ─────────────────────────────────────────────────────────

INSERT INTO materials (category, title, content, image_url) VALUES
  (
    'Flora',
    'Hutan Hujan Tropis',
    'Hutan hujan tropis adalah hutan lebat dengan curah hujan sangat tinggi (>2.000 mm/tahun). Di sini tumbuh pohon-pohon raksasa seperti Meranti, Keruing, dan Bangkirai setinggi 30–60 meter. Lantai hutan ditumbuhi pakis, lumut, dan anggrek liar. Hutan ini merupakan paru-paru dunia karena menghasilkan oksigen dalam jumlah sangat besar.',
    NULL
  ),
  (
    'Flora',
    'Hutan Musim',
    'Hutan musim tumbuh di daerah dengan musim kemarau yang jelas. Pohon-pohonnya menggugurkan daun di musim kemarau untuk mengurangi penguapan air. Contoh tumbuhan khasnya adalah Pohon Jati, Pohon Sono, dan Bambu. Hutan musim banyak ditemukan di pulau Jawa dan Nusa Tenggara.',
    NULL
  ),
  (
    'Flora',
    'Sabana',
    'Sabana adalah padang rumput yang diselingi pohon-pohon yang tumbuh jarang dan berpencar. Terbentuk di daerah yang curah hujannya rendah. Di Indonesia, sabana banyak terdapat di Nusa Tenggara Timur. Tumbuhan khasnya antara lain rumput-rumputan, semak berduri, dan pohon Lontar (Borassus flabellifer).',
    NULL
  ),
  (
    'Fauna',
    'Fauna Asiatis (Bagian Barat)',
    'Fauna Asiatis tinggal di sebelah barat Garis Wallace, yaitu di Sumatera, Jawa, dan Kalimantan. Hewan-hewannya mirip dengan hewan-hewan yang ada di Benua Asia. Cirinya adalah tubuh besar, habitatnya di hutan lebat, dan umumnya mamalia (menyusui). Contoh: Harimau Sumatera, Orangutan, Badak.',
    NULL
  ),
  (
    'Fauna',
    'Fauna Peralihan (Bagian Tengah)',
    'Fauna Peralihan adalah fauna unik yang hanya ada di Indonesia dan tidak ditemukan di tempat lain di dunia (endemik)! Mereka berada di antara Garis Wallace dan Garis Weber, di wilayah Sulawesi, Lombok, dan Nusa Tenggara. Contohnya yang paling terkenal adalah Komodo, reptil terbesar di dunia.',
    NULL
  ),
  (
    'Fauna',
    'Fauna Australis (Bagian Timur)',
    'Fauna Australis tinggal di sebelah timur Garis Weber, yaitu di Papua dan Maluku. Hewan-hewannya mirip dengan hewan yang ada di Benua Australia. Cirinya adalah banyak yang berkantung (marsupial) dan bulu-bulunya sangat indah seperti Burung Cendrawasih yang sering disebut "Burung Dari Surga".',
    NULL
  );
