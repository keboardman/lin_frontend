<template>
  <div>
    <!-- 顶部操作栏 -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-xl font-bold text-gray-800">时光轴</h2>
        <p class="text-sm text-gray-400 mt-0.5">{{ events.length }} 个美好瞬间</p>
      </div>
      <button @click="openCreateDialog" class="btn-love flex items-center gap-2 text-sm">
        <span>+</span> 记录瞬间
      </button>
    </div>

    <!-- 未绑定提示 -->
    <div v-if="!authStore.hasCouple" class="love-card p-8 text-center mb-6">
      <div class="text-4xl mb-3">💌</div>
      <p class="text-gray-500 mb-3">还没有绑定情侣，快去找到你的 TA 吧</p>
      <p class="text-gray-400 text-sm">点击右上角「绑定情侣」开始你们的故事</p>
    </div>

    <!-- 加载中 -->
    <div v-if="loading" class="flex justify-center py-12">
      <div class="text-gray-400 text-sm">加载中...</div>
    </div>

    <!-- 空状态 -->
    <div v-else-if="events.length === 0 && authStore.hasCouple" class="love-card p-12 text-center">
      <div class="text-5xl mb-4">📷</div>
      <p class="text-gray-500 mb-2">还没有记录，点击「记录瞬间」开始吧</p>
    </div>

    <!-- 时间线 -->
    <div v-else class="relative">
      <div class="absolute left-[22px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-pink-300 via-purple-300 to-violet-300 sm:left-1/2 sm:-translate-x-0.5"></div>

      <div v-for="(event, idx) in events" :key="event.id"
           class="relative flex gap-4 mb-8 sm:items-start"
           :class="idx % 2 === 0 ? 'sm:flex-row' : 'sm:flex-row-reverse'">
        <!-- 圆点 -->
        <div class="relative z-10 shrink-0">
          <div class="w-11 h-11 rounded-full bg-white border-2 border-purple-300 shadow-md
                      flex items-center justify-center text-lg">
            {{ MoodMap[event.mood]?.emoji || '😊' }}
          </div>
        </div>

        <!-- 卡片 -->
        <div class="flex-1 love-card p-4 sm:max-w-sm animate-fade-in"
             :class="idx % 2 === 0 ? 'sm:mr-8' : 'sm:ml-8'">
          <!-- 日期 & 操作 -->
          <div class="flex items-start justify-between mb-2">
            <div>
              <span class="text-xs text-purple-400 font-medium">
                {{ dayjs(event.eventDate).format('YYYY年M月D日') }}
              </span>
              <h3 class="font-semibold text-gray-800 mt-0.5">{{ event.title }}</h3>
            </div>
            <div class="flex gap-1">
              <el-button size="small" circle text @click="openEditDialog(event)">
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button size="small" circle text type="danger" @click="confirmDelete(event.id)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>

          <!-- 内容 -->
          <p v-if="event.content" class="text-gray-600 text-sm mb-3 leading-relaxed">
            {{ event.content }}
          </p>

          <!-- 图片 -->
          <div v-if="event.images?.length" class="mb-3">
            <el-image v-if="event.images.length === 1"
                      :src="event.images[0]" fit="cover"
                      class="w-full h-40 rounded-xl object-cover"
                      :preview-src-list="event.images" />
            <div v-else class="grid grid-cols-3 gap-1">
              <el-image v-for="img in event.images.slice(0, 3)" :key="img"
                        :src="img" fit="cover" class="h-24 rounded-lg"
                        :preview-src-list="event.images" />
            </div>
          </div>

          <!-- 标签 -->
          <div class="flex flex-wrap gap-1.5 items-center">
            <span class="text-xs px-2 py-0.5 rounded-full"
                  :class="MoodMap[event.mood]?.color">
              {{ MoodMap[event.mood]?.emoji }} {{ MoodMap[event.mood]?.label }}
            </span>

            <!-- 地点 badge：有经纬度则可点击跳转高德地图 -->
            <a v-if="event.location || event.city"
               :href="locationMapUrl(event)"
               target="_blank"
               rel="noopener"
               class="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-500 transition-all"
               :class="event.lat && event.lng
                 ? 'hover:bg-blue-100 cursor-pointer underline-offset-2 hover:underline'
                 : 'cursor-default'">
              📍 {{ event.location || event.city }}
            </a>

            <span class="text-xs text-gray-300">by {{ event.creatorNickname }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 创建/编辑弹窗 -->
    <el-dialog v-model="showDialog"
               :title="editingEvent ? '编辑瞬间' : '记录新瞬间'"
               width="500px" :close-on-click-modal="false">
      <el-form :model="form" label-width="70px" class="pr-2">
        <el-form-item label="标题" required>
          <el-input v-model="form.title" placeholder="给这个瞬间起个名字" />
        </el-form-item>
        <el-form-item label="日期" required>
          <el-date-picker v-model="form.eventDate" type="date"
                          placeholder="选择日期" class="w-full"
                          value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="内容">
          <el-input v-model="form.content" type="textarea" :rows="3"
                    placeholder="写下你想说的话..." />
        </el-form-item>
        <el-form-item label="心情">
          <div class="flex flex-wrap gap-2">
            <button v-for="(m, key) in MoodMap" :key="key"
                    type="button"
                    @click="form.mood = key"
                    class="px-3 py-1 rounded-full text-sm border transition-all"
                    :class="form.mood === key
                      ? 'border-purple-400 bg-purple-50 text-purple-600'
                      : 'border-gray-200 text-gray-500 hover:border-purple-200'">
              {{ m.emoji }} {{ m.label }}
            </button>
          </div>
        </el-form-item>
        <el-form-item label="地点">
          <TencentMapPicker v-model="locationPicked" />
        </el-form-item>
        <el-form-item label="图片">
          <ImageUploader v-model="form.images" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          {{ editingEvent ? '保存' : '记录' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { useAuthStore } from '@/stores/auth'
import { timelineApi } from '@/api/timeline'
import type { TimelineEvent } from '@/types'
import { MoodMap } from '@/types'
import ImageUploader from '@/components/ImageUploader.vue'
import TencentMapPicker from '@/components/TencentMapPicker.vue'
import type { PickedLocation } from '@/components/TencentMapPicker.vue'

const authStore = useAuthStore()
const events = ref<TimelineEvent[]>([])
const loading = ref(false)
const showDialog = ref(false)
const submitting = ref(false)
const editingEvent = ref<TimelineEvent | null>(null)

const locationPicked = ref<PickedLocation | null>(null)

const form = reactive({
  title: '',
  content: '',
  eventDate: dayjs().format('YYYY-MM-DD'),
  mood: 'HAPPY',
  city: '',
  location: '',
  lat: null as number | null,
  lng: null as number | null,
  images: [] as string[]
})

// 地图选点同步到 form
watch(locationPicked, (val) => {
  form.city = val?.city || ''
  form.location = val?.name || ''
  form.lat = val?.lat ?? null
  form.lng = val?.lng ?? null
})

// 生成高德地图导航链接
function locationMapUrl(event: TimelineEvent): string {
  if (event.lat && event.lng) {
    // 有坐标：直接导航到该点（高德地图 URI scheme / web 链接）
    const name = encodeURIComponent(event.location || event.city || '目的地')
    return `https://uri.amap.com/marker?position=${event.lng},${event.lat}&name=${name}&callnative=1`
  }
  // 无坐标：搜索地名
  const keyword = encodeURIComponent(event.location || event.city || '')
  return `https://www.amap.com/search?query=${keyword}`
}

onMounted(async () => {
  if (authStore.hasCouple) await loadEvents()
})

async function loadEvents() {
  loading.value = true
  try {
    events.value = await timelineApi.list()
  } finally {
    loading.value = false
  }
}

function openCreateDialog() {
  if (!authStore.hasCouple) { ElMessage.warning('请先绑定情侣'); return }
  editingEvent.value = null
  Object.assign(form, {
    title: '', content: '', eventDate: dayjs().format('YYYY-MM-DD'),
    mood: 'HAPPY', city: '', location: '', lat: null, lng: null, images: []
  })
  locationPicked.value = null
  showDialog.value = true
}

function openEditDialog(event: TimelineEvent) {
  editingEvent.value = event
  Object.assign(form, {
    title: event.title,
    content: event.content,
    eventDate: event.eventDate,
    mood: event.mood,
    city: event.city,
    location: event.location,
    lat: event.lat ?? null,
    lng: event.lng ?? null,
    images: [...(event.images || [])]
  })
  locationPicked.value = event.location
    ? { name: event.location, city: event.city || '', address: event.location,
        lat: event.lat || 0, lng: event.lng || 0 }
    : null
  showDialog.value = true
}

async function handleSubmit() {
  if (!form.title || !form.eventDate) { ElMessage.warning('请填写标题和日期'); return }
  submitting.value = true
  try {
    if (editingEvent.value) {
      await timelineApi.update(editingEvent.value.id, form)
      ElMessage.success('已更新')
    } else {
      await timelineApi.create(form)
      ElMessage.success('记录成功 💕')
    }
    showDialog.value = false
    await loadEvents()
  } finally {
    submitting.value = false
  }
}

async function confirmDelete(id: number) {
  await ElMessageBox.confirm('确定删除这条记录吗？', '提示', {
    type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消'
  })
  await timelineApi.delete(id)
  ElMessage.success('已删除')
  await loadEvents()
}
</script>
