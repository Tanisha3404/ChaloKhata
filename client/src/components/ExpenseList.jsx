import { useRef } from 'react'
import { gsap } from 'gsap'
import useEnter from '../animations/useEnter'
import { prefersReducedMotion } from '../utils/motion'
import { colorFor } from '../utils/colors'
import { formatINR } from '../utils/helpers'

const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

export default function ExpenseList({ expenses, people, onDelete }) {
  const items = expenses // the server already sends them newest first
  const sectionRef = useRef(null)
  useEnter(sectionRef, '.expense', expenses.map((e) => e.id), { y: -16, opacity: 0, duration: 0.45, ease: 'power3.out' })

  // Slide the row away and collapse it, then really delete it
  async function handleDelete(event, id) {
    const row = event.currentTarget.closest('li')
    if (row.dataset.leaving) return
    if (prefersReducedMotion()) return onDelete(id)
    row.dataset.leaving = '1'
    gsap.to(row, {
      x: 48,
      opacity: 0,
      height: 0,
      paddingTop: 0,
      paddingBottom: 0,
      overflow: 'hidden',
      duration: 0.35,
      ease: 'power2.in',
      onComplete: async () => {
        const deleted = await onDelete(id)
        if (!deleted) {
          // The server said no: bring the row back
          gsap.set(row, { clearProps: 'transform,opacity,height,paddingTop,paddingBottom,overflow' })
          delete row.dataset.leaving
        }
      },
    })
  }

  return (
    <section className="card" aria-labelledby="expenses-title" ref={sectionRef}>
      <div className="card-head">
        <h3 id="expenses-title">Expenses</h3>
        <span className="hint">
          {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="empty">No expenses yet. Add your first one above.</p>
      ) : (
        <ul className="expense-list">
          {items.map((e) => {
            const payer = people.find((p) => p.id === e.paidBy)
            const color = colorFor(payer)
            const splitNames = e.splitAmong
              ? people.filter((p) => e.splitAmong.includes(p.id)).map((p) => p.name)
              : null

            return (
              <li className="expense" key={e.id} data-anim="expense-row" data-id={e.id}>
                <span
                  className="avatar"
                  style={{ background: color.bg, color: color.fg }}
                  aria-hidden="true"
                >
                  {payer?.name?.[0]?.toUpperCase() ?? '?'}
                </span>
                <div className="expense-main">
                  <div className="expense-title">{e.description}</div>
                  <div className="expense-meta">
                    Paid by {payer?.name ?? 'someone who left'} · {formatDate(e.date)}
                    {splitNames && ` · split between ${splitNames.join(', ')}`}
                  </div>
                </div>
                <span className="expense-amount">{formatINR(e.amount)}</span>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Delete ${e.description}`}
                  onClick={(event) => handleDelete(event, e.id)}
                >
                  <svg
                    aria-hidden="true"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                    <path d="M10 11v6" />
                    <path d="M14 11v6" />
                  </svg>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}