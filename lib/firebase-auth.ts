type FirebaseAuthSuccessResponse = {
  localId: string
  email: string
  displayName?: string
}

export type FirebaseAuthUser = {
  uid: string
  email: string
  displayName?: string
}

type FirebaseAuthResult =
  | { ok: true; user: FirebaseAuthUser }
  | { ok: false; error: string }

const FIREBASE_AUTH_BASE_URL = 'https://identitytoolkit.googleapis.com/v1'
const AUTH_FAILURE_CODES = new Set([
  'INVALID_LOGIN_CREDENTIALS',
  'EMAIL_NOT_FOUND',
  'INVALID_PASSWORD',
  'USER_DISABLED',
])

export function isFirebaseAuthConfigured() {
  return Boolean(process.env.FIREBASE_WEB_API_KEY)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isFirebaseAuthSuccessResponse(
  value: unknown
): value is FirebaseAuthSuccessResponse {
  return (
    isRecord(value) &&
    typeof value.localId === 'string' &&
    typeof value.email === 'string'
  )
}

function getFirebaseErrorMessage(value: unknown) {
  if (!isRecord(value)) {
    return 'UNKNOWN_ERROR'
  }

  const errorValue = value.error
  if (!isRecord(errorValue) || typeof errorValue.message !== 'string') {
    return 'UNKNOWN_ERROR'
  }

  return errorValue.message
}

async function firebaseAuthRequest(
  endpoint: 'accounts:signInWithPassword' | 'accounts:signUp',
  payload: Record<string, unknown>
): Promise<FirebaseAuthResult> {
  const apiKey = process.env.FIREBASE_WEB_API_KEY

  if (!apiKey) {
    return { ok: false, error: 'FIREBASE_NOT_CONFIGURED' }
  }

  try {
    const response = await fetch(
      `${FIREBASE_AUTH_BASE_URL}/${endpoint}?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }
    )

    const data = (await response.json()) as unknown

    if (!response.ok) {
      return {
        ok: false,
        error: getFirebaseErrorMessage(data),
      }
    }

    if (!isFirebaseAuthSuccessResponse(data)) {
      return { ok: false, error: 'INVALID_RESPONSE' }
    }

    return {
      ok: true,
      user: {
        uid: data.localId,
        email: data.email,
        displayName: data.displayName,
      },
    }
  } catch {
    return { ok: false, error: 'NETWORK_ERROR' }
  }
}

export async function signInWithFirebaseEmailPassword(
  email: string,
  password: string
) {
  if (!isFirebaseAuthConfigured()) {
    return null
  }

  const result = await firebaseAuthRequest('accounts:signInWithPassword', {
    email,
    password,
    returnSecureToken: true,
  })

  if (!result.ok) {
    if (!AUTH_FAILURE_CODES.has(result.error)) {
      console.error('Firebase sign-in error:', result.error)
    }
    return null
  }

  return result.user
}

export async function signUpWithFirebaseEmailPassword(
  email: string,
  password: string,
  displayName?: string
): Promise<FirebaseAuthResult> {
  const payload: Record<string, unknown> = {
    email,
    password,
    returnSecureToken: true,
  }

  if (displayName) {
    payload.displayName = displayName
  }

  return firebaseAuthRequest('accounts:signUp', payload)
}
