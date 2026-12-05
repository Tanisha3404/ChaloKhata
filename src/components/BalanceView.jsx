import { formatINR } from '../utils/helpers'

export default function BalanceView({ balances }) {
  const biggest = Math.max(...balances.map((b) => Math.abs(b.net)), 0)

  return (
    <section className="card" aria-labelledby="balances-title">
      <h3 id="balances-title">Balances</h3>

      {balances.length === 0 ? (
        <p className="empty">Add people to see who owes whom.</p>
      ) : (
        <ul className="balance-list">
          {balances.map((b) => {
            const tone = b.net > 0 ? 'owed' : b.net < 0 ? 'owes' : 'settled'
            const label =
              tone === 'owed'
                ? `is owed ${formatINR(b.net)}`
                : tone === 'owes'
                  ? `owes ${formatINR(-b.net)}`
                  : 'is settled'
            const width = biggest ? (Math.abs(b.net) / biggest) * 100 : 0

            return (
              <li className="balance-item" key={b.id} data-anim="balance-row">
                <div className="balance-top">
                  <span>{b.name}</span>
                  <span className={`tone-${tone}`}>{label}</span>
                </div>
                <span className="hint">
                  Paid {formatINR(b.paid)}, share {formatINR(b.share)}
                </span>
                <div className="bar" aria-hidden="true">
                  <span className={`fill-${tone}`} style={{ width: `${width}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}