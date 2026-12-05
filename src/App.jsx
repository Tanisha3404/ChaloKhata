import useLocalStorage from './hooks/useLocalStorage'
import { getBalances, getTotals } from './utils/calc'
import { uid } from './utils/helpers'

import { useRef, useState } from 'react'
import { introAlreadySeen, markIntroSeen } from './utils/motion'
import useSiteAnimations from './animations/useSiteAnimations'
import Intro from './components/Intro'

import Header from './components/Header'
import Hero from './components/Hero'
import HowItWorks from './components/HowItWorks'
import GroupSetup from './components/GroupSetup'
import ExpenseForm from './components/ExpenseForm'
import Totals from './components/Totals'
import BalanceView from './components/BalanceView'
import ExpenseList from './components/ExpenseList'

const MAX_PEOPLE = 6

const EMPTY_TRIP = { name: 'My trip', people: [], expenses: [] }

//a sample trip to prefill the app with data for testing
const SAMPLE_TRIP = {
  name: 'Goa weekend',
  people: [
    { id: 'p1', name: 'Aman', color: 0 },
    { id: 'p2', name: 'Riya', color: 1 },
    { id: 'p3', name: 'Karan', color: 2 },
  ],
  expenses: [
    { id: 'e1', description: 'Dinner at the beach shack', amount: 900, paidBy: 'p1', splitAmong: null },
    { id: 'e2', description: 'Snacks', amount: 300, paidBy: 'p2', splitAmong: null },
  ],
}

export default function App() {
  const [trip, setTrip] = useLocalStorage('chalokhata:trip', EMPTY_TRIP)
  const { people, expenses } = trip

  //ref to the root element for GSAP scoping & ScrollTrigger
  const rootRef = useRef(null)
  const [introDone, setIntroDone] = useState(introAlreadySeen)
  function finishIntro() {
    markIntroSeen()
    setIntroDone(true)
  }
  useSiteAnimations(rootRef, introDone)

  //totals & balances are derived from the people & expenses
  const totals = getTotals(people, expenses)
  const balances = getBalances(people, expenses)

  //functions to add/remove people & expenses, rename the trip or reset it
  function addPerson(rawName) {
    const name = rawName.trim()
    if (!name) return 'Enter a name.'
    if (people.length >= MAX_PEOPLE) return `A trip can have up to ${MAX_PEOPLE} people.`
    if (people.some((p) => p.name.toLowerCase() === name.toLowerCase()))
      return `${name} is already on this trip.`

    const used = new Set(people.map((p) => p.color))
    let color = 0
    while (used.has(color)) color++

    setTrip((t) => ({ ...t, people: [...t.people, { id: uid(), name, color }] }))
    return null
  }

  function removePerson(id) {
    const person = people.find((p) => p.id === id)
    const involved = expenses.some(
      (e) => e.paidBy === id || (e.splitAmong && e.splitAmong.includes(id)),
    )
    if (involved) return `Delete the expenses that involve ${person.name} first.`

    setTrip((t) => ({ ...t, people: t.people.filter((p) => p.id !== id) }))
    return null
  }

  function addExpense(data) {
    setTrip((t) => ({ ...t, expenses: [...t.expenses, { id: uid(), ...data }] }))
  }

  function deleteExpense(id) {
    setTrip((t) => ({ ...t, expenses: t.expenses.filter((e) => e.id !== id) }))
  }

  function renameTrip(name) {
    setTrip((t) => ({ ...t, name }))
  }

  function resetTrip() {
    if (window.confirm('Clear this trip and start over?')) setTrip(EMPTY_TRIP)
  }

  return (
      <div ref={rootRef}>
      {!introDone && <Intro onDone={finishIntro} />}
      <div inert={!introDone}>
      <Header />
      <main>
        <Hero />
        <HowItWorks />

        <section id="trip" className="trip-section">
          <div className="container">
            <GroupSetup
              tripName={trip.name}
              onRename={renameTrip}
              people={people}
              maxPeople={MAX_PEOPLE}
              onAdd={addPerson}
              onRemove={removePerson}
              onSample={() => setTrip(SAMPLE_TRIP)}
              onReset={resetTrip}
            />

            <div className="trip-grid">
              <ExpenseForm people={people} onAdd={addExpense} />
              <div className="stack">
                <Totals
                  total={totals.total}
                  equalShare={totals.equalShare}
                  count={totals.count}
                  peopleCount={people.length}
                />
                <BalanceView balances={balances} />
              </div>
            </div>

            <ExpenseList expenses={expenses} people={people} onDelete={deleteExpense} />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <span>Chalokhata</span>
          <span>ChaloKhata | All rights reserved</span>
        </div>
      </footer>
    </div>
    </div>
  )
}