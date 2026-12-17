import { supabase } from '@/lib/supabase'

export const NAME_MAX = 80

export async function getProfile (userId: string) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  if (error) {
    throw new Error(error.message)
  }
  return data
}

/**
 * The player's name everywhere. Saved in the profile (a database trigger renames
 * their tournament entries) and in the account metadata (shown in the user menu).
 */
export async function updateDisplayName (userId: string, name: string) {
  const displayName = name.trim().slice(0, NAME_MAX)
  if (!displayName) {
    throw new Error('name_required')
  }
  const { error } = await supabase.from('profiles').update({ display_name: displayName }).eq('id', userId)
  if (error) {
    throw new Error(error.message)
  }
  const { error: authError } = await supabase.auth.updateUser({ data: { display_name: displayName } })
  if (authError) {
    throw new Error(authError.message)
  }
}
