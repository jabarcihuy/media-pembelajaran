<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// ── Form state ──────────────────────────────────────────────
const username   = ref('')
const password   = ref('')
const isLoading  = ref(false)
const errorMsg   = ref('')
const showPass   = ref(false)

// ── Login handler ───────────────────────────────────────────
async function handleLogin() {
  errorMsg.value  = ''
  isLoading.value = true

  try {
    const res = await fetch('/api/auth/login', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        username: username.value.trim(),
        password: password.value,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      // Server returned 4xx/5xx — show the error message
      errorMsg.value = data.error || 'Login gagal. Coba lagi.'
      return
    }

    // ── Success: store token and redirect ──────────────────
    localStorage.setItem('lms_token', data.token)
    localStorage.setItem('lms_user', JSON.stringify(data.user))

    router.push('/admin/dashboard')
  } catch (err) {
    errorMsg.value = 'Tidak dapat terhubung ke server. Pastikan API berjalan.'
    console.error('[AdminLogin]', err)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <!-- ────────────────────────────────────────────────────────
       Root: dark gradient background
  ─────────────────────────────────────────────────────────── -->
  <div class="login-root">

    <!-- Decorative background blobs -->
    <div class="blob blob-1"></div>
    <div class="blob blob-2"></div>
    <div class="blob blob-3"></div>

    <!-- ── Login card ──────────────────────────────────────── -->
    <div class="login-card">

      <!-- Logo / branding -->
      <div class="login-brand">
        <div class="brand-icon">
          <!-- Leaf / academic shield SVG -->
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="40" height="40">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <h1 class="brand-title">LMS Admin</h1>
        <p class="brand-sub">Panel Keloola Learning Management System</p>
      </div>

      <!-- Form -->
      <form class="login-form" @submit.prevent="handleLogin" novalidate>

        <!-- Username -->
        <div class="field-group">
          <label class="field-label" for="username">Username</label>
          <div class="field-input-wrap">
            <span class="field-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
            </span>
            <input
              id="username"
              v-model="username"
              type="text"
              class="field-input"
              placeholder="Masukkan username"
              autocomplete="username"
              :disabled="isLoading"
              required
            />
          </div>
        </div>

        <!-- Password -->
        <div class="field-group">
          <label class="field-label" for="password">Password</label>
          <div class="field-input-wrap">
            <span class="field-icon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </span>
            <input
              id="password"
              v-model="password"
              :type="showPass ? 'text' : 'password'"
              class="field-input field-input-padded"
              placeholder="Masukkan password"
              autocomplete="current-password"
              :disabled="isLoading"
              required
            />
            <button
              type="button"
              class="show-pass-btn"
              @click="showPass = !showPass"
              :title="showPass ? 'Sembunyikan' : 'Tampilkan'"
            >
              <svg v-if="showPass" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
        </div>

        <!-- Error message -->
        <Transition name="err-fade">
          <div v-if="errorMsg" class="error-box" role="alert">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="15" height="15" style="flex-shrink:0"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            {{ errorMsg }}
          </div>
        </Transition>

        <!-- Submit button -->
        <button
          type="submit"
          class="login-btn"
          :disabled="isLoading || !username || !password"
        >
          <span v-if="isLoading" class="spinner"></span>
          <span v-else>Masuk</span>
        </button>

      </form>

      <!-- Footer note -->
      <p class="login-footer">
        Untuk akses, hubungi Administrator sistem.
      </p>
    </div>

  </div>
</template>

<style scoped>
/* ── Fonts (reuse from global style.css) ──────────────────── */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

/* ══════════════════════════════════════════════════════════
   ROOT
══════════════════════════════════════════════════════════ */
.login-root {
  font-family: 'Inter', sans-serif;
  min-height: 100vh;
  display: flex; align-items: center; justify-content: center;
  position: relative; overflow: hidden;
  background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%);
  padding: 1rem;
}

/* ── Decorative blobs ─────────────────────────────────────── */
.blob {
  position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.25;
  pointer-events: none;
}
.blob-1 {
  width: 420px; height: 420px;
  background: radial-gradient(circle, #6366f1, transparent);
  top: -100px; left: -120px;
  animation: blob-drift 12s ease-in-out infinite alternate;
}
.blob-2 {
  width: 300px; height: 300px;
  background: radial-gradient(circle, #22d3ee, transparent);
  bottom: -80px; right: -80px;
  animation: blob-drift 9s ease-in-out infinite alternate-reverse;
}
.blob-3 {
  width: 200px; height: 200px;
  background: radial-gradient(circle, #a78bfa, transparent);
  top: 50%; right: 30%;
  animation: blob-drift 15s ease-in-out infinite alternate;
}
@keyframes blob-drift {
  from { transform: translate(0, 0) scale(1); }
  to   { transform: translate(30px, -20px) scale(1.08); }
}

/* ══════════════════════════════════════════════════════════
   CARD
══════════════════════════════════════════════════════════ */
.login-card {
  position: relative; z-index: 10;
  width: min(440px, 100%);
  background: rgba(255 255 255 / 0.04);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255 255 255 / 0.1);
  border-radius: 1.5rem;
  padding: clamp(1.75rem, 5vw, 2.5rem);
  box-shadow: 0 24px 60px rgba(0 0 0 / 0.5), inset 0 1px 0 rgba(255 255 255 / 0.08);
  animation: card-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@keyframes card-in {
  from { opacity: 0; transform: translateY(40px) scale(0.96); }
  to   { opacity: 1; transform: translateY(0)    scale(1); }
}

/* ── Branding ─────────────────────────────────────────────── */
.login-brand { text-align: center; margin-bottom: 1.75rem; }

.brand-icon {
  margin-bottom: 0.5rem;
  display: inline-flex;
  color: #a5b4fc;
  animation: icon-pop 0.6s 0.2s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@keyframes icon-pop {
  from { opacity: 0; transform: scale(0.4) rotate(-15deg); }
  to   { opacity: 1; transform: scale(1)   rotate(0); }
}

.brand-title {
  font-size: clamp(1.5rem, 5vw, 2rem);
  font-weight: 800; color: #fff; letter-spacing: -0.02em;
  margin: 0 0 0.3rem;
}
.brand-sub {
  font-size: 0.82rem; color: rgba(255 255 255 / 0.5);
  margin: 0;
}

/* ── Form ─────────────────────────────────────────────────── */
.login-form { display: flex; flex-direction: column; gap: 1rem; }

.field-group { display: flex; flex-direction: column; gap: 0.4rem; }

.field-label {
  font-size: 0.78rem; font-weight: 600;
  color: rgba(255 255 255 / 0.6);
  letter-spacing: 0.06em; text-transform: uppercase;
}

.field-input-wrap {
  position: relative; display: flex; align-items: center;
}
.field-icon {
  position: absolute; left: 0.85rem; font-size: 1rem;
  pointer-events: none; opacity: 0.6;
}
.field-input {
  width: 100%;
  background: rgba(255 255 255 / 0.06);
  border: 1px solid rgba(255 255 255 / 0.12);
  border-radius: 0.65rem;
  padding: 0.7rem 0.9rem 0.7rem 2.6rem;
  color: #fff;
  font-family: 'Inter', sans-serif;
  font-size: 0.95rem;
  transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
  outline: none;
}
.field-input::placeholder { color: rgba(255 255 255 / 0.25); }
.field-input:focus {
  border-color: #6366f1;
  background: rgba(99 102 241 / 0.08);
  box-shadow: 0 0 0 3px rgba(99 102 241 / 0.2);
}
.field-input:disabled { opacity: 0.5; cursor: not-allowed; }
.field-input-padded { padding-right: 2.8rem; }

.show-pass-btn {
  position: absolute; right: 0.75rem;
  background: none; border: none; cursor: pointer;
  font-size: 1rem; opacity: 0.5; padding: 0.25rem;
  transition: opacity 0.2s;
}
.show-pass-btn:hover { opacity: 0.9; }

/* ── Error ─────────────────────────────────────────────────── */
.error-box {
  background: rgba(239 68 68 / 0.15);
  border: 1px solid rgba(239 68 68 / 0.35);
  border-radius: 0.6rem;
  padding: 0.65rem 0.9rem;
  font-size: 0.85rem; color: #fca5a5;
  display: flex; align-items: flex-start; gap: 0.5rem;
  line-height: 1.4;
}
.err-fade-enter-active { transition: all 0.25s ease-out; }
.err-fade-leave-active { transition: all 0.15s ease-in; }
.err-fade-enter-from   { opacity: 0; transform: translateY(-6px); }
.err-fade-leave-to     { opacity: 0; transform: translateY(-4px); }

/* ── Submit button ─────────────────────────────────────────── */
.login-btn {
  width: 100%; margin-top: 0.25rem;
  padding: 0.85rem;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  border: none; border-radius: 0.65rem;
  color: #fff; font-family: 'Inter', sans-serif;
  font-size: 0.95rem; font-weight: 700;
  cursor: pointer; letter-spacing: 0.03em;
  transition: opacity 0.2s, transform 0.2s, box-shadow 0.2s;
  display: flex; align-items: center; justify-content: center; gap: 0.5rem;
  box-shadow: 0 4px 20px rgba(99 102 241 / 0.4);
}
.login-btn:hover:not(:disabled) {
  opacity: 0.9; transform: translateY(-2px);
  box-shadow: 0 8px 28px rgba(99 102 241 / 0.5);
}
.login-btn:active:not(:disabled) { transform: translateY(0); }
.login-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }

/* ── Spinner ──────────────────────────────────────────────── */
.spinner {
  width: 1.1rem; height: 1.1rem;
  border: 2px solid rgba(255 255 255 / 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  display: inline-block;
}
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Footer ───────────────────────────────────────────────── */
.login-footer {
  margin-top: 1.25rem; text-align: center;
  font-size: 0.75rem; color: rgba(255 255 255 / 0.3);
}
</style>
