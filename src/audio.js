import { ref } from 'vue'

export const isGlobalMuted = ref(false)

export const bgm = new Audio('/audio/bgm-forest.mp3')
bgm.loop = true
bgm.volume = 0.25

export function initGlobalAudio() {
    const tryAutoplay = () => {
        // Hanya putar jika tidak mute dan bukan di halaman admin
        if (!isGlobalMuted.value && !window.location.pathname.startsWith('/admin')) {
            bgm.play().catch(() => { })
            document.removeEventListener('click', tryAutoplay)
            document.removeEventListener('keydown', tryAutoplay)
        }
    }

    // Browse behavior: bgm plays after first user interaction
    document.addEventListener('click', tryAutoplay)
    document.addEventListener('keydown', tryAutoplay)
}

export function toggleGlobalMute() {
    isGlobalMuted.value = !isGlobalMuted.value
    bgm.muted = isGlobalMuted.value

    if (!isGlobalMuted.value) {
        bgm.play().catch(() => { })
    }
}

export function playGlobalSfx(src) {
    if (isGlobalMuted.value) return
    try {
        const sfx = new Audio(src)
        sfx.volume = 0.7
        sfx.play().catch(() => { })
    } catch (_) { }
}
