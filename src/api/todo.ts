import http from '@/utils/http'
import type { Todo } from '@/types'

export interface TodoForm {
  title: string
  priority?: string
  dueDate?: string
}

export const todoApi = {
  list: () => http.get<any, Todo[]>('/todos'),
  create: (data: TodoForm) => http.post<any, Todo>('/todos', data),
  update: (id: number, data: TodoForm) => http.put<any, Todo>(`/todos/${id}`, data),
  toggle: (id: number) => http.patch<any, Todo>(`/todos/${id}/toggle`),
  delete: (id: number) => http.delete(`/todos/${id}`)
}
