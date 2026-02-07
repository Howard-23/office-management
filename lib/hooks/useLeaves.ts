import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

const API_URL = '/api/leaves'

export type LeaveType = 'SICK' | 'VACATION' | 'PERSONAL' | 'MATERNITY' | 'PATERNITY' | 'OTHER'
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface Leave {
  id: string
  employeeId: string
  type: LeaveType
  startDate: string
  endDate: string
  reason: string
  status: LeaveStatus
  approvedBy?: string
  approvedAt?: string
  createdAt: string
  employee?: {
    firstName: string
    lastName: string
    email: string
    department?: {
      name: string
    }
  }
}

export interface CreateLeaveInput {
  employeeId: string
  type: LeaveType
  startDate: string
  endDate: string
  reason: string
}

async function fetchLeaves(params?: { status?: string; employeeId?: string }): Promise<Leave[]> {
  const queryParams = new URLSearchParams()
  if (params?.status) queryParams.set('status', params.status)
  if (params?.employeeId) queryParams.set('employeeId', params.employeeId)
  
  const res = await fetch(`${API_URL}?${queryParams}`)
  if (!res.ok) throw new Error('Failed to fetch leaves')
  return res.json()
}

async function createLeave(data: CreateLeaveInput): Promise<Leave> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create leave')
  return res.json()
}

async function updateLeaveStatus(id: string, status: LeaveStatus): Promise<Leave> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (!res.ok) throw new Error('Failed to update leave')
  return res.json()
}

async function deleteLeave(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error('Failed to delete leave')
}

export function useLeaves(params?: { status?: string; employeeId?: string }) {
  return useQuery({
    queryKey: ['leaves', params],
    queryFn: () => fetchLeaves(params),
  })
}

export function useCreateLeave() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createLeave,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] })
    },
  })
}

export function useUpdateLeaveStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: LeaveStatus }) => updateLeaveStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] })
    },
  })
}

export function useDeleteLeave() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteLeave,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leaves'] })
    },
  })
}
