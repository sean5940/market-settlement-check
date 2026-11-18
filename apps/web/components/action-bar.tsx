'use client'

// 스텁이다. 본체는 구현 task 가 채운다.
import type { JSX, ReactNode } from 'react'

export function ActionBar(props: { children: ReactNode }): JSX.Element {
  return <footer>{props.children}</footer>
}
