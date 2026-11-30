'use client'
// The card above a hotel report (and the paid sample): breadcrumb + Save PDF, then month stepper / view switch / language switch,
// then the quiet "counts from" line. One card, 720 px like the report, in Lagomplan's style. Never printed.
// Row 2 also fits a fourth control: a property switch for a client with several properties (hidden for one).
// Row 1 keeps room on the right for a future "Send" button next to "Save PDF".
import { useId, useState } from 'react'
import { useRouter } from 'next/navigation'

type Lang = 'es' | 'en'
type View = 'page' | 'email'
const T = {
  es: { hotels: 'Hoteles', allProps: 'Todas las propiedades', property: 'Propiedad', savePdf: 'Guardar PDF', month: 'Mes', prev: 'Mes anterior', next: 'Mes siguiente', view: 'Vista', report: 'Informe', email: 'Correo', language: 'Idioma',
    change: 'Cambiar', save: 'Guardar', cancel: 'Cancelar', remove: 'Quitar', since: 'Fecha desde la que se cuenta', preview: 'Vista previa. No se envía nada.', saved: 'Guardado.', removed: 'Quitado: se cuenta desde la aprobación.',
    migration: 'Primero aplica la migración 20261127000000 (columna count_from).', fail: 'No se pudo' },
  en: { hotels: 'Hotels', allProps: 'All properties', property: 'Property', savePdf: 'Save PDF', month: 'Month', prev: 'Previous month', next: 'Next month', view: 'View', report: 'Report', email: 'Email', language: 'Language',
    change: 'Change', save: 'Save', cancel: 'Cancel', remove: 'Remove', since: 'Date counting starts from', preview: 'Preview. Nothing is sent.', saved: 'Saved.', removed: 'Removed: counting from the approval date.',
    migration: 'Apply migration 20261127000000 first (count_from column).', fail: 'Could not save' },
} as const

export default function ReportToolbar({ base, hotelName, properties, property, month, monthLabel, months, prevMonth, nextMonth, lang, view, hotelId, countFrom, countText }: {
  base: string
  /** The hotel, or the CLIENT's name when it has several properties. */
  hotelName: string
  /** Several properties only: their codes and names ("All" is added here). With one property, omit: no control. */
  properties?: { value: string; label: string }[]; property?: string
  /** Current month "YYYY-MM", its name ("Noviembre 2026") and the list the name opens. Omit for a fixed month (the sample). */
  month?: string; monthLabel?: string; months?: { value: string; label: string }[]
  /** The neighbouring months, or null when the arrow is disabled (before the first month, past the current one). */
  prevMonth?: string | null; nextMonth?: string | null
  lang: Lang; view: View
  hotelId?: string; countFrom?: string | null
  /** "Cuenta desde el 1 de noviembre de 2026 (aprobación)", built on the server. */
  countText?: string
}) {
  const t = T[lang]
  const router = useRouter()
  const uid = useId()
  const [editing, setEditing] = useState(false)
  const [cf, setCf] = useState(countFrom ?? '')
  const [msg, setMsg] = useState<string | null>(null)
  const go = (o: { m?: string; lang?: Lang; v?: View; p?: string }) => {
    const p = o.p ?? property
    const q = new URLSearchParams({ ...(month ? { m: o.m ?? month } : {}), lang: o.lang ?? lang, v: o.v ?? view, ...(properties && p ? { p } : {}) })
    router.push(`${base}?${q}`)
  }
  async function saveCountFrom(value: string) {
    if (!hotelId) return
    setMsg(null)
    const res = await fetch(`/api/admin/hotels/${hotelId}/action`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'count_from', count_from: value }) })
    const j = await res.json().catch(() => ({}))
    if (res.ok) { setMsg(value ? t.saved : t.removed); setEditing(false); router.refresh() }
    else setMsg(j.error === 'migration_missing' ? t.migration : `${t.fail}: ${j.error ?? res.status}`)
  }
  const seg = (label: string, on: boolean, onClick: () => void, aria?: string) => (
    <button type="button" className="rt-seg" aria-pressed={on} aria-label={aria} onClick={onClick}>{label}</button>
  )

  return (
    <div className="rp-noprint rt" data-testid="report-toolbar">
      <style>{CSS}</style>
      <div className="rt-r1">
        <nav aria-label="Breadcrumb" className="rt-crumb">
          <a href="/admin/hoteles">← {t.hotels}</a><span aria-hidden="true"> / </span><span className="rt-name" aria-current="page">{hotelName}</span>
        </nav>
        <div className="rt-actions">
          {/* room here for a future "Enviar" / "Send" button */}
          <button type="button" className="btn-solid rt-pdf" onClick={() => window.print()}>{t.savePdf}</button>
        </div>
      </div>

      <div className="rt-r2">
        <div className="rt-step" role="group" aria-label={t.month}>
          <button type="button" className="rt-arrow" aria-label={t.prev} disabled={!prevMonth} onClick={() => prevMonth && go({ m: prevMonth })}>‹</button>
          {months && month ? (
            <span className="rt-month">
              <span aria-hidden="true">{monthLabel}</span>
              <select aria-label={`${t.month}: ${monthLabel}`} value={month} onChange={(e) => go({ m: e.target.value })}>
                {months.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </span>
          ) : <span className="rt-month rt-fixed">{monthLabel}</span>}
          <button type="button" className="rt-arrow" aria-label={t.next} disabled={!nextMonth} onClick={() => nextMonth && go({ m: nextMonth })}>›</button>
        </div>
        <div className="rt-segs" role="group" aria-label={t.view}>
          {seg(t.report, view === 'page', () => go({ v: 'page' }))}
          {seg(t.email, view === 'email', () => go({ v: 'email' }))}
        </div>
        <div className="rt-segs" role="group" aria-label={t.language}>
          {seg('ES', lang === 'es', () => go({ lang: 'es' }), 'Español')}
          {seg('EN', lang === 'en', () => go({ lang: 'en' }), 'English')}
        </div>
        {properties && properties.length > 1 && (() => {
          const opts = [{ value: 'all', label: t.allProps }, ...properties]
          const cur = property && opts.some((o) => o.value === property) ? property : 'all'
          return opts.length <= 4
            ? <div className="rt-segs rt-props" role="group" aria-label={t.property}>{opts.map((o) => seg(o.label, cur === o.value, () => go({ p: o.value })))}</div>
            : <select className="rt-select" aria-label={t.property} value={cur} onChange={(e) => go({ p: e.target.value })}>{opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
        })()}
      </div>

      <div className="rt-r3">
        <div className="rt-since">
          {hotelId && countText && !editing && <><span>{countText}</span> <button type="button" className="rt-link" onClick={() => { setCf(countFrom ?? ''); setMsg(null); setEditing(true) }}>{t.change}</button></>}
          {hotelId && editing && (
            <span className="rt-edit">
              <label htmlFor={`${uid}-cf`} className="rt-sr">{t.since}</label>
              <input id={`${uid}-cf`} type="date" value={cf} onChange={(e) => setCf(e.target.value)} />
              <button type="button" className="rt-mini" onClick={() => saveCountFrom(cf)} disabled={!cf}>{t.save}</button>
              {countFrom && <button type="button" className="rt-link" onClick={() => saveCountFrom('')}>{t.remove}</button>}
              <button type="button" className="rt-link" onClick={() => setEditing(false)}>{t.cancel}</button>
            </span>
          )}
          <span role="status" className="rt-msg">{msg}</span>
        </div>
        <div className="rt-prev">{t.preview}</div>
      </div>
    </div>
  )
}

const CSS = `
.rt{--pine:#0F3A33;--soft:#3E5F58;--sand:#EDE7E1;--cream:#FFF9F3;--rule:#C8BFB5;font-family:var(--font-sans),system-ui,sans-serif;color:var(--pine);background:var(--cream);border:1px solid var(--rule);border-radius:12px;max-width:720px;box-sizing:border-box;margin:0 auto 20px;padding:18px 24px 14px}
.rt button,.rt select,.rt input{font:inherit;color:inherit}
.rt-r1{display:flex;align-items:center;justify-content:space-between;gap:12px}
.rt-crumb{min-width:0;font-size:14px;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rt-crumb a{color:var(--pine);font-weight:600;text-decoration:none}.rt-crumb a:hover{text-decoration:underline;text-underline-offset:3px}
.rt-name{color:var(--pine)}
.rt-actions{display:flex;gap:8px;flex:0 0 auto}
.rt .rt-pdf{padding:11px 20px;white-space:nowrap;color:#fff;background:var(--pine);border:0}
.rt-r2{display:flex;flex-wrap:wrap;gap:12px;margin:18px 0 16px}
.rt-step,.rt-segs{display:inline-flex;align-items:stretch;border:1px solid var(--rule);border-radius:8px;background:#fff;overflow:hidden;min-height:40px}
.rt .rt-arrow{border:0;background:transparent;width:38px;font-size:24px;line-height:1;cursor:pointer}
.rt-arrow:hover:not(:disabled){background:var(--sand)}
.rt-arrow:disabled{color:var(--rule);cursor:default}
.rt-month{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:140px;padding:0 6px;font-size:14px;font-weight:600;border-left:1px solid var(--rule);border-right:1px solid var(--rule)}
.rt-month select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.rt-month:focus-within{outline:2px solid var(--pine);outline-offset:-2px}
.rt-fixed{color:var(--pine)}
.rt-seg{border:0;background:transparent;padding:0 16px;font-size:14px;font-weight:600;cursor:pointer;min-width:56px}
.rt-select{border:1px solid var(--rule);border-radius:8px;background:#fff;padding:0 12px;min-height:40px;font-size:14px;font-weight:600}
.rt-props .rt-seg{min-width:0;white-space:nowrap}
.rt-seg+.rt-seg{border-left:1px solid var(--rule)}
.rt-seg[aria-pressed=true]{background:var(--pine);color:var(--cream)}
.rt-seg[aria-pressed=false]:hover{background:var(--sand)}
.rt button:focus-visible,.rt a:focus-visible,.rt input:focus-visible{outline:2px solid var(--pine);outline-offset:2px}
.rt-r3{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 16px;border-top:1px solid var(--rule);padding-top:12px;font-size:12px;color:var(--soft)}
.rt-since{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center}
.rt-link{border:0;background:none;padding:0;color:var(--pine);font-weight:600;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.rt-edit{display:inline-flex;flex-wrap:wrap;gap:8px;align-items:center}
.rt-edit input{border:1px solid var(--rule);border-radius:6px;padding:6px 8px;background:#fff;font-size:13px}
.rt-mini{border:1.5px solid var(--pine);background:var(--pine);color:var(--cream)!important;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer}
.rt-mini:disabled{opacity:.45;cursor:default}
.rt-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.rt-prev{margin-left:auto}
@media (max-width:600px){
  .rt{padding:14px 16px 12px;border-left:0;border-right:0;border-radius:0}
  .rt-crumb{font-size:13px}.rt .rt-pdf{padding:10px 14px}
  .rt-r2{gap:10px}.rt-seg{min-width:52px;padding:0 14px}.rt-step,.rt-segs{min-height:44px}
  .rt-prev{margin-left:0}
}
@media print{.rt{display:none!important}}
`
