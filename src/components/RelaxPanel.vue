<template>
  <!-- Canvas 动画层 -->
  <canvas
    ref="canvasRef"
    class="fixed inset-0 pointer-events-none"
    :style="{ zIndex: 9998, display: canvasVisible ? 'block' : 'none' }"
  />

  <!-- 悬浮按钮 + 面板 -->
  <div class="fixed bottom-6 right-6" style="z-index: 9999">
    <!-- 动画选项面板 -->
    <Transition name="panel">
      <div
        v-if="panelOpen"
        class="absolute bottom-16 right-0 mb-2 bg-white rounded-2xl shadow-2xl border border-purple-100 p-3 w-48"
        style="transform-origin: bottom right"
      >
        <p class="text-xs text-center text-purple-400 font-medium mb-2 tracking-wide">选择动画效果</p>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="anim in animations"
            :key="anim.id"
            @click="triggerAnimation(anim.id)"
            :disabled="playing"
            class="flex flex-col items-center gap-1 py-3 px-2 rounded-xl transition-all
                   hover:bg-purple-50 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed
                   border border-transparent hover:border-purple-200"
          >
            <span class="text-2xl">{{ anim.icon }}</span>
            <span class="text-xs text-gray-500 font-medium">{{ anim.label }}</span>
          </button>
        </div>
      </div>
    </Transition>

    <!-- 主悬浮按钮 -->
    <button
      @click="togglePanel"
      class="w-14 h-14 rounded-full flex items-center justify-center text-2xl
             shadow-xl transition-all active:scale-95 select-none"
      :class="panelOpen ? 'rotate-[20deg] scale-110' : ''"
      style="background: linear-gradient(135deg, #f472b6, #a855f7); transition: transform 0.3s ease, box-shadow 0.2s"
      title="解压动画"
    >
      🪄
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useGsapAnimations } from '@/composables/useGsapAnimations'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const panelOpen = ref(false)
const canvasVisible = ref(false)
const playing = ref(false)

const { playFireworks, playLightning, playWatering, playHeartRain } = useGsapAnimations()

const animations = [
  { id: 'fireworks', icon: '🎆', label: '烟花' },
  { id: 'lightning', icon: '⚡', label: '闪电' },
  { id: 'watering',  icon: '🌱', label: '浇水' },
  { id: 'heartrain', icon: '💕', label: '爱心雨' },
]

function togglePanel() {
  panelOpen.value = !panelOpen.value
}

function triggerAnimation(id: string) {
  if (playing.value || !canvasRef.value) return
  panelOpen.value = false
  playing.value = true
  canvasVisible.value = true

  const canvas = canvasRef.value
  const done = () => {
    playing.value = false
    canvasVisible.value = false
  }

  if (id === 'fireworks')  playFireworks(canvas, done)
  else if (id === 'lightning') playLightning(canvas, done)
  else if (id === 'watering')  playWatering(canvas, done)
  else if (id === 'heartrain') playHeartRain(canvas, done)
}
</script>

<style scoped>
.panel-enter-active {
  animation: panelIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.panel-leave-active {
  animation: panelIn 0.18s ease-in reverse;
}
@keyframes panelIn {
  from {
    opacity: 0;
    transform: scale(0.7) translateY(8px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
</style>
