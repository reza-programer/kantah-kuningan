import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Auth/LoginPage.vue'),
    meta: { guest: true },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Auth/RegisterPage.vue'),
    meta: { guest: true },
  },
  {
    path: '/',
    component: () => import('../components/layout/AppLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('../views/Dashboard/DashboardView.vue'),
      },
      // Pengajuan
      {
        path: 'pengajuan/baru',
        name: 'FormPengajuan',
        component: () => import('../views/Pengajuan/FormPengajuan.vue'),
      },
      {
        path: 'pengajuan/tracking',
        name: 'TrackingPengajuan',
        component: () => import('../views/Pengajuan/TrackingPengajuan.vue'),
      },
      {
        path: 'pengajuan/daftar',
        name: 'DaftarPengajuan',
        component: () => import('../views/Pengajuan/DaftarPengajuan.vue'),
        meta: { roles: ['Admin', 'Petugas'] },
      },
      // Data Tanah
      {
        path: 'data-tanah',
        name: 'DaftarTanah',
        component: () => import('../views/DataTanah/DaftarTanah.vue'),
      },
      {
        path: 'data-tanah/:id',
        name: 'DetailTanah',
        component: () => import('../views/DataTanah/DetailTanah.vue'),
      },
      {
        path: 'data-tanah/validasi',
        name: 'ValidasiTanah',
        component: () => import('../views/DataTanah/DaftarTanah.vue'), // Using same component for demo
      },
      // GIS
      {
        path: 'gis',
        name: 'PetaInteraktif',
        component: () => import('../views/GIS/PetaInteraktif.vue'),
      },
      // Users
      {
        path: 'users',
        name: 'DaftarUser',
        component: () => import('../views/Users/DaftarUser.vue'),
        meta: { roles: ['Admin'] },
      },
      // Dokumen
      {
        path: 'dokumen',
        name: 'UploadDokumen',
        component: () => import('../views/Dokumen/UploadDokumen.vue'),
      },
      // Riwayat
      {
        path: 'riwayat',
        name: 'RiwayatPengajuan',
        component: () => import('../views/Riwayat/RiwayatPengajuan.vue'),
      },
      // Chat
      {
        path: 'chat',
        name: 'Chat',
        component: () => import('../views/Chat/ChatView.vue'),
      },
      // Laporan
      {
        path: 'laporan',
        name: 'LaporanBulanan',
        component: () => import('../views/Laporan/LaporanBulanan.vue'),
        meta: { roles: ['Admin', 'Petugas'] },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  if (to.meta.guest && auth.isLoggedIn) {
    return next('/')
  }
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return next('/login')
  }
  if (to.meta.roles && !to.meta.roles.includes(auth.currentUser?.role)) {
    return next('/')
  }
  next()
})

export default router
