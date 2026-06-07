import http from '@/utils/http'
import type { User } from '@/types'

export const authApi = {
  register: (data: { username: string; password: string; nickname: string }) =>
    http.post('/auth/register', data),

  login: (data: { username: string; password: string }) =>
    http.post<any, { token: string; userId: number; nickname: string; username: string; avatarUrl: string; coupleId: number | null }>('/auth/login', data),

  me: () => http.get<any, User>('/auth/me'),

  generateInviteCode: () => http.post<any, string>('/auth/invite-code'),

  bind: (data: { inviteCode: string; startDate?: string; coupleName?: string }) =>
    http.post('/auth/bind', data),

  logout: () => http.post('/auth/logout'),

  updateAvatar: (avatarUrl: string) =>
    http.patch<any, User>('/auth/me', { avatarUrl })
}
