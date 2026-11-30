// app/admin/hoteles/reporte-muestra/page.tsx — a SAMPLE paid report for the invented Casa Lagom. Invented data, labelled as such. Admin only.
import { notFound, redirect } from 'next/navigation'
import { getSupabaseServer } from '../../../../lib/supabase/server'
import { getAdminEmail } from '../../../../lib/hotels/admin'
import { sampleReport, SAMPLE_BRAND, SAMPLE_MONTH, SAMPLE_PROPERTIES } from '../../../../lib/hotels/report/sample'
import { toDoc, monthShortLabel } from '../../../../lib/hotels/report/doc'
import { renderEmail } from '../../../../lib/hotels/report/email'
import ReportDoc from '../ReportDoc'
import ReportToolbar from '../ReportToolbar'

export const dynamic = 'force-dynamic'

export default async function SampleReportPage({ searchParams }: { searchParams: Promise<{ lang?: string; v?: string; p?: string }> }) {
  const supabase = await getSupabaseServer()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/es/login')
  if (!(await getAdminEmail())) notFound()
  const q = await searchParams
  const lang = q.lang === 'en' ? 'en' : 'es'
  const view = q.v === 'email' ? 'email' : 'page'
  const only = SAMPLE_PROPERTIES.find((x) => x.value === q.p)?.value
  const doc = toDoc(sampleReport(lang, undefined, only), { sample: true })
  return (
    <main className="rp-page" style={{ padding: '24px 16px 80px', background: '#EDE7E1', minHeight: '100vh' }}>
      <ReportToolbar base="/admin/hoteles/reporte-muestra" hotelName={`${SAMPLE_BRAND.name} (${lang === 'es' ? 'muestra' : 'sample'})`} properties={SAMPLE_PROPERTIES} property={only ?? 'all'}
        monthLabel={monthShortLabel(SAMPLE_MONTH, lang)} lang={lang} view={view} />
      {view === 'email'
        ? <iframe title="Versión para correo (muestra)" srcDoc={renderEmail(doc, { assetBase: '' })} style={{ display: 'block', width: '100%', maxWidth: 780, height: 1700, margin: '0 auto', border: '1px solid #C8BFB5', background: '#fff' }} />
        : <ReportDoc doc={doc} />}
    </main>
  )
}
