import http from '@/utils/http'
import type { Plan } from '@/types'

export interface PlanForm {
  title: string
  description?: string
  targetDate?: string
  city?: string
  status?: string
  coverImg?: string
}

export const planApi = {
  list: () => http.get<any, Plan[]>('/plans'),
  create: (data: PlanForm) => http.post<any, Plan>('/plans', data),
  update: (id: number, data: PlanForm) => http.put<any, Plan>(`/plans/${id}`, data),
  delete: (id: number) => http.delete(`/plans/${id}`)
}
