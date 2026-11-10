// 클래스 이름 조각을 공백으로 잇는다. 거짓 값은 뺀다(clsx 대신 쓴다).
export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}
