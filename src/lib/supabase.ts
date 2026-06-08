import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '')

export const isConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export interface WaitlistEntry {
  id?: string
  email: string
  created_at?: string
}

export interface SurveyResponse {
  id?: string
  email?: string
  role: string
  team_size: string
  pain_score: number
  current_tools: string
  biggest_challenge: string
  willingness_to_pay: string
  created_at?: string
}
