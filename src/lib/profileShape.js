// Converts between the jsonb columns on financial_profiles and editable form rows.
//
// Stored shapes (the plan workflow reads these, so they must not change):
//   monthly_fixed_expenses  { "rent": 1600, "loan_emi": 700 }
//   investments             { "401k": 15000 }
//   debts                   [{ "type": "car_loan", "balance": 12000, "interest_rate": 4.5 }]
// Names are stored in snake_case and interest_rate is a percentage (4.5 means 4.5%).

/** "Car loan" -> "car_loan" */
export function toKey(label) {
  return label
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '_')
    .replace(/^_+|_+$/g, '')
}

/** "car_loan" -> "Car loan" */
export function toLabel(key) {
  const words = String(key ?? '').replaceAll('_', ' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

const text = (value) => (value == null ? '' : String(value))

function toNumber(value, name) {
  const number = Number(value)
  if (String(value).trim() === '' || !Number.isFinite(number) || number < 0) {
    throw new Error(`Enter ${name} as a number of 0 or more.`)
  }
  return number
}

const newId = () => crypto.randomUUID()

export const emptyAmountRow = () => ({ id: newId(), label: '', amount: '' })
export const emptyDebtRow = () => ({ id: newId(), label: '', balance: '', interestRate: '' })

export function amountsToRows(amounts) {
  return Object.entries(amounts ?? {}).map(([key, amount]) => ({
    id: newId(),
    label: toLabel(key),
    amount: text(amount),
  }))
}

export function rowsToAmounts(rows, sectionName) {
  const amounts = new Map()
  for (const row of rows) {
    const key = toKey(row.label)
    if (!key) throw new Error(`Give every row in ${sectionName} a name.`)
    // Two rows with one name would silently overwrite each other in the stored object.
    if (amounts.has(key)) throw new Error(`"${row.label.trim()}" appears more than once in ${sectionName}.`)
    amounts.set(key, toNumber(row.amount, `the amount for "${row.label.trim()}"`))
  }
  return Object.fromEntries(amounts)
}

export function debtsToRows(debts) {
  return (debts ?? []).map((debt) => ({
    id: newId(),
    label: toLabel(debt.type),
    balance: text(debt.balance),
    interestRate: text(debt.interest_rate),
  }))
}

export function rowsToDebts(rows) {
  return rows.map((row) => {
    const type = toKey(row.label)
    if (!type) throw new Error('Give every debt a name.')
    return {
      type,
      balance: toNumber(row.balance, `the balance for "${row.label.trim()}"`),
      interest_rate: toNumber(row.interestRate, `the interest rate for "${row.label.trim()}"`),
    }
  })
}

export function profileToForm(profile) {
  return {
    monthlyIncome: text(profile?.monthly_income),
    fixedExpenses: profile ? amountsToRows(profile.monthly_fixed_expenses) : [emptyAmountRow()],
    variableExpenses: text(profile?.monthly_variable_expenses),
    currentSavings: text(profile?.current_savings),
    investments: amountsToRows(profile?.investments),
    debts: debtsToRows(profile?.debts),
    riskTolerance: profile?.risk_tolerance ?? 'moderate',
  }
}

export function formToProfile(form) {
  return {
    monthly_income: toNumber(form.monthlyIncome, 'your monthly income'),
    monthly_fixed_expenses: rowsToAmounts(form.fixedExpenses, 'fixed expenses'),
    monthly_variable_expenses: toNumber(form.variableExpenses, 'your variable expenses'),
    current_savings: toNumber(form.currentSavings, 'your savings'),
    investments: rowsToAmounts(form.investments, 'investments'),
    debts: rowsToDebts(form.debts),
    risk_tolerance: form.riskTolerance,
  }
}
