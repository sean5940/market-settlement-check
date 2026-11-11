// @vitest-environment node
// 사전 등록 검사와 저장. Firebase SDK(두 모듈을 한 경계로 센다)와 fetch 를 대역으로 바꾼다.
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest'
import { validatePreregistration } from '../preregister'

const EMULATOR_ID = 'demo-market-settlement-check'
const INIT_JSON_CONFIG = { marker: 'init-json-본문' }

function installSdk() {
  const sdk = {
    getApps: vi.fn((): { name: string }[] => []),
    initializeApp: vi.fn((_options: object, name: string) => ({ name })),
    getFirestore: vi.fn((_app: object) => ({ kind: 'db' })),
    connectFirestoreEmulator: vi.fn((_db: object, _host: string, _port: number) => undefined),
    collection: vi.fn((_db: object, path: string) => ({ path })),
    addDoc: vi.fn(async (_ref: object, _data: object): Promise<object> => ({})),
    serverTimestamp: vi.fn(() => 'server-time'),
  }
  vi.doMock('firebase/app', () => ({ getApps: sdk.getApps, initializeApp: sdk.initializeApp }))
  vi.doMock('firebase/firestore/lite', () => ({
    getFirestore: sdk.getFirestore,
    connectFirestoreEmulator: sdk.connectFirestoreEmulator,
    collection: sdk.collection,
    addDoc: sdk.addDoc,
    serverTimestamp: sdk.serverTimestamp,
  }))
  return sdk
}

async function loadSubmit() {
  vi.resetModules()
  return (await import('../preregister')).submitPreregistration
}

let sdk: ReturnType<typeof installSdk>
let fetchMock: Mock<(url: string) => Promise<Response>>

beforeEach(() => {
  sdk = installSdk()
  fetchMock = vi.fn(async (_url: string) => new Response(JSON.stringify(INIT_JSON_CONFIG)))
  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('navigator', { onLine: true })
  vi.stubEnv('PREREGISTER_EMULATOR_HOST', '')
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.doUnmock('firebase/app')
  vi.doUnmock('firebase/firestore/lite')
})

describe('validatePreregistration', () => {
  it('이메일이 공백뿐이면 빈칸 오류를 돌려준다', () => {
    expect(validatePreregistration('   ', true)).toEqual({ email: 'empty' })
  })

  it('이메일이 비고 동의도 없으면 두 오류를 함께 돌려준다', () => {
    expect(validatePreregistration('', false)).toEqual({ email: 'empty', consent: 'missing' })
  })

  it('이메일 앞뒤에 공백이 있어도 꼴이 맞으면 오류가 없다', () => {
    expect(validatePreregistration('  seller@example.com  ', true)).toEqual({})
  })

  it('이메일이 254자면 오류가 없다', () => {
    const email = `${'a'.repeat(254 - '@example.com'.length)}@example.com`
    expect(email).toHaveLength(254)
    expect(validatePreregistration(email, true)).toEqual({})
  })

  it('이메일이 255자면 꼴 오류를 돌려준다', () => {
    const email = `${'a'.repeat(255 - '@example.com'.length)}@example.com`
    expect(email).toHaveLength(255)
    expect(validatePreregistration(email, true)).toEqual({ email: 'format' })
  })
})

describe('submitPreregistration', () => {
  it('오프라인이면 SDK 와 fetch 를 부르지 않고 연결 실패를 돌려준다', async () => {
    vi.stubGlobal('navigator', { onLine: false })
    const submit = await loadSubmit()

    await expect(submit('seller@example.com')).resolves.toEqual({ ok: false, error: 'network' })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(sdk.addDoc).not.toHaveBeenCalled()
    expect(sdk.initializeApp).not.toHaveBeenCalled()
  })

  it('저장하면 소문자·공백 제거한 이메일과 고정 필드 넷으로 preregistrations 에 문서를 한 번 만든다', async () => {
    const submit = await loadSubmit()

    await expect(submit('  Seller@Example.COM ')).resolves.toEqual({ ok: true })
    expect(sdk.addDoc).toHaveBeenCalledTimes(1)
    const [ref, data] = sdk.addDoc.mock.calls[0]
    expect(ref).toEqual({ path: 'preregistrations' })
    expect(Object.keys(data).sort()).toEqual(['consent', 'createdAt', 'email', 'source'])
    expect(data).toEqual({ email: 'seller@example.com', consent: true, createdAt: 'server-time', source: 'pricing' })
  })

  it('에뮬레이터 주소가 있으면 init.json 을 받지 않고 그 주소로 연결한다', async () => {
    vi.stubEnv('PREREGISTER_EMULATOR_HOST', '127.0.0.1:8080')
    const submit = await loadSubmit()

    await expect(submit('seller@example.com')).resolves.toEqual({ ok: true })
    expect(fetchMock).not.toHaveBeenCalled()
    expect(sdk.initializeApp).toHaveBeenCalledWith({ projectId: EMULATOR_ID }, 'preregister')
    expect(sdk.connectFirestoreEmulator).toHaveBeenCalledWith({ kind: 'db' }, '127.0.0.1', 8080)
  })

  it('에뮬레이터 주소가 없으면 init.json 본문을 그대로 넘겨 앱을 만들고 에뮬레이터에는 연결하지 않는다', async () => {
    const submit = await loadSubmit()

    await expect(submit('seller@example.com')).resolves.toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledWith('/__/firebase/init.json')
    expect(sdk.initializeApp).toHaveBeenCalledWith(INIT_JSON_CONFIG, 'preregister')
    expect(sdk.connectFirestoreEmulator).not.toHaveBeenCalled()
  })

  it('저장에 두 번 성공해도 에뮬레이터 연결은 한 번만 한다', async () => {
    vi.stubEnv('PREREGISTER_EMULATOR_HOST', '127.0.0.1:8080')
    const submit = await loadSubmit()

    await submit('first@example.com')
    await submit('second@example.com')

    expect(sdk.addDoc).toHaveBeenCalledTimes(2)
    expect(sdk.connectFirestoreEmulator).toHaveBeenCalledTimes(1)
  })

  it('init.json 을 못 받아 실패한 뒤 다시 저장하면 init.json 을 다시 받아 저장한다', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const submit = await loadSubmit()

    await expect(submit('seller@example.com')).resolves.toEqual({ ok: false, error: 'network' })
    await expect(submit('seller@example.com')).resolves.toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  describe('실패 분류', () => {
    it.each([
      ['Firestore unavailable', 'unavailable'],
      ['Firestore deadline-exceeded', 'deadline-exceeded'],
    ])('저장 요청이 %s 로 실패하면 연결 실패를 돌려준다', async (_name, code) => {
      sdk.addDoc.mockRejectedValueOnce(Object.assign(new Error('저장 실패'), { code }))
      const submit = await loadSubmit()

      await expect(submit('seller@example.com')).resolves.toEqual({ ok: false, error: 'network' })
    })

    it('init.json 요청이 거절되면 연결 실패를 돌려준다', async () => {
      fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
      const submit = await loadSubmit()

      await expect(submit('seller@example.com')).resolves.toEqual({ ok: false, error: 'network' })
    })

    it('저장 요청이 permission-denied 로 실패하면 저장 실패를 돌려준다', async () => {
      sdk.addDoc.mockRejectedValueOnce(Object.assign(new Error('거부'), { code: 'permission-denied' }))
      const submit = await loadSubmit()

      await expect(submit('seller@example.com')).resolves.toEqual({ ok: false, error: 'store' })
    })

    it('init.json 이 404 로 응답하면 저장 실패를 돌려준다', async () => {
      fetchMock.mockResolvedValueOnce(new Response('', { status: 404 }))
      const submit = await loadSubmit()

      await expect(submit('seller@example.com')).resolves.toEqual({ ok: false, error: 'store' })
    })
  })

  describe('응답 대기 시간', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
      sdk.addDoc.mockReturnValue(new Promise<object>(() => {}))
    })

    it('저장 응답이 없어도 9999ms 까지는 결과를 내지 않고 기다린다', async () => {
      const submit = await loadSubmit()
      let settled = false
      void submit('seller@example.com').then(() => {
        settled = true
      })

      await vi.advanceTimersByTimeAsync(9999)

      expect(settled).toBe(false)
    })

    it('저장 응답이 없으면 10000ms 에 연결 실패를 돌려준다', async () => {
      const submit = await loadSubmit()
      const outcome = submit('seller@example.com')

      await vi.advanceTimersByTimeAsync(10000)

      await expect(outcome).resolves.toEqual({ ok: false, error: 'network' })
    })
  })
})
