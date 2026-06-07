<template>
  <div>
    <!-- 顶部 -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h2 class="text-xl font-bold text-gray-800">待办清单</h2>
        <p class="text-sm text-gray-400 mt-0.5">已完成 {{ doneCount }}/{{ todos.length }}</p>
      </div>
      <button @click="openCreateDialog" class="btn-love flex items-center gap-2 text-sm">
        <span>+</span> 添加待办
      </button>
    </div>

    <!-- 进度条 -->
    <div v-if="todos.length > 0" class="love-card p-4 mb-5">
      <div class="flex justify-between text-xs text-gray-400 mb-1.5">
        <span>完成进度</span>
        <span class="font-medium text-purple-500">{{ progress }}%</span>
      </div>
      <div class="h-2.5 bg-purple-100 rounded-full overflow-hidden">
        <div class="h-full rounded-full transition-all duration-700"
             :style="{ width: progress + '%', background: 'linear-gradient(90deg, #f472b6, #a855f7)' }"/>
      </div>
      <div class="flex justify-between text-xs text-gray-300 mt-1">
        <span>{{ doneCount }} 已完成</span>
        <span>{{ todos.length - doneCount }} 待处理</span>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="todos.length === 0" class="love-card p-12 text-center">
      <div class="text-5xl mb-4">✅</div>
      <p class="text-gray-400">还没有待办，快来添加吧</p>
    </div>

    <!-- 按优先级分组 -->
    <div v-for="group in groupedTodos" :key="group.key" class="mb-6">
      <!-- 分组标题 -->
      <div class="flex items-center gap-2.5 mb-3 px-1">
        <div class="flex items-center justify-center w-6 h-6 rounded-lg"
             :class="priorityConfig[group.key].headerBg">
          <!-- 高：火焰 -->
          <svg v-if="group.key === 'HIGH'" viewBox="0 0 24 24" fill="currentColor"
               class="w-3.5 h-3.5" :class="priorityConfig[group.key].headerIcon">
            <path d="M12 2C9.58 2 8 3.66 8 5.5c0 1.2.5 2.3 1.3 3.1C8.5 9.5 8 10.7 8 12c0 2.2 1.8 4 4 4s4-1.8 4-4c0-1.3-.6-2.5-1.5-3.3C15.3 7.9 16 6.7 16 5.5 16 3.6 14.4 2 12 2z"/>
            <path d="M12 22c-3.3 0-6-2.7-6-6 0-2.4 1.4-4.5 3.5-5.5.3 1 .9 1.9 1.8 2.5C11.1 12.4 11 12.2 11 12c0-.8.4-1.5 1-2 .6.5 1 1.2 1 2 0 .2-.1.4-.1.6.8-.6 1.4-1.5 1.6-2.5C16.6 11.5 18 13.6 18 16c0 3.3-2.7 6-6 6z"/>
          </svg>
          <!-- 中：闪电 -->
          <svg v-else-if="group.key === 'MEDIUM'" viewBox="0 0 24 24" fill="currentColor"
               class="w-3.5 h-3.5" :class="priorityConfig[group.key].headerIcon">
            <path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H13L13 2z"/>
          </svg>
          <!-- 低：叶子 -->
          <svg v-else viewBox="0 0 24 24" fill="currentColor"
               class="w-3.5 h-3.5" :class="priorityConfig[group.key].headerIcon">
            <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2-12 5 0 0 3.5-1 7.5-1 .46 0 .94.01 1.41.04"/>
          </svg>
        </div>
        <span class="text-sm font-semibold" :class="priorityConfig[group.key].labelColor">
          {{ priorityConfig[group.key].label }}
        </span>
        <span class="text-xs px-1.5 py-0.5 rounded-full font-medium"
              :class="priorityConfig[group.key].countBadge">
          {{ group.items.filter(t => !t.isDone).length }}/{{ group.items.length }}
        </span>
      </div>

      <!-- todo 列表 -->
      <div class="space-y-2">
        <div v-for="todo in group.items" :key="todo.id"
             class="todo-card group"
             :class="[priorityConfig[todo.priority].cardBorder, todo.isDone ? 'opacity-55' : '']">
          <!-- 左侧优先级色条 -->
          <div class="todo-bar" :class="priorityConfig[todo.priority].bar" />

          <!-- 勾选框 -->
          <button @click="handleToggle(todo)"
                  class="todo-check shrink-0 transition-all"
                  :class="todo.isDone
                    ? priorityConfig[todo.priority].checkDone
                    : priorityConfig[todo.priority].checkIdle">
            <svg v-if="todo.isDone" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 stroke-width="3" class="w-3 h-3">
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/>
            </svg>
          </button>

          <!-- 内容 -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <p class="text-sm text-gray-800 truncate"
                 :class="{ 'line-through text-gray-400': todo.isDone }">
                {{ todo.title }}
              </p>
              <!-- 优先级小标签 -->
              <span class="shrink-0 text-[10px] px-1.5 py-0.5 rounded font-semibold leading-none"
                    :class="priorityConfig[todo.priority].tag">
                {{ priorityConfig[todo.priority].tagLabel }}
              </span>
            </div>
            <div class="flex items-center gap-2 mt-0.5">
              <span v-if="todo.dueDate"
                    class="text-xs flex items-center gap-0.5"
                    :class="isOverdue(todo) ? 'text-red-400' : 'text-gray-400'">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                     class="w-3 h-3 shrink-0">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                  <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
                  <line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
                {{ isOverdue(todo) ? '已逾期 · ' : '' }}{{ dayjs(todo.dueDate).format('M月D日') }}
              </span>
              <span class="text-xs text-gray-300">{{ todo.creatorNickname }}</span>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button @click="openEditDialog(todo)"
                    class="w-7 h-7 rounded-lg flex items-center justify-center
                           text-gray-400 hover:text-purple-500 hover:bg-purple-50 transition-all">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-3.5 h-3.5">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            </button>
            <button @click="confirmDelete(todo.id)"
                    class="w-7 h-7 rounded-lg flex items-center justify-center
                           text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-3.5 h-3.5">
                <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
                <path d="M10 11v6"/><path d="M14 11v6"/>
                <path d="M9 6V4h6v2"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 创建/编辑弹窗 -->
    <el-dialog v-model="showDialog"
               :title="editingTodo ? '编辑待办' : '添加待办'"
               width="420px" :close-on-click-modal="false">
      <el-form :model="form" label-width="70px">
        <el-form-item label="内容" required>
          <el-input v-model="form.title" placeholder="待办事项内容" />
        </el-form-item>

        <el-form-item label="优先级">
          <div class="grid grid-cols-3 gap-2 w-full">
            <button v-for="(cfg, key) in priorityConfig" :key="key"
                    type="button"
                    @click="form.priority = key"
                    class="priority-option"
                    :class="form.priority === key ? cfg.optionActive : cfg.optionIdle">
              <!-- 图标 -->
              <div class="flex items-center justify-center w-8 h-8 rounded-xl mb-1.5"
                   :class="form.priority === key ? cfg.optionIconBgActive : cfg.optionIconBgIdle">
                <!-- 高：火焰 -->
                <svg v-if="key === 'HIGH'" viewBox="0 0 24 24" fill="currentColor"
                     class="w-4 h-4" :class="form.priority === key ? 'text-white' : cfg.headerIcon">
                  <path d="M12 2C9.58 2 8 3.66 8 5.5c0 1.2.5 2.3 1.3 3.1C8.5 9.5 8 10.7 8 12c0 2.2 1.8 4 4 4s4-1.8 4-4c0-1.3-.6-2.5-1.5-3.3C15.3 7.9 16 6.7 16 5.5 16 3.6 14.4 2 12 2z"/>
                  <path d="M12 22c-3.3 0-6-2.7-6-6 0-2.4 1.4-4.5 3.5-5.5.3 1 .9 1.9 1.8 2.5C11.1 12.4 11 12.2 11 12c0-.8.4-1.5 1-2 .6.5 1 1.2 1 2 0 .2-.1.4-.1.6.8-.6 1.4-1.5 1.6-2.5C16.6 11.5 18 13.6 18 16c0 3.3-2.7 6-6 6z"/>
                </svg>
                <!-- 中：闪电 -->
                <svg v-else-if="key === 'MEDIUM'" viewBox="0 0 24 24" fill="currentColor"
                     class="w-4 h-4" :class="form.priority === key ? 'text-white' : cfg.headerIcon">
                  <path d="M13 2L4.5 13.5H11L10 22l8.5-11.5H13L13 2z"/>
                </svg>
                <!-- 低：叶子 -->
                <svg v-else viewBox="0 0 24 24" fill="currentColor"
                     class="w-4 h-4" :class="form.priority === key ? 'text-white' : cfg.headerIcon">
                  <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 0 0 8 20C19 20 22 3 22 3c-1 2-8 2-12 5 0 0 3.5-1 7.5-1 .46 0 .94.01 1.41.04"/>
                </svg>
              </div>
              <span class="text-xs font-semibold">{{ cfg.label }}</span>
              <span class="text-[10px] mt-0.5 opacity-70">{{ cfg.desc }}</span>
            </button>
          </div>
        </el-form-item>

        <el-form-item label="截止日期">
          <el-date-picker v-model="form.dueDate" type="date" class="w-full"
                          placeholder="选择截止日期" value-format="YYYY-MM-DD" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          {{ editingTodo ? '保存' : '添加' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'
import { todoApi } from '@/api/todo'
import type { Todo } from '@/types'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const todos = ref<Todo[]>([])
const showDialog = ref(false)
const submitting = ref(false)
const editingTodo = ref<Todo | null>(null)

const form = reactive({ title: '', priority: 'MEDIUM', dueDate: '' })

// 优先级完整配置（样式 + 文案全在这里）
const priorityConfig: Record<string, any> = {
  HIGH: {
    label: '高优先级', tagLabel: 'HIGH', desc: '紧急重要',
    // 分组标题
    headerBg: 'bg-red-100', headerIcon: 'text-red-500', labelColor: 'text-red-600',
    countBadge: 'bg-red-50 text-red-500',
    // todo 卡片
    cardBorder: 'border-l-0',
    bar: 'bg-gradient-to-b from-red-400 to-orange-400',
    checkIdle: 'border-red-300 hover:border-red-500 hover:bg-red-50',
    checkDone: 'bg-red-400 border-red-400 text-white',
    tag: 'bg-red-50 text-red-500',
    // 弹窗选项
    optionIdle: 'border-gray-200 bg-white text-gray-500',
    optionActive: 'border-red-400 bg-red-50 text-red-600 shadow-sm',
    optionIconBgIdle: 'bg-red-100',
    optionIconBgActive: 'bg-red-500',
  },
  MEDIUM: {
    label: '中优先级', tagLabel: 'MED', desc: '正常处理',
    headerBg: 'bg-orange-100', headerIcon: 'text-orange-500', labelColor: 'text-orange-600',
    countBadge: 'bg-orange-50 text-orange-500',
    cardBorder: 'border-l-0',
    bar: 'bg-gradient-to-b from-orange-400 to-yellow-400',
    checkIdle: 'border-orange-300 hover:border-orange-500 hover:bg-orange-50',
    checkDone: 'bg-orange-400 border-orange-400 text-white',
    tag: 'bg-orange-50 text-orange-500',
    optionIdle: 'border-gray-200 bg-white text-gray-500',
    optionActive: 'border-orange-400 bg-orange-50 text-orange-600 shadow-sm',
    optionIconBgIdle: 'bg-orange-100',
    optionIconBgActive: 'bg-orange-400',
  },
  LOW: {
    label: '低优先级', tagLabel: 'LOW', desc: '随时处理',
    headerBg: 'bg-green-100', headerIcon: 'text-green-500', labelColor: 'text-green-600',
    countBadge: 'bg-green-50 text-green-500',
    cardBorder: 'border-l-0',
    bar: 'bg-gradient-to-b from-green-400 to-teal-400',
    checkIdle: 'border-green-300 hover:border-green-500 hover:bg-green-50',
    checkDone: 'bg-green-400 border-green-400 text-white',
    tag: 'bg-green-50 text-green-500',
    optionIdle: 'border-gray-200 bg-white text-gray-500',
    optionActive: 'border-green-400 bg-green-50 text-green-600 shadow-sm',
    optionIconBgIdle: 'bg-green-100',
    optionIconBgActive: 'bg-green-500',
  }
}

const doneCount = computed(() => todos.value.filter(t => t.isDone).length)
const progress = computed(() =>
  todos.value.length === 0 ? 0 : Math.round((doneCount.value / todos.value.length) * 100)
)
const groupedTodos = computed(() =>
  ['HIGH', 'MEDIUM', 'LOW']
    .map(key => ({ key, items: todos.value.filter(t => t.priority === key) }))
    .filter(g => g.items.length > 0)
)

function isOverdue(todo: Todo) {
  return !todo.isDone && todo.dueDate && dayjs(todo.dueDate).isBefore(dayjs(), 'day')
}

onMounted(async () => {
  if (authStore.hasCouple) await loadTodos()
})

async function loadTodos() {
  todos.value = await todoApi.list()
}

function openCreateDialog() {
  if (!authStore.hasCouple) { ElMessage.warning('请先绑定情侣'); return }
  editingTodo.value = null
  Object.assign(form, { title: '', priority: 'MEDIUM', dueDate: '' })
  showDialog.value = true
}

function openEditDialog(todo: Todo) {
  editingTodo.value = todo
  Object.assign(form, { title: todo.title, priority: todo.priority, dueDate: todo.dueDate || '' })
  showDialog.value = true
}

async function handleToggle(todo: Todo) {
  await todoApi.toggle(todo.id)
  todo.isDone = !todo.isDone
}

async function handleSubmit() {
  if (!form.title) { ElMessage.warning('请填写内容'); return }
  submitting.value = true
  try {
    if (editingTodo.value) {
      await todoApi.update(editingTodo.value.id, form)
      ElMessage.success('已更新')
    } else {
      await todoApi.create(form)
      ElMessage.success('已添加')
    }
    showDialog.value = false
    await loadTodos()
  } finally {
    submitting.value = false
  }
}

async function confirmDelete(id: number) {
  await ElMessageBox.confirm('确定删除这条待办吗？', '提示', { type: 'warning' })
  await todoApi.delete(id)
  await loadTodos()
}
</script>

<style scoped>
/* todo 卡片 */
.todo-card {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #f0ebff;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  padding: 10px 12px 10px 0;
  overflow: hidden;
  position: relative;
  transition: box-shadow 0.2s, transform 0.15s;
}
.todo-card:hover {
  box-shadow: 0 4px 12px rgba(168,85,247,0.1);
  transform: translateY(-1px);
}

/* 左侧色条 */
.todo-bar {
  width: 4px;
  align-self: stretch;
  border-radius: 0 2px 2px 0;
  flex-shrink: 0;
}

/* 勾选圆圈 */
.todo-check {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;
}

/* 弹窗优先级选项卡 */
.priority-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 8px;
  border-radius: 12px;
  border: 1.5px solid;
  cursor: pointer;
  transition: all 0.2s;
}
.priority-option:hover {
  transform: translateY(-2px);
}
</style>
