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

const AVATARS = 'avatars'

function fail (error: { message: string } | null) {
  if (error) {
    throw new Error(error.message)
  }
}

async function setAvatarUrl (userId: string, url: string | null) {
  fail((await supabase.from('profiles').update({ avatar_url: url }).eq('id', userId)).error)
  fail((await supabase.auth.updateUser({ data: { avatar_url: url } })).error)
}

/** Every file in the user's avatar folder except `keep` */
async function removeOldAvatars (userId: string, keep?: string) {
  const { data, error } = await supabase.storage.from(AVATARS).list(userId)
  fail(error)
  const old = (data ?? []).map(f => `${userId}/${f.name}`).filter(path => path !== keep)
  if (old.length > 0) {
    fail((await supabase.storage.from(AVATARS).remove(old)).error)
  }
}

/** Upload an (already resized) picture and make it the user's avatar. Returns its public URL. */
export async function uploadAvatar (userId: string, image: Blob) {
  // A new name per upload, so browsers and CDNs never show a cached old picture
  const path = `${userId}/${Date.now()}.webp`
  fail((await supabase.storage.from(AVATARS).upload(path, image, { contentType: 'image/webp', cacheControl: '31536000' })).error)
  const url = supabase.storage.from(AVATARS).getPublicUrl(path).data.publicUrl
  await setAvatarUrl(userId, url)
  await removeOldAvatars(userId, path)
  return url
}

export async function removeAvatar (userId: string) {
  await setAvatarUrl(userId, null)
  await removeOldAvatars(userId)
}

/** Supabase emails a confirmation link to the old and the new address; the change applies once confirmed. */
export async function changeEmail (email: string) {
  fail((await supabase.auth.updateUser({ email: email.trim() }, { emailRedirectTo: `${location.origin}/auth/callback` })).error)
}

export async function changePassword (password: string) {
  fail((await supabase.auth.updateUser({ password })).error)
}
