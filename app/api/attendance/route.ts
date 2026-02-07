import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { startOfDay, endOfDay } from 'date-fns'

// GET /api/attendance
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date')
    const employeeId = searchParams.get('employeeId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    const where: any = {}

    if (date) {
      const selectedDate = new Date(date)
      where.date = {
        gte: startOfDay(selectedDate),
        lte: endOfDay(selectedDate)
      }
    }

    if (startDate && endDate) {
      where.date = {
        gte: startOfDay(new Date(startDate)),
        lte: endOfDay(new Date(endDate))
      }
    }

    if (employeeId) {
      where.employeeId = employeeId
    }

    const attendance = await prisma.attendance.findMany({
      where,
      include: {
        employee: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            department: {
              select: { name: true }
            }
          }
        }
      },
      orderBy: { date: 'desc' }
    })

    return NextResponse.json(attendance)
  } catch (error) {
    console.error('Error fetching attendance:', error)
    return NextResponse.json(
      { error: 'Failed to fetch attendance' },
      { status: 500 }
    )
  }
}

// POST /api/attendance
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    const date = new Date(data.date)

    // Check if attendance already exists for this employee on this date
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        employeeId_date: {
          employeeId: data.employeeId,
          date: startOfDay(date)
        }
      }
    })

    if (existingAttendance) {
      // Update existing attendance
      const attendance = await prisma.attendance.update({
        where: { id: existingAttendance.id },
        data: {
          checkIn: data.checkIn ? new Date(data.checkIn) : existingAttendance.checkIn,
          checkOut: data.checkOut ? new Date(data.checkOut) : existingAttendance.checkOut,
          status: data.status,
          notes: data.notes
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
    }

    // Create new attendance
    const attendance = await prisma.attendance.create({
      data: {
        employeeId: data.employeeId,
        date: startOfDay(date),
        checkIn: data.checkIn ? new Date(data.checkIn) : null,
        checkOut: data.checkOut ? new Date(data.checkOut) : null,
        status: data.status,
        notes: data.notes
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

    return NextResponse.json(attendance, { status: 201 })
  } catch (error) {
    console.error('Error creating attendance:', error)
    return NextResponse.json(
      { error: 'Failed to create attendance' },
      { status: 500 }
    )
  }
}
