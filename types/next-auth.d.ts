import NextAuth from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      image?: string | null
      role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE'
      employeeId?: string
    }
  }

  interface User {
    role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE'
    employeeId?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE'
    employeeId?: string
  }
}
