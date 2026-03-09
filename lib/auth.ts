import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'
import { signInWithFirebaseEmailPassword } from './firebase-auth'

type DbUserWithEmployee = {
  id: string
  email: string
  name: string | null
  role: string
  employee: { id: string } | null
}

function getUserRole(role: string): 'ADMIN' | 'MANAGER' | 'EMPLOYEE' {
  if (role === 'ADMIN' || role === 'MANAGER') {
    return role
  }

  return 'EMPLOYEE'
}

function mapUserToSessionUser(user: DbUserWithEmployee) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: getUserRole(user.role),
    employeeId: user.employee?.id,
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null
        }

        const firebaseUser = await signInWithFirebaseEmailPassword(
          credentials.email,
          credentials.password
        )

        if (firebaseUser) {
          const existingUser = await prisma.user.findUnique({
            where: { email: firebaseUser.email },
            include: {
              employee: true,
              accounts: {
                where: { provider: 'firebase' },
                select: { providerAccountId: true },
              },
            },
          })

          if (!existingUser) {
            const user = await prisma.user.create({
              data: {
                email: firebaseUser.email,
                name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                role: 'EMPLOYEE',
                accounts: {
                  create: {
                    type: 'credentials',
                    provider: 'firebase',
                    providerAccountId: firebaseUser.uid,
                  },
                },
              },
              include: { employee: true },
            })

            return mapUserToSessionUser(user)
          }

          const hasMatchingFirebaseAccount = existingUser.accounts.some(
            (account) => account.providerAccountId === firebaseUser.uid
          )

          if (hasMatchingFirebaseAccount) {
            if (
              firebaseUser.displayName &&
              existingUser.name !== firebaseUser.displayName
            ) {
              const updatedUser = await prisma.user.update({
                where: { id: existingUser.id },
                data: { name: firebaseUser.displayName },
                include: { employee: true },
              })

              return mapUserToSessionUser(updatedUser)
            }

            return mapUserToSessionUser(existingUser)
          }
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { employee: true }
        })

        if (!user || !user.password) {
          return null
        }

        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.password
        )

        if (!isPasswordValid) {
          return null
        }

        return mapUserToSessionUser(user)
      }
    })
  ],
  session: {
    strategy: 'jwt'
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.employeeId = user.employeeId
      }
      return token
    },
    async session({ session, token }) {
      if (token) {
        session.user.role = token.role
        session.user.employeeId = token.employeeId
      }
      return session
    }
  },
  pages: {
    signIn: '/login'
  }
}
