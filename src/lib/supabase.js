import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

export async function getProfile(email) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', email)
    .single()
  
  if (error) return null
  return data
}

export async function createProfile(profile) {
  const { data, error } = await supabase
    .from('profiles')
    .insert([profile])
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function updateProfile(email, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('email', email)
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function createTransaction(tx) {
  const { data, error } = await supabase
    .from('transactions')
    .insert([tx])
    .select()
    .single()
  
  if (error) throw error
  return data
}

export async function getTransactions(email) {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .or(`from_email.eq.${email},to_email.eq.${email}`)
    .order('created_at', { ascending: false })
  
  if (error) return []
  return data
}