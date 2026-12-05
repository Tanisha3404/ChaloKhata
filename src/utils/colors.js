export const PERSON_COLORS = [
  { bg: '#E4E0F7', fg: '#3C3489' },
  { bg: '#D6EFE6', fg: '#085041' },
  { bg: '#FBE0CC', fg: '#712B13' },
  { bg: '#DCEBFA', fg: '#0C447C' },
  { bg: '#F8DDE7', fg: '#72243E' },
  { bg: '#E6EBD0', fg: '#3B4A0B' },
]

export const colorFor = (person) =>
  PERSON_COLORS[(person?.color ?? 0) % PERSON_COLORS.length]