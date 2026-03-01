<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const materials = ref([])
const activeCategory = ref(null) // null = tampilkan pilhan The Sub-Bab
const currentSlide = ref(0)
const isLoading = ref(true)
const errorMsg = ref('')

onMounted(async () => {
  try {
    const res = await fetch('/api/materials')
    if (!res.ok) throw new Error('Gagal mengambil data materi')
    const data = await res.json()
    materials.value = data
  } catch (err) {
    console.error(err)
    errorMsg.value = 'Yah, sepertinya ada gangguan. Coba lagi nanti ya!'
  } finally {
    isLoading.value = false
  }
})

// Ekstrak semua kategori unik dari database (misal: "Flora", "Fauna")
const categories = computed(() => {
  return [...new Set(materials.value.map(m => m.category))]
})

// Dapatkan materi yang sesuai kategori aktif
const filteredMaterials = computed(() => {
  if (!activeCategory.value) return []
  return materials.value.filter(m => m.category === activeCategory.value)
})

const activeMaterial = computed(() => {
  if (filteredMaterials.value.length === 0) return null
  return filteredMaterials.value[currentSlide.value]
})

function selectCategory(cat) {
  activeCategory.value = cat
  currentSlide.value = 0
}

function goBack() {
  if (activeCategory.value) {
    activeCategory.value = null // Kembali ke daftar sub-bab
  } else {
    router.push('/') // Kembali ke menu utama
  }
}

function prevSlide() {
  if (currentSlide.value > 0) currentSlide.value--
}

function nextSlide() {
  if (currentSlide.value < filteredMaterials.value.length - 1) currentSlide.value++
}
</script>

<template>
  <div class="mat-root">
    <!-- Forest Background -->
    <div class="mat-bg"></div>
    <div class="mat-overlay"></div>

    <!-- ── Back Button ─────────────────────────── -->
    <button class="wood-btn wood-btn--back" @click="goBack">
      ← {{ activeCategory ? 'Kembali ke Sub-bab' : 'Kembali ke Menu' }}
    </button>

    <!-- ══════════════════════════════════════════════════════
         MAIN BOARD
    ══════════════════════════════════════════════════════════ -->
    <main class="mat-board">
      
      <!-- Board Header -->
      <header class="board-header">
        <div class="board-header-icon">{{ activeCategory === 'Flora' ? '🌿' : (activeCategory === 'Fauna' ? '🐅' : '🌏') }}</div>
        <div class="header-text-wrap">
          <h1 class="board-title">{{ activeCategory ? `Materi: ${activeCategory}` : 'Pilih Sub-Bab Materi' }}</h1>
          <p class="board-subtitle">{{ activeCategory ? 'Semangat membacanya ya!' : 'Pilih pelajaran yang ingin kamu jelajahi:' }}</p>
        </div>
      </header>

      <!-- ── Content Area ─────────────────────────────────── -->
      <div class="content-wrapper">
        
        <div v-if="isLoading" class="status-msg">
          ⏳ Mengambil catatan petualangan...
        </div>
        <div v-else-if="errorMsg" class="status-msg text-red-700">
          {{ errorMsg }}
        </div>

        <!-- ── State 1: Grid Menu Kategori ────────────────── -->
        <div v-else-if="!activeCategory" class="category-grid">
          <button 
            v-for="cat in categories" 
            :key="cat" 
            class="category-card"
            @click="selectCategory(cat)"
          >
            <div class="category-icon">{{ cat === 'Flora' ? '🌿' : (cat === 'Fauna' ? '🐅' : '📚') }}</div>
            <div class="category-name">{{ cat }}</div>
          </button>
          
          <div v-if="categories.length === 0" class="status-msg">Belum ada kategori materi.</div>
        </div>

        <!-- ── State 2: Single Material Card Reader ───────── -->
        <div v-else class="reader-container">
          <!-- Prev Nav -->
          <button 
            class="nav-arrow nav-prev" 
            :disabled="currentSlide === 0" 
            @click="prevSlide"
          >
            ◀
          </button>

          <!-- Central Card with Transition -->
          <Transition name="slide-fade" mode="out-in">
            <div class="slide-card" v-if="activeMaterial" :key="activeMaterial.id">
              <div class="slide-image-wrapper">
                <img 
                  v-if="activeMaterial.image_url" 
                  :src="activeMaterial.image_url" 
                  :alt="activeMaterial.title" 
                  class="slide-image"
                >
                <div v-else class="slide-image-placeholder">🌻</div>
              </div>
              
              <div class="slide-content">
                <h2 class="slide-title">{{ activeMaterial.title }}</h2>
                <p class="slide-desc">{{ activeMaterial.content }}</p>
              </div>
              
              <div class="slide-indicator">
                Halaman {{ currentSlide + 1 }} dari {{ filteredMaterials.length }}
              </div>
            </div>
          </Transition>

          <!-- Next Nav -->
          <button 
            class="nav-arrow nav-next" 
            :disabled="currentSlide === filteredMaterials.length - 1" 
            @click="nextSlide"
          >
            ▶
          </button>
        </div>

      </div>

      <!-- ── Footer Button (Only visible on Category select) ── -->
      <div v-if="!activeCategory" class="board-footer">
        <button class="wood-btn wood-btn--quiz" @click="router.push('/quiz')">
          Mulai Kuis
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </button>
      </div>

    </main>
  </div>
</template>

<style scoped>
/* ═══════════════════════════════════════════════════════
   ROOT
═══════════════════════════════════════════════════════ */
.mat-root {
  position: fixed; inset: 0;
  display: flex; align-items: center; justify-content: center;
  padding: 1rem; overflow-y: auto; overflow-x: hidden;
}

.mat-bg {
  position: fixed; inset: 0; z-index: 0;
  background-image: url('/images/forest-bg.png');
  background-size: cover; background-position: center; background-attachment: fixed;
}
.mat-overlay {
  position: fixed; inset: 0; z-index: 1;
  background: rgba(0, 0, 0, 0.45);
}

/* ── Buttons ─────────────────────────────────────────── */
.wood-btn {
  font-family: 'Fredoka', sans-serif; font-weight: 700;
  cursor: pointer; transition: transform 0.2s, filter 0.2s; border: none;
  display: flex; align-items: center; gap: 0.5rem; justify-content: center;
}
.wood-btn:hover  { transform: translateY(-3px); filter: brightness(1.1); }
.wood-btn:active { transform: translateY(0); }

.wood-btn--back {
  position: fixed; top: 1.25rem; left: 1.25rem; z-index: 200;
  background: linear-gradient(180deg, #a0522d, #7c3f1c);
  border: 4px solid #5c2a0a; border-bottom-width: 6px; border-radius: 1rem;
  color: #fde68a; font-size: 1rem; padding: 0.6rem 1.2rem;
  box-shadow: 0 4px 12px rgba(0,0,0,0.4); text-shadow: 0 1px 3px rgba(0,0,0,0.4);
}

.wood-btn--quiz {
  background: linear-gradient(180deg, #16a34a, #15803d);
  border: 4px solid #14532d; border-bottom-width: 7px; border-radius: 1rem;
  color: #fff; font-size: 1.25rem; padding: 0.75rem 2rem;
  box-shadow: 0 8px 24px rgba(21,128,61,0.4), inset 0 1px 0 rgba(255,255,255,0.2);
  text-shadow: 0 1px 3px rgba(0,0,0,0.3);
  width: 100%; max-width: 320px;
}

@media (max-width: 640px) {
  .wood-btn--back {
    top: 0.75rem; left: 0.75rem; padding: 0.5rem 0.8rem; font-size: 0.85rem;
    border-width: 3px; border-bottom-width: 5px;
  }
  .wood-btn--quiz { max-width: 100%; border-width: 3px; border-bottom-width: 5px; }
}

/* ═══════════════════════════════════════════════════════
   MAIN BOARD
═══════════════════════════════════════════════════════ */
.mat-board {
  position: relative; z-index: 10;
  width: min(900px, calc(100vw - 2rem));
  height: min(800px, calc(100vh - 4rem));
  background: #fef3c7; 
  border: 10px solid #92400e; border-bottom-width: 14px; border-radius: 2rem;
  padding: 1.75rem;
  box-shadow: 0 24px 60px rgba(0,0,0,0.55), inset 0 0 40px rgba(146,64,14,0.1);
  display: flex; flex-direction: column; gap: 1rem; overflow: hidden;
  background-image: repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(146,64,14,0.04) 40px, rgba(146,64,14,0.04) 41px);
}

@media (max-width: 640px) {
  .mat-board {
    width: 100vw; height: 100vh; max-height: 100vh;
    border-radius: 0; border-width: 6px; border-bottom-width: 8px;
    padding: 4rem 1rem 1.25rem;
  }
}

/* ── Board Header ──────────────────────────────────── */
.board-header {
  display: flex; align-items: center; gap: 1.25rem;
}
.board-header-icon {
  font-size: 3.8rem; line-height: 1; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
}
.board-title {
  font-family: 'Bubblegum Sans', cursive;
  font-size: clamp(1.8rem, 5vw, 2.6rem);
  color: #78350f; line-height: 1.1; margin: 0;
  text-shadow: 0 1px 3px rgba(255,255,255,0.6);
}
.board-subtitle {
  font-family: 'Fredoka', sans-serif;
  font-size: clamp(1rem, 3vw, 1.2rem);
  color: #a16207; font-weight: 600; margin: 0;
}
@media (max-width: 640px) {
  .board-header { flex-direction: column; text-align: center; gap: 0.5rem; }
  .board-header-icon { font-size: 3rem; }
}

/* ── Content Wrapper ───────────────────────────────── */
.content-wrapper {
  flex: 1; display: flex; flex-direction: column; justify-content: flex-start;
  min-height: 0; position: relative;
  padding-top: 1rem;
}

.status-msg {
  font-family: 'Fredoka', sans-serif; font-size: 1.25rem; font-weight: 600;
  color: #92400e; text-align: center; padding: 2rem;
}

/* ── State 1: Category Grid ────────────────────────── */
.category-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem; padding: 1rem 0;
  overflow-y: auto;
}
.category-card {
  background: #fff; border: 4px solid #d97706; border-bottom-width: 8px; border-radius: 1.5rem;
  padding: 1.5rem; cursor: pointer; transition: transform 0.2s, background 0.2s;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1rem;
  box-shadow: 0 8px 16px rgba(180,83,9,0.15);
}
.category-card:hover { transform: translateY(-5px); background: #fdf6e3; }
.category-card:active { transform: translateY(0); border-bottom-width: 4px; margin-top: 4px; }
.category-icon { font-size: 4rem; line-height: 1; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.1)); }
.category-name {
  font-family: 'Bubblegum Sans', cursive; font-size: 1.5rem; color: #92400e; text-align: center;
}

/* ── State 2: Reader Container ─────────────────────── */
.reader-container {
  display: flex; align-items: stretch; justify-content: center; gap: 1rem;
  height: 100%; position: relative;
}

.nav-arrow {
  background: #f59e0b; color: #fff; border: 4px solid #b45309; border-radius: 50%;
  width: 50px; height: 50px; font-size: 1.25rem; font-weight: bold; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: all 0.2s; flex-shrink: 0; align-self: center;
  box-shadow: 0 4px 8px rgba(180,83,9,0.3);
}
.nav-arrow:hover:not(:disabled) { background: #fbbf24; transform: scale(1.1); }
.nav-arrow:active:not(:disabled) { transform: scale(0.95); }
.nav-arrow:disabled { opacity: 0.4; cursor: not-allowed; filter: grayscale(1); }

/* Central Card */
.slide-card {
  flex: 1; max-width: 600px;
  background: #fff; border: 4px solid #d97706; border-radius: 1.5rem;
  padding: 1.5rem;
  display: flex; flex-direction: column; align-items: center; text-align: center;
  box-shadow: 0 12px 24px rgba(180,83,9,0.15);
  animation: fadein 0.3s ease-in;
}

@keyframes fadein {
  from { opacity: 0; transform: scale(0.98); }
  to { opacity: 1; transform: scale(1); }
}

.slide-image-wrapper {
  width: 100%; height: 200px; max-height: 35vh;
  background: #fbf3e4; border-radius: 1rem; border: 3px dashed #fbbf24;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; margin-bottom: 1.25rem; flex-shrink: 0;
}
.slide-image { width: 100%; height: 100%; object-fit: cover; }
.slide-image-placeholder { font-size: 4rem; filter: saturate(0.8) opacity(0.5); }

.slide-content {
  flex: 1; overflow-y: auto; padding-right: 0.25rem;
  scrollbar-width: thin; scrollbar-color: #fbbf24 transparent; width: 100%;
}
.slide-title {
  font-family: 'Fredoka', sans-serif; font-weight: 700;
  font-size: clamp(1.4rem, 4vw, 1.8rem); color: #78350f;
  margin: 0 0 0.5rem 0; line-height: 1.2;
}
.slide-desc {
  font-family: 'Bubblegum Sans', cursive;
  font-size: clamp(1.2rem, 3.5vw, 1.45rem); color: #451a03;
  line-height: 1.6; text-align: justify; text-justify: inter-word; margin: 0;
}

.slide-indicator {
  margin-top: 1rem; font-family: 'Fredoka', sans-serif; font-weight: 600;
  color: #a16207; font-size: 1rem; background: #fef3c7; padding: 0.4rem 1rem;
  border-radius: 1rem; border: 2px solid #fcd34d;
}

@media (max-width: 640px) {
  .reader-container { gap: 0.25rem; }
  .nav-arrow { width: 40px; height: 40px; font-size: 1rem; }
  .slide-card { padding: 1rem; border-radius: 1rem; }
  .slide-image-wrapper { height: 160px; margin-bottom: 1rem; }
}

/* ── Footer ────────────────────────────────────────── */
.board-footer {
  border-top: 4px dashed #b45309; padding-top: 1rem; margin-top: 1rem;
  display: flex; justify-content: center;
}

/* ═══════════════════════════════════════════════════════
   VUE TRANSITIONS
═══════════════════════════════════════════════════════ */
.slide-fade-enter-active {
  transition: all 0.35s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}
.slide-fade-leave-active {
  transition: all 0.25s cubic-bezier(0.6, -0.28, 0.735, 0.045);
}
.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(40px) scale(0.95);
}
.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-40px) scale(0.95);
}

/* Page fade (optional whole wrapper enter/leave) */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
