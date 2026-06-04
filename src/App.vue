<template>
  <RouterView v-slot="{ Component, route }">
    <Transition :name="transitionName" mode="out-in">
      <component :is="Component" :key="route.path" />
    </Transition>
  </RouterView>
</template>

<script setup>
import { RouterView, useRoute, useRouter } from 'vue-router'
import { ref, watch } from 'vue'

const route = useRoute()
const router = useRouter()

const authOrder = { '/login': 0, '/register': 1 }
const transitionName = ref('slide-left')

router.beforeEach((to, from) => {
  const toIdx = authOrder[to.path] ?? -1
  const fromIdx = authOrder[from.path] ?? -1
  if (toIdx !== -1 && fromIdx !== -1) {
    transitionName.value = toIdx > fromIdx ? 'slide-left' : 'slide-right'
  } else {
    transitionName.value = 'fade-page'
  }
})
</script>

<style>
/* Slide Left: login → register */
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.38s cubic-bezier(0.4, 0, 0.2, 1);
  position: absolute;
  width: 100%;
}
.slide-left-enter-from  { transform: translateX(60px);  opacity: 0; }
.slide-left-leave-to    { transform: translateX(-60px); opacity: 0; }
.slide-right-enter-from { transform: translateX(-60px); opacity: 0; }
.slide-right-leave-to   { transform: translateX(60px);  opacity: 0; }

/* General page fade for non-auth routes */
.fade-page-enter-active, .fade-page-leave-active { transition: opacity 0.2s ease; }
.fade-page-enter-from, .fade-page-leave-to { opacity: 0; }

/* Needed so absolute positioning works during transition */
#app { position: relative; overflow-x: hidden; }
</style>
