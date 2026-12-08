import { useRef, useState } from 'react'
import useEnter from '../animations/useEnter'
import { colorFor } from '../utils/colors'

export default function GroupSetup({
  tripName,
  onRename,
  people,
  maxPeople,
  busy,
  onAdd,
  onRemove,
  onSample,
  onReset,
}) {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const chipsRef = useRef(null)
  useEnter(chipsRef, '.chip', people.map((p) => p.id), { scale: 0.6, opacity: 0, duration: 0.4, ease: 'back.out(2)' })

  async function handleAdd(e) {
    e.preventDefault()
    const error = await onAdd(name) // returns an error message, or null when it worked
    setMessage(error ?? '')
    if (!error) setName('')
  }

  async function handleRemove(id) {
    setMessage((await onRemove(id)) ?? '')
  }

  return (
    <div className="trip-head">
      <span className="eyebrow">Your trip</span>

      <div className="field">
        <label className="visually-hidden" htmlFor="trip-name">
          Trip name
        </label>
        <input
          id="trip-name"
          className="input trip-name"
          type="text"
          value={tripName}
          maxLength={40}
          onChange={(e) => onRename(e.target.value)}
        />
      </div>

      <ul className="chips" aria-label="Travellers" ref={chipsRef}>
        {people.map((person) => {
          const color = colorFor(person)
          return (
            <li
              className="chip"
              key={person.id}
              style={{ background: color.bg, color: color.fg }}
              data-anim="person-chip"
              data-id={person.id}
            >
              {person.name}
              <button
                type="button"
                aria-label={`Remove ${person.name}`}
                disabled={busy}
                onClick={() => handleRemove(person.id)}
              >
                ×
              </button>
            </li>
          )
        })}
      </ul>

      <form className="add-person" onSubmit={handleAdd}>
        <label className="visually-hidden" htmlFor="person-name">
          Traveller name
        </label>
        <input
          id="person-name"
          className="input"
          type="text"
          placeholder="Add a traveller, e.g. Aman"
          value={name}
          maxLength={20}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="btn btn-ink btn-small" type="submit" disabled={busy}>
          Add person
        </button>
      </form>

      <p className="hint" role="status">
        {people.length} of {maxPeople} people
        {people.length < 2 ? '. Add at least 2 to start logging expenses.' : ''}
      </p>
      <p className="error" role="alert">
        {message}
      </p>

      <div className="trip-tools">
        <button type="button" className="btn btn-ghost btn-small" onClick={onSample} disabled={busy}>
          Try the sample trip
        </button>
        <button type="button" className="btn btn-ghost btn-small" onClick={onReset} disabled={busy}>
          Start over
        </button>
      </div>
    </div>
  )
}