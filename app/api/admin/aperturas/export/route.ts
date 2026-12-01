/** GET /api/admin/aperturas/export[?group=test] — CSV of the outreach opens, one line per code. Admin only. */
import { NextRequest, NextResponse } from 'next/server'
import { getAdminEmail } from '../../../../../lib/hotels/admin'
import { loadOpens, opensCsv, summarizeOpens } from '../../../../../lib/outreach/list'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const revalidate = 0

export async function GET(req: NextRequest) {
  if (!(await getAdminEmail())) return new NextResponse(null, { status: 404 })
  const res = await loadOpens()
  if (!res.ok) return NextResponse.json({ error: res.reason }, { status: res.reason === 'missing_table' ? 409 : 500 })
  const test = req.nextUrl.searchParams.get('group') === 'test'
  const { main, test: tests } = summarizeOpens(res.rows)
  return new NextResponse(opensCsv(test ? tests : main, test ? 'test' : 'real'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="aperturas-${test ? 'pruebas' : 'hoteles'}.csv"`, 'Cache-Control': 'no-store' },
  })
}
