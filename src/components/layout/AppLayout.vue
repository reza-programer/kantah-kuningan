<template>
  <div class="app-layout">
    <!-- Sidebar -->
    <AppSidebar :collapsed="sidebarCollapsed" @toggle="toggleSidebar" />

    <!-- Mobile Overlay -->
    <Transition name="fade">
      <div v-if="!sidebarCollapsed && isMobile" class="sidebar-overlay" @click="sidebarCollapsed = true"></div>
    </Transition>

    <!-- Main area -->
    <div class="main-area" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <AppHeader :collapsed="sidebarCollapsed" @toggle-sidebar="toggleSidebar" />
      <main class="main-content">
        <RouterView v-slot="{ Component }">
          <Transition name="slide-up" mode="out-in">
            <component :is="Component" :key="$route.path" />
          </Transition>
        </RouterView>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppSidebar from './AppSidebar.vue'
import AppHeader from './AppHeader.vue'

const isMobile = ref(window.innerWidth <= 768)
const sidebarCollapsed = ref(isMobile.value)
const route = useRoute()

function toggleSidebar() {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

function handleResize() {
  const mobile = window.innerWidth <= 768
  if (mobile !== isMobile.value) {
    isMobile.value = mobile
    sidebarCollapsed.value = mobile
  }
}

watch(() => route.path, () => {
  if (isMobile.value) sidebarCollapsed.value = true
})

onMounted(() => window.addEventListener('resize', handleResize))
onUnmounted(() => window.removeEventListener('resize', handleResize))
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: var(--bg-base);
  overflow-x: hidden;
}

.main-area {
  flex: 1;
  margin-left: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  transition: margin-left var(--transition-normal);
  min-width: 0;
}

.main-area.sidebar-collapsed {
  margin-left: var(--sidebar-collapsed);
}

.main-content {
  flex: 1;
  padding: 24px;
  margin-top: var(--header-height);
  overflow: auto;
  min-width: 0;
}

@media (max-width: 768px) {
  .main-area {
    margin-left: 0 !important;
  }
  .main-area.sidebar-collapsed {
    margin-left: 0 !important;
  }
  .main-content {
    padding: 16px;
  }
  .sidebar-overlay {
    position: fixed;
    inset: 0;
    background: rgba(11, 20, 38, 0.6);
    backdrop-filter: blur(3px);
    z-index: 240;
  }
}
</style>
