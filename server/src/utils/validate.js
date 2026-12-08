import { badRequest } from './httpError.js'

export const MAX_PEOPLE = 6
const MAX_AMOUNT = 10_000_000

export function parseName(raw) {
  if (typeof raw !== 'string' || !raw.trim()) throw badRequest('Enter a name.')
  const name = raw.trim()
  if (name.length > 20) throw badRequest('A name can be at most 20 characters.')
  return name
}

//checks that the given name is in the list of people & returns the canonical name (with correct capitalization) if so
function knownPerson(people, raw, label) {
  const wanted = typeof raw === 'string' ? raw.trim().toLowerCase() : ''
  const person = people.find((p) => p.name.toLowerCase() === wanted)
  if (!person) throw badRequest(`Unknown person${label}: ${String(raw).slice(0, 30)}. Add them to the trip first.`)
  return person.name
}

//checks the fields that were sent & returns clean values for only those fields
// `people` is the current list of people
export function parseExpenseFields(body, people) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw badRequest('Send a JSON body.')
  const out = {}

  if ('description' in body) {
    if (typeof body.description !== 'string' || !body.description.trim())
      throw badRequest('Add a short description.')
    if (body.description.trim().length > 80) throw badRequest('The description can be at most 80 characters.')
    out.description = body.description.trim()
  }

  if ('amount' in body) {
    const raw = body.amount
    const ok = typeof raw === 'number' || (typeof raw === 'string' && raw.trim() !== '')
    const value = ok ? Number(raw) : NaN
    if (!Number.isFinite(value) || value <= 0) throw badRequest('Enter an amount greater than 0.')
    if (value > MAX_AMOUNT) throw badRequest('That amount is too large.')
    if (Math.abs(value * 100 - Math.round(value * 100)) > 1e-6)
      throw badRequest('An amount can have at most 2 decimal places.')
    out.amount = Math.round(value * 100) / 100
  }

  if ('paidBy' in body) out.paidBy = knownPerson(people, body.paidBy, '')

  if ('splitAmong' in body) {
    if (body.splitAmong === null) {
      out.splitAmong = null // back to "everyone"
    } else {
      if (!Array.isArray(body.splitAmong) || body.splitAmong.length === 0)
        throw badRequest('Pick at least one person to split between, or send null for everyone.')
      const names = body.splitAmong.map((n) => knownPerson(people, n, ''))
      out.splitAmong = [...new Set(names)]
    }
  }

  return out
}

export function requireFields(fields) {
  if (!fields.description) throw badRequest('Add a short description.')
  if (fields.amount === undefined) throw badRequest('Enter an amount greater than 0.')
  if (!fields.paidBy) throw badRequest('Say who paid (paidBy).')
}