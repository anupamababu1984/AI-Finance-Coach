import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { saveProfile } from '../lib/db.js'
import { emptyAmountRow, emptyDebtRow, formToProfile, profileToForm } from '../lib/profileShape.js'
import { Field, NumberInput } from './Field.jsx'
import RowList from './RowList.jsx'
import { ErrorNotice, Notice, Spinner } from './Status.jsx'

const RISK_LEVELS = [
  ['low', 'Low'],
  ['moderate', 'Moderate'],
  ['high', 'High'],
]

const nameAndAmount = (placeholder, amountLabel) => [
  { key: 'label', label: 'Name', type: 'text', placeholder },
  { key: 'amount', label: amountLabel, type: 'number' },
]

const DEBT_COLUMNS = [
  { key: 'label', label: 'Name', type: 'text', placeholder: 'e.g. Credit card' },
  { key: 'balance', label: 'Balance', type: 'number' },
  { key: 'interestRate', label: 'Interest rate (%)', type: 'number' },
]

export default function ProfileForm({ profile }) {
  const { user } = useAuth()
  const [form, setForm] = useState(() => profileToForm(profile))
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)

  const set = (key) => (value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setSaved(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setSaved(false)
    setError(null)
    try {
      const row = await saveProfile(user.id, formToProfile(form))
      setForm(profileToForm(row))
      setSaved(true)
    } catch (cause) {
      setError(cause)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={saving} className="space-y-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Monthly income">
            <NumberInput value={form.monthlyIncome} onChange={set('monthlyIncome')} />
          </Field>
          <Field label="Monthly variable expenses" hint="Groceries, fuel, eating out">
            <NumberInput value={form.variableExpenses} onChange={set('variableExpenses')} />
          </Field>
          <Field label="Current savings">
            <NumberInput value={form.currentSavings} onChange={set('currentSavings')} />
          </Field>
        </div>

        <RowList
          title="Monthly fixed expenses"
          columns={nameAndAmount('e.g. Rent', 'Amount per month')}
          rows={form.fixedExpenses}
          onChange={set('fixedExpenses')}
          createRow={emptyAmountRow}
          addLabel="Add expense"
        />
        <RowList
          title="Investments"
          columns={nameAndAmount('e.g. 401k', 'Current value')}
          rows={form.investments}
          onChange={set('investments')}
          createRow={emptyAmountRow}
          addLabel="Add investment"
        />
        <RowList
          title="Debts"
          columns={DEBT_COLUMNS}
          rows={form.debts}
          onChange={set('debts')}
          createRow={emptyDebtRow}
          addLabel="Add debt"
        />

        <fieldset>
          <legend className="font-medium">Risk tolerance</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {RISK_LEVELS.map(([value, label]) => (
              <label key={value} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="riskTolerance"
                  className="size-4 accent-teal-800"
                  value={value}
                  checked={form.riskTolerance === value}
                  onChange={() => set('riskTolerance')(value)}
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-4">
          {error && <ErrorNotice title="Your profile wasn't saved" error={error} />}
          {saved && <Notice tone="success">Profile saved.</Notice>}
          <button type="submit" className="btn btn-primary">
            {saving && <Spinner className="size-4" />}
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </fieldset>
    </form>
  )
}
