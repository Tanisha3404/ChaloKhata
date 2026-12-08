import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'

import peopleRoutes from './routes/people.js'
import expenseRoutes from './routes/expenses.js'
import summaryRoutes from './routes/summary.js'
import { errorHandler, notFoundHandler } from './middleware/errors.js'

export function createApp() {
  const app = express()

  const origins = (process.env.CLIENT_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)

  app.use(helmet())
  app.use(cors(origins.length ? { origin: origins } : undefined))
  app.use(express.json({ limit: '10kb' }))
  if (process.env.NODE_ENV !== 'test') {
    app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 500, standardHeaders: true, legacyHeaders: false }))
  }

  app.get('/api/health', (_req, res) => res.json({ ok: true }))
  app.use('/api/people', peopleRoutes)
  app.use('/api/expenses', expenseRoutes)
  app.use('/api', summaryRoutes)

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}