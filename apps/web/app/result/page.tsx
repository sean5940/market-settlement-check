'use client'

import { useEffect, useRef, type JSX } from 'react'
import { useRouter } from 'next/navigation'
import { useReconcileSession } from '@/lib/session/reconcile-session'
import { ResultView } from './_result/result-view'

export default function ResultPage(): JSX.Element {
  const { result, reset } = useReconcileSession()
  const router = useRouter()
  // 「새로 대조」 로 결과를 비운 뒤에는 아래 effect 가 같은 이동을 한 번 더 부르지 않게 한다.
  const leaving = useRef(false)

  // 결과는 세션 메모리에만 있어 이 주소를 바로 열면 비어 있다. 그때는 파일 올리기 화면으로 보낸다.
  useEffect(() => {
    if (result === null && !leaving.current) router.replace('/')
  }, [result, router])

  if (result === null) return <main />

  const startOver = () => {
    if (leaving.current) return
    leaving.current = true
    reset()
    router.replace('/')
  }

  return <ResultView result={result} onNewReconcile={startOver} />
}
