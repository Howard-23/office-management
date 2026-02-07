import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

const API_URL = '/api/departments'

export interface Department {
  id: string
  name: string
  description?: string
  budget: number
  createdAt: string
  employees?: {
    id: string
    firstName: string
    lastName: string
    position: string
    avatar?: string
  }[]
  _count?: {
    employees: number
  }
}

export interface CreateDepartmentInput {
  name: string
  description?: string
  budget: number
}

async function fetchDepartments(): Promise<Department[]> {
  const res = await fetch(API_URL)
  if (!res.ok) throw new Error('Failed to fetch departments')
  return res.json()
}

async function fetchDepartment(id: string): Promise<Department> {
  const res = await fetch(`${API_URL}/${id}`)
  if (!res.ok) throw new Error('Failed to fetch department')
  return res.json()
}

async function createDepartment(data: CreateDepartmentInput): Promise<Department> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create department')
  return res.json()
}

async function updateDepartment(id: string, data: Partial<CreateDepartmentInput>): Promise<Department> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update department')
  return res.json()
}

async function deleteDepartment(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error('Failed to delete department')
}

export function useDepartments() {
  return useQuery({
    queryKey: ['departments'],
    queryFn: fetchDepartments,
  })
}

export function useDepartment(id: string) {
  return useQuery({
    queryKey: ['department', id],
    queryFn: () => fetchDepartment(id),
    enabled: !!id,
  })
}

export function useCreateDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateDepartmentInput> }) => updateDepartment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })
}

export function useDeleteDepartment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteDepartment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['departments'] })
    },
  })
}
