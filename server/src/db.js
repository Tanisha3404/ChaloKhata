import dns from 'node:dns'
import mongoose from 'mongoose'

export async function connectDB(uri) {
  if (!uri) throw new Error('MONGO_URI is missing. Copy .env.example to .env and fill it in.')

  if (process.env.DNS_SERVERS) {
    dns.setServers(process.env.DNS_SERVERS.split(',').map((s) => s.trim()))
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
  console.log(`MongoDB connected (${mongoose.connection.name})`)
}