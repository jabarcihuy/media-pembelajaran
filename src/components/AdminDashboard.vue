<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const API    = '/api'

// ─── Auth ──────────────────────────────────────────────
const token = () => localStorage.getItem('lms_token')
const user  = computed(() => {
  try { return JSON.parse(localStorage.getItem('lms_user')) } catch { return null }
})

function authHeaders() {
  return { 'Content-Type': 'application/json', Authorization: `Bearer ${token()}` }
}

function logout() {
  localStorage.removeItem('lms_token')
  localStorage.removeItem('lms_user')
  router.push('/admin/login')
}

// ─── Quiz data ─────────────────────────────────────────
const questions   = ref([])
const isLoading   = ref(false)
const tableError  = ref('')

async function fetchQuestions() {
  isLoading.value  = true
  tableError.value = ''
  try {
    const res  = await fetch(`${API}/api/quiz`, { headers: authHeaders() })
    if (!res.ok) throw new Error(`${res.status}`)
    questions.value = await res.json()
  } catch (e) {
    tableError.value = 'Gagal memuat data soal. Pastikan server berjalan.'
  } finally {
    isLoading.value = false
  }
}

// ─── Delete ────────────────────────────────────────────
const deleteId     = ref(null)
const showConfirm  = ref(false)
const deleteLoading = ref(false)

function confirmDelete(id) {
  deleteId.value   = id
  showConfirm.value = true
}

async function doDelete() {
  deleteLoading.value = true
  try {
    const res = await fetch(`${API}/api/quiz/${deleteId.value}`, {
      method: 'DELETE', headers: authHeaders()
    })
    if (!res.ok) throw new Error()
    showConfirm.value = false
    await fetchQuestions()
  } catch {
    alert('Gagal menghapus soal.')
  } finally {
    deleteLoading.value = false
  }
}

// ─── Create modal ──────────────────────────────────────
const showModal   = ref(false)
const submitError = ref('')
const submitting  = ref(false)

const BLANK_FORM = () => ({
  question: '',
  options: [
    { text: '', isCorrect: true  },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ]
})

const form = ref(BLANK_FORM())

function openModal() {
  form.value    = BLANK_FORM()
  submitError.value = ''
  showModal.value   = true
}

function setCorrect(idx) {
  form.value.options.forEach((o, i) => { o.isCorrect = i === idx })
}

async function submitForm() {
  submitError.value = ''
  const filledOptions = form.value.options.filter(o => o.text.trim())
  if (!form.value.question.trim()) return (submitError.value = 'Pertanyaan tidak boleh kosong.')
  if (filledOptions.length < 2)    return (submitError.value = 'Isi minimal 2 pilihan jawaban.')
  if (!filledOptions.some(o => o.isCorrect)) return (submitError.value = 'Pilih 1 jawaban yang benar.')

  submitting.value = true
  try {
    const res = await fetch(`${API}/api/quiz`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ question: form.value.question, options: filledOptions })
    })
    const data = await res.json()
    if (!res.ok) return (submitError.value = data.error || 'Gagal menyimpan soal.')
    showModal.value = false
    await fetchQuestions()
  } catch {
    submitError.value = 'Tidak dapat terhubung ke server.'
  } finally {
    submitting.value = false
  }
}

onMounted(fetchQuestions)
</script>

<template>
  <div class="dash-root">

    <!-- ── Sidebar ──────────────────────────────────────── -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <span class="brand-icon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="22" height="22"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        </span>
        <span class="brand-name">LMS Admin</span>
      </div>

      <nav class="sidebar-nav">
        <a class="nav-item nav-active" href="#">
          <span class="nav-icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg></span> Kelola Soal
        </a>
      </nav>

      <div class="sidebar-footer">
        <div class="sidebar-user">
          <div class="user-avatar">{{ user?.username?.[0]?.toUpperCase() ?? 'A' }}</div>
          <div>
            <p class="user-name">{{ user?.username ?? 'Admin' }}</p>
            <p class="user-role">{{ user?.role ?? 'admin' }}</p>
          </div>
        </div>
        <button class="logout-btn" @click="logout">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Logout
        </button>
      </div>
    </aside>

    <!-- ── Main Content ─────────────────────────────────── -->
    <main class="main-content">

      <!-- Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">Kelola Soal Kuis</h1>
          <p class="page-sub">Total {{ questions.length }} soal tersimpan</p>
        </div>
        <button class="btn-primary" @click="openModal">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Tambah Soal Baru
        </button>
      </div>

      <!-- Table card -->
      <div class="table-card">

        <!-- Loading -->
        <div v-if="isLoading" class="table-state">
          <div class="spinner"></div>
          <p>Memuat data...</p>
        </div>

        <!-- Error -->
        <div v-else-if="tableError" class="table-state table-error">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="32" height="32"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <p>{{ tableError }}</p>
          <button class="btn-outline" @click="fetchQuestions">Coba Lagi</button>
        </div>

        <!-- Empty -->
        <div v-else-if="!questions.length" class="table-state">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" width="40" height="40" style="opacity:0.35"><rect x="2" y="7" width="20" height="14" rx="2"/><polyline points="16 7 12 3 8 7"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>
          <p>Belum ada soal. Klik "Tambah Soal Baru" untuk mulai.</p>
        </div>

        <!-- Table -->
        <table v-else class="data-table">
          <thead>
            <tr>
              <th style="width:3rem">No</th>
              <th>Pertanyaan</th>
              <th style="width:7rem">Pilihan</th>
              <th style="width:6rem">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(q, i) in questions" :key="q.id">
              <td class="td-num">{{ i + 1 }}</td>
              <td class="td-question">{{ q.text }}</td>
              <td class="td-options">{{ q.options?.length ?? 0 }} opsi</td>
              <td class="td-actions">
                <button class="action-del" @click="confirmDelete(q.id)" title="Hapus soal">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="15" height="15"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>

    <!-- ══ CONFIRM DELETE DIALOG ═══════════════════════════ -->
    <Transition name="pop">
      <div v-if="showConfirm" class="overlay" @click.self="showConfirm = false">
        <div class="dialog">
          <div class="dialog-icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="40" height="40"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></div>
          <h3 class="dialog-title">Hapus Soal?</h3>
          <p class="dialog-sub">Tindakan ini tidak dapat dibatalkan.</p>
          <div class="dialog-actions">
            <button class="btn-outline" @click="showConfirm = false">Batal</button>
            <button class="btn-danger" :disabled="deleteLoading" @click="doDelete">
              {{ deleteLoading ? 'Menghapus...' : 'Ya, Hapus' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- ══ CREATE MODAL ════════════════════════════════════ -->
    <Transition name="pop">
      <div v-if="showModal" class="overlay" @click.self="showModal = false">
        <div class="modal">
          <div class="modal-header">
            <h2 class="modal-title">Tambah Soal Baru</h2>
            <button class="modal-close" @click="showModal = false"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
          </div>

          <div class="modal-body">
            <!-- Question textarea -->
            <label class="form-label">Teks Pertanyaan <span class="required">*</span></label>
            <textarea
              v-model.trim="form.question"
              class="form-textarea"
              rows="3"
              placeholder="Tulis pertanyaan di sini..."
            ></textarea>

            <!-- Options -->
            <label class="form-label" style="margin-top:1.25rem">
              Pilihan Jawaban <span class="required">*</span>
              <span class="form-hint">Pilih radio = jawaban benar</span>
            </label>

            <div class="options-list">
              <div
                v-for="(opt, idx) in form.options"
                :key="idx"
                :class="['option-row', { 'option-correct': opt.isCorrect }]"
              >
                <input
                  type="radio"
                  :name="'correct'"
                  :checked="opt.isCorrect"
                  @change="setCorrect(idx)"
                  class="radio"
                />
                <span class="option-letter-sm">{{ ['A','B','C','D'][idx] }}</span>
                <input
                  v-model.trim="opt.text"
                  type="text"
                  class="form-input"
                  :placeholder="`Pilihan ${['A','B','C','D'][idx]}`"
                />
              </div>
            </div>

            <!-- Error -->
            <p v-if="submitError" class="form-error">⚠️ {{ submitError }}</p>
          </div>

          <div class="modal-footer">
            <button class="btn-outline" @click="showModal = false">Batal</button>
            <button class="btn-primary" :disabled="submitting" @click="submitForm">
              <span v-if="submitting">Menyimpan...</span>
              <span v-else style="display:flex;align-items:center;gap:6px"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" width="14" height="14"><polyline points="20 6 9 17 4 12"/></svg>Simpan Soal</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>

  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
* { box-sizing: border-box; }

/* ── Layout ─────────────────────────────────────────── */
.dash-root {
  font-family: 'Inter', sans-serif;
  display: flex; min-height: 100vh;
  background: #f1f5f9;
}

/* ── Sidebar ────────────────────────────────────────── */
.sidebar {
  width: 240px; flex-shrink: 0;
  background: #1e293b;
  display: flex; flex-direction: column;
  padding: 1.5rem 1rem;
  gap: 0.5rem;
}
.sidebar-brand {
  display: flex; align-items: center; gap: 0.6rem;
  padding: 0 0.5rem 1.25rem;
  border-bottom: 1px solid rgba(255 255 255 / 0.08);
}
.brand-icon  { font-size: 1.4rem; }
.brand-name  { font-size: 1rem; font-weight: 700; color: #f8fafc; }

.sidebar-nav  { flex: 1; display: flex; flex-direction: column; gap: 0.25rem; margin-top: 1rem; }
.nav-item {
  display: flex; align-items: center; gap: 0.65rem;
  padding: 0.6rem 0.75rem; border-radius: 0.6rem;
  color: rgba(255 255 255 / 0.55); font-size: 0.9rem; font-weight: 500;
  text-decoration: none; transition: background 0.15s, color 0.15s;
}
.nav-item:hover { background: rgba(255 255 255 / 0.07); color: #fff; }
.nav-active { background: rgba(99 102 241 / 0.25) !important; color: #a5b4fc !important; }
.nav-icon { font-size: 1.05rem; }

.sidebar-footer { margin-top: auto; display: flex; flex-direction: column; gap: 0.75rem; }
.sidebar-user {
  display: flex; align-items: center; gap: 0.65rem;
  padding: 0.75rem; background: rgba(255 255 255 / 0.05);
  border-radius: 0.6rem;
}
.user-avatar {
  width: 2rem; height: 2rem; border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  display: flex; align-items: center; justify-content: center;
  font-size: 0.85rem; font-weight: 700; color: #fff; flex-shrink: 0;
}
.user-name { font-size: 0.82rem; font-weight: 600; color: #f8fafc; margin: 0; }
.user-role { font-size: 0.72rem; color: rgba(255 255 255 / 0.4); margin: 0; }
.logout-btn {
  width: 100%; padding: 0.55rem; border-radius: 0.6rem;
  border: 1px solid rgba(239 68 68 / 0.4); background: rgba(239 68 68 / 0.1);
  color: #fca5a5; font-size: 0.85rem; font-weight: 600;
  cursor: pointer; transition: background 0.15s;
}
.logout-btn:hover { background: rgba(239 68 68 / 0.2); }

/* ── Main ───────────────────────────────────────────── */
.main-content { flex: 1; padding: 2rem; overflow-y: auto; }

.page-header {
  display: flex; align-items: flex-start; justify-content: space-between;
  margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem;
}
.page-title { font-size: 1.4rem; font-weight: 700; color: #0f172a; margin: 0; }
.page-sub   { font-size: 0.85rem; color: #64748b; margin: 0.15rem 0 0; }

/* ── Buttons ────────────────────────────────────────── */
.btn-primary {
  display: flex; align-items: center; gap: 0.4rem;
  padding: 0.6rem 1.25rem; border-radius: 0.6rem; border: none;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff; font-family: 'Inter', sans-serif;
  font-size: 0.88rem; font-weight: 600; cursor: pointer;
  transition: opacity 0.2s, transform 0.15s;
  box-shadow: 0 2px 8px rgba(99 102 241 / 0.35);
}
.btn-primary:hover   { opacity: 0.9; transform: translateY(-1px); }
.btn-primary:disabled{ opacity: 0.65; cursor: not-allowed; transform: none; }

.btn-outline {
  padding: 0.6rem 1.25rem; border-radius: 0.6rem;
  border: 1px solid #cbd5e1; background: #fff;
  color: #334155; font-family: 'Inter', sans-serif;
  font-size: 0.88rem; font-weight: 600; cursor: pointer;
  transition: background 0.15s;
}
.btn-outline:hover { background: #f8fafc; }

.btn-danger {
  padding: 0.6rem 1.25rem; border-radius: 0.6rem; border: none;
  background: #ef4444; color: #fff;
  font-family: 'Inter', sans-serif; font-size: 0.88rem; font-weight: 600;
  cursor: pointer; transition: opacity 0.2s;
}
.btn-danger:hover    { opacity: 0.85; }
.btn-danger:disabled { opacity: 0.6; cursor: not-allowed; }

/* ── Table card ─────────────────────────────────────── */
.table-card {
  background: #fff; border-radius: 0.875rem;
  box-shadow: 0 1px 3px rgba(0 0 0 / 0.07), 0 1px 2px rgba(0 0 0 / 0.05);
  overflow: hidden;
}

.table-state {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; gap: 0.75rem; padding: 3.5rem 1rem;
  color: #64748b; font-size: 0.9rem;
}
.table-error { color: #b91c1c; }

.spinner {
  width: 2rem; height: 2rem; border-radius: 50%;
  border: 3px solid #e2e8f0; border-top-color: #6366f1;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.data-table { width: 100%; border-collapse: collapse; }
.data-table th {
  padding: 0.85rem 1rem; text-align: left;
  font-size: 0.75rem; font-weight: 600; text-transform: uppercase;
  letter-spacing: 0.04em; color: #64748b;
  background: #f8fafc; border-bottom: 1px solid #e2e8f0;
}
.data-table td { padding: 0.85rem 1rem; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
.data-table tr:last-child td { border-bottom: none; }
.data-table tbody tr:hover { background: #fafbff; }

.td-num      { color: #94a3b8; font-size: 0.82rem; font-weight: 600; }
.td-question { font-size: 0.88rem; color: #0f172a; line-height: 1.5; }
.td-options  { font-size: 0.82rem; color: #64748b; }
.td-actions  { text-align: center; }

.action-del {
  font-size: 1.05rem; background: none; border: none;
  cursor: pointer; padding: 0.3rem 0.5rem; border-radius: 0.4rem;
  transition: background 0.15s;
}
.action-del:hover { background: #fee2e2; }

/* ── Overlay ────────────────────────────────────────── */
.overlay {
  position: fixed; inset: 0; z-index: 200;
  background: rgba(0 0 0 / 0.45); backdrop-filter: blur(4px);
  display: flex; align-items: center; justify-content: center;
  padding: 1rem;
}

/* ── Confirm dialog ─────────────────────────────────── */
.dialog {
  width: min(380px, 100%); background: #fff;
  border-radius: 1rem; padding: 2rem 1.75rem;
  text-align: center; display: flex; flex-direction: column;
  align-items: center; gap: 0.6rem;
  box-shadow: 0 20px 50px rgba(0 0 0 / 0.2);
}
.dialog-icon  { font-size: 2.5rem; margin: 0; }
.dialog-title { font-size: 1.15rem; font-weight: 700; color: #0f172a; margin: 0; }
.dialog-sub   { font-size: 0.88rem; color: #64748b; margin: 0; }
.dialog-actions { display: flex; gap: 0.75rem; margin-top: 0.5rem; width: 100%; }
.dialog-actions > * { flex: 1; }

/* ── Create modal ───────────────────────────────────── */
.modal {
  width: min(540px, 100%); background: #fff;
  border-radius: 1rem; overflow: hidden;
  box-shadow: 0 20px 60px rgba(0 0 0 / 0.2);
  display: flex; flex-direction: column;
  max-height: 92vh;
}
.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}
.modal-title { font-size: 1.05rem; font-weight: 700; color: #0f172a; margin: 0; }
.modal-close {
  background: none; border: none; font-size: 1rem; color: #64748b;
  cursor: pointer; padding: 0.25rem 0.5rem; border-radius: 0.35rem;
  transition: background 0.15s;
}
.modal-close:hover { background: #f1f5f9; }

.modal-body   { padding: 1.5rem; overflow-y: auto; display: flex; flex-direction: column; gap: 0.4rem; }
.modal-footer {
  padding: 1rem 1.5rem; border-top: 1px solid #e2e8f0;
  display: flex; justify-content: flex-end; gap: 0.75rem;
}

.form-label {
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 0.82rem; font-weight: 600; color: #374151; margin-bottom: 0.4rem;
}
.required { color: #ef4444; }
.form-hint { font-size: 0.75rem; font-weight: 400; color: #94a3b8; margin-left: auto; }

.form-textarea, .form-input {
  width: 100%; padding: 0.6rem 0.75rem; border-radius: 0.5rem;
  border: 1px solid #cbd5e1; font-family: 'Inter', sans-serif;
  font-size: 0.88rem; color: #0f172a; outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
  resize: vertical;
}
.form-textarea:focus, .form-input:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99 102 241 / 0.12);
}

.options-list { display: flex; flex-direction: column; gap: 0.5rem; }
.option-row {
  display: flex; align-items: center; gap: 0.65rem;
  padding: 0.45rem 0.75rem; border-radius: 0.5rem; border: 1px solid #e2e8f0;
  transition: background 0.15s, border-color 0.15s;
}
.option-correct { background: #f0fdf4; border-color: #86efac; }
.radio { width: 1rem; height: 1rem; accent-color: #6366f1; flex-shrink: 0; cursor: pointer; }
.option-letter-sm {
  width: 1.5rem; height: 1.5rem; border-radius: 0.3rem;
  background: #e2e8f0; display: flex; align-items: center; justify-content: center;
  font-size: 0.75rem; font-weight: 700; color: #475569; flex-shrink: 0;
}
.option-correct .option-letter-sm { background: #bbf7d0; color: #166534; }

.form-error {
  margin-top: 0.5rem; font-size: 0.82rem; color: #b91c1c;
  background: #fee2e2; padding: 0.5rem 0.75rem;
  border-radius: 0.4rem; border: 1px solid #fecaca;
}

/* ── Transitions ────────────────────────────────────── */
.pop-enter-active { transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1); }
.pop-leave-active { transition: all 0.15s ease-in; }
.pop-enter-from, .pop-leave-to { opacity: 0; transform: scale(0.9); }

/* ── Responsive ─────────────────────────────────────── */
@media (max-width: 640px) {
  .sidebar { display: none; }
  .main-content { padding: 1rem; }
}
</style>
