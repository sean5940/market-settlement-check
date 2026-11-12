import type { FirebaseOptions } from 'firebase/app'
import type { Firestore } from 'firebase/firestore/lite'

export const EMAIL_PATTERN: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type FieldErrors = { email?: 'empty' | 'format'; consent?: 'missing' }

// 보안 규칙이 이메일을 254자까지만 받는다. 화면에서 먼저 막아 서버 오류 문구로 새지 않게 한다.
const MAX_EMAIL_LENGTH = 254

export function validatePreregistration(email: string, consent: boolean): FieldErrors {
  const errors: FieldErrors = {}
  const trimmed = email.trim()
  if (trimmed === '') {
    errors.email = 'empty'
  } else if (trimmed.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(trimmed)) {
    errors.email = 'format'
  }
  if (!consent) errors.consent = 'missing'
  return errors
}

export const PREREGISTER_COLLECTION = 'preregistrations' as const
export const PREREGISTER_TIMEOUT_MS = 10000 as const

export type SubmitOutcome = { ok: true } | { ok: false; error: 'network' | 'store' }

const EMULATOR_PROJECT_ID = 'demo-market-settlement-check'
const APP_NAME = 'preregister'
const INIT_JSON_PATH = '/__/firebase/init.json'

// 연결 문제(오프라인·시간 초과·fetch 거절)를 Firestore 오류와 가르는 표지다.
class NetworkError extends Error {}

// 에뮬레이터 연결은 인스턴스당 한 번만 되므로 준비한 Firestore 를 Promise 로 들고 있는다.
let firestorePromise: Promise<Firestore> | null = null

async function readFirebaseOptions(): Promise<FirebaseOptions> {
  let response: Response
  try {
    response = await fetch(INIT_JSON_PATH)
  } catch {
    throw new NetworkError('init.json 을 받지 못했다')
  }
  if (!response.ok) throw new Error(`init.json 응답 ${response.status}`)
  return (await response.json()) as FirebaseOptions
}

async function connectFirestore(): Promise<Firestore> {
  const [{ getApps, initializeApp }, { connectFirestoreEmulator, getFirestore }] = await Promise.all([
    import('firebase/app'),
    import('firebase/firestore/lite'),
  ])
  const emulatorHost = process.env.PREREGISTER_EMULATOR_HOST
  const app =
    getApps().find((candidate) => candidate.name === APP_NAME) ??
    initializeApp(emulatorHost ? { projectId: EMULATOR_PROJECT_ID } : await readFirebaseOptions(), APP_NAME)
  const db = getFirestore(app)
  if (emulatorHost) {
    const separator = emulatorHost.lastIndexOf(':')
    connectFirestoreEmulator(db, emulatorHost.slice(0, separator), Number(emulatorHost.slice(separator + 1)))
  }
  return db
}

function openFirestore(): Promise<Firestore> {
  if (firestorePromise === null) {
    const opening = connectFirestore()
    firestorePromise = opening
    opening.catch(() => {
      if (firestorePromise === opening) firestorePromise = null
    })
  }
  return firestorePromise
}

async function save(email: string): Promise<void> {
  const db = await openFirestore()
  const { addDoc, collection, serverTimestamp } = await import('firebase/firestore/lite')
  await addDoc(collection(db, PREREGISTER_COLLECTION), {
    email: email.trim().toLowerCase(),
    consent: true,
    createdAt: serverTimestamp(),
    source: 'pricing',
  })
}

async function withTimeout<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new NetworkError('저장 응답이 시간 안에 오지 않았다')), PREREGISTER_TIMEOUT_MS)
  })
  try {
    return await Promise.race([work, timeout])
  } finally {
    clearTimeout(timer)
  }
}

const NETWORK_CODE = /(^|\/)(unavailable|deadline-exceeded)$/

function classify(error: unknown): 'network' | 'store' {
  if (error instanceof NetworkError) return 'network'
  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : ''
  return NETWORK_CODE.test(code) ? 'network' : 'store'
}

export async function submitPreregistration(email: string): Promise<SubmitOutcome> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, error: 'network' }
  try {
    await withTimeout(save(email))
    return { ok: true }
  } catch (error) {
    return { ok: false, error: classify(error) }
  }
}
