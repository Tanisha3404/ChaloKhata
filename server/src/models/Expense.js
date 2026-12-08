import mongoose from 'mongoose'

const expenseSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 80 },
    amount: { type: Number, required: true, min: 0.01 },
    //name of the person who paid i.e.; { "paidBy": "Aman" }
    paidBy: { type: String, required: true },
    //names of the people who are splitting this expense i.e.; { "splitAmong": ["Aman", "Rohit"] }
    splitAmong: { type: [String], default: undefined },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

expenseSchema.set('toJSON', {
  transform: (_doc, ret) => ({
    id: ret._id.toString(),
    description: ret.description,
    amount: ret.amount,
    paidBy: ret.paidBy,
    splitAmong: ret.splitAmong && ret.splitAmong.length ? ret.splitAmong : null,
    date: ret.date,
  }),
})

export default mongoose.model('Expense', expenseSchema)