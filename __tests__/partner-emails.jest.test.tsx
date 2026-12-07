/**
 * @jest-environment node
 */
/** Operator versions of the waitlist confirmation and the approval email; the hotel versions are unchanged. */
const sent: { subject: string; html: string; text: string }[] = []
jest.mock('resend', () => ({ Resend: class { emails = { send: async (m: { subject: string; html: string; text: string }) => { sent.push(m); return { error: null } } } } }))
import { sendApprovalEmail, sendWaitlistConfirmation } from '../lib/hotels/emails'
import type { HotelRow } from '../lib/hotels/types'

process.env.RESEND_API_KEY = 'x'
const row = (over: Partial<HotelRow>): HotelRow => ({
  id: '1', code: 'mnqn9bc7sy', hotel_name: 'Casa Izeba', zone: 'condesa', requested_zone: null, contact_name: 'Ana', contact_email: 'ana@casa.com',
  maps_url: null, status: 'approved', edition: 'free', lang: 'es', notes: null, email_opt_out: false, terms_accepted_at: '', created_at: '', approved_at: null, ...over,
})
beforeEach(() => { sent.length = 0 })

const GUIDE = 'https://www.lagomplan.com/g/mnqn9bc7sy'
describe.each(['es', 'en'] as const)('operator approval email (%s)', (lang) => {
  test('the link comes first, the QR card second and optional; no "plataforma de IA"', async () => {
    await sendApprovalEmail(row({ partner_type: 'operator', lang }))
    const t = sent[0].text
    expect(t.indexOf(GUIDE)).toBeGreaterThan(-1)
    expect(t.indexOf(GUIDE)).toBeLessThan(t.indexOf(`${GUIDE}/tarjeta`))
    expect(t).toMatch(lang === 'es' ? /opcional/ : /optional/)
    expect(sent[0].html + t + sent[0].subject).not.toMatch(/plataforma de IA|!/)
    expect(sent[0].html).toContain(`href="${GUIDE}"`) // the button is the guide, not the card
  })
})
describe('operator approval email: monthly report line, own-brand line, signature', () => {
  test('Spanish: the two paragraphs sit after the QR card and before "Si algo no se ve bien"', async () => {
    await sendApprovalEmail(row({ partner_type: 'operator', lang: 'es' }))
    const t = sent[0].text
    const i = [t.indexOf('/tarjeta'), t.indexOf('Cada mes te compartimos cuántos huéspedes abrieron tu guía.'), t.indexOf('¿La quieres con tu marca y tus propios servicios? También existe esa edición: responde a este correo y te cuento.'), t.indexOf('Si algo no se ve bien')]
    expect(i.every((n) => n > -1)).toBe(true)
    expect([...i].sort((a, b) => a - b)).toEqual(i)
    expect(sent[0].html).toContain('>Elena Ferré, Lagomplan</p>')
  })
  test('English: the equivalent paragraphs, same place, same signature', async () => {
    await sendApprovalEmail(row({ partner_type: 'operator', lang: 'en' }))
    const t = sent[0].text
    const i = [t.indexOf('/tarjeta'), t.indexOf('Every month we share how many guests opened your guide.'), t.indexOf('Want it with your own brand and your own services?'), t.indexOf('If something does not look right')]
    expect(i.every((n) => n > -1)).toBe(true)
    expect([...i].sort((a, b) => a - b)).toEqual(i)
    expect(sent[0].html).toContain('>Elena Ferré, Lagomplan</p>')
  })
  test.each(['es', 'en'] as const)('operator waitlist (%s) is signed the same way; hotel emails keep "Lagomplan"', async (lang) => {
    await sendWaitlistConfirmation(row({ partner_type: 'operator', lang, zone: null, requested_zone: 'X' }))
    await sendApprovalEmail(row({ lang })); await sendWaitlistConfirmation(row({ lang, zone: null, requested_zone: 'X' }))
    expect(sent[0].html).toContain('>Elena Ferré, Lagomplan</p>')
    expect(sent[1].html).toContain('>Lagomplan</p>'); expect(sent[2].html).toContain('>Lagomplan</p>')
    expect(sent[1].text + sent[2].text).not.toMatch(/Cada mes|Every month/)
  })
})
describe.each(['es', 'en'] as const)('operator waitlist email (%s)', (lang) => {
  test('mentions the link for the arrival message and the optional QR card', async () => {
    await sendWaitlistConfirmation(row({ partner_type: 'operator', lang, zone: null, requested_zone: 'Coyoacán', status: 'waitlist' }))
    expect(sent[0].text).toContain('Coyoacán')
    expect(sent[0].text).toMatch(lang === 'es' ? /mensaje de llegada[\s\S]*QR/ : /arrival message[\s\S]*QR/)
  })
})
describe('hotel emails are exactly as before', () => {
  test.each(['es', 'en'] as const)('approval (%s): card is the button, QR wording', async (lang) => {
    await sendApprovalEmail(row({ lang }))
    expect(sent[0].html).toContain(`href="${GUIDE}/tarjeta"`)
    expect(sent[0].html).toContain(lang === 'es' ? 'Esta es la guía que verán tus huéspedes al escanear el QR' : 'This is the guide your guests will see when they scan the QR')
    expect(sent[0].subject).toBe(lang === 'es' ? 'Tu guía de barrio de Lagomplan está lista' : 'Your Lagomplan neighborhood guide is ready')
  })
  test.each(['es', 'en'] as const)('a hotel row with partner_type "hotel" is the same as one without (%s)', async (lang) => {
    await sendApprovalEmail(row({ lang })); await sendApprovalEmail(row({ lang, partner_type: 'hotel' }))
    await sendWaitlistConfirmation(row({ lang, zone: null, requested_zone: 'X' })); await sendWaitlistConfirmation(row({ lang, partner_type: 'hotel', zone: null, requested_zone: 'X' }))
    expect(sent[0].html).toBe(sent[1].html); expect(sent[2].html).toBe(sent[3].html)
    expect(sent[2].text).not.toMatch(/QR|arrival|llegada/)
  })
})
