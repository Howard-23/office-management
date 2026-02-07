import { useQuery } from '@tanstack/react-query'

const API_URL = '/api/dashboard'

export interface DashboardStats {
  totalEmployees: number
  activeEmployees: number
  departmentsCount: number
  pendingLeaves: number
  todayAttendance: number
  activeTasks: number
  upcomingMeetings: number
  monthlyLeaves: number
  tasksCompletedThisMonth: number
  tasksByStatus: {
    status: string
    count: number
  }[]
  departmentAttendance: {
    name: string
    present: number
  }[]
}

async function fetchDashboardStats(): Promise<DashboardStats> {
  const res = await fetch(`${API_URL}/stats`)
  if (!res.ok) throw new Error('Failed to fetch dashboard stats')
  return res.json()
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: fetchDashboardStats,
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}
