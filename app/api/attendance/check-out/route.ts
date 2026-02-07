import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { startOfDay } from 'date-fns'

// POST /api/attendance/check-out
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { employeeId } = await request.json()
    const today = startOfDay(new Date())
    const now = new Date()

    // Find today's attendance record
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId,
          date: today
        }
      }
    })

    if (!existingAttendance) {
      return NextResponse.json(
        { error: 'No check-in record found for today' },
        { status: 400 }
      )
    }

    if (existingAttendance.checkOut) {
      return NextResponse.json(
        { error: 'Already checked out today' },
        { status: 400 }
      )
    }

    // Calculate if half day (less than 4 hours)
    const checkIn = new Date(existingAttendance.checkIn!)
    const hoursWorked = (now.getTime() - checkIn.getTime()) / (1000 * 60 * 60)
    
    let status = existingAttendance.status
    if (hoursWorked < 4) {
      status = 'HALF_DAY'
    }

    const attendance = await prisma.attendance.update({
      where: { id: existingAttendance.id },
      data: {
        checkOut: now,
        status
      },
      include: {
        employee: {
          select: {
            firstName: true,
            lastName: true
          }
        }
      }
    })

    return NextResponse.json(attendance)
  } catch (error) {
    console.error('Error checking out:', error)
    return NextResponse.json(
      { error: 'Failed to check out' },
      { status: 500 }
    )
  }
}
