// Firestore 에뮬레이터 REST 로 사전 등록 문서를 비우고 읽는다.
// 사전 등록 TC(031·032·033·039)가 시험 본문 안에서 부른다. 모듈을 불러오는 것만으로는 네트워크 호출이 없다.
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

/** 에뮬레이터의 모든 문서를 지운다. */
export async function clearPreregistrations(): Promise<void> {
  const response = await fetch(
    `${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`,
    { method: 'DELETE', headers: HEADERS },
  )
  if (!response.ok) {
    throw new Error(`에뮬레이터 비우기가 실패했습니다: ${response.status}`)
  }
}

/** `preregistrations` 컬렉션의 문서를 읽는다. 문서가 없으면 빈 배열이다. */
export async function readPreregistrations(): Promise<PreregistrationDoc[]> {
  const response = await fetch(
    `${HOST}/v1/projects/${PROJECT}/databases/(default)/documents/preregistrations`,
    { headers: HEADERS },
  )
  if (!response.ok) {
    throw new Error(`에뮬레이터 읽기가 실패했습니다: ${response.status}`)
  }
  const body = (await response.json()) as FirestoreListResponse
  return (body.documents ?? []).map((doc) => ({
    email: doc.fields?.email?.stringValue,
    consent: doc.fields?.consent?.booleanValue,
    source: doc.fields?.source?.stringValue,
  }))
}
