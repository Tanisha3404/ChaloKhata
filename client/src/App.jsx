import { useCallback, useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import * as api from './api'
import useLocalStorage from './hooks/useLocalStorage'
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
import Settlements from './components/Settlements'
import ExpenseList from './components/ExpenseList'
import { ErrorCard, LoadingCard } from './components/ServerStatus'

const MAX_PEOPLE = 6

// The example from the brief: total 1200, share 400, Aman is owed 500, Riya owes 100, Karan owes 400
const SAMPLE = {
  people: ['Aman', 'Riya', 'Karan'],
  expenses: [
    { description: 'Dinner at the beach shack', amount: 900, paidBy: 'Aman' },
    { description: 'Snacks', amount: 300, paidBy: 'Riya' },
  ],
}

export default function App() {
  // The trip name is just a label, so it stays in the browser
  // People and expenses live in the database and come from the API
  const [tripName, setTripName] = useLocalStorage('chalokhata:tripName', 'My trip')
  const [data, setData] = useState({ people: [], expenses: [], summary: null, settlements: [] })
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [loadError, setLoadError] = useState('')
  const [slow, setSlow] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')

  // The welcome screen plays once per visit. The page is inert behind it
  const rootRef = useRef(null)
  const [introDone, setIntroDone] = useState(introAlreadySeen)
  function finishIntro() {
    markIntroSeen()
    setIntroDone(true)
  }
  useSiteAnimations(rootRef, introDone)

  // Fetch everything the page needs. The server does the money maths (summary, settle up)
  const load = useCallback(async () => {
    const [people, expenses, summary, settle] = await Promise.all([
      api.getPeople(),
      api.getExpenses(),
      api.getSummary(),
      api.getSettlements(),
    ])
    return {
      // A person's name is their id in the UI: names are unique and expenses refer to names
      people: people.map((p) => ({ ...p, id: p.name, apiId: p.id })),
      expenses,
      summary,
      settlements: settle.settlements,
    }
  }, [])

  // Load on start (and again when "Try again" is pressed)
  useEffect(() => {
    let ignore = false
    const timer = setTimeout(() => setSlow(true), 4000)
    load()
      .then((fresh) => {
        if (ignore) return
        setData(fresh)
        setStatus('ready')
      })
      .catch((err) => {
        if (ignore) return
        setLoadError(err.message)
        setStatus('error')
      })
      .finally(() => clearTimeout(timer))
    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [attempt, load])

  // The page gets taller once the data arrives, so re-measure the scroll animations
  useEffect(() => {
    if (status === 'ready') requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [status])

  function retry() {
    setStatus('loading')
    setSlow(false)
    setAttempt((n) => n + 1)
  }

  // Runs a change on the server then reloads. Returns an error message or null when it worked
  async function run(action) {
    setActionError('')
    setBusy(true)
    try {
      await action()
      setData(await load())
      return null
    } catch (err) {
      return err.message
    } finally {
      setBusy(false)
    }
  }

  const { people, expenses, summary, settlements } = data

  const addPerson = (name) => run(() => api.addPerson(name))

  async function removePerson(id) {
    const person = people.find((p) => p.id === id)
    const theirs = expenses.filter((e) => e.paidBy === person.name).length
    if (
      theirs > 0 &&
      !window.confirm(
        `${person.name} paid for ${theirs} ${theirs === 1 ? 'expense' : 'expenses'}. Removing ${person.name} deletes ${theirs === 1 ? 'it' : 'them'} too. Continue?`,
      )
    )
      return null
    return run(() => api.removePerson(person.apiId))
  }

  const addExpense = (expense) => run(() => api.addExpense(expense))

  async function deleteExpense(id) {
    const err = await run(() => api.deleteExpense(id))
    if (err) setActionError(err)
    return !err
  }

  async function replaceTrip(newPeople, newExpenses) {
    const err = await run(async () => {
      for (const p of people) await api.removePerson(p.apiId) // also removes their expenses
      for (const name of newPeople) await api.addPerson(name)
      for (const e of newExpenses) await api.addExpense(e)
    })
    if (err) setActionError(err)
  }

  function loadSample() {
    if (people.length > 0 && !window.confirm('Replace your current trip with the sample trip?')) return
    replaceTrip(SAMPLE.people, SAMPLE.expenses)
  }

  function resetTrip() {
    if (window.confirm('Clear this trip and start over?')) replaceTrip([], [])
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
              {status === 'loading' && <LoadingCard slow={slow} />}
              {status === 'error' && <ErrorCard message={loadError} onRetry={retry} />}

              {status === 'ready' && (
                <>
                  <GroupSetup
                    tripName={tripName}
                    onRename={setTripName}
                    people={people}
                    maxPeople={MAX_PEOPLE}
                    busy={busy}
                    onAdd={addPerson}
                    onRemove={removePerson}
                    onSample={loadSample}
                    onReset={resetTrip}
                  />

                  {actionError && (
                    <p className="error banner" role="alert">
                      {actionError}
                    </p>
                  )}

                  <div className="trip-grid">
                    <ExpenseForm people={people} busy={busy} onAdd={addExpense} />
                    <div className="stack">
                      <Totals
                        total={summary.total}
                        equalShare={summary.equalShare}
                        count={summary.count}
                        peopleCount={people.length}
                      />
                      <BalanceView balances={summary.people.map((p) => ({ ...p, id: p.name }))} />
                      <Settlements settlements={settlements} peopleCount={people.length} />
                    </div>
                  </div>

                  <ExpenseList expenses={expenses} people={people} onDelete={deleteExpense} />
                </>
              )}
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="container">
            <span>Chalokhata</span>
            <span>All rights reserved.</span>
          </div>
        </footer>
      </div>
    </div>
  )
}