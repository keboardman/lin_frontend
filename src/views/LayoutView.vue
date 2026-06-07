<template>
  <div class="min-h-screen bg-purple-50/40 flex flex-col">

    <!-- ── 顶部导航 ── -->
    <header class="sticky top-0 z-50 bg-white/85 backdrop-blur-lg border-b border-purple-100/80">
      <!-- 彩虹渐变底边线 -->
      <div class="absolute bottom-0 left-0 right-0 h-[2px]"
           style="background: linear-gradient(90deg, #f9a8d4 0%, #a855f7 50%, #818cf8 100%); opacity: 0.6" />

      <div class="max-w-4xl mx-auto px-4 h-[60px] flex items-center justify-between gap-4">

        <!-- Logo -->
        <div class="flex items-center gap-2 shrink-0 select-none">
          <span class="text-lg heartbeat">💕</span>
          <div class="flex flex-col leading-none">
            <span class="font-bold gradient-text text-[15px] tracking-wide">林 · 时光轴</span>
            <span class="text-[10px] text-purple-300 font-medium tracking-widest mt-0.5 hidden sm:block">our story</span>
          </div>
        </div>

        <!-- 认识天数 badge (居中) -->
        <div class="flex-1 flex justify-center">
          <div class="days-badge">
            <span class="text-xs mr-1 opacity-80">🌸</span>
            <span class="font-semibold text-sm tracking-wide">认识第</span>
            <span class="font-black text-base mx-1 tabular-nums">{{ daysKnownText }}</span>
            <span class="font-semibold text-sm">天</span>
            <span class="text-xs ml-1 opacity-80">🌸</span>
          </div>
        </div>

        <!-- 右侧：头像 + 菜单 -->
        <div class="flex items-center gap-2 shrink-0">
          <!-- 绑定情侣按钮 -->
          <button v-if="!authStore.hasCouple"
                  @click="showBindDialog = true"
                  class="hidden sm:flex items-center gap-1 text-xs px-3 py-1.5 rounded-xl
                         bg-gradient-to-r from-pink-400 to-purple-400 text-white font-medium
                         hover:opacity-90 transition-opacity select-none">
            💞 绑定情侣
          </button>

          <!-- 头像 -->
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="avatar-wrap" @click.stop title="点击管理账号">
              <!-- 真实头像 -->
              <img v-if="authStore.user?.avatarUrl"
                   :src="authStore.user.avatarUrl"
                   class="w-full h-full object-cover rounded-full" />
              <!-- 文字头像 fallback -->
              <span v-else class="text-white text-sm font-bold">
                {{ authStore.user?.nickname?.[0] || 'U' }}
              </span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item disabled>
                  <span class="text-xs text-gray-400 font-medium">{{ authStore.user?.nickname }}</span>
                </el-dropdown-item>
                <el-dropdown-item command="avatar" divided>
                  📷 修改头像
                </el-dropdown-item>
                <el-dropdown-item command="invite" v-if="!authStore.hasCouple">
                  💌 生成邀请码
                </el-dropdown-item>
                <el-dropdown-item command="bind" v-if="!authStore.hasCouple">
                  💞 绑定情侣
                </el-dropdown-item>
                <el-dropdown-item command="logout" divided>
                  🚪 退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>

      </div>
    </header>

    <!-- 底部导航 (移动端) -->
    <nav class="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-t border-purple-100 flex">
      <router-link v-for="nav in navItems" :key="nav.to" :to="nav.to"
                   class="flex-1 flex flex-col items-center py-2 text-xs gap-1 transition-colors"
                   :class="$route.path === nav.to
                     ? 'text-purple-500 font-medium'
                     : 'text-gray-400'">
        <span class="text-xl">{{ nav.icon }}</span>
        {{ nav.label }}
      </router-link>
    </nav>

    <!-- 侧边导航 (桌面端) -->
    <div class="max-w-4xl mx-auto w-full flex flex-1">
      <aside class="hidden sm:flex flex-col w-48 py-6 px-3 gap-1 shrink-0">
        <router-link v-for="nav in navItems" :key="nav.to" :to="nav.to"
                     class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                     :class="$route.path === nav.to
                       ? 'bg-purple-100 text-purple-600'
                       : 'text-gray-500 hover:bg-purple-50 hover:text-purple-500'">
          <span class="text-lg">{{ nav.icon }}</span>
          {{ nav.label }}
        </router-link>
      </aside>

      <!-- 主内容区 -->
      <main class="flex-1 py-6 px-4 pb-20 sm:pb-6 min-w-0">
        <router-view v-slot="{ Component }">
          <transition name="page">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>

    <!-- 隐藏文件选择器（头像上传） -->
    <input ref="avatarInputRef" type="file" accept="image/*"
           class="hidden" @change="onAvatarFileChange" />

    <!-- 绑定情侣弹窗 -->
    <el-dialog v-model="showBindDialog" title="绑定情侣 💞" width="380px"
               :close-on-click-modal="false" class="love-dialog" rounded>
      <div class="space-y-4">
        <el-input v-model="inviteCodeInput" placeholder="输入对方的邀请码" size="large"
                  maxlength="8" show-word-limit />
        <el-date-picker v-model="bindStartDate" type="date" placeholder="在一起的日期（可选）"
                        class="w-full" size="large" value-format="YYYY-MM-DD" />
        <el-input v-model="coupleName" placeholder="情侣名称（可选）" size="large" />
      </div>
      <template #footer>
        <el-button @click="showBindDialog = false">取消</el-button>
        <el-button type="primary" @click="handleBind" :loading="binding">确认绑定</el-button>
      </template>
    </el-dialog>

    <!-- 解压动画悬浮按钮 -->
    <RelaxPanel />

    <!-- 邀请码弹窗 -->
    <el-dialog v-model="showInviteDialog" title="你的邀请码 💌" width="320px">
      <div class="text-center py-4">
        <div class="text-4xl font-bold gradient-text tracking-widest mb-2">
          {{ myInviteCode }}
        </div>
        <p class="text-gray-400 text-sm">邀请码有效期 10 分钟</p>
        <p class="text-gray-400 text-sm">将此码发给 TA，让 TA 输入即可绑定</p>
      </div>
      <template #footer>
        <el-button type="primary" @click="copyInviteCode">复制邀请码</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { authApi } from '@/api/auth'
import { uploadApi } from '@/api/upload'
import dayjs from 'dayjs'
import RelaxPanel from '@/components/RelaxPanel.vue'

const router = useRouter()
const authStore = useAuthStore()

const navItems = [
  { to: '/', label: '时光轴', icon: '📖' },
  { to: '/plans', label: '愿望清单', icon: '🗺️' },
  { to: '/todos', label: '待办', icon: '✅' }
]

// ── 认识天数（固定从 2026-03-19 起算）──
const KNOWN_SINCE = '2026-03-19'
const daysKnownText = computed(() => {
  return dayjs().diff(dayjs(KNOWN_SINCE), 'day')
})

// ── 对话框状态 ──
const showBindDialog = ref(false)
const showInviteDialog = ref(false)
const inviteCodeInput = ref('')
const bindStartDate = ref('')
const coupleName = ref('')
const binding = ref(false)
const myInviteCode = ref('')

// ── 头像上传 ──
const avatarInputRef = ref<HTMLInputElement | null>(null)
const avatarUploading = ref(false)

function triggerAvatarUpload() {
  avatarInputRef.value?.click()
}

async function onAvatarFileChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.warning('图片不能超过 5MB')
    return
  }
  avatarUploading.value = true
  try {
    const url = await uploadApi.upload(file)
    await authApi.updateAvatar(url)
    await authStore.refreshUser()
    ElMessage.success('头像已更新 ✨')
  } catch {
    // 错误已在 uploadApi 内处理
  } finally {
    avatarUploading.value = false
    // 清空 input，允许再次选同一文件
    if (avatarInputRef.value) avatarInputRef.value.value = ''
  }
}

// ── 下拉命令 ──
async function handleCommand(cmd: string) {
  if (cmd === 'logout') {
    try { await authApi.logout() } catch {}
    authStore.logout()
    router.push('/login')
  } else if (cmd === 'invite') {
    try {
      myInviteCode.value = await authApi.generateInviteCode()
      showInviteDialog.value = true
    } catch {}
  } else if (cmd === 'bind') {
    showBindDialog.value = true
  } else if (cmd === 'avatar') {
    triggerAvatarUpload()
  }
}

// ── 绑定情侣 ──
async function handleBind() {
  if (!inviteCodeInput.value) {
    ElMessage.warning('请输入邀请码')
    return
  }
  binding.value = true
  try {
    await authApi.bind({
      inviteCode: inviteCodeInput.value,
      startDate: bindStartDate.value || undefined,
      coupleName: coupleName.value || undefined
    })
    ElMessage.success('绑定成功 💕')
    showBindDialog.value = false
    await authStore.refreshUser()
  } catch {
    // 错误已处理
  } finally {
    binding.value = false
  }
}

function copyInviteCode() {
  navigator.clipboard.writeText(myInviteCode.value)
  ElMessage.success('已复制到剪贴板')
}
</script>

<style scoped>
/* 认识天数 badge */
.days-badge {
  display: inline-flex;
  align-items: center;
  padding: 5px 14px;
  border-radius: 999px;
  background: linear-gradient(135deg, #fce7f3 0%, #ede9fe 100%);
  border: 1.5px solid rgba(168, 85, 247, 0.2);
  color: #7c3aed;
  box-shadow: 0 2px 8px rgba(168, 85, 247, 0.12);
  white-space: nowrap;
  user-select: none;
}

/* 头像容器 */
.avatar-wrap {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f472b6, #a855f7);
  border: 2px solid rgba(168, 85, 247, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
  transition: box-shadow 0.2s, transform 0.2s;
  position: relative;
  flex-shrink: 0;
}
.avatar-wrap:hover {
  box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.25);
  transform: scale(1.05);
}

/* 页面切换动画 */
.page-enter-active {
  animation: slideUp 0.3s ease-out;
}
@keyframes slideUp {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
</style>
