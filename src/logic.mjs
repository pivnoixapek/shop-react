export function bill(sum, points, redeem, member) {
  const available = member ? Math.min(points, Math.floor(sum * 0.3)) : 0
  const spent = redeem ? available : 0
  const pay = sum - spent
  return { sum, available, spent, pay, earned: member ? Math.floor(pay * 0.05) : 0 }
}
export const moscowDay = (n = 0) =>
  new Date(Date.now() + n * 86400000 + 10800000).toISOString().slice(0, 10)
export function slots(orders, date, person, now = Date.now()) {
  const times = Array.from(
    { length: 22 },
    (_, i) => String(10 + Math.floor(i / 2)) + (i % 2 ? ':30' : ':00'),
  )
  return times.filter(
    (time) =>
      Date.parse(date + 'T' + time + ':00+03:00') > now &&
      !orders.some((o) => o.date === date && o.person === person && o.time === time),
  )
}
export function normalizeReview(input) {
  const { name, body, product, rating } = input || {}
  if (
    typeof name !== 'string' ||
    name.trim().length < 2 ||
    name.length > 40 ||
    typeof body !== 'string' ||
    body.trim().length < 10 ||
    body.length > 800 ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    typeof product !== 'string'
  )
    return null
  return { name: name.trim(), body: body.trim(), rating, product }
}
export const checkPhone = (value) =>
  /^[+()\d\s-]+$/.test(value) && /^(?:7|8)?\d{10}$/.test(value.replace(/\D/g, ''))
export async function makeHash(pin, salt) {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bytes = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', iterations: 120000, salt: enc.encode(salt) },
    key,
    256,
  )
  return Array.from(new Uint8Array(bytes)).join('-')
}
