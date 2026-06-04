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
          <h2 class="brand-headline">Bergabung &<br/><span>Layani</span><br/>Masyarakat</h2>
          <p class="brand-desc">Daftarkan akun Anda sebagai Masyarakat untuk mengajukan sertifikat tanah secara online dengan mudah dan aman.</p>
          <div class="brand-steps">
            <div class="step" v-for="(s, i) in steps" :key="i">
              <div class="step-num">{{ i + 1 }}</div>
              <span>{{ s }}</span>
            </div>
          </div>
        </div>

        <div class="brand-footer">
          Kementerian Agraria dan Tata Ruang / Badan Pertanahan Nasional
        </div>
      </div>

      <!-- Right Panel: Register Form -->
      <div class="auth-right">
        <div class="form-box">
          <div class="form-header">
            <h3>Buat Akun Baru</h3>
            <p>Lengkapi data di bawah untuk mendaftar sebagai Masyarakat</p>
          </div>

          <form @submit.prevent="handleRegister">
            <div class="form-grid">
              <div class="field">
                <label>Nama Lengkap</label>
                <div class="input-wrap">
                  <svg class="field-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  <input v-model="form.nama" type="text" placeholder="Nama sesuai KTP" required />
                </div>
              </div>

              <div class="field">
                <label>NIK / Username</label>
                <div class="input-wrap">
                  <svg class="field-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                  <input v-model="form.username" type="text" placeholder="16 digit NIK" required />
                </div>
              </div>

              <div class="field">
                <label>Email</label>
                <div class="input-wrap">
                  <svg class="field-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  <input v-model="form.email" type="email" placeholder="Alamat email aktif" required />
                </div>
              </div>

              <div class="field">
                <label>No. Telepon / WA</label>
                <div class="input-wrap">
                  <svg class="field-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.38 2 2 0 0 1 3.58 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.96a16 16 0 0 0 6.13 6.13l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                  <input v-model="form.noTelp" type="text" placeholder="0812xxxx..." required />
                </div>
              </div>

              <div class="field">
                <label>Password</label>
                <div class="input-wrap">
                  <svg class="field-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  <input v-model="form.password" :type="showPass ? 'text' : 'password'" placeholder="Buat password" required />
                  <button type="button" class="eye-btn" @click="showPass = !showPass">
                    <svg v-if="!showPass" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
                    <svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  </button>
                </div>
              </div>

              <div class="field">
                <label>Konfirmasi Password</label>
                <div class="input-wrap">
                  <svg class="field-icon" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  <input v-model="form.confirmPassword" :type="showPass ? 'text' : 'password'" placeholder="Ulangi password" required />
                </div>
              </div>
            </div>

            <div v-if="errorMsg" class="error-msg">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {{ errorMsg }}
            </div>

            <button type="submit" class="submit-btn" :disabled="auth.isLoading">
              <svg v-if="!auth.isLoading" xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>
              <svg v-else class="spinning" xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
              {{ auth.isLoading ? 'Memproses...' : 'Daftar Sekarang' }}
            </button>

            <div class="alt-link">
              Sudah punya akun?
              <RouterLink to="/login">← Masuk di sini</RouterLink>
            </div>
          </form>
        </div>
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

const form = ref({
  nama: '',
  username: '',
  email: '',
  noTelp: '',
  password: '',
  confirmPassword: ''
})
const showPass = ref(false)
const errorMsg = ref('')

const steps = [
  'Isi data diri dengan lengkap dan benar',
  'Buat username dan password yang kuat',
  'Mulai ajukan sertifikat tanah Anda',
]

async function handleRegister() {
  errorMsg.value = ''
  if (form.value.password !== form.value.confirmPassword) {
    errorMsg.value = 'Password tidak cocok!'
    return
  }
  if (form.value.password.length < 6) {
    errorMsg.value = 'Password minimal 6 karakter!'
    return
  }
  try {
    const data = {
      nama: form.value.nama,
      username: form.value.username,
      email: form.value.email,
      noTelp: form.value.noTelp,
      password: form.value.password
    }
    await auth.register(data)
    await auth.login(data.username, data.password)
    router.push('/')
  } catch (e) {
    errorMsg.value = e.message || 'Pendaftaran gagal'
  }
}
</script>

<style scoped>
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
.orb { position: absolute; border-radius: 50%; filter: blur(90px); opacity: 0.1; }
.orb-1 { width: 520px; height: 520px; background: var(--color-secondary); top: -160px; right: -120px; }
.orb-2 { width: 420px; height: 420px; background: var(--color-accent); bottom: -100px; left: -80px; }

.auth-wrapper {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  max-width: 1020px;
  width: 100%;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 24px 80px rgba(0,0,0,0.45);
  border: 1px solid var(--border-color);
  position: relative;
  z-index: 1;
}

/* Left */
.auth-left {
  background: linear-gradient(145deg, #0F2342 0%, #1A3A5C 55%, #1e4d7c 100%);
  padding: 48px 40px;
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
    radial-gradient(circle at 20% 80%, rgba(243,156,18,0.1) 0%, transparent 60%),
    radial-gradient(circle at 90% 10%, rgba(192,57,43,0.08) 0%, transparent 50%);
  pointer-events: none;
}

.brand-top { display: flex; align-items: center; gap: 14px; margin-bottom: 44px; position: relative; z-index: 1; }
.brand-logo { width: 52px; height: 52px; object-fit: contain; background: white; border-radius: 12px; padding: 6px; flex-shrink: 0; }
.brand-name { font-family: 'Poppins', sans-serif; font-size: 1.5rem; font-weight: 800; color: white; letter-spacing: 3px; line-height: 1.1; }
.brand-tagline { font-size: 0.72rem; color: rgba(255,255,255,0.5); margin-top: 2px; }

.brand-body { flex: 1; position: relative; z-index: 1; }
.brand-headline { font-family: 'Poppins', sans-serif; font-size: 1.85rem; font-weight: 700; color: white; line-height: 1.3; margin-bottom: 14px; }
.brand-headline span { color: var(--color-accent); }
.brand-desc { font-size: 0.83rem; color: rgba(255,255,255,0.6); line-height: 1.7; margin-bottom: 28px; }

.brand-steps { display: flex; flex-direction: column; gap: 14px; }
.step { display: flex; align-items: flex-start; gap: 12px; }
.step-num {
  width: 24px; height: 24px; flex-shrink: 0;
  background: var(--color-accent);
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.72rem; font-weight: 700; color: white;
  margin-top: 1px;
}
.step span { font-size: 0.82rem; color: rgba(255,255,255,0.75); line-height: 1.5; }

.brand-footer { font-size: 0.68rem; color: rgba(255,255,255,0.3); line-height: 1.6; position: relative; z-index: 1; margin-top: 24px; }

/* Right */
.auth-right {
  background: var(--bg-card);
  backdrop-filter: blur(20px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 44px;
}
.form-box { width: 100%; }

.form-header { margin-bottom: 24px; }
.form-header h3 { font-family: 'Poppins', sans-serif; font-size: 1.45rem; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
.form-header p { font-size: 0.82rem; color: var(--text-muted); }

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px 16px;
}

.field { }
.field label {
  display: block;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 7px;
}
.input-wrap { position: relative; display: flex; align-items: center; }
.field-icon { position: absolute; left: 13px; color: var(--text-muted); pointer-events: none; flex-shrink: 0; }
.input-wrap input {
  width: 100%;
  padding: 10px 13px 10px 40px;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 9px;
  color: var(--text-primary);
  font-size: 0.875rem;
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
.eye-btn { position: absolute; right: 12px; color: var(--text-muted); cursor: pointer; display: flex; align-items: center; background: none; border: none; transition: color 0.15s; }
.eye-btn:hover { color: var(--text-primary); }

.error-msg {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 14px;
  background: var(--color-error-light); border: 1px solid rgba(231,76,60,0.3);
  border-radius: 9px; color: var(--color-error); font-size: 0.82rem;
  margin: 12px 0;
}

.submit-btn {
  width: 100%; display: flex; align-items: center; justify-content: center; gap: 9px;
  padding: 12px; margin-top: 16px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
  color: white; border: none; border-radius: 10px;
  font-size: 0.9rem; font-weight: 600; font-family: inherit;
  cursor: pointer; transition: all 0.2s ease;
  box-shadow: 0 4px 16px rgba(192,57,43,0.35);
}
.submit-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(192,57,43,0.45); }
.submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }

.spinning { animation: spin 0.9s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

.alt-link { text-align: center; margin-top: 18px; font-size: 0.83rem; color: var(--text-muted); }
.alt-link a { color: var(--color-primary-light); font-weight: 600; margin-left: 4px; transition: color 0.15s; }
.alt-link a:hover { color: var(--color-primary); }

@media (max-width: 768px) {
  .auth-wrapper { grid-template-columns: 1fr; }
  .auth-left { display: none; }
  .auth-right { padding: 32px 24px; }
  .form-grid { grid-template-columns: 1fr; }
}
</style>
