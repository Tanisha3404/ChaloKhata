import { useState } from 'react'

export default function ExpenseForm({ people, busy, onAdd }) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState('')
  const [excluded, setExcluded] = useState([]) // people who do NOT share this expense
  const [error, setError] = useState('')

  const locked = people.length < 2
  // If nobody is picked (or the picked person was removed), fall back to the first person
  const payer = people.some((p) => p.id === paidBy) ? paidBy : (people[0]?.id ?? '')
  const sharers = people.filter((p) => !excluded.includes(p.id))

  function toggleSharer(id) {
    setExcluded((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    )
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const value = Number(amount)

    if (!description.trim()) return setError('Add a short description.')
    if (!Number.isFinite(value) || value <= 0)
      return setError('Enter an amount greater than 0.')
    if (sharers.length === 0)
      return setError('Pick at least one person to split between.')

    const failed = await onAdd({
      description: description.trim(),
      amount: Math.round(value * 100) / 100,
      paidBy: payer,
      // null means "everyone", so people added later are included automatically
      splitAmong: sharers.length === people.length ? null : sharers.map((p) => p.id),
    })

    if (failed) return setError(failed)

    setDescription('')
    setAmount('')
    setExcluded([])
    setError('')
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h3>Add an expense</h3>

      {locked && (
        <p className="hint">Add at least 2 people above to unlock this form.</p>
      )}

      <fieldset disabled={locked} className="form">
        <div className="field">
          <label htmlFor="desc">What was it?</label>
          <input
            id="desc"
            className="input"
            type="text"
            placeholder="Petrol at Kullu"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value)
              setError('')
            }}
          />
        </div>

        <div className="row">
          <div className="field">
            <label htmlFor="amount">Amount (₹)</label>
            <input
              id="amount"
              className="input"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="1800"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value)
                setError('')
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="paid-by">Paid by</label>
            <select
              id="paid-by"
              className="input"
              value={payer}
              onChange={(e) => setPaidBy(e.target.value)}
            >
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className="split-group">
          <legend>Split between</legend>
          <div className="split">
            {people.map((p) => (
              <label key={p.id}>
                <input
                  type="checkbox"
                  checked={!excluded.includes(p.id)}
                  onChange={() => toggleSharer(p.id)}
                />
                {p.name}
              </label>
            ))}
          </div>
          <p className="hint">Everyone is ticked by default for an equal split.</p>
        </fieldset>

        <p className="error" role="alert">
          {error}
        </p>

        <button className="btn btn-ink" type="submit" disabled={busy}>
          Add expense
        </button>
      </fieldset>
    </form>
  )
}