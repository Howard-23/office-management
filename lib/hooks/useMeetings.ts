import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

const API_URL = '/api/meetings'

export interface Meeting {
  id: string
  title: string
  description?: string
  startTime: string
  endTime: string
  room: string
  organizerId: string
  organizer?: {
    firstName: string
    lastName: string
    email: string
  }
  attendees?: {
    id: string
    firstName: string
    lastName: string
    email: string
    avatar?: string
  }[]
  createdAt: string
}

export interface CreateMeetingInput {
  title: string
  description?: string
  startTime: string
  endTime: string
  room: string
  organizerId: string
  attendees?: string[]
}

async function fetchMeetings(params?: { upcoming?: boolean }): Promise<Meeting[]> {
  const queryParams = new URLSearchParams()
  if (params?.upcoming) queryParams.set('upcoming', 'true')
  
  const res = await fetch(`${API_URL}?${queryParams}`)
  if (!res.ok) throw new Error('Failed to fetch meetings')
  return res.json()
}

async function fetchMeeting(id: string): Promise<Meeting> {
  const res = await fetch(`${API_URL}/${id}`)
  if (!res.ok) throw new Error('Failed to fetch meeting')
  return res.json()
}

async function createMeeting(data: CreateMeetingInput): Promise<Meeting> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create meeting')
  return res.json()
}

async function updateMeeting(id: string, data: Partial<CreateMeetingInput>): Promise<Meeting> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update meeting')
  return res.json()
}

async function deleteMeeting(id: string): Promise<void> {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error('Failed to delete meeting')
}

export function useMeetings(params?: { upcoming?: boolean }) {
  return useQuery({
    queryKey: ['meetings', params],
    queryFn: () => fetchMeetings(params),
  })
}

export function useMeeting(id: string) {
  return useQuery({
    queryKey: ['meeting', id],
    queryFn: () => fetchMeeting(id),
    enabled: !!id,
  })
}

export function useCreateMeeting() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createMeeting,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] })
    },
  })
}

export function useUpdateMeeting() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateMeetingInput> }) => updateMeeting(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] })
    },
  })
}

export function useDeleteMeeting() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteMeeting,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meetings'] })
    },
  })
}
