// lib/outreach/list.ts — the admin list of outreach opens: one line per code, test- codes in their own group. Server only.
import { hotelsDb } from '../hotels/db'
import { ZONE_LABEL } from '../../content/guia/hotel/zones'
import { isTestRef } from './ref'

export interface OpenRow { code: string; zone: string; created_at: string }
export interface OpenLine { code: string; zone: string; zoneLabel: string; opens: number; first: string; last: string }

/** "2026-12-01 10:05" in Mexico City time (UTC-6, no DST since 2022). */
export function mxStamp(iso: string): string {
  return new Date(Date.parse(iso) - 6 * 3600_000).toISOString().slice(0, 16).replace('T', ' ')
}

/** One line per code (zone of its latest open), sorted by last open, newest first; test- codes apart. */
export function summarizeOpens(rows: OpenRow[]): { main: OpenLine[]; test: OpenLine[] } {
  const by = new Map<string, { zone: string; opens: number; first: number; last: number; lastIso: string; firstIso: string }>()
  for (const r of rows) {
    const t = Date.parse(r.created_at)
    const e = by.get(r.code)
    if (!e) { by.set(r.code, { zone: r.zone, opens: 1, first: t, last: t, firstIso: r.created_at, lastIso: r.created_at }); continue }
    e.opens += 1
    if (t < e.first) { e.first = t; e.firstIso = r.created_at }
    if (t >= e.last) { e.last = t; e.lastIso = r.created_at; e.zone = r.zone }
  }
  const lines: OpenLine[] = [...by.entries()].map(([code, e]) => ({ code, zone: e.zone, zoneLabel: (ZONE_LABEL as Record<string, string>)[e.zone] ?? e.zone, opens: e.opens, first: e.firstIso, last: e.lastIso }))
    .sort((a, b) => Date.parse(b.last) - Date.parse(a.last) || a.code.localeCompare(b.code))
  return { main: lines.filter((l) => !isTestRef(l.code)), test: lines.filter((l) => isTestRef(l.code)) }
}

const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
export function opensCsv(lines: OpenLine[], group: 'real' | 'test' = 'real'): string {
  const head = ['code', 'zone', 'opens', 'first_open_mx', 'last_open_mx', 'group']
  return [head.join(','), ...lines.map((l) => [l.code, l.zoneLabel, l.opens, mxStamp(l.first), mxStamp(l.last), group].map(q).join(','))].join('\r\n') + '\r\n'
}

const PAGE = 1000, MAX = 200_000
export interface LoadResult { ok: boolean; rows: OpenRow[]; reason?: 'missing_table' | 'error' }
export async function loadOpens(): Promise<LoadResult> {
  const db = hotelsDb()
  const rows: OpenRow[] = []
  for (let from = 0; from < MAX; from += PAGE) {
    const { data, error } = await db.from('outreach_opens').select('code, zone, created_at').order('id', { ascending: true }).range(from, from + PAGE - 1)
    if (error) return { ok: false, rows: [], reason: error.code === '42P01' || error.code === 'PGRST205' ? 'missing_table' : 'error' }
    const page = (data ?? []) as OpenRow[]
    rows.push(...page)
    if (page.length < PAGE) break
  }
  return { ok: true, rows }
}
