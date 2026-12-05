//all money maths lives here; amounts are converted to paise (integers)
import assert from 'node:assert/strict'
import { getBalances, getTotals } from './calc.js'

const people = [
  { id: 'a', name: 'Aman' },
  { id: 'r', name: 'Riya' },
  { id: 'k', name: 'Karan' },
]
const netByName = (balances) =>
  Object.fromEntries(balances.map((b) => [b.name, b.net]))

// 1) The example from the brief: Aman paid 900, Riya paid 300, Karan paid 0
const equal = [
  { id: '1', description: 'Dinner', amount: 900, paidBy: 'a', splitAmong: null },
  { id: '2', description: 'Snacks', amount: 300, paidBy: 'r', splitAmong: null },
]
const totals = getTotals(people, equal)
assert.equal(totals.total, 1200)
assert.equal(totals.equalShare, 400)
assert.deepEqual(netByName(getBalances(people, equal)), {
  Aman: 500,
  Riya: -100,
  Karan: -400,
})

// 2) Stretch goal: the snacks are shared by Riya and Karan only
const custom = [
  equal[0],
  { ...equal[1], splitAmong: ['r', 'k'] },
]
assert.deepEqual(netByName(getBalances(people, custom)), {
  Aman: 600,
  Riya: -150,
  Karan: -450,
})

// 3) Decimals: 100 split three ways
const decimals = [
  { id: '3', description: 'Taxi', amount: 100, paidBy: 'a', splitAmong: null },
]
assert.deepEqual(netByName(getBalances(people, decimals)), {
  Aman: 66.67,
  Riya: -33.33,
  Karan: -33.33,
})

// 4) No expenses: everyone is settled
assert.deepEqual(netByName(getBalances(people, [])), {
  Aman: 0,
  Riya: 0,
  Karan: 0,
})

console.log('All balance checks passed')