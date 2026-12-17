import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { bill, slots, normalizeReview, checkPhone, makeHash } from '../src/logic.mjs'
import { products, img } from '../src/data.js'
import { handler } from '../server.mjs'

test('Фотографии и уникальные коды всех товаров', () => {
  assert.equal(new Set(products.map((p) => p.id)).size, 12)
  for (const p of products) assert.ok(existsSync(img(p.id)))
})
test('Начисление после списания, лимит 30% и гостевой заказ', () => {
  assert.deepEqual(bill(1000, 600, true, true), {
    sum: 1000,
    available: 300,
    spent: 300,
    pay: 700,
    earned: 35,
  })
  assert.equal(bill(24990, 0, false, true).earned, 1249)
  assert.equal(bill(4990, 1249, true, true).pay, 3741)
  assert.equal(bill(1000, 600, true, false).earned, 0)
  assert.equal(bill(1000, 600, true, false).spent, 0)
})
test('Запись учитывает часовой пояс, время и выбор специалиста', () => {
  const date = '2030-01-03',
    now = Date.parse(date + 'T10:15:00+03:00')
  const rows = [{ date, time: '10:30', person: 'Иван' }]
  assert.equal(slots(rows, date, 'Иван', now)[0], '11:00')
  assert.equal(slots(rows, date, 'Алёна', now)[0], '10:30')
  assert.deepEqual(slots(rows, '2030-01-02', 'Иван', now), [])
})
test('Валидация телефона и тестового PIN-кода', async () => {
  assert(checkPhone('+7 (900) 000-00-00'))
  assert(!checkPhone('123'))
  const hash = await makeHash('1234', 'one')
  assert.equal(hash, await makeHash('1234', 'one'))
  assert.notEqual(hash, await makeHash('1234', 'two'))
})
const sample = { product: 'max', name: ' Анна ', rating: 4, body: 'Понравился звук наушников.' }
test('Проверка полей отзыва', () => {
  assert.equal(normalizeReview(sample).name, 'Анна')
  for (const rating of [0, 6, 2.2, '5']) assert.equal(normalizeReview({ ...sample, rating }), null)
  assert.equal(normalizeReview({ ...sample, body: '   ' }), null)
})
test('Сервер принимает отзыв и читает его после перезапуска', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'techstore-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  async function request(url, body) {
    const req = Readable.from(body ? [JSON.stringify(body)] : [])
    Object.assign(req, {
      method: body ? 'POST' : 'GET',
      url,
      headers: { 'content-type': 'application/json' },
    })
    const res = {
      writeHead(status) {
        this.status = status
      },
      end(data) {
        this.body = data
      },
    }
    await handler(dir)(req, res)
    return res
  }
  const api = '/api/reviews'
  assert.equal((await request(api, { ...sample, product: 'unknown' })).status, 400)
  assert.equal((await request(api, { ...sample, rating: 0 })).status, 400)
  assert.equal((await request(api, sample)).status, 201)
  const reviews = JSON.parse((await request(api)).body)
  assert.equal(reviews.length, 1)
  assert.equal(reviews[0].name, 'Анна')
  assert.match((await request('/')).body, /data-reviews="server"/)
  assert.equal((await request('/data/reviews.json')).status, 404)
  assert.equal((await request('/assets/app.js')).status, 200)
})
