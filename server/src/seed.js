// npm run seed: replaces everything in the database with the sample trip from the brief
import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from './db.js'
import Person from './models/Person.js'
import Expense from './models/Expense.js'

await connectDB(process.env.MONGO_URI)
await Promise.all([Person.deleteMany({}), Expense.deleteMany({})])

const names = ['Aman', 'Riya', 'Karan']
await Person.insertMany(names.map((name, color) => ({ name, key: name.toLowerCase(), color })))
await Expense.create({ description: 'Dinner at the beach shack', amount: 900, paidBy: 'Aman' })
await Expense.create({ description: 'Snacks', amount: 300, paidBy: 'Riya' })

console.log('Seeded: Aman, Riya, Karan with 2 expenses (total 1200).')
await mongoose.disconnect()