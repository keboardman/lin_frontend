<template>
  <div class="flex flex-wrap gap-2">
    <!-- 已上传图片 -->
    <div v-for="(img, idx) in modelValue" :key="img"
         class="relative w-20 h-20 rounded-xl overflow-hidden group">
      <img :src="img" class="w-full h-full object-cover" />
      <button @click="removeImage(idx)"
              class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100
                     transition-opacity flex items-center justify-center text-white text-xl">
        ✕
      </button>
    </div>

    <!-- 上传按钮 -->
    <label v-if="modelValue.length < max"
           class="w-20 h-20 rounded-xl border-2 border-dashed border-purple-200
                  flex flex-col items-center justify-center cursor-pointer
                  hover:border-purple-400 hover:bg-purple-50 transition-colors text-purple-300">
      <span v-if="uploading" class="text-xs">上传中...</span>
      <template v-else>
        <span class="text-2xl">+</span>
        <span class="text-xs mt-0.5">添加图片</span>
      </template>
      <input type="file" class="hidden" accept="image/*" @change="handleFileChange"
             :disabled="uploading" />
    </label>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { uploadApi } from '@/api/upload'

const props = withDefaults(defineProps<{
  modelValue: string[]
  max?: number
}>(), { max: 9 })

const emit = defineEmits<{
  (e: 'update:modelValue', val: string[]): void
}>()

const uploading = ref(false)

async function handleFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 10MB')
    return
  }
  uploading.value = true
  try {
    const url = await uploadApi.upload(file)
    emit('update:modelValue', [...props.modelValue, url])
  } finally {
    uploading.value = false
    ;(e.target as HTMLInputElement).value = ''
  }
}

function removeImage(idx: number) {
  const arr = [...props.modelValue]
  arr.splice(idx, 1)
  emit('update:modelValue', arr)
}
</script>
