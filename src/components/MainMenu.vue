<script setup>
import { useRouter } from 'vue-router'
import { ref } from 'vue'

const router = useRouter()

const menuItems = ref([
  { id: 1, label: 'TUJUAN PEMBELAJARAN', target: 'tujuan-pembelajaran' },
  { id: 2, label: 'MATERI',               target: 'materi' },
  { id: 3, label: 'QUIZ',                 target: 'quiz' },
])

function navigateTo(item) {
  if (item.target === 'quiz') {
    router.push('/quiz')
  } else if (item.target === 'materi') {
    router.push('/materi')
  } else {
    // Rute lain belum dibuat — placeholder
    alert(`Segera hadir: ${item.label}`)
  }
}
</script>


<template>
  <!-- Outer wrapper: fills viewport, hides scroll -->
  <div class="menu-root">

    <!-- Background fills full area -->
    <div class="menu-bg"></div>

    <!-- Dark overlay -->
    <div class="menu-overlay"></div>

    <!-- Sparkles -->
    <div class="sparkle"></div>
    <div class="sparkle"></div>
    <div class="sparkle"></div>
    <div class="sparkle"></div>
    <div class="sparkle"></div>

    <!-- Boy character -->
    <img
      src="/images/boy.png"
      alt="Boy Explorer"
      class="character character-left animate-float"
    />

    <!-- Girl character -->
    <img
      src="/images/girl.png"
      alt="Girl Explorer"
      class="character character-right animate-float-delayed"
    />

    <!-- Center content panel -->
    <main class="menu-content">
      <!-- Title -->
      <h1 class="game-title title-drop">Menu</h1>

      <!-- Subtitle -->
      <p class="menu-subtitle title-drop" style="animation-delay:0.2s">
         Petualangan Belajar Dimulai!
      </p>

      <!-- Buttons -->
      <nav class="menu-nav">
        <button
          v-for="(item, index) in menuItems"
          :key="item.id"
          class="wood-btn bounce-in menu-btn"
          :style="{ animationDelay: `${0.3 + index * 0.15}s` }"
          @click="navigateTo(item)"
        >
          {{ item.label }}
        </button>
      </nav>
    </main>

    <!-- Bottom grass tint -->
    <div class="menu-grass"></div>
  </div>
</template>

<style scoped>
/* ── Root: full viewport, no scroll ─────────────────────── */
.menu-root {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

/* ── Background ───────────────────────────────────────────
   object-fit: cover equivalent for a <div> background.
   bg-position: center ensures the middle section is always shown. */
.menu-bg {
  position: absolute;
  inset: 0;
  background-image: url('/images/forest-bg.png');
  background-size: cover;
  background-position: center center;
  background-repeat: no-repeat;
  z-index: 0;
}

/* ── Overlays ─────────────────────────────────────────── */
.menu-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.18);
  z-index: 1;
  pointer-events: none;
}

.menu-grass {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 3rem;
  background: linear-gradient(to top, rgba(20, 83, 45, 0.45), transparent);
  z-index: 2;
  pointer-events: none;
}

/* ── Characters ──────────────────────────────────────────
   Use clamp() so they scale smoothly between mobile & 4K.
   max-height keeps them from covering content on short screens. */
.character {
  position: absolute;
  bottom: 0;
  z-index: 3;
  pointer-events: none;
  user-select: none;
  /* Width diperbesar: dari 140px (HP) hingga 340px (Desktop besar) */
  width: clamp(140px, 26vw, 340px);
  max-height: 70vh;
  object-fit: contain;
  object-position: bottom;
  filter: drop-shadow(0 8px 16px rgba(0,0,0,0.3));
}

.character-left  { left: 0; }
/* Tambahkan scaleX(-1) untuk melakukan flip horizontal  */
.character-right { right: 0; transform: scaleX(-1); }

/* ── Content panel ─────────────────────────────────────── */
/* Strategy: use percentage-based width so content always fits between
   the characters. Characters use 18vw, so 2 × 18vw = 36vw is taken.
   We give the content 60vw but cap it at 520px for large screens.
   On very small screens (<480px) use 78vw so buttons are wide enough. */
.menu-content {
  position: relative;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(0.6rem, 2.5vh, 1.75rem);
  padding: 0;
  width: clamp(260px, 58vw, 520px);
}

/* ── Title ─────────────────────────────────────────────── */
/* font-size: 48px → 96px across breakpoints */
.game-title {
  font-size: clamp(2.75rem, 8vw, 6.5rem);
  line-height: 1.1;
  letter-spacing: 0.08em;
}

/* ── Subtitle ───────────────────────────────────────────── */
.menu-subtitle {
  font-family: 'Fredoka', sans-serif;
  color: rgba(255,255,255,0.92);
  font-size: clamp(0.75rem, 2vw, 1.125rem);
  background: rgba(4, 120, 87, 0.65);
  backdrop-filter: blur(6px);
  padding: 0.35em 1.4em;
  border-radius: 9999px;
  border: 1px solid rgba(52, 211, 153, 0.35);
  letter-spacing: 0.05em;
  white-space: nowrap;
}

/* ── Buttons ────────────────────────────────────────────── */
.menu-nav {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: clamp(0.6rem, 1.8vh, 1.1rem);
  width: 100%;
}

.menu-btn {
  width: 100%;
  padding: clamp(0.55rem, 1.8vh, 1.2rem) clamp(0.5rem, 2vw, 2rem);
  border-radius: 0.85rem;
  font-family: 'Fredoka', sans-serif;
  font-weight: 700;
  /* Font: at 390px → 3.8vw ≈ 14.8px; at 1440px → capped at 1.35rem/21.6px */
  font-size: clamp(0.8rem, 3.8vw, 1.35rem);
  /* Letter spacing collapses on narrow screens */
  letter-spacing: clamp(0em, 0.4vw, 0.07em);
  color: #fff;
  cursor: pointer;
  text-align: center;
  /* Allow wrapping only if truly unavoidable — buttons are wide enough now */
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: transform 0.25s ease, filter 0.25s ease, box-shadow 0.25s ease;
  border: none;
}

.menu-btn:hover {
  transform: scale(1.07);
  filter: brightness(1.15);
  box-shadow: 0 12px 30px rgba(0,0,0,0.35);
}

.menu-btn:active {
  transform: scale(0.96);
  filter: brightness(0.9);
}

.menu-btn:focus-visible {
  outline: 4px solid rgba(251, 191, 36, 0.7);
  outline-offset: 3px;
}
</style>
