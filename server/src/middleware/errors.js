import mongoose from 'mongoose'

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'That route does not exist.' })
}

//every error leaves the API as { "error": "message" } with a sensible status
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  if (err.status && err.status < 500 && err.type === 'entity.parse.failed')
    return res.status(400).json({ error: 'The request body is not valid JSON.' })
  if (err.type === 'entity.too.large') return res.status(400).json({ error: 'The request body is too large.' })
  if (err.status) return res.status(err.status).json({ error: err.message })
  if (err instanceof mongoose.Error.ValidationError || err instanceof mongoose.Error.CastError)
    return res.status(400).json({ error: 'Some of the data is not valid.' })
  if (err.code === 11000) return res.status(400).json({ error: 'That already exists.' })

  console.error(err) // the full error stays in the server log
  res.status(500).json({ error: 'Something went wrong on the server.' })
}