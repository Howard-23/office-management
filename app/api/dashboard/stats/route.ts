import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { startOfDay, endOfDay, startOfMonth, endOfMonth } from 'date-fns'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const today = new Date()
    const todayStart = startOfDay(today)
    const todayEnd = endOfDay(today)
    const monthStart = startOfMonth(today)
    const monthEnd = endOfMonth(today)

    // Get counts
    const [
      totalEmployees,
      activeEmployees,
      departmentsCount,
      pendingLeaves,
      todayAttendance,
      activeTasks,
      upcomingMeetings,
      monthlyLeaves,
      tasksByStatus
    ] = await Promise.all([
      prisma.employee.count(),
      prisma.employee.count({ where: { status: 'ACTIVE' } }),
      prisma.department.count(),
      prisma.leave.count({ where: { status: 'PENDING' } }),
      prisma.attendance.count({
        where: {
          date: { gte: todayStart, lte: todayEnd },
          OR: [{ status: 'PRESENT' }, { status: 'LATE' }]
        }
      }),
      prisma.task.count({ where: { status: { not: 'DONE' } } }),
      prisma.meeting.count({ where: { startTime: { gte: today } } }),
      prisma.leave.count({
        where: {
          startDate: { gte: monthStart, lte: monthEnd },
          status: 'APPROVED'
        }
      }),
      prisma.task.groupBy({
        by: ['status'],
        _count: { status: true }
      })
    ])

    // Get recent attendance by department
    const attendanceByDepartment = await prisma.department.findMany({
      select: {
        name: true,
        employees: {
          select: {
            attendance: {
              where: {
                date: { gte: todayStart, lte: todayEnd }
              },
              select: { status: true }
            }
          }
        }
      }
    })

    const departmentAttendance = attendanceByDepartment.map(dept => ({
      name: dept.name,
      present: dept.employees.filter(e => 
        e.attendance.some(a => a.status === 'PRESENT' || a.status === 'LATE')
      ).length
    }))

    // Get tasks completed this month
    const tasksCompletedThisMonth = await prisma.task.count({
      where: {
        completedAt: { gte: monthStart, lte: monthEnd }
      }
    })

    return NextResponse.json({
      totalEmployees,
      activeEmployees,
      departmentsCount,
      pendingLeaves,
      todayAttendance,
      activeTasks,
      upcomingMeetings,
      monthlyLeaves,
      tasksCompletedThisMonth,
      tasksByStatus: tasksByStatus.map(t => ({
        status: t.status,
        count: t._count.status
      })),
      departmentAttendance
    })
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    )
  }
}
