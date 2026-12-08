import 'dotenv/config'
import { createApp } from './app.js'
import { connectDB } from './db.js'

const PORT = process.env.PORT || 5000

try {
  await connectDB(process.env.MONGO_URI)
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message)
  console.error('Check MONGO_URI in .env, your Atlas user and password, and Network Access (allow your IP).')
  process.exit(1)
}

createApp().listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))