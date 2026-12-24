import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { createGoal, deleteGoal, updateGoal } from '../lib/db.js'
import { formatNumber } from '../lib/format.js'
import { toLabel } from '../lib/profileShape.js'
import GoalForm from './GoalForm.jsx'
import { ErrorNotice } from './Status.jsx'

function GoalItem({ goal, onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState(null)

  async function handleDelete() {
    setDeleting(true)
    setError(null)
    try {
      await onDelete()
    } catch (cause) {
      setError(cause)
      setDeleting(false)
      setConfirming(false)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="font-medium">{toLabel(goal.type)}</p>
          {goal.description && <p className="text-sm break-words text-slate-700">{goal.description}</p>}
          <p className="mt-1 text-sm text-slate-600">
            Target {formatNumber(goal.target_amount)} in {formatNumber(goal.timeframe_months)} months,{' '}
            {toLabel(goal.priority).toLowerCase()} priority
          </p>
        </div>
        <div className="-mx-2 flex">
          {confirming ? (
            <>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="btn px-2 text-red-800 hover:bg-red-50"
              >
                {deleting ? 'Removing…' : 'Remove goal'}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={deleting}
                className="btn btn-quiet"
              >
                Keep
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={onEdit} className="btn btn-quiet">
                Edit
              </button>
              <button type="button" onClick={() => setConfirming(true)} className="btn btn-quiet">
                Remove
              </button>
            </>
          )}
        </div>
      </div>
      {error && (
        <div className="mt-3">
          <ErrorNotice title="The goal wasn't removed" error={error} />
        </div>
      )}
    </>
  )
}

export default function GoalsSection({ initialGoals }) {
  const { user } = useAuth()
  const [goals, setGoals] = useState(initialGoals)
  // null, 'new', or the id of the goal being edited.
  const [editing, setEditing] = useState(null)

  async function handleCreate(values) {
    const goal = await createGoal(user.id, values)
    setGoals((current) => [...current, goal])
    setEditing(null)
  }

  async function handleUpdate(goalId, values) {
    const updated = await updateGoal(user.id, goalId, values)
    setGoals((current) => current.map((goal) => (goal.id === goalId ? updated : goal)))
    setEditing(null)
  }

  async function handleDelete(goalId) {
    await deleteGoal(user.id, goalId)
    setGoals((current) => current.filter((goal) => goal.id !== goalId))
  }

  return (
    <div className="space-y-4">
      {goals.length === 0 && editing !== 'new' && (
        <p className="text-sm text-slate-600">No goals yet. Add at least one so your plan has something to aim for.</p>
      )}
      {goals.length > 0 && (
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {goals.map((goal) => (
            <li key={goal.id} className="py-4">
              {editing === goal.id ? (
                <GoalForm
                  goal={goal}
                  onSave={(values) => handleUpdate(goal.id, values)}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <GoalItem goal={goal} onEdit={() => setEditing(goal.id)} onDelete={() => handleDelete(goal.id)} />
              )}
            </li>
          ))}
        </ul>
      )}
      {editing === 'new' ? (
        <GoalForm onSave={handleCreate} onCancel={() => setEditing(null)} />
      ) : (
        <button type="button" onClick={() => setEditing('new')} className="btn btn-secondary">
          Add goal
        </button>
      )}
    </div>
  )
}
