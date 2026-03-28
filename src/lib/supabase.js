import { createClient } from '@supabase/supabase-js'

// Using environment variables or fallback to mock URLs for initial UI development
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mock-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'mock-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Mock Data Hook representing what would come from Supabase real-time
export const useMockData = () => {
  return {
    isMocking: true,
    message: "Data is currently mocked. Connect real Supabase instance in .env"
  }
}
