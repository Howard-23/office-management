import NextAuth from 'next-auth'
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import {
  isFirebaseAuthConfigured,
  signUpWithFirebaseEmailPassword,
} from '@/lib/firebase-auth'

const handler = NextAuth(authOptions)

const MIN_PASSWORD_LENGTH = 6

const FIREBASE_SIGNUP_ERRORS: Record<string, string> = {
  EMAIL_EXISTS: 'An account with this email already exists.',
  WEAK_PASSWORD: 'Password should be at least 6 characters.',
  OPERATION_NOT_ALLOWED:
    'Email/password sign-in is not enabled in your Firebase project.',
  TOO_MANY_ATTEMPTS_TRY_LATER:
    'Too many signup attempts. Please try again later.',
  FIREBASE_NOT_CONFIGURED:
    'Firebase is not configured. Add FIREBASE_WEB_API_KEY to your environment.',
}

function getFirebaseErrorStatus(errorCode: string) {
  if (errorCode === 'EMAIL_EXISTS') {
    return 409
  }

  if (errorCode === 'FIREBASE_NOT_CONFIGURED') {
    return 500
  }

  return 400
}

function getNameFromEmail(email: string) {
  return email.split('@')[0]
}

async function handleSignup(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string
      email?: string
      password?: string
    }

    const name = body.name?.trim()
    const email = body.email?.trim().toLowerCase()
    const password = body.password

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      )
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        { error: FIREBASE_SIGNUP_ERRORS.WEAK_PASSWORD },
        { status: 400 }
      )
    }

    if (!isFirebaseAuthConfigured()) {
      return NextResponse.json(
        { error: FIREBASE_SIGNUP_ERRORS.FIREBASE_NOT_CONFIGURED },
        { status: 500 }
      )
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: FIREBASE_SIGNUP_ERRORS.EMAIL_EXISTS },
        { status: 409 }
      )
    }

    const firebaseResult = await signUpWithFirebaseEmailPassword(
      email,
      password,
      name
    )

    if (!firebaseResult.ok) {
      const errorCode = firebaseResult.error
      return NextResponse.json(
        { error: FIREBASE_SIGNUP_ERRORS[errorCode] || 'Failed to sign up.' },
        { status: getFirebaseErrorStatus(errorCode) }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await prisma.user.create({
      data: {
        email,
        name: name || firebaseResult.user.displayName || getNameFromEmail(email),
        password: hashedPassword,
        role: 'EMPLOYEE',
        accounts: {
          create: {
            type: 'credentials',
            provider: 'firebase',
            providerAccountId: firebaseResult.user.uid,
          },
        },
      },
    })

    return NextResponse.json(
      { message: 'Account created successfully.' },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error signing up user:', error)
    return NextResponse.json(
      { error: 'Failed to create account. Please try again.' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest, context: unknown) {
  return handler(request, context as never)
}

export async function POST(request: NextRequest, context: unknown) {
  if (request.nextUrl.pathname === '/api/auth/signup') {
    return handleSignup(request)
  }

  return handler(request, context as never)
}
