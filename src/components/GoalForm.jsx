import { useId, useState } from 'react'
import { toKey, toLabel } from '../lib/profileShape.js'
import { Field, NumberInput } from './Field.jsx'
import { ErrorNotice, Spinner } from './Status.jsx'

const SUGGESTED_TYPES = ['Emergency fund', 'Debt payoff', 'Invest']

function priorityOptions(goal) {
  const options = ['primary', 'secondary']
  // Goals created elsewhere can have another priority (long_term). Keep it when editing them.
  if (goal?.priority && !options.includes(goal.priority)) options.push(goal.priority)
  return options
}

/** Form for a new goal, or for an existing one when goal is given. */
export default function GoalForm({ goal, onSave, onCancel }) {
  const typesId = useId()
  const [type, setType] = useState(toLabel(goal?.type))
  const [description, setDescription] = useState(goal?.description ?? '')
  const [targetAmount, setTargetAmount] = useState(String(goal?.target_amount ?? ''))
  const [timeframe, setTimeframe] = useState(String(goal?.timeframe_months ?? ''))
  const [priority, setPriority] = useState(goal?.priority ?? 'primary')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const key = toKey(type)
      if (!key) throw new Error('Give the goal a type, such as "Emergency fund".')
      // The parent closes this form once the goal is saved.
      await onSave({
        type: key,
        description: description.trim() || null,
        target_amount: Number(targetAmount),
        timeframe_months: Number(timeframe),
        priority,
      })
    } catch (cause) {
      setError(cause)
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-6">
        <Field label="Goal type" className="sm:col-span-3">
          <input
            required
            list={typesId}
            placeholder="e.g. Emergency fund"
            className="input"
            value={type}
            onChange={(event) => setType(event.target.value)}
          />
          <datalist id={typesId}>
            {SUGGESTED_TYPES.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </Field>
        <Field label="Description (optional)" className="sm:col-span-3">
          <input className="input" value={description} onChange={(event) => setDescription(event.target.value)} />
        </Field>
        <Field label="Target amount" className="sm:col-span-2">
          <NumberInput value={targetAmount} onChange={setTargetAmount} />
        </Field>
        <Field label="Timeframe (months)" className="sm:col-span-2">
          <NumberInput value={timeframe} onChange={setTimeframe} min="1" step="1" inputMode="numeric" />
        </Field>
        <Field label="Priority" className="sm:col-span-2">
          <select className="input" value={priority} onChange={(event) => setPriority(event.target.value)}>
            {priorityOptions(goal).map((value) => (
              <option key={value} value={value}>
                {toLabel(value)}
              </option>
            ))}
          </select>
        </Field>
        {error && (
          <div className="sm:col-span-6">
            <ErrorNotice title="The goal wasn't saved" error={error} />
          </div>
        )}
        <div className="flex gap-3 sm:col-span-6">
          <button type="submit" className="btn btn-primary">
            {saving && <Spinner className="size-4" />}
            {saving ? 'Saving…' : 'Save goal'}
          </button>
          <button type="button" onClick={onCancel} className="btn btn-quiet">
            Cancel
          </button>
        </div>
      </fieldset>
    </form>
  )
}
