import { COLUMN_ALIASES, FORMAT_SIGNATURES, normalizeHeader } from './rules'
import type { ColumnMapping, FileKind, Market, OrderField, SettlementField } from './types'

const HEADER_SEARCH_ROWS = 10

function buildKnownHeaderNames(): Set<string> {
  const names = new Set<string>()
  for (const signature of FORMAT_SIGNATURES) {
    for (const name of [...signature.required, ...(signature.anyOf ?? [])]) names.add(normalizeHeader(name))
  }
  for (const aliases of Object.values(COLUMN_ALIASES)) {
    for (const group of [aliases.order, aliases.settlement]) {
      for (const list of Object.values(group)) {
        for (const name of list) names.add(normalizeHeader(name))
      }
    }
  }
  return names
}

const KNOWN_HEADER_NAMES = buildKnownHeaderNames()

export function findHeaderRow(rows: string[][]): number {
  const limit = Math.min(rows.length, HEADER_SEARCH_ROWS)
  for (let index = 0; index < limit; index += 1) {
    const known = new Set((rows[index] as string[]).map(normalizeHeader).filter((name) => KNOWN_HEADER_NAMES.has(name)))
    if (known.size >= 2) return index
  }
  return 0
}

export function detectFormat(headers: string[]): { market: Market; kind: FileKind } | null {
  const present = new Set(headers.map(normalizeHeader))
  const has = (name: string) => present.has(normalizeHeader(name))
  for (const signature of FORMAT_SIGNATURES) {
    if (!signature.required.every(has)) continue
    if (signature.anyOf && !signature.anyOf.some(has)) continue
    if (signature.forbidden?.some(has)) continue
    return { market: signature.market, kind: signature.kind }
  }
  return null
}

function mapByAliases<F extends string>(aliases: Record<F, string[]>, headers: string[]): ColumnMapping<F> {
  const normalized = headers.map(normalizeHeader)
  const mapping = {} as ColumnMapping<F>
  for (const field of Object.keys(aliases) as F[]) {
    let found: number | null = null
    for (const alias of aliases[field]) {
      const index = normalized.indexOf(normalizeHeader(alias))
      if (index >= 0) {
        found = index
        break
      }
    }
    mapping[field] = found
  }
  return mapping
}

export function defaultOrderMapping(market: Market, headers: string[]): ColumnMapping<OrderField> {
  return mapByAliases(COLUMN_ALIASES[market].order, headers)
}

export function defaultSettlementMapping(market: Market, headers: string[]): ColumnMapping<SettlementField> {
  return mapByAliases(COLUMN_ALIASES[market].settlement, headers)
}
