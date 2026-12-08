import { Router } from 'express'
import Person from '../models/Person.js'
import Expense from '../models/Expense.js'
import { computeSettlements, computeSummary, formatSummary } from '../utils/money.js'

const router = Router()

async function load() {
  const [people, expenses] = await Promise.all([Person.find().sort({ _id: 1 }), Expense.find()])
  return computeSummary(people, expenses)
}

// GET /api/summary: total, equal share & each person's paid / share / net
router.get('/summary', async (_req, res) => {
  res.json(formatSummary(await load()))
})

// GET /api/settlements: the fewest payments that settle everyone up
router.get('/settlements', async (_req, res) => {
  const { rows } = await load()
  res.json({ settlements: computeSettlements(rows) })
})

export default router