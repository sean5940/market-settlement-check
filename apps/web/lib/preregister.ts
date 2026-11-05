export const EMAIL_PATTERN: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type FieldErrors = { email?: 'empty' | 'format'; consent?: 'missing' }

export function validatePreregistration(email: string, consent: boolean): FieldErrors {
  return {}
}

export const PREREGISTER_COLLECTION = 'preregistrations' as const
export const PREREGISTER_TIMEOUT_MS = 10000 as const

export type SubmitOutcome = { ok: true } | { ok: false; error: 'network' | 'store' }

export function submitPreregistration(email: string): Promise<SubmitOutcome> {
  return Promise.resolve({ ok: true })
}
