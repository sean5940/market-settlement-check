'use client'

import { useEffect, useId, useRef, useState, type JSX } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { track } from '@/lib/analytics'
import { submitPreregistration, validatePreregistration, type FieldErrors } from '@/lib/preregister'
import { UX3 } from './keys'

const EMAIL_ERROR_TEXT: Record<NonNullable<FieldErrors['email']>, string> = {
  empty: '이메일을 넣어 주세요.',
  format: '이메일 주소 꼴이 아닙니다. name@example.com 처럼 @ 와 도메인을 넣어 주세요.',
}

type Phase = 'form' | 'failed' | 'done'

export function PreregisterForm(): JSX.Element {
  const [phase, setPhase] = useState<Phase>('form')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  // 저장 응답을 기다리는 동안 다시 누르면 무시한다. 버튼을 비활성 색으로 바꾸지 않으려고 disabled 대신 쓴다(판정 요약 2번).
  const submitting = useRef(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const consentRef = useRef<HTMLInputElement>(null)
  const retryRef = useRef<HTMLButtonElement>(null)
  const doneRef = useRef<HTMLParagraphElement>(null)
  const id = useId()

  // 누른 「사전 등록」 버튼이 실패 상자나 완료 문구로 바뀌며 사라지므로 포커스를 새 자리로 옮긴다.
  // 그대로 두면 키보드 포커스가 문서 처음으로 돌아가고 완료 문구를 스크린리더가 놓칠 수 있다.
  useEffect(() => {
    if (phase === 'failed') retryRef.current?.focus()
    if (phase === 'done') doneRef.current?.focus()
  }, [phase])
  const emailId = `${id}-email`
  const emailErrorId = `${id}-email-error`
  const consentErrorId = `${id}-consent-error`

  // 「사전 등록」과 「다시 시도」가 함께 쓴다. 다시 시도도 그 순간 입력값을 다시 검사한다(판정 요약 5번).
  const save = async () => {
    if (submitting.current) return
    const found = validatePreregistration(email, consent)
    if (found.email !== undefined || found.consent !== undefined) {
      setPhase('form')
      setErrors(found)
      // 오류가 둘이면 화면 위쪽인 이메일 입력란으로 포커스를 옮긴다.
      const first = found.email !== undefined ? emailRef : consentRef
      first.current?.focus()
      return
    }
    setErrors({})
    submitting.current = true
    const outcome = await submitPreregistration(email.trim())
    submitting.current = false
    if (outcome.ok) {
      track({ name: 'preregister_submit', params: {} })
      setPhase('done')
      return
    }
    setPhase('failed')
  }

  if (phase === 'done') {
    return (
      <div className="flex flex-col gap-1">
        <div className="flex items-start gap-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 size-5 shrink-0 text-primary"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          <p ref={doneRef} tabIndex={-1} data-ux-key={UX3.done_message} role="status" className="outline-none">
            사전 등록을 마쳤습니다. 유료 기능이 출시되면 등록한 이메일로 알려 드립니다.
          </p>
        </div>
        <p className="pl-7 break-all text-muted-foreground">{email.trim()}</p>
      </div>
    )
  }

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault()
        void save()
      }}
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={emailId} className="font-semibold">
          이메일
        </label>
        <Input
          ref={emailRef}
          id={emailId}
          data-ux-key={UX3.email_input}
          type="email"
          name="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="name@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={errors.email !== undefined}
          aria-describedby={errors.email !== undefined ? emailErrorId : undefined}
          className="aria-invalid:border-2"
        />
        {errors.email !== undefined && (
          <p id={emailErrorId} data-ux-key={UX3.email_error} className="text-sm text-alert">
            {EMAIL_ERROR_TEXT[errors.email]}
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <label className="flex cursor-pointer items-start gap-3">
          <Checkbox
            ref={consentRef}
            data-ux-key={UX3.consent_check}
            name="consent"
            checked={consent}
            onCheckedChange={setConsent}
            aria-invalid={errors.consent !== undefined}
            aria-describedby={errors.consent !== undefined ? consentErrorId : undefined}
          />
          <span>출시 소식을 받기 위해 이메일을 모으는 데 동의합니다. 출시 알림 말고는 쓰지 않습니다.</span>
        </label>
        {errors.consent !== undefined && (
          <p id={consentErrorId} data-ux-key={UX3.consent_error} className="text-sm text-alert">
            수집 동의에 체크해야 사전 등록할 수 있습니다.
          </p>
        )}
      </div>
      {phase === 'failed' ? (
        <div data-ux-key={UX3.save_error} role="alert" className="flex flex-col gap-3 rounded-lg border border-alert p-4">
          <p className="text-alert">
            저장하지 못했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요. 넣은 이메일은 그대로 있습니다.
          </p>
          <Button ref={retryRef} data-ux-key={UX3.retry} className="self-start" onClick={() => void save()}>
            다시 시도
          </Button>
        </div>
      ) : (
        <Button type="submit" data-ux-key={UX3.preregister_submit} className="self-start">
          사전 등록
        </Button>
      )}
    </form>
  )
}
