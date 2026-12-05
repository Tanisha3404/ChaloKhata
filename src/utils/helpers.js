export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

//format a number as Indian Rupees (INR)
export function formatINR(value) {
  const rounded = Math.round(Number(value) * 100) / 100 || 0 
  const digits = Number.isInteger(rounded) ? 0 : 2
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(rounded)
}