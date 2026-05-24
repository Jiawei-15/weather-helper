import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = Number(process.env.PORT) || 5000
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
const databasePath = path.resolve(
  __dirname,
  process.env.DATABASE_PATH || './data/weather.sqlite',
)

fs.mkdirSync(path.dirname(databasePath), { recursive: true })

const db = new DatabaseSync(databasePath)

db.exec(`
  CREATE TABLE IF NOT EXISTS weather_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location TEXT NOT NULL,
    start_date TEXT,
    end_date TEXT,
    temperature REAL,
    condition TEXT,
    humidity REAL,
    wind_speed REAL,
    source TEXT DEFAULT 'Open-Meteo',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`)

app.use(cors({ origin: CLIENT_ORIGIN === '*' ? true : CLIENT_ORIGIN }))
app.use(express.json())

function isValidDate(value) {
  if (!value) {
    return true
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

function toNullableText(value) {
  if (value === undefined || value === null || value === '') {
    return null
  }

  return String(value).trim()
}

function toNullableNumber(value) {
  if (value === undefined || value === null || value === '') {
    return null
  }

  const number = Number(value)

  return Number.isFinite(number) ? number : null
}

function normalizeWeatherRequest(payload, existingRecord = {}) {
  const location =
    payload.location !== undefined
      ? String(payload.location).trim()
      : existingRecord.location
  const startDate =
    payload.start_date !== undefined
      ? toNullableText(payload.start_date)
      : existingRecord.start_date
  const endDate =
    payload.end_date !== undefined
      ? toNullableText(payload.end_date)
      : existingRecord.end_date

  const normalized = {
    location,
    start_date: startDate,
    end_date: endDate,
    temperature:
      payload.temperature !== undefined
        ? toNullableNumber(payload.temperature)
        : existingRecord.temperature,
    condition:
      payload.condition !== undefined
        ? toNullableText(payload.condition)
        : existingRecord.condition,
    humidity:
      payload.humidity !== undefined
        ? toNullableNumber(payload.humidity)
        : existingRecord.humidity,
    wind_speed:
      payload.wind_speed !== undefined
        ? toNullableNumber(payload.wind_speed)
        : existingRecord.wind_speed,
    source:
      payload.source !== undefined
        ? toNullableText(payload.source) || 'Open-Meteo'
        : existingRecord.source || 'Open-Meteo',
  }

  const errors = []

  if (!normalized.location) {
    errors.push('location must not be empty')
  }

  if (!isValidDate(normalized.start_date)) {
    errors.push('start_date must be a valid date in YYYY-MM-DD format')
  }

  if (!isValidDate(normalized.end_date)) {
    errors.push('end_date must be a valid date in YYYY-MM-DD format')
  }

  if (
    normalized.start_date &&
    normalized.end_date &&
    normalized.end_date < normalized.start_date
  ) {
    errors.push('end_date cannot be earlier than start_date')
  }

  return { normalized, errors }
}

function getWeatherRequestById(id) {
  return db
    .prepare('SELECT * FROM weather_requests WHERE id = ?')
    .get(Number(id))
}

function getAllWeatherRequests() {
  return db
    .prepare('SELECT * FROM weather_requests ORDER BY created_at DESC, id DESC')
    .all()
}

function escapeCsvValue(value) {
  if (value === null || value === undefined) {
    return ''
  }

  const text = String(value)

  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`
  }

  return text
}

function toCsv(records) {
  const columns = [
    'id',
    'location',
    'start_date',
    'end_date',
    'temperature',
    'condition',
    'humidity',
    'wind_speed',
    'source',
    'created_at',
  ]
  const rows = records.map((record) =>
    columns.map((column) => escapeCsvValue(record[column])).join(','),
  )

  return [columns.join(','), ...rows].join('\n')
}

app.get('/api/health', (request, response) => {
  response.json({ status: 'ok' })
})

app.post('/api/weather-requests', (request, response, next) => {
  try {
    const { normalized, errors } = normalizeWeatherRequest(request.body)

    if (errors.length > 0) {
      return response.status(400).json({ errors })
    }

    const result = db
      .prepare(
        `INSERT INTO weather_requests (
          location,
          start_date,
          end_date,
          temperature,
          condition,
          humidity,
          wind_speed,
          source
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        normalized.location,
        normalized.start_date,
        normalized.end_date,
        normalized.temperature,
        normalized.condition,
        normalized.humidity,
        normalized.wind_speed,
        normalized.source,
      )

    response.status(201).json(getWeatherRequestById(result.lastInsertRowid))
  } catch (error) {
    next(error)
  }
})

app.get('/api/weather-requests', (request, response, next) => {
  try {
    response.json(getAllWeatherRequests())
  } catch (error) {
    next(error)
  }
})

app.get('/api/weather-requests/export/json', (request, response, next) => {
  try {
    response.setHeader(
      'Content-Disposition',
      'attachment; filename="weather-requests.json"',
    )
    response.json(getAllWeatherRequests())
  } catch (error) {
    next(error)
  }
})

app.get('/api/weather-requests/export/csv', (request, response, next) => {
  try {
    response.setHeader('Content-Type', 'text/csv')
    response.setHeader(
      'Content-Disposition',
      'attachment; filename="weather-requests.csv"',
    )
    response.send(toCsv(getAllWeatherRequests()))
  } catch (error) {
    next(error)
  }
})

app.get('/api/weather-requests/:id', (request, response, next) => {
  try {
    const record = getWeatherRequestById(request.params.id)

    if (!record) {
      return response.status(404).json({ error: 'Weather request not found' })
    }

    response.json(record)
  } catch (error) {
    next(error)
  }
})

app.put('/api/weather-requests/:id', (request, response, next) => {
  try {
    const existingRecord = getWeatherRequestById(request.params.id)

    if (!existingRecord) {
      return response.status(404).json({ error: 'Weather request not found' })
    }

    const { normalized, errors } = normalizeWeatherRequest(
      request.body,
      existingRecord,
    )

    if (errors.length > 0) {
      return response.status(400).json({ errors })
    }

    db.prepare(
      `UPDATE weather_requests
       SET location = ?,
           start_date = ?,
           end_date = ?,
           temperature = ?,
           condition = ?,
           humidity = ?,
           wind_speed = ?,
           source = ?
       WHERE id = ?`,
    ).run(
      normalized.location,
      normalized.start_date,
      normalized.end_date,
      normalized.temperature,
      normalized.condition,
      normalized.humidity,
      normalized.wind_speed,
      normalized.source,
      Number(request.params.id),
    )

    response.json(getWeatherRequestById(request.params.id))
  } catch (error) {
    next(error)
  }
})

app.delete('/api/weather-requests/:id', (request, response, next) => {
  try {
    const result = db
      .prepare('DELETE FROM weather_requests WHERE id = ?')
      .run(Number(request.params.id))

    if (result.changes === 0) {
      return response.status(404).json({ error: 'Weather request not found' })
    }

    response.status(204).send()
  } catch (error) {
    next(error)
  }
})

app.use((request, response) => {
  response.status(404).json({ error: 'Route not found' })
})

app.use((error, request, response, _next) => {
  console.error(error)

  response.status(500).json({ error: 'Unexpected server error' })
})

app.listen(PORT, () => {
  console.log(`Weather Helper API running on http://localhost:${PORT}`)
})
