import { describe, expect, it } from 'vitest'
import { formToProfile, profileToForm, rowsToAmounts, toKey } from './profileShape.js'

const stored = {
  monthly_income: 6000,
  monthly_fixed_expenses: { rent: 1600, loan_emi: 700 },
  monthly_variable_expenses: 900,
  current_savings: 5000,
  investments: { '401k': 15000 },
  debts: [
    { type: 'car_loan', balance: 12000, interest_rate: 4.5 },
    { type: 'credit_card', balance: 3000, interest_rate: 19 },
  ],
  risk_tolerance: 'moderate',
}

describe('profile form conversion', () => {
  it('round-trips a stored profile without changing its shape', () => {
    expect(formToProfile(profileToForm(stored))).toEqual(stored)
  })

  it('stores names in snake_case', () => {
    expect(toKey('  Car insurance (monthly) ')).toBe('car_insurance_monthly')
  })

  it('stores empty sections as an empty object or array', () => {
    const form = { ...profileToForm(stored), fixedExpenses: [], investments: [], debts: [] }
    expect(formToProfile(form)).toMatchObject({ monthly_fixed_expenses: {}, investments: {}, debts: [] })
  })

  it('rejects duplicate names, unnamed rows and invalid amounts', () => {
    const row = (label, amount) => ({ label, amount })
    expect(() => rowsToAmounts([row('Rent', '1'), row('rent ', '2')], 'fixed expenses')).toThrow('more than once')
    expect(() => rowsToAmounts([row(' ', '1')], 'fixed expenses')).toThrow('a name')
    expect(() => rowsToAmounts([row('Rent', '')], 'fixed expenses')).toThrow('0 or more')
    expect(() => rowsToAmounts([row('Rent', '-1')], 'fixed expenses')).toThrow('0 or more')
  })
})
