import mongoose from 'mongoose'

const personSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 20 },
    //a unique key for this person used in the API
    key: { type: String, required: true, unique: true },
    //which color to use for this person in the UI. 0-9 are valid values
    color: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
)

personSchema.set('toJSON', {
  transform: (_doc, ret) => ({ id: ret._id.toString(), name: ret.name, color: ret.color }),
})

export default mongoose.model('Person', personSchema)