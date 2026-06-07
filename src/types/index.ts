export interface User {
  userId: number
  username: string
  nickname: string
  avatarUrl: string
  coupleId: number | null
  inviteCode: string | null
  couple?: Couple
}

export interface Couple {
  id: number
  user1Id: number
  user2Id: number
  startDate: string | null
  coupleName: string
  coverImg: string
  createdAt: string
}

export interface TimelineEvent {
  id: number
  coupleId: number
  title: string
  content: string
  eventDate: string
  location: string
  city: string
  lat: number | null
  lng: number | null
  mood: 'HAPPY' | 'SAD' | 'ROMANTIC' | 'EXCITED' | 'NORMAL'
  images: string[]
  createdBy: number
  createdAt: string
  updatedAt: string
  creatorNickname: string
}

export interface Plan {
  id: number
  coupleId: number
  title: string
  description: string
  targetDate: string | null
  city: string
  status: 'PENDING' | 'IN_PROGRESS' | 'DONE'
  coverImg: string
  createdBy: number
  createdAt: string
  creatorNickname: string
}

export interface Todo {
  id: number
  coupleId: number
  title: string
  isDone: boolean
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  dueDate: string | null
  createdBy: number
  createdAt: string
  creatorNickname: string
}

export interface ApiResult<T = any> {
  code: number
  message: string
  data: T
}

export const MoodMap: Record<string, { label: string; emoji: string; color: string }> = {
  HAPPY:    { label: '开心', emoji: '😊', color: 'text-yellow-500 bg-yellow-50' },
  SAD:      { label: '难过', emoji: '😢', color: 'text-blue-500 bg-blue-50' },
  ROMANTIC: { label: '浪漫', emoji: '💕', color: 'text-pink-500 bg-pink-50' },
  EXCITED:  { label: '激动', emoji: '🎉', color: 'text-orange-500 bg-orange-50' },
  NORMAL:   { label: '平静', emoji: '😌', color: 'text-gray-500 bg-gray-50' },
}

export const PriorityMap: Record<string, { label: string; color: string; dot: string }> = {
  HIGH:   { label: '高', color: 'text-red-600 bg-red-50', dot: 'bg-red-500' },
  MEDIUM: { label: '中', color: 'text-orange-600 bg-orange-50', dot: 'bg-orange-400' },
  LOW:    { label: '低', color: 'text-green-600 bg-green-50', dot: 'bg-green-400' },
}

export const StatusMap: Record<string, { label: string; color: string }> = {
  PENDING:     { label: '计划中', color: 'text-purple-600 bg-purple-50' },
  IN_PROGRESS: { label: '进行中', color: 'text-blue-600 bg-blue-50' },
  DONE:        { label: '已完成', color: 'text-green-600 bg-green-50' },
}
