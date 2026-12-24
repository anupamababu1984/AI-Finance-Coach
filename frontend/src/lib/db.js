import { supabase } from './supabase.js'

const UNIQUE_VIOLATION = '23505'

export const ALREADY_RATED = "You've already given feedback on this plan"

function unwrap({ data, error }) {
  if (error) throw error
  return data
}

// --- Financial profile ---

export async function getCurrentProfile(userId) {
  return unwrap(
    await supabase
      .from('financial_profiles')
      .select('*')
      .eq('user_id', userId)
      .eq('is_current', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  )
}

/** Retires the previous current profile and inserts the new one as current. */
export async function saveProfile(userId, profile) {
  const retired = unwrap(
    await supabase
      .from('financial_profiles')
      .update({ is_current: false })
      .eq('user_id', userId)
      .eq('is_current', true)
      .select('id'),
  )

  const { data, error } = await supabase
    .from('financial_profiles')
    .insert({ ...profile, user_id: userId, is_current: true })
    .select()
    .single()

  if (error) {
    // Don't leave the user without a current profile because the insert failed.
    if (retired.length > 0) {
      const restore = await supabase
        .from('financial_profiles')
        .update({ is_current: true })
        .eq('user_id', userId)
        .in('id', retired.map((row) => row.id))
      if (restore.error) {
        throw new Error(
          `${error.message}. Your previous profile also couldn't be restored as current, so please save again.`,
        )
      }
    }
    throw error
  }
  return data
}

// --- Goals ---

export async function listActiveGoals(userId) {
  return unwrap(
    await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('created_at', { ascending: true }),
  )
}

export async function createGoal(userId, goal) {
  return unwrap(
    await supabase
      .from('goals')
      .insert({ ...goal, user_id: userId, status: 'active' })
      .select()
      .single(),
  )
}

export async function updateGoal(userId, goalId, goal) {
  const rows = unwrap(
    await supabase.from('goals').update(goal).eq('id', goalId).eq('user_id', userId).select(),
  )
  // Row Level Security filters rows instead of raising an error.
  if (rows.length === 0) throw new Error("The goal wasn't changed. The database may not allow editing goals.")
  return rows[0]
}

export async function deleteGoal(userId, goalId) {
  const rows = unwrap(
    await supabase.from('goals').delete().eq('id', goalId).eq('user_id', userId).select('id'),
  )
  if (rows.length === 0) throw new Error("The goal wasn't removed. The database may not allow deleting goals.")
}

// --- Plans ---

export async function getLatestActivePlan(userId) {
  return unwrap(
    await supabase
      .from('plans')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  )
}

export async function listPlans(userId) {
  return unwrap(
    await supabase
      .from('plans')
      .select('id, version, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
  )
}

export async function getPlan(userId, planId) {
  return unwrap(
    await supabase.from('plans').select('*').eq('user_id', userId).eq('id', planId).maybeSingle(),
  )
}

export async function getScores(planId) {
  return unwrap(
    await supabase
      .from('hhh_scores')
      .select('*')
      .eq('plan_id', planId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  )
}

// --- Feedback ---

export async function getFeedback(userId, planId) {
  return unwrap(
    await supabase
      .from('feedback')
      .select('*')
      .eq('user_id', userId)
      .eq('plan_id', planId)
      .maybeSingle(),
  )
}

export async function createFeedback(userId, planId, { rating, comment }) {
  const { data, error } = await supabase
    .from('feedback')
    .insert({ user_id: userId, plan_id: planId, rating, comment: comment || null })
    .select()
    .single()
  if (error?.code === UNIQUE_VIOLATION) throw new Error(ALREADY_RATED, { cause: error })
  if (error) throw error
  return data
}
