const STEPS = [
  {
    title: 'Add your travellers',
    text: 'Add two to six people. Every friend on the trip gets a colour.',
  },
  {
    title: 'Log every expense',
    text: 'Hotel, petrol, dinner. Note what it was, how much and who paid.',
  },
  {
    title: 'See who owes whom',
    text: 'Totals and balances update the moment you add or delete an expense.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how" className="section">
      <div className="container">
        <h2 className="section-title">How it works</h2>
        <p className="section-sub">Three steps, no spreadsheets, no awkward reminders.</p>
        <div className="how-grid">
          {STEPS.map((step, i) => (
            <article className="card how-card" key={step.title} data-anim="how-card">
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}