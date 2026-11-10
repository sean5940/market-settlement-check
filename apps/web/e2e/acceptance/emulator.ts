// Firestore 에뮬레이터 REST 로 사전 등록 문서를 비우고 읽는다.
// 사전 등록 TC(031·032·033·039)가 시험 본문 안에서 부른다. 모듈을 불러오는 것만으로는 네트워크 호출이 없다.
import { expect } from '@playwright/test'

const HOST = 'http://127.0.0.1:8080'
const PROJECT = 'demo-market-settlement-check'
const HEADERS = { Authorization: 'Bearer owner' }

export interface PreregistrationDoc {
  email: string | undefined
  consent: boolean | undefined
  source: string | undefined
}

interface FirestoreField {
  stringValue?: string
  booleanValue?: boolean
}

interface FirestoreListResponse {
  documents?: Array<{ fields?: Record<string, FirestoreField> }>
}

// 에뮬레이터에 닿지 못했거나 응답이 실패면 단언 실패로 끝낸다.
// 연결 거부를 예외로 던지면 red-first 검증이 단언 실패가 아니라 실행 오류로 센다.
async function emulatorFetch(url: string, init: RequestInit, action: string): Promise<Response> {
  let response: Response | undefined
  let reason = ''
  try {
    response = await fetch(url, init)
  } catch (error) {
    reason = error instanceof Error ? error.message : String(error)
  }
  const detail = reason === '' ? `응답 ${response?.status}` : reason
  expect(response?.ok, `에뮬레이터 ${action}에 실패했습니다(${HOST}, ${detail})`).toBe(true)
  return response as Response
}

/** 에뮬레이터의 모든 문서를 지운다. */
export async function clearPreregistrations(): Promise<void> {
  await emulatorFetch(
    `${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`,
    { method: 'DELETE', headers: HEADERS },
    '비우기',
  )
}

/** `preregistrations` 컬렉션의 문서를 읽는다. 문서가 없으면 빈 배열이다. */
export async function readPreregistrations(): Promise<PreregistrationDoc[]> {
  const response = await emulatorFetch(
    `${HOST}/v1/projects/${PROJECT}/databases/(default)/documents/preregistrations`,
    { headers: HEADERS },
    '읽기',
  )
  const body = (await response.json()) as FirestoreListResponse
  return (body.documents ?? []).map((doc) => ({
    email: doc.fields?.email?.stringValue,
    consent: doc.fields?.consent?.booleanValue,
    source: doc.fields?.source?.stringValue,
  }))
}
