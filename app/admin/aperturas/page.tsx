// app/admin/aperturas/page.tsx — which hotels opened the link we sent them (/guia/cdmx/{zone}?ref=<code>). Read-only. Admin only.
import { notFound, redirect } from 'next/navigation'
import { getSupabaseServer } from '../../../lib/supabase/server'
import { getAdminEmail } from '../../../lib/hotels/admin'
import { loadOpens, mxStamp, summarizeOpens, type OpenLine } from '../../../lib/outreach/list'

export const dynamic = 'force-dynamic'
export const fetchCache = 'force-no-store'
export const revalidate = 0

const th: React.CSSProperties = { textAlign: 'left', padding: '8px 10px', fontSize: 12, fontFamily: 'var(--font-mono, monospace)', borderBottom: '1px solid #cfd8d3', whiteSpace: 'nowrap' }
const td: React.CSSProperties = { padding: '9px 10px', fontSize: 14, borderBottom: '1px solid #e4e8e4', whiteSpace: 'nowrap' }

function Table({ lines, empty }: { lines: OpenLine[]; empty: string }) {
  if (lines.length === 0) return <p style={{ margin: 0 }}>{empty}</p>
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead><tr>{['Código', 'Zona', 'Aperturas', 'Primera apertura', 'Última apertura'].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
        <tbody>{lines.map((l) => (
          <tr key={l.code}><td style={{ ...td, fontWeight: 700 }}>{l.code}</td><td style={td}>{l.zoneLabel}</td><td style={td}>{l.opens}</td><td style={td}>{mxStamp(l.first)}</td><td style={td}>{mxStamp(l.last)}</td></tr>
        ))}</tbody>
      </table>
    </div>
  )
}

export default async function OpensPage() {
  const supabase = await getSupabaseServer()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/es/login')
  if (!(await getAdminEmail())) notFound()
  const res = await loadOpens()
  const card = { background: '#fff', borderRadius: 12, padding: 20, marginBottom: 20 } as const
  const { main, test } = res.ok ? summarizeOpens(res.rows) : { main: [], test: [] }
  return (
    <main style={{ maxWidth: 900, margin: '0 auto', padding: '32px 20px 80px' }}>
      <p><a href="/admin/hoteles" style={{ color: '#0F3A33' }}>← Hoteles</a></p>
      <h1 style={{ margin: '0 0 4px' }}>Aperturas de enlaces</h1>
      <p style={{ margin: '0 0 20px', color: '#6B8F86' }}>Quién abrió el enlace que le enviamos (<code>/guia/cdmx/…?ref=código</code>). Una apertura por carga de la página; no cuentan bots, vistas previas ni escáneres. Horas de la Ciudad de México.</p>
      {!res.ok && (
        <div role="alert" style={{ background: '#FFF1D6', border: '1px solid #E5B85C', borderRadius: 10, padding: '12px 16px', margin: '0 0 20px' }}>
          {res.reason === 'missing_table' ? 'Falta aplicar la migración 20261201000000 (tabla outreach_opens).' : 'No se pudieron leer las aperturas.'}
        </div>
      )}
      {res.ok && (
        <>
          <section style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, margin: '0 0 12px' }}>
              <h2 style={{ fontSize: 18, margin: 0 }}>Hoteles que abrieron su enlace ({main.length})</h2>
              <a href="/api/admin/aperturas/export" style={{ color: '#0F3A33', fontSize: 14 }}>Exportar CSV</a>
            </div>
            <Table lines={main} empty="Todavía nadie ha abierto su enlace." />
          </section>
          <section style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, margin: '0 0 12px' }}>
              <h2 style={{ fontSize: 18, margin: 0 }}>Pruebas (<code>test-</code>) ({test.length})</h2>
              <a href="/api/admin/aperturas/export?group=test" style={{ color: '#0F3A33', fontSize: 14 }}>Exportar CSV</a>
            </div>
            <Table lines={test} empty="Sin pruebas." />
          </section>
        </>
      )}
    </main>
  )
}
