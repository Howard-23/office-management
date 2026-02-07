import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// PUT /api/leaves/[id] - Approve/Reject leave
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions)
    if (!session || session.user.role === 'EMPLOYEE') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()

    const leave = await prisma.leave.update({
      where: { id },
      data: {
        status: data.status.toUpperCase(),
        approvedBy: session.user.name || session.user.email,
        approvedAt: new Date()
      },
      include: {
        employee: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    })

    // If approved, update employee status to ON_LEAVE
    if (data.status.toUpperCase() === 'APPROVED') {
      await prisma.employee.update({
        where: { id: leave.employeeId },
        data: { status: 'ON_LEAVE' }
      })
    }

    return NextResponse.json(leave)
  } catch (error) {
    console.error('Error updating leave:', error)
    return NextResponse.json(
      { error: 'Failed to update leave' },
      { status: 500 }
    )
  }
}

// DELETE /api/leaves/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const leave = await prisma.leave.findUnique({
      where: { id }
    })

    if (!leave) {
      return NextResponse.json({ error: 'Leave not found' }, { status: 404 })
    }

    // Only allow deleting own leaves or if admin/manager
    if (
      session.user.role === 'EMPLOYEE' &&
      leave.employeeId !== session.user.employeeId
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await prisma.leave.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Leave deleted successfully' })
  } catch (error) {
    console.error('Error deleting leave:', error)
    return NextResponse.json(
      { error: 'Failed to delete leave' },
      { status: 500 }
    )
  }
}
