//converts rupees to paise, rounding to the nearest integer
export const toPaise = (rupees) => Math.round(Number(rupees) * 100)

//one row per person: what they paid, their share & the net (paid - share)
//splitAmong missing or empty means "everyone currently on the trip"
export function computeSummary(people, expenses) {
  const names = people.map((p) => p.name)
  const paid = new Map(names.map((n) => [n, 0]))
  const owed = new Map(names.map((n) => [n, 0]))
  let totalPaise = 0

  for (const e of expenses) {
    const amount = toPaise(e.amount)
    totalPaise += amount
    if (paid.has(e.paidBy)) paid.set(e.paidBy, paid.get(e.paidBy) + amount)

    const wanted = e.splitAmong && e.splitAmong.length ? new Set(e.splitAmong) : null
    const sharers = names.filter((n) => !wanted || wanted.has(n))
    if (sharers.length === 0) continue

    //split the amount evenly among the sharers, rounding down to the nearest paise; 
    //any leftover paise is given to the first few sharers in order
    const base = Math.floor(amount / sharers.length)
    let extra = amount - base * sharers.length
    for (const n of sharers) {
      owed.set(n, owed.get(n) + base + (extra > 0 ? 1 : 0))
      if (extra > 0) extra--
    }
  }

  const rows = people.map((p) => ({
    name: p.name,
    color: p.color,
    paidPaise: paid.get(p.name),
    sharePaise: owed.get(p.name),
    netPaise: paid.get(p.name) - owed.get(p.name),
  }))

  return { totalPaise, count: expenses.length, peopleCount: people.length, rows }
}

//API returns: rupees
export function formatSummary({ totalPaise, count, peopleCount, rows }) {
  return {
    total: totalPaise / 100,
    equalShare: peopleCount ? totalPaise / peopleCount / 100 : 0,
    count,
    people: rows.map((r) => ({
      name: r.name,
      color: r.color,
      paid: r.paidPaise / 100,
      share: r.sharePaise / 100,
      net: r.netPaise / 100, // > 0 is owed money, < 0 owes money
    })),
  }
}

//simple payments that settle everyone
export function computeSettlements(rows) {
  const debtors = rows
    .filter((r) => r.netPaise < 0)
    .map((r) => ({ name: r.name, left: -r.netPaise }))
    .sort((a, b) => b.left - a.left)
  const creditors = rows
    .filter((r) => r.netPaise > 0)
    .map((r) => ({ name: r.name, left: r.netPaise }))
    .sort((a, b) => b.left - a.left)

  const payments = []
  let d = 0
  let c = 0
  while (d < debtors.length && c < creditors.length) {
    const pay = Math.min(debtors[d].left, creditors[c].left)
    if (pay > 0) payments.push({ from: debtors[d].name, to: creditors[c].name, amount: pay / 100 })
    debtors[d].left -= pay
    creditors[c].left -= pay
    if (debtors[d].left === 0) d++
    if (creditors[c].left === 0) c++
  }
  return payments
}