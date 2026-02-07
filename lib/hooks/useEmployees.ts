import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

const API_URL = '/api/employees'

export interface Employee {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  address?: string
  position: string
  joinDate: string
  salary: number
  status: string
  avatar?: string
  departmentId?: string
  department?: {
    id: string
    name: string
  }
}

export interface CreateEmployeeInput {
  firstName: string
  lastName: string
  email: string
  phone?: string
  address?: string
  position: string
  salary: number
  status: string
  departmentId?: string
}

async function fetchEmployees(params?: { search?: string; departmentId?: string; status?: string }): Promise<Employee[]> {
  const queryParams = new URLSearchParams()
  if (params?.search) queryParams.set('search', params.search)
  if (params?.departmentId) queryParams.set('departmentId', params.departmentId)
  if (params?.status) queryParams.set('status', params.status)
  
  const res = await fetch(`${API_URL}?${queryParams}`)
  if (!res.ok) throw new Error('Failed to fetch employees')
  return res.json()
}

async function fetchEmployee(id: string): Promise<Employee> {
  const res = await fetch(`${API_URL}/${id}`)
  if (!res.ok) throw new Error('Failed to fetch employee')
  return res.json()
}

async function createEmployee(data: CreateEmployeeInput): Promise<Employee> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create employee')
  return res.json()
}

async function updateEmployee(id: string, data: Partial<CreateEmployeeInput>): Promise<Employee> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update employee')
  return res.json()
}

async function deleteEmployee(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error('Failed to delete employee')
}

export function useEmployees(params?: { search?: string; departmentId?: string; status?: string }) {
  return useQuery({
    queryKey: ['employees', params],
    queryFn: () => fetchEmployees(params),
  })
}

export function useEmployee(id: string) {
  return useQuery({
    queryKey: ['employee', id],
    queryFn: () => fetchEmployee(id),
    enabled: !!id,
  })
}

export function useCreateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateEmployeeInput> }) => updateEmployee(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
      queryClient.invalidateQueries({ queryKey: ['employee', variables.id] })
    },
  })
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })
}
