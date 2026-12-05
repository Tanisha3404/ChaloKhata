import { formatINR } from '../utils/helpers'
import CountUp from './CountUp'


export default function Totals({ total, equalShare, count, peopleCount }) {
  return (
    <div className="totals">
      <div className="card" data-anim="stat-card">
        <div className="stat-label">Total spent</div>
        <div className="stat-value" data-anim="count-up">
          <CountUp value={total} />
        </div>
        <div className="stat-note">
          across {count} {count === 1 ? 'expense' : 'expenses'}
        </div>
      </div>
      <div className="card" data-anim="stat-card">
        <div className="stat-label">Equal share each</div>
        <div className="stat-value" data-anim="count-up">
          <CountUp value={equalShare} />
        </div>
        <div className="stat-note">
          {peopleCount > 0
            ? `${formatINR(total)} divided by ${peopleCount} people`
            : 'Add people to see the share'}
        </div>
      </div>
    </div>
  )
}