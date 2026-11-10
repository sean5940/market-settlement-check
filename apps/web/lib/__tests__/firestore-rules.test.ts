// @vitest-environment node
// 루트 firestore.rules 의 사전 등록 규칙과 클라이언트가 보내는 문서가 어긋나지 않는지 본다.
// 에뮬레이터 없이 규칙 파일을 글자로 읽고, 저장 함수가 SDK 대역에 넘긴 문서와 견준다.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { validatePreregistration } from '../preregister'

const rules = readFileSync(fileURLToPath(new URL('../../../../firestore.rules', import.meta.url)), 'utf8')

const quotedNames = (list: string) => [...list.matchAll(/'([^']+)'/g)].map((match) => match[1])

// 저장 함수가 SDK 대역에 넘긴 문서를 꺼낸다. 에뮬레이터 주소를 주어 init.json 요청이 없게 한다.
async function sentDocument(): Promise<Record<string, unknown>> {
  const addDoc = vi.fn(async (_ref: object, _data: Record<string, unknown>): Promise<object> => ({}))
  vi.doMock('firebase/app', () => ({
    getApps: () => [],
    initializeApp: (_options: object, name: string) => ({ name }),
  }))
  vi.doMock('firebase/firestore/lite', () => ({
    getFirestore: () => ({}),
    connectFirestoreEmulator: () => undefined,
    collection: (_db: object, path: string) => ({ path }),
    addDoc,
    serverTimestamp: () => 'server-time',
  }))
  vi.stubEnv('PREREGISTER_EMULATOR_HOST', '127.0.0.1:8080')
  vi.resetModules()
  const { submitPreregistration } = await import('../preregister')
  await submitPreregistration('seller@example.com')
  return addDoc.mock.calls[0][1]
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.doUnmock('firebase/app')
  vi.doUnmock('firebase/firestore/lite')
})

describe('firestore.rules 의 preregistrations 규칙', () => {
  it('허용하는 필드 목록이 클라이언트가 저장할 때 보내는 필드와 같다', async () => {
    const onlyList = rules.match(/keys\(\)\.hasOnly\(\[([^\]]*)\]\)/)?.[1] ?? ''
    const allList = rules.match(/keys\(\)\.hasAll\(\[([^\]]*)\]\)/)?.[1] ?? ''
    const sent = Object.keys(await sentDocument()).sort()

    expect(quotedNames(onlyList).sort()).toEqual(sent)
    expect(quotedNames(allList).sort()).toEqual(sent)
  })

  it('create 를 허용하는 규칙은 preregistrations 블록의 하나뿐이고 나머지 allow 는 모두 if false 이다', () => {
    const allows = [...rules.matchAll(/allow\s+([a-z, ]+):\s*if\s+([^;]+);/g)].map((match) => ({
      methods: match[1].split(',').map((method) => method.trim()),
      condition: match[2].trim(),
    }))
    const open = allows.filter((allow) => allow.condition !== 'false')
    const preregistrationsBlock = rules.match(/match \/preregistrations\/\{id\}\s*\{([^}]*)\}/)?.[1] ?? ''

    expect(allows.length).toBeGreaterThan(1)
    expect(open).toHaveLength(1)
    expect(open[0].methods).toEqual(['create'])
    expect(preregistrationsBlock).toContain(open[0].condition)
  })

  it('규칙이 요구하는 consent 와 source 값이 클라이언트가 보내는 값과 같다', async () => {
    const sent = await sentDocument()
    const consent = rules.match(/request\.resource\.data\.consent == (\w+)/)?.[1]
    const source = rules.match(/request\.resource\.data\.source == '([^']+)'/)?.[1]

    expect(consent).toBe(String(sent.consent))
    expect(source).toBe(sent.source)
  })

  it('규칙이 받는 이메일 길이 상한이 화면 검사가 통과시키는 상한과 같다', () => {
    const limit = Number(rules.match(/email\.size\(\) <= (\d+)/)?.[1])
    const emailOf = (length: number) => `${'a'.repeat(length - '@example.com'.length)}@example.com`

    expect(Number.isInteger(limit)).toBe(true)
    expect(validatePreregistration(emailOf(limit), true)).toEqual({})
    expect(validatePreregistration(emailOf(limit + 1), true)).toEqual({ email: 'format' })
  })
})
