import { Router } from 'express'
import Person from '../models/Person.js'
import Expense from '../models/Expense.js'
import { badRequest, checkId, notFound } from '../utils/httpError.js'
import { MAX_PEOPLE, parseName } from '../utils/validate.js'

const router = Router()

// GET /api/people
router.get('/', async (_req, res) => {
  res.json(await Person.find().sort({ _id: 1 }))
})

// POST /api/people  { name }
router.post('/', async (req, res) => {
  const name = parseName(req.body?.name)
  const key = name.toLowerCase()

  if (await Person.exists({ key })) throw badRequest(`${name} is already on this trip.`)
  const existing = await Person.find().select('color')
  if (existing.length >= MAX_PEOPLE) throw badRequest(`A trip can have up to ${MAX_PEOPLE} people.`)

  //give them the lowest color number that isn't already used by someone else
  const used = new Set(existing.map((p) => p.color))
  let color = 0
  while (used.has(color)) color++

  const person = await Person.create({ name, key, color })
  res.status(201).json(person)
})

// DELETE /api/people/:id: removes the person & the expenses that involve them
router.delete('/:id', async (req, res) => {
  checkId(req.params.id)
  const person = await Person.findByIdAndDelete(req.params.id)
  if (!person) throw notFound('That person does not exist.')

  // Expenses they paid for are deleted.
  const paid = await Expense.deleteMany({ paidBy: person.name })
  //expenses they were splitting are updated to remove from the splitAmong array; if it is empty, the expense in deleted
  await Expense.updateMany({ splitAmong: person.name }, { $pull: { splitAmong: person.name } })
  const emptied = await Expense.deleteMany({ splitAmong: { $size: 0 } })

  res.json({
    message: `${person.name} was removed.`,
    deletedExpenses: paid.deletedCount + emptied.deletedCount,
  })
})

export default router