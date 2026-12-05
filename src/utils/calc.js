//convert rupees to paise (rounding to nearest integer)
const toPaise = (rupees) => Math.round(Number(rupees) * 100)

//total spent and the equal share per person (total / number of people)
export function getTotals(people, expenses) {
  const totalPaise = expenses.reduce((sum, e) => sum + toPaise(e.amount), 0)
  return {
    total: totalPaise / 100,
    equalShare: people.length ? totalPaise / people.length / 100 : 0,
    count: expenses.length,
  }
}

//for each person, calculate how much they paid, how much they owe & the net balance
export function getBalances(people, expenses) {
  const ids = people.map((p) => p.id)
  const paid = Object.fromEntries(ids.map((id) => [id, 0]))
  const owed = Object.fromEntries(ids.map((id) => [id, 0]))

  for (const e of expenses) {
    const amount = toPaise(e.amount)
    if (e.paidBy in paid) paid[e.paidBy] += amount

    const sharers = (e.splitAmong ?? ids).filter((id) => id in owed)
    if (sharers.length === 0) continue
    const each = amount / sharers.length
    for (const id of sharers) owed[id] += each
  }

  return people.map((person) => ({
    ...person,
    paid: paid[person.id] / 100,
    share: owed[person.id] / 100,
    net: Math.round(paid[person.id] - owed[person.id]) / 100,
  }))
}