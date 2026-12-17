// Учебный сервер. Статическая сборка также запускается отдельно от него.
import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import { randomUUID } from 'node:crypto'
import { readFileSync, existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { extname } from 'node:path'
import { normalizeReview } from './src/logic.mjs'
import { findProduct } from './src/data.js'

const port = Number(process.env.PORT || 3000)
export function handler(folder = 'data') {
  const file = folder + '/reviews.json'
  const records = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
  }
  return async (req, res) => {
    function json(status, data) {
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
      })
      res.end(JSON.stringify(data))
    }
    try {
      const path = req.url.split('?')[0]
      if (path === '/api/reviews') {
        if (req.method === 'GET') return json(200, records)
        if (req.method !== 'POST') return json(405, { error: 'Метод не поддерживается' })
        if (!req.headers['content-type']?.startsWith('application/json'))
          return json(415, { error: 'Нужен JSON' })
        let raw = ''
        req.setEncoding('utf8')
        for await (const chunk of req) {
          raw += chunk
          if (raw.length > 6000) return json(413, { error: 'Слишком большой запрос' })
        }
        let input
        try {
          input = normalizeReview(JSON.parse(raw))
        } catch {}
        if (!input || !findProduct(input.product)) return json(400, { error: 'Проверьте данные отзыва' })
        const record = { ...input, id: randomUUID(), created: Date.now() }
        mkdirSync(folder, { recursive: true })
        writeFileSync(file + '.tmp', JSON.stringify([record, ...records], null, 2))
        renameSync(file + '.tmp', file)
        records.unshift(record)
        return json(201, record)
      }
      const name = path === '/' ? 'index.html' : path.slice(1)
      if (
        !/^((index|about|catalog|contacts)\.html|(assets|images)\/[a-zA-Z0-9._-]+\.(js|css|woff2|webp|svg))$/.test(
          name,
        ) ||
        !existsSync(name)
      ) {
        return json(404, { error: 'Страница не найдена' })
      }
      let body = readFileSync(name)
      if (name.endsWith('.html'))
        body = body.toString().replace('data-reviews="local"', 'data-reviews="server"')
      res.writeHead(200, { 'Content-Type': types[extname(name)], 'X-Content-Type-Options': 'nosniff' })
      res.end(body)
    } catch {
      if (!res.headersSent) json(500, { error: 'Не удалось сохранить данные' })
    }
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  createServer(handler()).listen(port, '127.0.0.1', () =>
    console.log('TechStore — http://127.0.0.1:' + port),
  )
