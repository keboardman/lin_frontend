<template>
  <div>
    <!-- 顶部 -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-xl font-bold text-gray-800">愿望清单</h2>
        <p class="text-sm text-gray-400 mt-0.5">{{ plans.length }} 个心愿等待实现</p>
      </div>
      <button @click="openCreateDialog" class="btn-love flex items-center gap-2 text-sm">
        <span>+</span> 添加心愿
      </button>
    </div>

    <!-- 状态筛选 -->
    <div class="flex gap-2 mb-5 flex-wrap">
      <button v-for="f in filters" :key="f.key"
              @click="activeFilter = f.key"
              class="px-3 py-1.5 rounded-xl text-sm font-medium border transition-all"
              :class="activeFilter === f.key
                ? 'bg-purple-500 text-white border-purple-500'
                : 'bg-white text-gray-500 border-gray-200 hover:border-purple-300'">
        {{ f.label }}
        <span class="ml-1 text-xs opacity-70">({{ countByStatus(f.key) }})</span>
      </button>
    </div>

    <!-- 空状态 -->
    <div v-if="filteredPlans.length === 0" class="love-card p-12 text-center">
      <div class="text-5xl mb-4">🗺️</div>
      <p class="text-gray-400">还没有心愿，快来添加吧</p>
    </div>

    <!-- 计划网格 -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div v-for="plan in filteredPlans" :key="plan.id"
           class="love-card overflow-hidden group animate-fade-in">
        <!-- 封面图 / 渐变占位 -->
        <div class="h-32 relative overflow-hidden">
          <img v-if="plan.coverImg" :src="plan.coverImg"
               class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          <div v-else class="h-full bg-gradient-to-br from-pink-100 via-purple-100 to-violet-100
                            flex items-center justify-center text-4xl">
            {{ plan.city ? '🏙️' : '✨' }}
          </div>
          <!-- 状态标签 -->
          <span class="absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full font-medium"
                :class="StatusMap[plan.status]?.color">
            {{ StatusMap[plan.status]?.label }}
          </span>
        </div>

        <div class="p-4">
          <div class="flex items-start justify-between">
            <div class="flex-1 min-w-0">
              <h3 class="font-semibold text-gray-800 truncate">{{ plan.title }}</h3>
              <p v-if="plan.city" class="text-xs text-blue-400 mt-0.5">📍 {{ plan.city }}</p>
              <p v-if="plan.description" class="text-sm text-gray-500 mt-1 line-clamp-2">
                {{ plan.description }}
              </p>
              <p v-if="plan.targetDate" class="text-xs text-gray-400 mt-2">
                🗓 {{ dayjs(plan.targetDate).format('YYYY年M月D日') }}
              </p>
            </div>
            <div class="flex gap-1 ml-2 shrink-0">
              <el-button size="small" circle text @click="openEditDialog(plan)">
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button size="small" circle text type="danger"
                         @click="confirmDelete(plan.id)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>

          <!-- 状态切换 -->
          <div class="flex gap-1 mt-3">
            <button v-for="(s, key) in StatusMap" :key="key"
                    @click="updateStatus(plan, key)"
                    class="flex-1 py-1 rounded-lg text-xs font-medium transition-all border"
                    :class="plan.status === key
                      ? s.color + ' border-current'
                      : 'text-gray-400 border-gray-100 hover:border-gray-200'">
              {{ s.label }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 创建/编辑弹窗 -->
    <el-dialog v-model="showDialog"
               :title="editingPlan ? '编辑心愿' : '添加新心愿'"
               width="460px" :close-on-click-modal="false">
      <el-form :model="form" label-width="70px">
        <el-form-item label="标题" required>
          <el-input v-model="form.title" placeholder="这个心愿叫什么？" />
        </el-form-item>
        <el-form-item label="城市">
          <TencentMapPicker v-model="locationPicked" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="2"
                    placeholder="描述一下这个心愿..." />
        </el-form-item>
        <el-form-item label="目标日期">
          <el-date-picker v-model="form.targetDate" type="date" class="w-full"
                          placeholder="计划什么时候实现？" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" class="w-full">
            <el-option v-for="(s, key) in StatusMap" :key="key" :value="key" :label="s.label" />
          </el-select>
        </el-form-item>
        <el-form-item label="封面图">
          <ImageUploader v-model="coverImgList" :max="1" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          {{ editingPlan ? '保存' : '添加' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Edit, Delete } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { planApi } from '@/api/plan'
import type { Plan } from '@/types'
import { StatusMap } from '@/types'
import ImageUploader from '@/components/ImageUploader.vue'
import { useAuthStore } from '@/stores/auth'
import TencentMapPicker from '@/components/TencentMapPicker.vue'
import type { PickedLocation } from '@/components/TencentMapPicker.vue'

const authStore = useAuthStore()
const plans = ref<Plan[]>([])
const showDialog = ref(false)
const submitting = ref(false)
const editingPlan = ref<Plan | null>(null)
const activeFilter = ref('ALL')

const filters = [
  { key: 'ALL', label: '全部' },
  { key: 'PENDING', label: '计划中' },
  { key: 'IN_PROGRESS', label: '进行中' },
  { key: 'DONE', label: '已完成' }
]

const form = reactive({
  title: '',
  description: '',
  targetDate: '',
  city: '',
  status: 'PENDING',
  coverImg: ''
})
const coverImgList = ref<string[]>([])

// 地图选点
const locationPicked = ref<PickedLocation | null>(null)
watch(locationPicked, (val) => {
  form.city = val?.name || ''
})

const filteredPlans = computed(() =>
  activeFilter.value === 'ALL' ? plans.value : plans.value.filter(p => p.status === activeFilter.value)
)

function countByStatus(key: string) {
  if (key === 'ALL') return plans.value.length
  return plans.value.filter(p => p.status === key).length
}

onMounted(async () => {
  if (authStore.hasCouple) await loadPlans()
})

async function loadPlans() {
  plans.value = await planApi.list()
}

function openCreateDialog() {
  if (!authStore.hasCouple) { ElMessage.warning('请先绑定情侣'); return }
  editingPlan.value = null
  Object.assign(form, { title: '', description: '', targetDate: '', city: '', status: 'PENDING', coverImg: '' })
  coverImgList.value = []
  locationPicked.value = null
  showDialog.value = true
}

function openEditDialog(plan: Plan) {
  editingPlan.value = plan
  Object.assign(form, {
    title: plan.title, description: plan.description,
    targetDate: plan.targetDate || '', city: plan.city,
    status: plan.status, coverImg: plan.coverImg
  })
  coverImgList.value = plan.coverImg ? [plan.coverImg] : []
  locationPicked.value = plan.city
    ? { name: plan.city, city: plan.city, address: plan.city, lat: 0, lng: 0 }
    : null
  showDialog.value = true
}

async function handleSubmit() {
  if (!form.title) { ElMessage.warning('请填写标题'); return }
  form.coverImg = coverImgList.value[0] || ''
  submitting.value = true
  try {
    if (editingPlan.value) {
      await planApi.update(editingPlan.value.id, form)
      ElMessage.success('已更新')
    } else {
      await planApi.create(form)
      ElMessage.success('心愿已添加 ✨')
    }
    showDialog.value = false
    await loadPlans()
  } finally {
    submitting.value = false
  }
}

async function updateStatus(plan: Plan, status: string) {
  await planApi.update(plan.id, { ...plan, status, targetDate: plan.targetDate || undefined })
  await loadPlans()
}

async function confirmDelete(id: number) {
  await ElMessageBox.confirm('确定删除这个心愿吗？', '提示', { type: 'warning' })
  await planApi.delete(id)
  ElMessage.success('已删除')
  await loadPlans()
}
</script>
