<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()


// ─────────────────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────────────────
const questions      = ref([])
const isLoading      = ref(true)
const fetchError     = ref('')

const currentIndex   = ref(0)
const score          = ref(0)
const selectedIndex  = ref(null)
const phase          = ref('question')   // 'loading' | 'error' | 'question' | 'feedback' | 'done'
const isCorrect      = ref(false)
const answerLocked   = ref(false)

const currentQuestion = computed(() => questions.value[currentIndex.value])
const progress        = computed(() => questions.value.length
  ? Math.round((currentIndex.value / questions.value.length) * 100)
  : 0)
const isLastQuestion  = computed(() => currentIndex.value === questions.value.length - 1)

// ─────────────────────────────────────────────────────────
// FETCH QUESTIONS FROM API
// ─────────────────────────────────────────────────────────
async function loadQuestions() {
  isLoading.value  = true
  fetchError.value = ''
  phase.value      = 'question'

  try {
    const res  = await fetch('/api/quiz')
    if (!res.ok) throw new Error(`Server error: ${res.status}`)
    const data = await res.json()

    // Normalize API format → component format
    // API:  { id, text, options: [{ id, text, isCorrect }] }
    // Need: { text, emoji, options: [string], correctIndex }
    questions.value = data.map((q) => ({
      id:           q.id,
      text:         q.text,
      options:      q.options.map(o => o.text),
      correctIndex: q.options.findIndex(o => o.isCorrect),
    }))

    if (questions.value.length === 0) {
      fetchError.value = 'Belum ada soal di database. Silakan tambahkan soal terlebih dahulu.'
    }
  } catch (err) {
    console.error('[Quiz] Fetch error:', err.message)
    fetchError.value = 'Gagal memuat soal. Pastikan server API berjalan di localhost:3000.'
  } finally {
    isLoading.value = false
  }
}

import { playGlobalSfx } from '../audio'

// ─────────────────────────────────────────────────────────
// AUDIO
// ─────────────────────────────────────────────────────────
const sfxClick   = () => playGlobalSfx('/audio/sfx-click.mp3')
const sfxCorrect = () => playGlobalSfx('/audio/sfx-correct.mp3')
const sfxWrong   = () => playGlobalSfx('/audio/sfx-wrong.mp3')
const sfxDone    = () => playGlobalSfx('/audio/sfx-done.mp3')

// ─────────────────────────────────────────────────────────
// QUIZ LOGIC
// ─────────────────────────────────────────────────────────
function selectAnswer(idx) {
  if (answerLocked.value) return

  answerLocked.value  = true
  selectedIndex.value = idx
  isCorrect.value     = idx === currentQuestion.value.correctIndex

  if (isCorrect.value) { score.value++; sfxCorrect() }
  else                 { sfxWrong() }

  phase.value = 'feedback'

  setTimeout(() => {
    if (isLastQuestion.value) {
      sfxDone()
      phase.value = 'done'
    } else {
      currentIndex.value++
      selectedIndex.value = null
      answerLocked.value  = false
      phase.value         = 'question'
    }
  }, 2000)
}

function onOptionHover() { sfxClick() }

async function restartQuiz() {
  currentIndex.value  = 0
  score.value         = 0
  selectedIndex.value = null
  answerLocked.value  = false
  isCorrect.value     = false
  // Re-fetch so any newly added questions appear immediately
  await loadQuestions()
}

function goToMenu() {
  router.push('/')
}

// ─────────────────────────────────────────────────────────
// STAR RATING
// ─────────────────────────────────────────────────────────
const stars = computed(() => {
  const pct = questions.value.length ? score.value / questions.value.length : 0
  if (pct >= 0.8) return 3
  if (pct >= 0.5) return 2
  return 1
})

// ─────────────────────────────────────────────────────────
// LIFECYCLE
// ─────────────────────────────────────────────────────────
onMounted(async () => {
  await loadQuestions()
})
</script>

<template>
  <!-- ────────────────────────────────────────────────────
       ROOT: forest background, full viewport
  ─────────────────────────────────────────────────────── -->
  <div class="quiz-root">

    <!-- Background -->
    <div class="quiz-bg"></div>
    <!-- Overlay -->
    <div class="quiz-overlay"></div>

    <!-- ── Back to Menu ───────────────────────────────── -->
    <button class="back-btn" @click="goToMenu">
      ← Menu
    </button>

    <!-- ── Loading State ──────────────────────────────── -->
    <div v-if="isLoading" class="status-panel">
      <div class="loading-spinner"></div>
      <p class="status-text">Memuat soal dari database...</p>
    </div>

    <!-- ── Error State ────────────────────────────────── -->
    <div v-else-if="fetchError" class="status-panel">
      <div class="status-icon">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="40" height="40"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      </div>
      <p class="status-text">{{ fetchError }}</p>
      <button class="status-retry-btn" @click="loadQuestions">Coba Lagi</button>
    </div>

    <Transition name="slide-up" mode="out-in">
      <div v-if="phase === 'question' && currentQuestion" :key="currentIndex" class="quiz-container">

        <!-- Progress bar -->
        <div class="progress-wrap">
          <div class="progress-track">
            <div class="progress-fill" :style="{ width: progress + '%' }"></div>
          </div>
          <span class="progress-label">{{ currentIndex + 1 }} / {{ questions.length }}</span>
        </div>

        <!-- Score chip -->
        <div class="score-chip">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="14" height="14" style="margin-right:4px"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          Skor: {{ score }}
        </div>

        <!-- Question card (wood panel) -->
        <div class="question-card">
          <p class="question-text">{{ currentQuestion.text }}</p>
        </div>

        <!-- Answer options -->
        <div class="options-grid">
          <button
            v-for="(opt, idx) in currentQuestion.options"
            :key="idx"
            class="option-btn"
            @mouseenter="onOptionHover"
            @click="selectAnswer(idx)"
          >
            <span class="option-letter">{{ ['A', 'B', 'C', 'D'][idx] }}</span>
            <span class="option-text">{{ opt }}</span>
          </button>
        </div>
      </div>
    </Transition>

    <!-- ══════════════════════════════════════════════════
         PHASE: FEEDBACK MODAL
    ══════════════════════════════════════════════════════ -->
    <Transition name="pop">
      <div v-if="phase === 'feedback' && currentQuestion" class="feedback-overlay">
        <div :class="['feedback-card', isCorrect ? 'feedback-correct' : 'feedback-wrong']">
          <!-- Icon -->
          <div class="feedback-icon">
            <!-- Correct: check circle -->
            <svg v-if="isCorrect" class="feedback-icon-svg bounce" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="64" height="64"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11.5 14.5 15 10"/></svg>
            <!-- Wrong: x circle -->
            <svg v-else class="feedback-icon-svg shake-x" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#f87171" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="64" height="64"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          </div>

          <!-- Message -->
          <h2 class="feedback-title">
            {{ isCorrect ? 'Hore! Jawabanmu Benar!' : 'Yah, Coba Lagi!' }}
          </h2>
          <p class="feedback-sub">
            {{ isCorrect
              ? 'Kamu sangat pintar! Terus semangat belajar!'
              : `Jawaban yang benar adalah: "${currentQuestion.options[currentQuestion.correctIndex]}"` }}
          </p>

          <!-- Stars animation (only on correct) -->
          <div v-if="isCorrect" class="feedback-stars">
            <svg class="star-pop" style="animation-delay:0.1s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#fbbf24" width="28" height="28"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <svg class="star-pop" style="animation-delay:0.25s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#fbbf24" width="28" height="28"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
            <svg class="star-pop" style="animation-delay:0.4s" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#fbbf24" width="28" height="28"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ══════════════════════════════════════════════════
         PHASE: DONE / RESULTS SCREEN
    ══════════════════════════════════════════════════════ -->
    <Transition name="pop">
      <div v-if="phase === 'done'" class="results-overlay">
        <div class="results-card">
          <!-- Trophy -->
          <div class="results-trophy">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" width="64" height="64"><path d="M6 9H4a2 2 0 0 0-2 2v1a6 6 0 0 0 6 6h8a6 6 0 0 0 6-6v-1a2 2 0 0 0-2-2h-2"/><path d="M6 9V5a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>
          </div>

          <h2 class="results-title">Kuis Selesai!</h2>
          <p class="results-sub">Hebat, kamu sudah menyelesaikan petualangan belajarmu!</p>

          <!-- Stars display -->
          <div class="results-stars">
            <template v-for="i in 3" :key="i">
              <span
                :class="['results-star', i <= stars ? 'results-star-active' : 'results-star-empty']"
                :style="{ animationDelay: `${i * 0.15}s` }"
              >★</span>
            </template>
          </div>

          <!-- Score -->
          <div class="results-score-box">
            <span class="results-score-num">{{ score }}</span>
            <span class="results-score-denom"> / {{ questions.length }}</span>
            <p class="results-score-label">Jawaban Benar</p>
          </div>

          <!-- Feedback text -->
          <p class="results-feedback">
            <template v-if="stars === 3">Luar Biasa! Kamu Juara!</template>
            <template v-else-if="stars === 2">Bagus! Terus Berlatih!</template>
            <template v-else>Jangan Menyerah! Coba Lagi!</template>
          </p>

          <!-- Actions -->
          <div class="results-actions">
            <button class="results-btn results-btn-retry" @click="restartQuiz">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              <span>Ulangi Kuis</span>
            </button>
            <button class="results-btn results-btn-menu" @click="goToMenu">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              <span>Ke Menu</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* ═══════════════════════════════════════════════════════
   ROOT
═══════════════════════════════════════════════════════ */
.quiz-root {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.quiz-bg {
  position: absolute; inset: 0;
  background-image: url('/images/forest-bg.png');
  background-size: cover;
  background-position: center;
  z-index: 0;
}

.quiz-overlay {
  position: absolute; inset: 0;
  background: rgba(0, 0, 0, 0.35);
  z-index: 1;
}

/* ── Loading / Error panel ─────────────────────────── */
.status-panel {
  position: relative; z-index: 20;
  display: flex; flex-direction: column; align-items: center; gap: 1rem;
  background: rgba(0 0 0 / 0.55);
  backdrop-filter: blur(8px);
  border: 2px solid rgba(255 255 255 / 0.15);
  border-radius: 1.25rem;
  padding: 2rem 2.5rem;
  text-align: center;
}
.loading-spinner {
  width: 3rem; height: 3rem;
  border: 4px solid rgba(255 255 255 / 0.2);
  border-top-color: #34d399;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.status-icon { font-size: 3rem; }
.status-text {
  font-family: 'Fredoka', sans-serif;
  font-size: clamp(0.9rem, 2.5vw, 1.1rem);
  color: rgba(255 255 255 / 0.85);
  line-height: 1.5; margin: 0;
}
.status-retry-btn {
  padding: 0.6rem 1.5rem;
  background: linear-gradient(180deg, #059669, #065f46);
  border: 2px solid #34d399;
  border-radius: 0.75rem;
  color: #fff;
  font-family: 'Fredoka', sans-serif;
  font-size: 0.95rem; font-weight: 700;
  cursor: pointer;
  transition: transform 0.2s, filter 0.2s;
}
.status-retry-btn:hover { transform: translateY(-2px); filter: brightness(1.1); }

/* ═══════════════════════════════════════════════════════
   UTILITY BUTTONS (Back)
═══════════════════════════════════════════════════════ */

.back-btn {
  position: absolute; top: 1rem; left: 1rem; z-index: 50;
  padding: 0.45rem 1.1rem;
  background: rgba(255 255 255 / 0.2);
  backdrop-filter: blur(6px);
  border: 2px solid rgba(255 255 255 / 0.35);
  border-radius: 9999px;
  color: #fff;
  font-family: 'Fredoka', sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}
.back-btn:hover { background: rgba(255 255 255 / 0.35); transform: translateX(-3px); }

/* ═══════════════════════════════════════════════════════
   QUIZ CONTAINER
═══════════════════════════════════════════════════════ */
.quiz-container {
  position: relative; z-index: 10;
  width: min(640px, calc(100vw - 2rem));
  display: flex; flex-direction: column; align-items: center;
  gap: clamp(0.6rem, 2vh, 1.1rem);
  padding: 0 0.5rem;
}

/* ─── Progress ─────────────────────────────────────── */
.progress-wrap {
  width: 100%; display: flex; align-items: center; gap: 0.75rem;
}
.progress-track {
  flex: 1; height: 0.65rem;
  background: rgba(255 255 255 / 0.2);
  border-radius: 9999px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #34d399, #10b981);
  border-radius: 9999px;
  transition: width 0.5s ease;
}
.progress-label {
  font-family: 'Fredoka', sans-serif;
  color: #fff; font-size: 0.8rem; font-weight: 600;
  white-space: nowrap;
}

/* ─── Score chip ────────────────────────────────────── */
.score-chip {
  background: rgba(234 179 8 / 0.85);
  backdrop-filter: blur(4px);
  border: 2px solid rgba(255 200 0 / 0.5);
  border-radius: 9999px;
  padding: 0.3rem 1.1rem;
  font-family: 'Fredoka', sans-serif;
  font-size: clamp(0.8rem, 2.5vw, 1rem);
  font-weight: 700; color: #fff;
  letter-spacing: 0.04em;
  align-self: flex-end;
}

/* ─── Question card (wood) ─────────────────────────── */
.question-card {
  width: 100%;
  background: linear-gradient(180deg, #d4923a 0%, #a0621a 60%, #8b4f13 100%);
  border: 4px solid #5c3310;
  border-bottom-width: 6px;
  border-radius: 1rem;
  padding: clamp(1rem, 3vw, 1.5rem);
  box-shadow: 0 8px 24px rgba(0 0 0 / 0.4);
  display: flex; flex-direction: column; align-items: center;
  gap: 0.5rem;
  position: relative; overflow: hidden;
}
/* Wood grain overlay */
.question-card::before {
  content: '';
  position: absolute; inset: 0;
  background: repeating-linear-gradient(
    90deg,
    transparent, transparent 18px,
    rgba(0 0 0 / 0.04) 18px, rgba(0 0 0 / 0.04) 20px
  );
  pointer-events: none;
}

.question-emoji {
  font-size: clamp(2rem, 6vw, 3rem);
  line-height: 1;
}

.question-text {
  font-family: 'Fredoka', sans-serif;
  font-size: clamp(0.9rem, 3vw, 1.2rem);
  font-weight: 600; color: #fff;
  text-align: center; line-height: 1.4;
  text-shadow: 0 1px 3px rgba(0 0 0 / 0.4);
}

/* ─── Options grid ─────────────────────────────────── */
.options-grid {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(0.5rem, 1.5vw, 0.75rem);
}

.option-btn {
  display: flex; align-items: center; gap: 0.6rem;
  background: linear-gradient(180deg, #c47c2a 0%, #8b4f13 100%);
  border: 3px solid #5c3310;
  border-bottom-width: 5px;
  border-radius: 0.75rem;
  padding: clamp(0.55rem, 1.8vh, 0.9rem) clamp(0.6rem, 2vw, 1rem);
  cursor: pointer;
  transition: transform 0.2s ease, filter 0.2s ease, box-shadow 0.2s ease;
  box-shadow: 0 4px 12px rgba(0 0 0 / 0.3);
  text-align: left;
}
.option-btn:hover {
  transform: translateY(-3px) scale(1.03);
  filter: brightness(1.15);
  box-shadow: 0 8px 20px rgba(0 0 0 / 0.35);
}
.option-btn:active {
  transform: translateY(1px) scale(0.97);
}

.option-letter {
  min-width: 1.75rem; height: 1.75rem;
  background: rgba(255 255 255 / 0.25);
  border-radius: 0.4rem;
  display: flex; align-items: center; justify-content: center;
  font-family: 'Bubblegum Sans', cursive;
  font-size: 0.9rem; font-weight: 700; color: #fff;
  flex-shrink: 0;
}

.option-text {
  font-family: 'Fredoka', sans-serif;
  font-size: clamp(0.78rem, 2.5vw, 1rem);
  font-weight: 600; color: #fff;
  line-height: 1.2;
  text-shadow: 0 1px 2px rgba(0 0 0 / 0.3);
}

/* ═══════════════════════════════════════════════════════
   FEEDBACK MODAL
═══════════════════════════════════════════════════════ */
.feedback-overlay {
  position: fixed; inset: 0; z-index: 100;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0 0 0 / 0.5);
  backdrop-filter: blur(4px);
}

.feedback-card {
  width: min(380px, calc(100vw - 2rem));
  border-radius: 1.5rem;
  padding: 2rem 1.5rem;
  text-align: center;
  display: flex; flex-direction: column; align-items: center; gap: 0.75rem;
  box-shadow: 0 16px 40px rgba(0 0 0 / 0.5);
  border: 4px solid transparent;
}

.feedback-correct {
  background: linear-gradient(160deg, #064e3b, #065f46);
  border-color: #34d399;
}
.feedback-wrong {
  background: linear-gradient(160deg, #7f1d1d, #991b1b);
  border-color: #f87171;
}

.feedback-icon { font-size: 4rem; line-height: 1; }
.feedback-icon-emoji { display: inline-block; }

.feedback-title {
  font-family: 'Bubblegum Sans', cursive;
  font-size: clamp(1.4rem, 5vw, 2rem);
  color: #fff;
  text-shadow: 0 2px 6px rgba(0 0 0 / 0.3);
}
.feedback-sub {
  font-family: 'Fredoka', sans-serif;
  font-size: clamp(0.85rem, 2.5vw, 1rem);
  color: rgba(255 255 255 / 0.85);
  line-height: 1.4;
}

.feedback-stars {
  display: flex; gap: 0.5rem; font-size: 1.8rem;
}
.star-pop {
  display: inline-block;
  animation: star-pop 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}

/* ═══════════════════════════════════════════════════════
   RESULTS SCREEN
═══════════════════════════════════════════════════════ */
.results-overlay {
  position: fixed; inset: 0; z-index: 100;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0 0 0 / 0.6);
  backdrop-filter: blur(6px);
}

.results-card {
  width: min(420px, calc(100vw - 2.5rem));
  background: linear-gradient(160deg, #1e3a8a, #0f172a);
  border: 4px solid #93c5fd;
  border-bottom-width: 8px;
  border-radius: 2rem;
  padding: 2rem 1.5rem;
  text-align: center;
  display: flex; flex-direction: column; align-items: center; gap: 0.75rem;
  box-shadow: 0 24px 60px rgba(0,0,0,0.6), inset 0 2px 10px rgba(255,255,255,0.1);
}

.results-trophy {
  font-size: 4rem; line-height: 1;
  animation: bounce-in 0.7s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}
.results-trophy svg {
  width: 64px; height: 64px;
}

.results-title {
  font-family: 'Bubblegum Sans', cursive;
  font-size: clamp(1.8rem, 6vw, 2.2rem);
  color: #fde68a;
  text-shadow: 0 2px 8px rgba(0,0,0,0.5);
  margin: 0;
}
.results-sub {
  font-family: 'Fredoka', sans-serif;
  color: rgba(255,255,255,0.85);
  font-size: clamp(0.9rem, 3vw, 1.05rem);
  line-height: 1.4;
}

.results-stars {
  display: flex; gap: 0.6rem; font-size: 3.2rem; margin: 0.5rem 0;
}
.results-star {
  display: inline-block;
  animation: star-pop 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}
.results-star-active { color: #f59e0b; filter: drop-shadow(0 0 8px rgba(245,158,11,0.6)); }
.results-star-empty  { color: rgba(255,255,255,0.15); }

.results-score-box {
  background: rgba(0,0,0,0.25);
  border: 2px solid rgba(255,255,255,0.1);
  border-radius: 1.25rem;
  padding: 0.75rem 2rem;
  display: flex; flex-wrap: wrap; justify-content: center; align-items: baseline; gap: 0.3rem;
  margin-top: 0.5rem;
}
.results-score-num {
  font-family: 'Bubblegum Sans', cursive;
  font-size: 3.5rem; color: #fde68a; line-height: 1;
}
.results-score-denom {
  font-family: 'Bubblegum Sans', cursive;
  font-size: 1.6rem; color: rgba(255,255,255,0.5);
}
.results-score-label {
  width: 100%; font-family: 'Fredoka', sans-serif;
  font-size: 0.9rem; color: rgba(255,255,255,0.6); margin: 0;
  text-transform: uppercase; letter-spacing: 0.05em; font-weight: 700;
}

.results-feedback {
  font-family: 'Fredoka', sans-serif;
  font-size: clamp(1rem, 3vw, 1.15rem);
  color: #fff;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.results-actions {
  display: flex; flex-wrap: wrap; gap: 1rem; justify-content: center;
  margin-top: 0.75rem; width: 100%;
}

.results-btn {
  flex: 1; min-width: 140px;
  padding: 0.6rem 1rem;
  border-radius: 0.85rem;
  font-family: 'Fredoka', sans-serif;
  font-size: clamp(0.85rem, 2.5vw, 0.95rem);
  font-weight: 700; color: #fff; cursor: pointer;
  border: 3px solid transparent;
  transition: transform 0.2s, filter 0.2s;
  display: flex; align-items: center; justify-content: center; gap: 6px;
}
.results-btn:hover { transform: translateY(-3px); filter: brightness(1.1); }
.results-btn:active { transform: translateY(1px); }

.results-btn-retry {
  background: linear-gradient(180deg, #059669, #065f46);
  border-color: #34d399;
}
.results-btn-menu {
  background: linear-gradient(180deg, #2563eb, #1e40af);
  border-color: #60a5fa;
}

/* ═══════════════════════════════════════════════════════
   VUE TRANSITIONS
═══════════════════════════════════════════════════════ */
/* question slide-up */
.slide-up-enter-active { transition: all 0.35s ease-out; }
.slide-up-leave-active { transition: all 0.25s ease-in; }
.slide-up-enter-from  { opacity: 0; transform: translateY(30px); }
.slide-up-leave-to    { opacity: 0; transform: translateY(-20px); }

/* modal pop */
.pop-enter-active { transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1); }
.pop-leave-active { transition: all 0.2s ease-in; }
.pop-enter-from   { opacity: 0; transform: scale(0.6); }
.pop-leave-to     { opacity: 0; transform: scale(0.9); }

/* ═══════════════════════════════════════════════════════
   KEYFRAMES
═══════════════════════════════════════════════════════ */
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  30%       { transform: translateY(-20px); }
  50%       { transform: translateY(-10px); }
  70%       { transform: translateY(-16px); }
}
.bounce { animation: bounce 0.8s ease both; }

@keyframes shake-x {
  0%, 100% { transform: translateX(0); }
  20%       { transform: translateX(-10px); }
  40%       { transform: translateX(10px); }
  60%       { transform: translateX(-8px); }
  80%       { transform: translateX(8px); }
}
.shake-x { animation: shake-x 0.5s ease both; }

@keyframes star-pop {
  0%  { opacity: 0; transform: scale(0) rotate(-30deg); }
  70% { opacity: 1; transform: scale(1.3) rotate(5deg); }
  100%{ opacity: 1; transform: scale(1) rotate(0deg); }
}

@keyframes bounce-in {
  0%  { transform: scale(0.3); opacity: 0; }
  50% { transform: scale(1.1); }
  70% { transform: scale(0.9); }
  100%{ transform: scale(1); opacity: 1; }
}
</style>
