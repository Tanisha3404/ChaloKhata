import { formatINR } from '../utils/helpers'

//this component displays the settlements that need to be made to settle up the trip; used in the Settlements page
export default function Settlements({ settlements, peopleCount }) {
  return (
    <section className="card" aria-labelledby="settle-title">
      <h3 id="settle-title">Settle up</h3>

      {peopleCount === 0 ? (
        <p className="empty">Add people to see how to settle up.</p>
      ) : settlements.length === 0 ? (
        <p className="empty">Everyone is settled up. Nobody owes anything.</p>
      ) : (
        <ul className="settle-list">
          {settlements.map((s) => (
            <li className="settle-item" key={`${s.from}-${s.to}`}>
              <span>
                <strong>{s.from}</strong> pays <strong>{s.to}</strong>
              </span>
              <span className="settle-amount">{formatINR(s.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}