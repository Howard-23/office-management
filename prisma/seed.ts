import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.create({
    data: {
      email: 'admin@company.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN'
    }
  })

  // Create departments
  const engineering = await prisma.department.create({
    data: {
      name: 'Engineering',
      description: 'Software development and IT infrastructure',
      budget: 500000
    }
  })

  const hr = await prisma.department.create({
    data: {
      name: 'Human Resources',
      description: 'Employee management and recruitment',
      budget: 150000
    }
  })

  const sales = await prisma.department.create({
    data: {
      name: 'Sales',
      description: 'Sales and customer relations',
      budget: 300000
    }
  })

  const marketing = await prisma.department.create({
    data: {
      name: 'Marketing',
      description: 'Marketing and brand management',
      budget: 200000
    }
  })

  // Create employees with user accounts
  const employees = [
    {
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@company.com',
      phone: '+1-555-0101',
      position: 'Senior Developer',
      salary: 95000,
      departmentId: engineering.id
    },
    {
      firstName: 'Sarah',
      lastName: 'Johnson',
      email: 'sarah.johnson@company.com',
      phone: '+1-555-0102',
      position: 'HR Manager',
      salary: 75000,
      departmentId: hr.id
    },
    {
      firstName: 'Michael',
      lastName: 'Chen',
      email: 'michael.chen@company.com',
      phone: '+1-555-0103',
      position: 'Sales Lead',
      salary: 80000,
      departmentId: sales.id
    },
    {
      firstName: 'Emily',
      lastName: 'Davis',
      email: 'emily.davis@company.com',
      phone: '+1-555-0104',
      position: 'Marketing Director',
      salary: 85000,
      departmentId: marketing.id
    },
    {
      firstName: 'David',
      lastName: 'Wilson',
      email: 'david.wilson@company.com',
      phone: '+1-555-0105',
      position: 'Junior Developer',
      salary: 60000,
      departmentId: engineering.id
    }
  ]

  for (const emp of employees) {
    const password = await bcrypt.hash('password123', 10)
    const user = await prisma.user.create({
      data: {
        email: emp.email,
        name: `${emp.firstName} ${emp.lastName}`,
        password,
        role: 'EMPLOYEE'
      }
    })

    await prisma.employee.create({
      data: {
        firstName: emp.firstName,
        lastName: emp.lastName,
        email: emp.email,
        phone: emp.phone,
        position: emp.position,
        salary: emp.salary,
        departmentId: emp.departmentId,
        userId: user.id
      }
    })
  }

  // Create some initial tasks
  const john = await prisma.employee.findFirst({ where: { email: 'john.smith@company.com' } })
  const sarah = await prisma.employee.findFirst({ where: { email: 'sarah.johnson@company.com' } })
  const michael = await prisma.employee.findFirst({ where: { email: 'michael.chen@company.com' } })

  if (john && sarah && michael) {
    await prisma.task.createMany({
      data: [
        {
          title: 'Complete Q1 Report',
          description: 'Prepare and submit the quarterly financial report',
          assigneeId: sarah.id,
          status: 'IN_PROGRESS',
          priority: 'HIGH',
          dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
        },
        {
          title: 'Update Website Design',
          description: 'Redesign the company website homepage',
          assigneeId: john.id,
          status: 'TODO',
          priority: 'MEDIUM',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        },
        {
          title: 'Client Presentation',
          description: 'Prepare slides for upcoming client meeting',
          assigneeId: michael.id,
          status: 'REVIEW',
          priority: 'URGENT',
          dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)
        }
      ]
    })

    // Create a leave request
    const david = await prisma.employee.findFirst({ where: { email: 'david.wilson@company.com' } })
    if (david) {
      await prisma.leave.create({
        data: {
          employeeId: david.id,
          type: 'VACATION',
          startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
          reason: 'Family vacation to Hawaii',
          status: 'PENDING'
        }
      })
    }

    // Create a meeting
    await prisma.meeting.create({
      data: {
        title: 'Weekly Team Standup',
        description: 'Regular team sync meeting',
        startTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
        endTime: new Date(Date.now() + 24 * 60 * 60 * 1000 + 60 * 60 * 1000),
        room: 'Conference Room A',
        organizerId: sarah.id,
        attendees: {
          connect: [{ id: john.id }, { id: michael.id }]
        }
      }
    })
  }

  console.log('Database seeded successfully!')
  console.log('Admin login: admin@company.com / admin123')
  console.log('Employee login: john.smith@company.com / password123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
