<template>
  <div class="auth-page">
    <!-- Background -->
    <div class="auth-bg">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
    </div>

    <div class="auth-wrapper">
      <!-- Left Panel: Branding -->
      <div class="auth-left">
        <div class="brand-top">
          <img src="/logo-bpn.png" alt="BPN" class="brand-logo" />
          <div>
            <div class="brand-name">SIMTAH</div>
            <div class="brand-tagline">Sistem Informasi Manajemen Tanah</div>
          </div>
        </div>

        <div class="brand-body">
          <h2 class="brand-headline">Kelola Sertifikat<br/><span>Tanah Anda</span><br/>dengan Mudah</h2>
          <p class="brand-desc">Platform digital Kantor Pertanahan Kabupaten Kuningan untuk pengajuan dan monitoring sertifikat tanah secara online.</p>
          <div class="brand-chips">
            <div class="chip">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              Pengajuan Online
            </div>
            <div class="chip">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              Tracking Real-time
            </div>
            <div class="chip">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              Aman & Terenkripsi
            </div>
          </div>
        </div>

        <div class="brand-footer">
          Kementerian Agraria dan Tata Ruang / Badan Pertanahan Nasional
        </div>
      </div>

      <!-- Right Panel: Form -->
      <div class="auth-right">
        <div class="form-box">
          <div class="form-header">
            <h3>Selamat Datang</h3>
            <p>Masuk ke sistem SIMTAH BPN Kuningan</p>
          </div>

          <!-- Tab Pegawai / Masyarakat -->
          <div class="auth-tabs">
            <button class="auth-tab" :class="{ active: loginMode === 'Pegawai' }" @click="loginMode = 'Pegawai'" type="button">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
              Pegawai BPN
            </button>
            <button class="auth-tab" :class="{ active: loginMode === 'Masyarakat' }" @click="loginMode = 'Masyarakat'" type="button">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              Masyarakat
            </button>
          </div>

          <form @submit.prevent="handleLogin">
            <div class="field">
              <label>Username</label>
              <div class="input-wrap">
                <svg class="field-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                <input v-model="form.username" type="text" placeholder="Masukkan username" required autocomplete="username" />
              </div>
            </div>

            <div class="field">
              <label>Password</label>
              <div class="input-wrap">
                <svg class="field-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                <input v-model="form.password" :type="showPass ? 'text' : 'password'" placeholder="Masukkan password" required autocomplete="current-password" />
                <button type="button" class="eye-btn" @click="showPass = !showPass">
                  <svg v-if="!showPass" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                </button>
              </div>
            </div>

            <div v-if="auth.loginError" class="error-msg">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {{ auth.loginError }}
            </div>

            <button type="submit" class="submit-btn" :disabled="auth.isLoading">
              <svg v-if="!auth.isLoading" xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
              <svg v-else class="spinning" xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
              {{ auth.isLoading ? 'Memproses...' : 'Masuk ke SIMTAH' }}
            </button>

            <div v-if="loginMode === 'Masyarakat'" class="alt-link">
              Belum punya akun?
              <RouterLink to="/register">Daftar sekarang →</RouterLink>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Success Overlay -->
    <div v-if="showSuccess" class="success-overlay">
      <div class="success-card">
        <div class="success-icon-ring">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
        </div>
        <h3>Login Berhasil!</h3>
        <p>Selamat datang di SIMTAH</p>
        <div class="success-bar"><div class="success-bar-fill"></div></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../../stores/auth'

const auth = useAuthStore()
const router = useRouter()

const loginMode = ref('Pegawai')
const form = ref({ username: '', password: '' })
const showPass = ref(false)
const showSuccess = ref(false)

async function handleLogin() {
  try {
    await auth.login(form.value.username, form.value.password)
    showSuccess.value = true
    setTimeout(() => router.push('/'), 1800)
  } catch (e) {}
}
</script>

<style scoped>
/* ===== PAGE ===== */
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-base);
  padding: 24px;
  position: relative;
  overflow: hidden;
}

.auth-bg { position: absolute; inset: 0; pointer-events: none; }
.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.1;
}
.orb-1 { width: 520px; height: 520px; background: var(--color-primary); top: -160px; left: -120px; }
.orb-2 { width: 420px; height: 420px; background: var(--color-secondary); bottom: -100px; right: -80px; }

/* ===== WRAPPER ===== */
.auth-wrapper {
  display: grid;
  grid-template-columns: 1fr 1fr;
  max-width: 960px;
  width: 100%;
  min-height: 580px;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 24px 80px rgba(0,0,0,0.45);
  border: 1px solid var(--border-color);
  position: relative;
  z-index: 1;
}

/* ===== LEFT PANEL ===== */
.auth-left {
  background: linear-gradient(145deg, #0F2342 0%, #1A3A5C 55%, #1e4d7c 100%);
  padding: 48px 44px;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}
.auth-left::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 80% 20%, rgba(192,57,43,0.12) 0%, transparent 60%),
    radial-gradient(circle at 10% 80%, rgba(243,156,18,0.08) 0%, transparent 50%);
  pointer-events: none;
}

.brand-top {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 52px;
  position: relative;
  z-index: 1;
}
.brand-logo {
  width: 52px;
  height: 52px;
  object-fit: contain;
  background: white;
  border-radius: 12px;
  padding: 6px;
  flex-shrink: 0;
}
.brand-name {
  font-family: 'Poppins', sans-serif;
  font-size: 1.5rem;
  font-weight: 800;
  color: white;
  letter-spacing: 3px;
  line-height: 1.1;
}
.brand-tagline {
  font-size: 0.72rem;
  color: rgba(255,255,255,0.55);
  margin-top: 2px;
}

.brand-body { flex: 1; position: relative; z-index: 1; }
.brand-headline {
  font-family: 'Poppins', sans-serif;
  font-size: 2rem;
  font-weight: 700;
  color: white;
  line-height: 1.25;
  margin-bottom: 16px;
}
.brand-headline span { color: var(--color-accent); }

.brand-desc {
  font-size: 0.85rem;
  color: rgba(255,255,255,0.6);
  line-height: 1.7;
  margin-bottom: 32px;
}

.brand-chips { display: flex; flex-direction: column; gap: 10px; }
.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 0.8rem;
  color: rgba(255,255,255,0.85);
  width: fit-content;
}

.brand-footer {
  font-size: 0.68rem;
  color: rgba(255,255,255,0.35);
  line-height: 1.6;
  position: relative;
  z-index: 1;
  margin-top: 24px;
}

/* ===== RIGHT PANEL ===== */
.auth-right {
  background: var(--bg-card);
  backdrop-filter: blur(20px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 44px;
}

.form-box { width: 100%; }

.form-header { margin-bottom: 28px; }
.form-header h3 {
  font-family: 'Poppins', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}
.form-header p {
  font-size: 0.85rem;
  color: var(--text-muted);
}

/* Tabs */
.auth-tabs {
  display: flex;
  background: var(--bg-input);
  border-radius: 10px;
  padding: 4px;
  margin-bottom: 24px;
  gap: 4px;
}
.auth-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 10px;
  border-radius: 7px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-muted);
  transition: all 0.2s ease;
  cursor: pointer;
}
.auth-tab:hover { color: var(--text-primary); }
.auth-tab.active {
  background: var(--bg-surface);
  color: var(--text-primary);
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

/* Fields */
.field { margin-bottom: 18px; }
.field label {
  display: block;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
}
.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.field-icon {
  position: absolute;
  left: 14px;
  color: var(--text-muted);
  pointer-events: none;
  flex-shrink: 0;
}
.input-wrap input {
  width: 100%;
  padding: 11px 14px 11px 42px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 10px;
  color: var(--text-primary);
  font-size: 0.9rem;
  font-family: inherit;
  outline: none;
  transition: all 0.18s ease;
}
.input-wrap input:focus {
  border-color: var(--color-primary);
  background: var(--bg-input-focus);
  box-shadow: 0 0 0 3px var(--color-primary-glass);
}
.input-wrap input::placeholder { color: var(--text-muted); }
.eye-btn {
  position: absolute;
  right: 13px;
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  background: none;
  border: none;
  transition: color 0.15s;
}
.eye-btn:hover { color: var(--text-primary); }

/* Error */
.error-msg {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: var(--color-error-light);
  border: 1px solid rgba(231,76,60,0.3);
  border-radius: 10px;
  color: var(--color-error);
  font-size: 0.82rem;
  margin-bottom: 16px;
}

/* Submit */
.submit-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 13px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 16px rgba(192,57,43,0.35);
  margin-top: 4px;
}
.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(192,57,43,0.45);
}
.submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }

.spinning { animation: spin 0.9s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Alt link */
.alt-link {
  text-align: center;
  margin-top: 20px;
  font-size: 0.83rem;
  color: var(--text-muted);
}
.alt-link a {
  color: var(--color-primary-light);
  font-weight: 600;
  margin-left: 4px;
  transition: color 0.15s;
}
.alt-link a:hover { color: var(--color-primary); }

/* ===== SUCCESS OVERLAY ===== */
.success-overlay {
  position: fixed;
  inset: 0;
  background: rgba(11,20,38,0.85);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  animation: fadeIn 0.25s ease;
}
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.success-card {
  text-align: center;
  animation: popIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes popIn {
  from { opacity: 0; transform: scale(0.7); }
  to   { opacity: 1; transform: scale(1); }
}
.success-icon-ring {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, var(--color-success), #1DB954);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  box-shadow: 0 0 0 16px rgba(39,174,96,0.15);
  animation: pulse 1.5s ease-in-out infinite;
}
@keyframes pulse {
  0%, 100% { box-shadow: 0 0 0 16px rgba(39,174,96,0.15); }
  50%       { box-shadow: 0 0 0 24px rgba(39,174,96,0.05); }
}
.success-card h3 {
  font-family: 'Poppins', sans-serif;
  font-size: 1.6rem;
  color: white;
  margin-bottom: 6px;
}
.success-card p { color: rgba(255,255,255,0.6); font-size: 0.9rem; }
.success-bar {
  width: 180px;
  height: 3px;
  background: rgba(255,255,255,0.1);
  border-radius: 10px;
  margin: 24px auto 0;
  overflow: hidden;
}
.success-bar-fill {
  height: 100%;
  background: var(--color-success);
  border-radius: 10px;
  animation: barFill 1.8s ease forwards;
}
@keyframes barFill { from { width: 0; } to { width: 100%; } }

/* ===== RESPONSIVE ===== */
@media (max-width: 768px) {
  .auth-wrapper { grid-template-columns: 1fr; min-height: auto; }
  .auth-left { display: none; }
  .auth-right { padding: 36px 24px; }
}

/* Light mode */
[data-theme="light"] .auth-left {
  background: linear-gradient(145deg, #1A3A5C 0%, #2C5282 55%, #2980B9 100%);
}
</style>
