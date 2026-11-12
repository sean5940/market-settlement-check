export type IsoDate = string

const DAY_MS = 86400000

export function parseAmount(cell: string): number {
  const text = cell.trim().replace(/[,원\s]/g, '')
  const negative = text.startsWith('-')
  const digits = negative ? text.slice(1) : text
  if (!/^\d+(\.\d+)?$/.test(digits)) return 0
  const value = Math.round(Number(digits))
  return negative && value !== 0 ? -value : value
}

const DATE_WITH_SEPARATOR = /^(\d{4})([-./])(\d{1,2})\2(\d{1,2})(?:[\sT].*)?$/
const DATE_COMPACT = /^(\d{4})(\d{2})(\d{2})(?:[\sT].*)?$/

function toIsoDate(year: number, month: number, day: number): IsoDate | null {
  const utc = new Date(Date.UTC(year, month - 1, day))
  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== day) return null
  return formatIso(utc)
}

function formatIso(date: Date): IsoDate {
  const year = String(date.getUTCFullYear()).padStart(4, '0')
  const month = String(date.getUTCMonth() + 1).padStart(2, '0')
  const day = String(date.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function utcMillis(date: IsoDate): number {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number]
  return Date.UTC(year, month - 1, day)
}

export function parseDate(cell: string): IsoDate | null {
  const text = cell.trim()
  const separated = DATE_WITH_SEPARATOR.exec(text)
  if (separated) return toIsoDate(Number(separated[1]), Number(separated[3]), Number(separated[4]))
  const compact = DATE_COMPACT.exec(text)
  if (compact) return toIsoDate(Number(compact[1]), Number(compact[2]), Number(compact[3]))
  return null
}

export function daysInclusive(start: IsoDate, end: IsoDate): number {
  return Math.round((utcMillis(end) - utcMillis(start)) / DAY_MS) + 1
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return formatIso(new Date(utcMillis(date) + days * DAY_MS))
}

export function normalizeKeyPart(cell: string): string {
  const text = cell.trim()
  const integerValued = /^(\d+)\.0$/.exec(text)
  return integerValued ? (integerValued[1] as string) : text
}
