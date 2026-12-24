const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })

export const formatDate = (iso) => (iso ? dateTime.format(new Date(iso)) : 'Unknown date')
export const formatNumber = (value) => (value == null ? 'n/a' : number.format(value))
