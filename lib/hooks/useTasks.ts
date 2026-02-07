import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

const API_URL = '/api/tasks'

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE'
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'

export interface Task {
  id: string
  title: string
  description?: string
  assigneeId: string
  status: TaskStatus
  priority: TaskPriority
  dueDate?: string
  completedAt?: string
  createdAt: string
  assignee?: {
    firstName: string
    lastName: string
    email: string
    avatar?: string
  }
}

export interface CreateTaskInput {
  title: string
  description?: string
  assigneeId: string
  status?: TaskStatus
  priority?: TaskPriority
  dueDate?: string
}

async function fetchTasks(params?: { status?: string; assigneeId?: string; priority?: string }): Promise<Task[]> {
  const queryParams = new URLSearchParams()
  if (params?.status) queryParams.set('status', params.status)
  if (params?.assigneeId) queryParams.set('assigneeId', params.assigneeId)
  if (params?.priority) queryParams.set('priority', params.priority)
  
  const res = await fetch(`${API_URL}?${queryParams}`)
  if (!res.ok) throw new Error('Failed to fetch tasks')
  return res.json()
}

async function fetchTask(id: string): Promise<Task> {
  const res = await fetch(`${API_URL}/${id}`)
  if (!res.ok) throw new Error('Failed to fetch task')
  return res.json()
}

async function createTask(data: CreateTaskInput): Promise<Task> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create task')
  return res.json()
}

async function updateTask(id: string, data: Partial<CreateTaskInput>): Promise<Task> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update task')
  return res.json()
}

async function deleteTask(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error('Failed to delete task')
}

export function useTasks(params?: { status?: string; assigneeId?: string; priority?: string }) {
  return useQuery({
    queryKey: ['tasks', params],
    queryFn: () => fetchTasks(params),
  })
}

export function useTask(id: string) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => fetchTask(id),
    enabled: !!id,
  })
}

export function useCreateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useUpdateTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateTaskInput> }) => updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useDeleteTask() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}
