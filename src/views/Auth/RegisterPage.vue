<template>
  <div class="login-page">
    <!-- Background decoration -->
    <div class="bg-orb orb-1"></div>
    <div class="bg-orb orb-2"></div>
    <div class="bg-orb orb-3"></div>

    <div class="login-container register-container">
      <!-- Left: Branding -->
      <div class="login-branding">
        <div class="brand-logo">
          <img src="/logo-bpn.png" alt="BPN" class="brand-logo-img" />
        </div>
        <h1 class="brand-title">SIMTAH</h1>
        <p class="brand-sub">Sistem Informasi Manajemen Tanah</p>
        <p class="brand-desc">Kantor Pertanahan Kabupaten Kuningan</p>
        <div class="brand-features">
          <div v-for="f in features" :key="f.text" class="feature-item">
            <div class="feature-icon">
              <component :is="f.icon" :size="16" />
            </div>
            <span>{{ f.text }}</span>
          </div>
        </div>
        <div class="brand-footer-text">
          Kementerian Agraria dan Tata Ruang /<br/>Badan Pertanahan Nasional
        </div>
      </div>

      <!-- Right: Form -->
      <div class="login-form-side">
        <div class="login-card">
          <div class="login-card-header">
            <h2>Daftar Akun Baru</h2>
            <p>Lengkapi data di bawah untuk membuat akun Masyarakat</p>
          </div>

          <form @submit.prevent="handleRegister" class="login-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Nama Lengkap</label>
                <div class="input-icon-wrapper">
                  <User :size="18" class="input-icon" />
                  <input
                    v-model="form.nama"
                    type="text"
                    class="form-control with-icon"
                    placeholder="Nama sesuai KTP"
                    required
                  />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Username / NIK</label>
                <div class="input-icon-wrapper">
                  <CreditCard :size="18" class="input-icon" />
                  <input
                    v-model="form.username"
                    type="text"
                    class="form-control with-icon"
                    placeholder="Masukkan NIK 16 digit"
                    required
                  />
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Email</label>
                <div class="input-icon-wrapper">
                  <Mail :size="18" class="input-icon" />
                  <input
                    v-model="form.email"
                    type="email"
                    class="form-control with-icon"
                    placeholder="Alamat email aktif"
                    required
                  />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">No. Telepon / WA</label>
                <div class="input-icon-wrapper">
                  <Phone :size="18" class="input-icon" />
                  <input
                    v-model="form.noTelp"
                    type="text"
                    class="form-control with-icon"
                    placeholder="Contoh: 0812..."
                    required
                  />
                </div>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Password</label>
                <div class="input-icon-wrapper">
                  <Lock :size="18" class="input-icon" />
                  <input
                    v-model="form.password"
                    :type="showPass ? 'text' : 'password'"
                    class="form-control with-icon with-icon-right"
                    placeholder="Buat password"
                    required
                  />
                  <button type="button" class="input-icon-right" @click="showPass = !showPass">
                    <Eye v-if="!showPass" :size="18" />
                    <EyeOff v-else :size="18" />
                  </button>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Konfirmasi Password</label>
                <div class="input-icon-wrapper">
                  <Lock :size="18" class="input-icon" />
                  <input
                    v-model="form.confirmPassword"
                    :type="showPass ? 'text' : 'password'"
                    class="form-control with-icon"
                    placeholder="Ulangi password"
                    required
                  />
                </div>
              </div>
            </div>

            <div v-if="errorMsg" class="error-alert">
              <AlertCircle :size="16" />
              <span>{{ errorMsg }}</span>
            </div>

            <button type="submit" class="btn btn-primary btn-lg w-full" :disabled="auth.isLoading" style="margin-top: 8px;">
              <Loader2 v-if="auth.isLoading" :size="18" class="spinning" />
              <UserPlus v-else :size="18" />
              {{ auth.isLoading ? 'Memproses...' : 'Daftar Sekarang' }}
            </button>

            <div class="register-link">
              Sudah punya akun? <RouterLink to="/login">Masuk di sini</RouterLink>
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
import { User, Lock, Mail, Phone, CreditCard, Eye, EyeOff, AlertCircle, Loader2, Shield, CheckCircle, Map, FileText, UserPlus } from 'lucide-vue-next'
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

const features = [
  { icon: FileText, text: 'Pengajuan Sertifikat Online' },
  { icon: CheckCircle, text: 'Tracking Status Real-time' },
  { icon: Map, text: 'Peta GIS Interaktif' },
  { icon: Shield, text: 'Sistem Terenkripsi & Aman' },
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
    
    // Auto login after register
    await auth.login(data.username, data.password)
    router.push('/')
  } catch (e) {
    errorMsg.value = e.message || 'Pendaftaran gagal'
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: var(--bg-base);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.bg-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.12;
  pointer-events: none;
}

.orb-1 { width: 500px; height: 500px; background: var(--color-primary); top: -100px; left: -100px; }
.orb-2 { width: 400px; height: 400px; background: var(--color-secondary); bottom: -80px; right: 20%; }
.orb-3 { width: 300px; height: 300px; background: var(--color-accent); top: 40%; right: -80px; opacity: 0.08; }

.login-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0;
  max-width: 1000px;
  width: 100%;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  overflow: hidden;
  backdrop-filter: blur(20px);
  position: relative;
  z-index: 1;
}

.register-container {
  max-width: 1100px; /* Slightly wider for the 2-column form */
}

/* Left Branding */
.login-branding {
  background: linear-gradient(160deg, var(--color-secondary-dark) 0%, var(--color-secondary) 50%, #1e4d7c 100%);
  padding: 48px 40px;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

.login-branding::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  pointer-events: none;
}

.brand-logo {
  width: 80px;
  height: 80px;
  background: white;
  border-radius: var(--radius-xl);
  padding: 8px;
  margin-bottom: 24px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.3);
}
.brand-logo-img { width: 100%; height: 100%; object-fit: contain; }

.brand-title {
  font-size: 2.5rem;
  font-weight: 800;
  color: white;
  letter-spacing: 4px;
  margin-bottom: 4px;
}
.brand-sub { font-size: 0.9rem; color: rgba(255,255,255,0.85); font-weight: 500; margin-bottom: 4px; }
.brand-desc { font-size: 0.8rem; color: var(--color-accent); font-weight: 600; margin-bottom: 32px; }

.brand-features { display: flex; flex-direction: column; gap: 14px; flex: 1; }
.feature-item { display: flex; align-items: center; gap: 12px; font-size: 0.85rem; color: rgba(255,255,255,0.8); }
.feature-icon {
  width: 32px; height: 32px; border-radius: var(--radius-md); background: rgba(255,255,255,0.15);
  display: flex; align-items: center; justify-content: center; flex-shrink: 0;
}

.brand-footer-text { margin-top: auto; font-size: 0.7rem; color: rgba(255,255,255,0.5); line-height: 1.6; }

/* Right Form */
.login-form-side {
  padding: 48px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.login-card { width: 100%; }

.login-card-header { margin-bottom: 32px; }
.login-card-header h2 { font-size: 1.6rem; font-weight: 700; color: var(--text-primary); margin-bottom: 6px; }
.login-card-header p { color: var(--text-muted); font-size: 0.875rem; }

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

/* Input with icon */
.input-icon-wrapper { position: relative; }
.input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--text-muted); pointer-events: none; }

.form-control.with-icon { padding-left: 44px; }
.form-control.with-icon-right { padding-right: 44px; }

.input-icon-right {
  position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
  color: var(--text-muted); display: flex; align-items: center;
}
.input-icon-right:hover { color: var(--text-primary); }

.error-alert {
  display: flex; align-items: center; gap: 8px; padding: 10px 14px;
  background: var(--color-error-light); border: 1px solid rgba(231,76,60,0.3);
  border-radius: var(--radius-md); color: var(--color-error);
  font-size: 0.85rem; margin-bottom: 16px;
}

.register-link {
  margin-top: 24px;
  text-align: center;
  font-size: 0.85rem;
  color: var(--text-muted);
}
.register-link a {
  color: var(--color-primary-light);
  font-weight: 600;
  margin-left: 4px;
  transition: all var(--transition-fast);
}
.register-link a:hover {
  color: var(--color-primary);
  text-decoration: underline;
}

.spinning { animation: spin 1s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 768px) {
  .login-container { grid-template-columns: 1fr; }
  .login-branding { display: none; }
  .form-row { grid-template-columns: 1fr; gap: 0; }
  .login-form-side { padding: 32px 24px; }
}
</style>
