<template>
  <div class="min-h-screen bg-love-gradient flex items-center justify-center relative overflow-hidden">
    <!-- 浮动爱心装饰 -->
    <div class="absolute inset-0 pointer-events-none">
      <span v-for="h in hearts" :key="h.id"
            class="absolute text-white/30 select-none"
            :style="{ left: h.x + '%', top: h.y + '%', fontSize: h.size + 'px', animationDelay: h.delay + 's' }"
            :class="h.id % 2 === 0 ? 'animate-float' : 'animate-float-delay'">
        ♡
      </span>
    </div>

    <!-- 登录卡片 -->
    <div class="relative z-10 w-full max-w-md px-4">
      <div class="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 animate-slide-up">
        <!-- Logo -->
        <div class="text-center mb-8">
          <div class="text-5xl mb-3 heartbeat inline-block">💕</div>
          <h1 class="text-2xl font-bold gradient-text">林 · 时光轴</h1>
          <p class="text-gray-400 text-sm mt-1">记录每一个与你在一起的瞬间</p>
        </div>

        <!-- 切换 Tab -->
        <div class="flex bg-purple-50 rounded-2xl p-1 mb-6">
          <button v-for="tab in tabs" :key="tab.key"
                  @click="activeTab = tab.key"
                  class="flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-200"
                  :class="activeTab === tab.key
                    ? 'bg-white text-purple-600 shadow-sm'
                    : 'text-gray-500 hover:text-purple-500'">
            {{ tab.label }}
          </button>
        </div>

        <!-- 登录表单 -->
        <el-form v-if="activeTab === 'login'" :model="loginForm" @submit.prevent="handleLogin">
          <el-form-item>
            <el-input v-model="loginForm.username" placeholder="用户名" size="large"
                      :prefix-icon="User" class="love-input" />
          </el-form-item>
          <el-form-item>
            <el-input v-model="loginForm.password" placeholder="密码" type="password"
                      size="large" :prefix-icon="Lock" show-password class="love-input" />
          </el-form-item>
          <button type="submit" class="btn-love w-full py-3 text-base"
                  :disabled="authStore.loading">
            {{ authStore.loading ? '登录中...' : '登录' }}
          </button>
        </el-form>

        <!-- 注册表单 -->
        <el-form v-else :model="registerForm" @submit.prevent="handleRegister">
          <el-form-item>
            <el-input v-model="registerForm.username" placeholder="用户名 (3-20位)" size="large"
                      :prefix-icon="User" class="love-input" />
          </el-form-item>
          <el-form-item>
            <el-input v-model="registerForm.nickname" placeholder="昵称" size="large"
                      :prefix-icon="Avatar" class="love-input" />
          </el-form-item>
          <el-form-item>
            <el-input v-model="registerForm.password" placeholder="密码 (6-30位)" type="password"
                      size="large" :prefix-icon="Lock" show-password class="love-input" />
          </el-form-item>
          <button type="submit" class="btn-love w-full py-3 text-base" :disabled="registering">
            {{ registering ? '注册中...' : '注册账号' }}
          </button>
        </el-form>

        <p class="text-center text-gray-400 text-xs mt-6">
          为你们的故事，留下永恒印记 ✨
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Avatar } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth'
import { authApi } from '@/api/auth'

const router = useRouter()
const authStore = useAuthStore()
const activeTab = ref<'login' | 'register'>('login')
const registering = ref(false)

const tabs = [
  { key: 'login', label: '登录' },
  { key: 'register', label: '注册' }
]

// 生成浮动爱心
const hearts = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: 16 + Math.random() * 24,
  delay: Math.random() * 3
}))

const loginForm = reactive({ username: '', password: '' })
const registerForm = reactive({ username: '', nickname: '', password: '' })

async function handleLogin() {
  if (!loginForm.username || !loginForm.password) {
    ElMessage.warning('请填写用户名和密码')
    return
  }
  try {
    await authStore.login(loginForm.username, loginForm.password)
    ElMessage.success('登录成功 💕')
    router.push('/')
  } catch {
    // 错误已在 http 拦截器处理
  }
}

async function handleRegister() {
  if (!registerForm.username || !registerForm.password || !registerForm.nickname) {
    ElMessage.warning('请填写完整信息')
    return
  }
  registering.value = true
  try {
    await authApi.register(registerForm)
    ElMessage.success('注册成功，请登录')
    activeTab.value = 'login'
    loginForm.username = registerForm.username
    loginForm.password = ''
  } catch {
    // 错误已处理
  } finally {
    registering.value = false
  }
}
</script>

<style scoped>
.love-input :deep(.el-input__wrapper) {
  border-radius: 12px;
  border: 1px solid #e9d5ff;
  box-shadow: none !important;
}
.love-input :deep(.el-input__wrapper:hover),
.love-input :deep(.el-input__wrapper.is-focus) {
  border-color: #a855f7;
}
</style>
