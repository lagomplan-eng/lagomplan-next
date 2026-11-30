/**
 * The card above a hotel report: breadcrumb and Save PDF, month stepper, view / language / property switches, the quiet
 * "counts from" line. The report itself is not touched here.
 */
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import ReportToolbar from '../app/admin/hoteles/ReportToolbar'
import { sampleReport, SAMPLE_PROPERTIES } from '../lib/hotels/report/sample'
import { monthShortLabel } from '../lib/hotels/report/doc'
import { nextMonth, prevMonth } from '../lib/hotels/report/period'

const push = jest.fn(), refresh = jest.fn()
jest.mock('next/navigation', () => ({ useRouter: () => ({ push, refresh }) }))

const MONTHS = [{ value: '2026-11', label: 'Noviembre 2026' }, { value: '2026-10', label: 'Octubre 2026' }, { value: '2026-09', label: 'Septiembre 2026' }]
const base = { base: '/admin/hoteles/abc/reportes', hotelName: 'Casa Cuenca', month: '2026-11', monthLabel: 'Noviembre 2026', months: MONTHS, prevMonth: '2026-10', nextMonth: null as string | null, lang: 'es' as const, view: 'page' as const, hotelId: 'hid-1', countFrom: null as string | null, countText: 'Cuenta desde el 1 de noviembre de 2026 (aprobación)' }
const show = (o: Partial<Parameters<typeof ReportToolbar>[0]> = {}) => render(<ReportToolbar {...base} {...o} />)
const lastPush = () => String(push.mock.calls.at(-1)?.[0])

beforeEach(() => { push.mockClear(); refresh.mockClear(); (global as any).fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({}) })); window.print = jest.fn() })

describe('row 1: breadcrumb and the one primary button', () => {
  test('"← Hoteles / name": Hoteles links back, the name is plain text', () => {
    show()
    const nav = screen.getByRole('navigation', { name: /breadcrumb/i })
    expect(within(nav).getByRole('link', { name: /Hoteles/ })).toHaveAttribute('href', '/admin/hoteles')
    expect(within(nav).getByText('Casa Cuenca').closest('a')).toBeNull()
    expect(nav.textContent).toBe('← Hoteles / Casa Cuenca')
  })
  test('English', () => { show({ lang: 'en' }); expect(screen.getByRole('navigation').textContent).toBe('← Hotels / Casa Cuenca'); expect(screen.getByRole('button', { name: 'Save PDF' })).toBeInTheDocument() })
  test('"Guardar PDF" is the only pine button and prints', () => {
    const { container } = show()
    const b = screen.getByRole('button', { name: 'Guardar PDF' })
    expect(b).toHaveClass('btn-solid')
    expect(container.querySelectorAll('.btn-solid')).toHaveLength(1)
    fireEvent.click(b); expect(window.print).toHaveBeenCalledTimes(1)
  })
  test('there is room next to it for a future "Enviar" button (its own container, same row)', () => {
    const { container } = show()
    const actions = container.querySelector('.rt-actions')!
    expect(actions).toContainElement(screen.getByRole('button', { name: 'Guardar PDF' }))
    expect(actions.parentElement).toBe(container.querySelector('.rt-r1'))
  })
})

describe('row 2: month stepper', () => {
  test('shows "‹ Noviembre 2026 ›"; the next arrow is disabled past the current month', () => {
    show()
    expect(screen.getByRole('button', { name: 'Mes siguiente' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Mes anterior' })).toBeEnabled()
    expect(screen.getByRole('group', { name: 'Mes' }).textContent).toContain('Noviembre 2026')
  })
  test('arrows go to the neighbouring month and keep the language and view', () => {
    show({ nextMonth: '2026-12', lang: 'en', view: 'email' })
    fireEvent.click(screen.getByRole('button', { name: 'Next month' })); expect(lastPush()).toBe('/admin/hoteles/abc/reportes?m=2026-12&lang=en&v=email')
    fireEvent.click(screen.getByRole('button', { name: 'Previous month' })); expect(lastPush()).toContain('m=2026-10')
  })
  test('the previous arrow is disabled at the first month', () => { show({ prevMonth: null }); expect(screen.getByRole('button', { name: 'Mes anterior' })).toBeDisabled() })
  test('the month name opens the existing month list', () => {
    show()
    const list = screen.getByRole('combobox', { name: /Mes/ })
    expect([...list.querySelectorAll('option')].map((o) => o.textContent)).toEqual(['Noviembre 2026', 'Octubre 2026', 'Septiembre 2026'])
    fireEvent.change(list, { target: { value: '2026-09' } }); expect(lastPush()).toContain('m=2026-09')
  })
  test('the next/previous months are computed across a year end', () => {
    expect(nextMonth('2026-12')).toBe('2027-01'); expect(prevMonth('2027-01')).toBe('2026-12'); expect(monthShortLabel('2026-11', 'es')).toBe('Noviembre 2026'); expect(monthShortLabel('2026-11', 'en')).toBe('November 2026')
  })
})

describe('row 2: view and language switches', () => {
  test('two segments each, real buttons with a pressed state and labelled groups', () => {
    show()
    const view = screen.getByRole('group', { name: 'Vista' })
    expect(within(view).getByRole('button', { name: 'Informe' })).toHaveAttribute('aria-pressed', 'true')
    expect(within(view).getByRole('button', { name: 'Correo' })).toHaveAttribute('aria-pressed', 'false')
    const lang = screen.getByRole('group', { name: 'Idioma' })
    expect(within(lang).getByRole('button', { name: 'Español' })).toHaveAttribute('aria-pressed', 'true')
    expect(within(lang).getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'false')
    expect(within(lang).getByRole('button', { name: 'Español' }).textContent).toBe('ES')
  })
  test('switching view or language navigates and keeps the month', () => {
    show()
    fireEvent.click(screen.getByRole('button', { name: 'Correo' })); expect(lastPush()).toBe('/admin/hoteles/abc/reportes?m=2026-11&lang=es&v=email')
    fireEvent.click(screen.getByRole('button', { name: 'English' })); expect(lastPush()).toBe('/admin/hoteles/abc/reportes?m=2026-11&lang=en&v=page')
  })
  test('English labels: Report | Email', () => { show({ lang: 'en' }); expect(screen.getByRole('button', { name: 'Report' })).toBeInTheDocument(); expect(screen.getByRole('button', { name: 'Email' })).toBeInTheDocument() })
  test('no dropdown for language and no separate view buttons any more', () => {
    show(); expect(screen.queryByRole('combobox', { name: 'Idioma' })).toBeNull(); expect(screen.queryByText(/Versión para correo|Imprimir/)).toBeNull()
  })
})

describe('row 3: the quiet "counts from" line', () => {
  test('shows the line and a "Cambiar" link; the date field is hidden until tapped', () => {
    const { container } = show()
    expect(screen.getByText(/Cuenta desde el 1 de noviembre de 2026 \(aprobación\)/)).toBeInTheDocument()
    expect(container.querySelector('input[type=date]')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar' }))
    expect(container.querySelector('input[type=date]')).not.toBeNull()
    expect(screen.getByLabelText('Fecha desde la que se cuenta')).toBeInTheDocument()
  })
  test('Guardar posts the date, closes the field and refreshes', async () => {
    show(); fireEvent.click(screen.getByRole('button', { name: 'Cambiar' }))
    fireEvent.change(screen.getByLabelText('Fecha desde la que se cuenta'), { target: { value: '2026-11-10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    await waitFor(() => expect(refresh).toHaveBeenCalled())
    const [url, init] = (global as any).fetch.mock.calls[0]
    expect(url).toBe('/api/admin/hotels/hid-1/action'); expect(JSON.parse(init.body)).toEqual({ action: 'count_from', count_from: '2026-11-10' })
    expect(screen.queryByLabelText('Fecha desde la que se cuenta')).toBeNull()
  })
  test('a custom date replaces "(aprobación)" and can be removed', async () => {
    show({ countFrom: '2026-11-10', countText: 'Cuenta desde el 10 de noviembre de 2026' })
    expect(screen.queryByText(/aprobación/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar' })); fireEvent.click(screen.getByRole('button', { name: 'Quitar' }))
    await waitFor(() => expect(JSON.parse((global as any).fetch.mock.calls[0][1].body).count_from).toBe(''))
  })
  test('the migration-missing answer is explained', async () => {
    ;(global as any).fetch = jest.fn(() => Promise.resolve({ ok: false, status: 409, json: () => Promise.resolve({ error: 'migration_missing' }) }))
    show(); fireEvent.click(screen.getByRole('button', { name: 'Cambiar' })); fireEvent.change(screen.getByLabelText('Fecha desde la que se cuenta'), { target: { value: '2026-11-10' } }); fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))
    expect(await screen.findByText(/20261127000000/)).toBeInTheDocument()
  })
  test('on the right: "Vista previa. No se envía nada."', () => { show(); expect(screen.getByText('Vista previa. No se envía nada.')).toBeInTheDocument(); show({ lang: 'en' }); expect(screen.getByText('Preview. Nothing is sent.')).toBeInTheDocument() })
})

describe('never printed', () => {
  test('the card is marked no-print and hides itself in the print rules', () => {
    const { container } = show()
    expect(container.querySelector('[data-testid=report-toolbar]')).toHaveClass('rp-noprint')
    expect(container.querySelector('style')!.textContent).toMatch(/@media print\{\.rt\{display:none!important\}\}/)
  })
})

describe('one card, 720 px, no coral', () => {
  test('width and palette', () => {
    const css = show().container.querySelector('style')!.textContent!
    expect(css).toContain('max-width:720px'); expect(css).toContain('#0F3A33'); expect(css).toContain('#FFF9F3'); expect(css).toContain('#C8BFB5'); expect(css).toContain('var(--font-sans)')
    expect(css).not.toMatch(/coral|#E8/i)
  })
})

describe('a fourth control: the property switch', () => {
  const props = SAMPLE_PROPERTIES
  const sample = (p = 'all', lang: 'es' | 'en' = 'es') => render(<ReportToolbar base="/admin/hoteles/reporte-muestra" hotelName="Casa Lagom (muestra)" properties={props} property={p} monthLabel="Enero 2027" lang={lang} view="page" />)
  test('not shown for a hotel with one property (no `properties`) or a list of one', () => {
    show(); expect(screen.queryByRole('group', { name: 'Propiedad' })).toBeNull(); expect(screen.queryByText('Todas las propiedades')).toBeNull()
    render(<ReportToolbar {...base} properties={[props[0]]} />); expect(screen.queryByText('Todas las propiedades')).toBeNull()
  })
  test('shown for two properties: "Todas las propiedades | Casa Lagom Condesa | Casa Lagom Roma"', () => {
    sample()
    const g = screen.getByRole('group', { name: 'Propiedad' })
    expect([...g.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Todas las propiedades', 'Casa Lagom Condesa', 'Casa Lagom Roma'])
    expect(within(g).getByRole('button', { name: 'Todas las propiedades' })).toHaveAttribute('aria-pressed', 'true')
  })
  test('English: "All properties"', () => { sample('all', 'en'); expect(screen.getByRole('button', { name: 'All properties' })).toBeInTheDocument() })
  test('choosing a property or "All" navigates with ?p=', () => {
    sample()
    fireEvent.click(screen.getByRole('button', { name: 'Casa Lagom Roma' })); expect(lastPush()).toBe('/admin/hoteles/reporte-muestra?lang=es&v=page&p=sample0002')
    fireEvent.click(screen.getByRole('button', { name: 'Todas las propiedades' })); expect(lastPush()).toContain('p=all')
  })
  test('the selected property is the pressed one', () => {
    sample('sample0002'); expect(screen.getByRole('button', { name: 'Casa Lagom Roma' })).toHaveAttribute('aria-pressed', 'true'); expect(screen.getByRole('button', { name: 'Todas las propiedades' })).toHaveAttribute('aria-pressed', 'false')
  })
  test('more than four options become a list', () => {
    render(<ReportToolbar base="/x" hotelName="Cadena" properties={['a', 'b', 'c', 'd'].map((v) => ({ value: v, label: v.toUpperCase() }))} property="all" lang="es" view="page" monthLabel="Enero 2027" />)
    expect(screen.getByRole('combobox', { name: 'Propiedad' })).toBeInTheDocument()
  })
  test('the fixed-month sample has the stepper but no arrows to follow', () => {
    sample(); expect(screen.getByRole('button', { name: 'Mes siguiente' })).toBeDisabled(); expect(screen.getByRole('button', { name: 'Mes anterior' })).toBeDisabled()
  })
  test('the sample: one property shows its own report, "All" the combined one, and they add up', () => {
    const now = Date.UTC(2027, 1, 3)
    const all = sampleReport('es', now), a = sampleReport('es', now, 'sample0001'), b = sampleReport('es', now, 'sample0002')
    expect(a.properties.map((p) => p.name)).toEqual(['Casa Lagom Condesa']); expect(b.properties.map((p) => p.name)).toEqual(['Casa Lagom Roma'])
    expect(all.properties).toHaveLength(2); expect(a.totals).toBeNull()
    expect(a.properties[0].visits.total + b.properties[0].visits.total).toBe(all.totals!.visits)
  })
})
