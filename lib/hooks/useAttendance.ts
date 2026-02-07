import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

const API_URL = '/api/attendance'

export interface Attendance {
  id: string
  employeeId: string
  date: string
  checkIn?: string
  checkOut?: string
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY'
  notes?: string
  employee?: {
    firstName: string
    lastName: string
    email: string
    department?: {
      name: string
    }
  }
}

export interface CreateAttendanceInput {
  employeeId: string
  date: string
  checkIn?: string
  checkOut?: string
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY'
  notes?: string
}

async function fetchAttendance(params?: { date?: string; employeeId?: string; startDate?: string; endDate?: string }): Promise<Attendance[]> {
  const queryParams = new URLSearchParams()
  if (params?.date) queryParams.set('date', params.date)
  if (params?.employeeId) queryParams.set('employeeId', params.employeeId)
  if (params?.startDate) queryParams.set('startDate', params.startDate)
  if (params?.endDate) queryParams.set('endDate', params.endDate)
  
  const res = await fetch(`${API_URL}?${queryParams}`)
  if (!res.ok) throw new Error('Failed to fetch attendance')
  return res.json()
}

async function createAttendance(data: CreateAttendanceInput): Promise<Attendance> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create attendance')
  return res.json()
}

async function checkIn(employeeId: string): Promise<Attendance> {
  const res = await fetch(`${API_URL}/check-in`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ employeeId }),
  })
  if (!res.ok) throw new Error('Failed to check in')
  return res.json()
}

async function checkOut(employeeId: string): Promise<Attendance> {
  const res = await fetch(`${API_URL}/check-out`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ employeeId }),
  })
  if (!res.ok) throw new Error('Failed to check out')
  return res.json()
}

export function useAttendance(params?: { date?: string; employeeId?: string; startDate?: string; endDate?: string }) {
  return useQuery({
    queryKey: ['attendance', params],
    queryFn: () => fetchAttendance(params),
  })
}

export function useCreateAttendance() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createAttendance,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] })
    },
  })
}

export function useCheckIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: checkIn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] })
    },
  })
}

export function useCheckOut() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: checkOut,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] })
    },
  })
}
