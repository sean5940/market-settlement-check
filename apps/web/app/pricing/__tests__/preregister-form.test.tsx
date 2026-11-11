// 사전 등록 양식(UX-03). 라우터와 저장 함수만 대역으로 바꾸고 가격 안내 화면 전체를 그린다.
import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import PricingPage from '@/app/pricing/page'
import type { SubmitOutcome } from '@/lib/preregister'

const router = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }))
const submit = vi.hoisted(() => vi.fn<(email: string) => Promise<SubmitOutcome>>())

vi.mock('next/navigation', () => ({ useRouter: () => router }))
vi.mock('@/lib/preregister', async () => {
  const actual = await vi.importActual<typeof import('@/lib/preregister')>('@/lib/preregister')
  return { ...actual, submitPreregistration: submit }
})

const EMAIL_FORMAT_TEXT = '이메일 주소 꼴이 아닙니다. name@example.com 처럼 @ 와 도메인을 넣어 주세요.'
const CONSENT_TEXT = '수집 동의에 체크해야 사전 등록할 수 있습니다.'
const SAVE_ERROR_TEXT = '저장하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요. 넣은 이메일은 그대로 있습니다.'
const DONE_TEXT = '사전 등록을 마쳤습니다. 유료 기능이 출시되면 등록한 이메일로 알려 드립니다.'

function find(name: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(`[data-ux-key="ux.market_settlement_check.03.${name}"]`)
}

function keyed(name: string): HTMLElement {
  const found = find(name)
  expect(found, `${name} 요소`).not.toBeNull()
  return found as HTMLElement
}

function fill(email: string, consent: boolean): void {
  fireEvent.change(keyed('email_input'), { target: { value: email } })
  const check = keyed('consent_check') as HTMLInputElement
  if (check.checked !== consent) fireEvent.click(check)
}

// 저장 응답 Promise 가 풀리고 화면이 다시 그려질 때까지 마이크로태스크를 비운다.
async function press(name: string): Promise<void> {
  await act(async () => {
    fireEvent.click(keyed(name))
    for (let i = 0; i < 10; i += 1) await Promise.resolve()
  })
}

describe('사전 등록 양식', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    submit.mockResolvedValue({ ok: true })
  })

  it('처음 열면 이메일 입력란과 동의 체크 두 입력만 있고 명세 문구가 보인다', () => {
    render(<PricingPage />)

    const inputs = document.querySelectorAll('input')
    expect(inputs).toHaveLength(2)
    const email = keyed('email_input')
    expect(email).toHaveAttribute('type', 'email')
    expect(email).toHaveAttribute('autocomplete', 'email')
    expect(email).toHaveAttribute('placeholder', 'name@example.com')
    expect(screen.getByLabelText('이메일')).toBe(email)
    expect(keyed('consent_check')).toHaveAttribute('type', 'checkbox')
    expect(
      screen.getByLabelText('출시 소식을 받기 위해 이메일을 모으는 데 동의합니다. 출시 알림 말고는 쓰지 않습니다.'),
    ).toBe(keyed('consent_check'))
    expect(document.querySelectorAll('[autocomplete^="cc-"]')).toHaveLength(0)
    expect(keyed('preregister_submit')).toHaveTextContent(/^사전 등록$/)
  })

  it('이메일 꼴이 틀린 채 「사전 등록」을 누르면 저장하지 않고 입력란 아래 꼴 오류를 보이며 입력란에 포커스한다', async () => {
    render(<PricingPage />)
    fill('abc', true)

    await press('preregister_submit')

    expect(submit).not.toHaveBeenCalled()
    const email = keyed('email_input')
    const error = keyed('email_error')
    expect(error).toHaveTextContent(new RegExp(`^${EMAIL_FORMAT_TEXT.replace(/[.@]/g, '\\$&')}$`))
    expect(email).toHaveAttribute('aria-invalid', 'true')
    expect(email).toHaveAttribute('aria-describedby', error.id)
    expect(document.activeElement).toBe(email)
  })

  it('이메일을 비우고 동의도 없이 누르면 두 오류를 함께 보이고 이메일 입력란에 포커스한다', async () => {
    render(<PricingPage />)

    await press('preregister_submit')

    expect(submit).not.toHaveBeenCalled()
    expect(keyed('email_error')).toHaveTextContent(/^이메일을 넣어 주세요\.$/)
    expect(keyed('consent_error')).toHaveTextContent(CONSENT_TEXT)
    expect(document.activeElement).toBe(keyed('email_input'))
  })

  it('동의에 체크하지 않고 누르면 저장하지 않고 체크 아래 동의 오류를 보이며 체크에 포커스한다', async () => {
    render(<PricingPage />)
    fill('seller@example.com', false)

    await press('preregister_submit')

    expect(submit).not.toHaveBeenCalled()
    expect(find('email_error')).toBeNull()
    const check = keyed('consent_check')
    const error = keyed('consent_error')
    expect(error).toHaveTextContent(new RegExp(`^${CONSENT_TEXT.replace(/\./g, '\\.')}$`))
    expect(check).toHaveAttribute('aria-invalid', 'true')
    expect(check).toHaveAttribute('aria-describedby', error.id)
    expect(document.activeElement).toBe(check)
  })

  it('올바른 이메일과 동의로 누르면 그 이메일로 한 번 저장하고 양식 대신 완료 문구와 등록 이메일을 보이며 완료 문구에 포커스한다', async () => {
    render(<PricingPage />)
    fill('seller@example.com', true)

    await press('preregister_submit')

    expect(submit).toHaveBeenCalledTimes(1)
    expect(submit).toHaveBeenCalledWith('seller@example.com')
    const done = keyed('done_message')
    expect(done).toHaveAttribute('role', 'status')
    expect(done).toHaveTextContent(new RegExp(`^${DONE_TEXT.replace(/\./g, '\\.')}$`))
    expect(document.activeElement).toBe(done)
    screen.getByText('seller@example.com')
    expect(document.querySelectorAll('input')).toHaveLength(0)
    keyed('price')
    keyed('back_to_result')
  })

  it('저장이 실패하면 사전 등록 버튼 대신 실패 상자와 「다시 시도」를 보이고 포커스를 「다시 시도」로 옮기며 넣은 값은 남는다', async () => {
    submit.mockResolvedValueOnce({ ok: false, error: 'network' })
    render(<PricingPage />)
    fill('seller@example.com', true)

    await press('preregister_submit')

    const saveError = keyed('save_error')
    expect(saveError).toHaveAttribute('role', 'alert')
    expect(saveError).toHaveTextContent(SAVE_ERROR_TEXT)
    expect(keyed('retry')).toHaveTextContent(/^다시 시도$/)
    expect(document.activeElement).toBe(keyed('retry'))
    expect(find('preregister_submit')).toBeNull()
    expect(keyed('email_input')).toHaveValue('seller@example.com')
    expect(keyed('consent_check')).toBeChecked()
  })

  it('저장 실패 뒤 「다시 시도」를 누르면 같은 이메일로 다시 저장하고 완료 문구를 보인다', async () => {
    submit.mockResolvedValueOnce({ ok: false, error: 'store' })
    render(<PricingPage />)
    fill('seller@example.com', true)
    await press('preregister_submit')

    await press('retry')

    expect(submit).toHaveBeenCalledTimes(2)
    expect(submit).toHaveBeenLastCalledWith('seller@example.com')
    keyed('done_message')
    expect(find('save_error')).toBeNull()
  })

  it('저장 실패 뒤 이메일을 틀리게 고치고 「다시 시도」를 누르면 저장하지 않고 꼴 오류를 보인다', async () => {
    submit.mockResolvedValueOnce({ ok: false, error: 'network' })
    render(<PricingPage />)
    fill('seller@example.com', true)
    await press('preregister_submit')
    fill('abc', true)

    await press('retry')

    expect(submit).toHaveBeenCalledTimes(1)
    keyed('email_error')
    expect(document.activeElement).toBe(keyed('email_input'))
  })

  it('저장 응답을 기다리는 동안 「사전 등록」을 한 번 더 누르면 저장은 한 번만 나간다', async () => {
    let finish: (outcome: SubmitOutcome) => void = () => {}
    submit.mockReturnValueOnce(new Promise<SubmitOutcome>((resolve) => (finish = resolve)))
    render(<PricingPage />)
    fill('seller@example.com', true)

    await press('preregister_submit')
    await press('preregister_submit')
    await act(async () => finish({ ok: true }))

    expect(submit).toHaveBeenCalledTimes(1)
    keyed('done_message')
  })
})
