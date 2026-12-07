/**
 * One page, one form: /para-hoteles (hotel by default, ?tipo=operador preselects operator), the alias /para-operadores,
 * operator fields and copy, the type question, hotel form unchanged, ?ref forwarded.
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import HotelSignupForm from '../components/forms/HotelSignupForm'
import PartnerSignupPage from '../components/hotels/PartnerSignupPage'

beforeAll(() => { Element.prototype.scrollIntoView = jest.fn() })
beforeEach(() => { (global as { fetch?: unknown }).fetch = jest.fn() })
const type = (id: string, value: string) => fireEvent.change(document.getElementById(id)!, { target: { value } })
const radio = (name: RegExp) => screen.getByRole('radio', { name }) as HTMLInputElement
const html = (el: React.ReactElement) => render(el).container

describe.each(['es', 'en'] as const)('page (%s)', (locale) => {
  test('hotel by default; the headline names neither and never says "plataforma de IA"', () => {
    const c = html(PartnerSignupPage({ locale, searchParams: {} }))
    expect(radio(locale === 'es' ? /^Hotel/ : /^Hotel/).checked).toBe(true)
    expect(document.getElementById('h-rooms')).toBeInTheDocument()
    expect(document.getElementById('h-units')).toBeNull()
    expect(c.textContent).not.toMatch(/plataforma de IA|AI travel platform/i)
    expect(c.querySelector('h1')!.textContent).not.toMatch(/hotel|operad/i)
  })
  test('?tipo=operador and the alias preselect operator, with the same form', () => {
    for (const el of [PartnerSignupPage({ locale, searchParams: { tipo: 'operador' } }), PartnerSignupPage({ locale, searchParams: {}, alias: true })]) {
      document.body.innerHTML = ''
      render(el)
      expect(radio(locale === 'es' ? /Departamentos/ : /Apartments/).checked).toBe(true)
      expect(document.getElementById('h-units')).toBeInTheDocument()
      expect(document.getElementById('h-rooms')).toBeNull()
      expect(document.querySelectorAll('form')).toHaveLength(1)
    }
  })
})

test('operator fields are required, the zones are a multi-select over the existing zones', () => {
  render(<HotelSignupForm locale="es" initialType="operator" />)
  expect(document.querySelector('label[for="h-units"]')!.textContent).toMatch(/ \*$/)
  expect(screen.getAllByRole('checkbox').filter((c) => c.id !== 'h-terms').map((c) => (c.parentElement as HTMLElement).textContent)).toEqual(['Condesa', 'Roma Norte', 'Polanco', 'Otra zona'])
  fireEvent.click(screen.getByRole('button', { name: /Pedir mi guía/ }))
  expect(document.getElementById('h-units-err')).toBeInTheDocument()
  expect(document.getElementById('h-neighborhoods-err')).toBeInTheDocument()
  expect(document.getElementById('h-rooms-err')).toBeNull()
  expect(global.fetch).not.toHaveBeenCalled()
})

test('switching the type swaps the fields and clears old messages', () => {
  render(<HotelSignupForm locale="es" />)
  fireEvent.click(screen.getByRole('button', { name: /Pedir mi guía/ }))
  expect(document.getElementById('h-rooms-err')).toBeInTheDocument()
  fireEvent.click(radio(/Departamentos/))
  expect(document.getElementById('h-rooms-err')).toBeNull()
  expect(document.getElementById('h-units')).toBeInTheDocument()
})

test('an operator sign-up sends the type, units, zones and the ref; the answer puts the link first and the QR second', async () => {
  ;(global.fetch as jest.Mock).mockResolvedValue({ status: 200, ok: true, json: async () => ({ ok: true }) })
  render(<HotelSignupForm locale="es" initialType="operator" refCode="red-tree-house" />)
  type('h-hotelName', 'Casa Izeba'); type('h-contactName', 'Ana'); type('h-email', 'ana@casa.com'); type('h-contactPhone', '55 1234 5678'); type('h-units', '8')
  fireEvent.click(screen.getByLabelText('Condesa')); fireEvent.click(screen.getByLabelText('Roma Norte'))
  fireEvent.click(document.getElementById('h-terms')!)
  fireEvent.click(screen.getByRole('button', { name: /Pedir mi guía/ }))
  await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument())
  const sent = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body)
  expect(sent).toMatchObject({ partnerType: 'operator', units: '8', neighborhoods: ['condesa', 'roma'], ref: 'red-tree-house' })
  const msg = screen.getByRole('status').textContent!
  expect(msg.indexOf('enlace')).toBeLessThan(msg.indexOf('QR'))
  expect(msg).toMatch(/opcional/)
})

test('the hotel form still sends type hotel and no ref when there is none', async () => {
  ;(global.fetch as jest.Mock).mockResolvedValue({ status: 200, ok: true, json: async () => ({ ok: true }) })
  render(<HotelSignupForm locale="es" />)
  type('h-hotelName', 'Casa Roma'); fireEvent.change(document.getElementById('h-zone')!, { target: { value: 'roma' } })
  type('h-contactName', 'Ana'); type('h-email', 'ana@hotel.com'); type('h-contactPhone', '55 1234 5678'); type('h-rooms', '12')
  fireEvent.click(document.getElementById('h-terms')!)
  fireEvent.click(screen.getByRole('button', { name: /Pedir mi guía/ }))
  await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument())
  const sent = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body)
  expect(sent).toMatchObject({ partnerType: 'hotel', zone: 'roma', rooms: '12' })
  expect(sent.ref).toBeUndefined()
  expect(screen.getByRole('status').textContent).toBe('Te enviamos tu QR en un día hábil.')
})

test('an invalid ref in the address is ignored by the page', () => {
  const el = PartnerSignupPage({ locale: 'es', searchParams: { ref: 'Bad Code' } })
  expect((el.props.children as unknown)).toBeTruthy()
  render(el)
  expect(document.querySelector('form')).toBeInTheDocument()
})

describe('GA4 partner_signup', () => {
  afterEach(() => { delete (window as { gtag?: unknown }).gtag })
  test.each(['hotel', 'operator'] as const)('fires once per sign-up with only partner_type (%s), never sign_up', async (partnerType) => {
    const gtag = jest.fn(); (window as { gtag?: unknown }).gtag = gtag
    ;(global.fetch as jest.Mock).mockResolvedValue({ status: 200, ok: true, json: async () => ({ ok: true }) })
    render(<HotelSignupForm locale="es" initialType={partnerType} />)
    type('h-hotelName', 'Casa'); type('h-contactName', 'Ana'); type('h-email', 'ana@casa.com'); type('h-contactPhone', '55 1234 5678')
    if (partnerType === 'hotel') { fireEvent.change(document.getElementById('h-zone')!, { target: { value: 'roma' } }); type('h-rooms', '12') }
    else { type('h-units', '8'); fireEvent.click(screen.getByLabelText('Roma Norte')) }
    fireEvent.click(document.getElementById('h-terms')!)
    fireEvent.click(screen.getByRole('button', { name: /Pedir mi guía/ }))
    await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument())
    expect(gtag.mock.calls).toEqual([['event', 'partner_signup', { partner_type: partnerType }]])
  })
  test('nothing is sent when the form is refused', () => {
    const gtag = jest.fn(); (window as { gtag?: unknown }).gtag = gtag
    render(<HotelSignupForm locale="es" />)
    fireEvent.click(screen.getByRole('button', { name: /Pedir mi guía/ }))
    expect(gtag).not.toHaveBeenCalled()
  })
})
