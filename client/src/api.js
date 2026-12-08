//all API calls go through this file, so the base URL can be changed in one place
const BASE = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:5000' : '')

async function request(path, options) {
  let res
  try {
    res = await fetch(`${BASE}/api${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    })
  } catch {
    throw new Error("Can't reach the server. Check that it is running, then try again.")
  }

  let body = null
  try {
    body = await res.json()
  } catch {
    /* the reply was not JSON */
  }
  if (!res.ok) throw new Error(body?.error || `The server returned an error (${res.status}).`)
  return body
}

const send = (method, data) => ({ method, body: JSON.stringify(data) })

export const getPeople = () => request('/people')
export const addPerson = (name) => request('/people', send('POST', { name }))
export const removePerson = (id) => request(`/people/${id}`, { method: 'DELETE' })

export const getExpenses = () => request('/expenses')
export const addExpense = (expense) => request('/expenses', send('POST', expense))
export const updateExpense = (id, changes) => request(`/expenses/${id}`, send('PUT', changes))
export const deleteExpense = (id) => request(`/expenses/${id}`, { method: 'DELETE' })

export const getSummary = () => request('/summary')
export const getSettlements = () => request('/settlements')