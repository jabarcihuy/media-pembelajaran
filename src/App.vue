<script setup>
import { useRoute } from 'vue-router'
import { onMounted, watch } from 'vue'
import { initGlobalAudio, isGlobalMuted, toggleGlobalMute, bgm } from './audio'

const route = useRoute()

onMounted(() => {
  initGlobalAudio()
})

// Mute/Pause BGM secara otomatis di halaman admin
watch(() => route.path, (newPath) => {
  if (newPath.startsWith('/admin')) {
    bgm.pause()
  } else {
    // Kembalikan lagu jika tidak di-mute secara global
    if (!isGlobalMuted.value) {
      bgm.play().catch(() => {})
    }
  }
})
</script>

<template>
  <!-- Global Mute Button (hidden on /admin routes to keep admin neat) -->
  <button 
    v-if="!route.path.startsWith('/admin')"
    class="global-mute-btn" 
    @click="toggleGlobalMute" 
    :title="isGlobalMuted ? 'Nyalakan Musik' : 'Matikan Musik'"
  >
    <svg v-if="!isGlobalMuted" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
    <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
  </button>

  <RouterView v-slot="{ Component }">
    <Transition name="fade">
      <!-- :key forces Vue to always swap the component when the route changes -->
      <component :is="Component" :key="route.path" />
    </Transition>
  </RouterView>
</template>

<style>
/* Instant swap — new page appears immediately while old fades out */
.fade-enter-active {
  transition: opacity 0.2s ease;
}
.fade-leave-active {
  transition: opacity 0.15s ease;
  position: absolute;
}
.fade-enter-from {
  opacity: 0;
}
.fade-leave-to {
  opacity: 0;
}

/* Global Mute Button styles */
.global-mute-btn {
  position: fixed;
  top: 1.5rem;
  right: 1.5rem;
  z-index: 9999;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.4);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: transform 0.2s, background 0.2s;
}

.global-mute-btn:hover {
  transform: scale(1.1);
  background: rgba(255, 255, 255, 0.3);
}

.global-mute-btn:active {
  transform: scale(0.95);
}
</style>
