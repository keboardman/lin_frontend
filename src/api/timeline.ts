import http from '@/utils/http'
import type { TimelineEvent } from '@/types'

export interface TimelineEventForm {
  title: string
  content?: string
  eventDate: string
  location?: string
  city?: string
  lat?: number | null
  lng?: number | null
  mood?: string
  images?: string[]
}

export const timelineApi = {
  list: () => http.get<any, TimelineEvent[]>('/timeline'),
  create: (data: TimelineEventForm) => http.post<any, TimelineEvent>('/timeline', data),
  update: (id: number, data: TimelineEventForm) => http.put<any, TimelineEvent>(`/timeline/${id}`, data),
  delete: (id: number) => http.delete(`/timeline/${id}`)
}
