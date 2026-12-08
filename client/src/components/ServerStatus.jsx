//this file contains React components that display the server status while the trip data is loading or if there was an error
export function LoadingCard({ slow }) {
  return (
    <div className="card status-card" role="status">
      <span className="spinner" aria-hidden="true" />
      <h3>Loading your trip…</h3>
      {slow && (
        <p className="hint">
          The server may be waking up. This can take up to a minute the first time.
        </p>
      )}
    </div>
  )
}

export function ErrorCard({ message, onRetry }) {
  return (
    <div className="card status-card" role="alert">
      <h3>We could not load your trip</h3>
      <p className="error">{message}</p>
      <button type="button" className="btn btn-ink" onClick={onRetry}>
        Try again
      </button>
    </div>
  )
}