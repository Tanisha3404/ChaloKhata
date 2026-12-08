import { Router } from 'express'
import Person from '../models/Person.js'
import Expense from '../models/Expense.js'
import { checkId, notFound } from '../utils/httpError.js'
import { parseExpenseFields, requireFields } from '../utils/validate.js'

const router = Router()

// GET /api/expenses: newest first
router.get('/', async (_req, res) => {
  res.json(await Expense.find().sort({ date: -1, _id: -1 }))
})

// POST /api/expenses  { description, amount, paidBy, splitAmong? }
router.post('/', async (req, res) => {
  const people = await Person.find()
  const fields = parseExpenseFields(req.body, people)
  requireFields(fields)
  if (fields.splitAmong === null) delete fields.splitAmong
  const expense = await Expense.create(fields)
  res.status(201).json(expense)
})

// PUT /api/expenses/:id: send only the fields you want to change
router.put('/:id', async (req, res) => {
  checkId(req.params.id)
  const expense = await Expense.findById(req.params.id)
  if (!expense) throw notFound('That expense does not exist.')

  const people = await Person.find()
  const fields = parseExpenseFields(req.body, people)

  for (const [key, value] of Object.entries(fields)) {
    expense[key] = key === 'splitAmong' && value === null ? undefined : value
  }
  await expense.save()
  res.json(expense)
})

// DELETE /api/expenses/:id
router.delete('/:id', async (req, res) => {
  checkId(req.params.id)
  const expense = await Expense.findByIdAndDelete(req.params.id)
  if (!expense) throw notFound('That expense does not exist.')
  res.json({ message: `${expense.description} was deleted.` })
})

export default router