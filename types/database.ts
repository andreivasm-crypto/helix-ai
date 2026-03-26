export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          full_name: string | null
          avatar_url: string | null
          age: number | null
          weight_kg: number | null
          goals: string | null
          experience_level: 'beginner' | 'intermediate' | 'advanced' | null
          notification_email: boolean
          notification_push: boolean
        }
        Insert: {
          id: string
          created_at?: string
          updated_at?: string
          full_name?: string | null
          avatar_url?: string | null
          age?: number | null
          weight_kg?: number | null
          goals?: string | null
          experience_level?: 'beginner' | 'intermediate' | 'advanced' | null
          notification_email?: boolean
          notification_push?: boolean
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          full_name?: string | null
          avatar_url?: string | null
          age?: number | null
          weight_kg?: number | null
          goals?: string | null
          experience_level?: 'beginner' | 'intermediate' | 'advanced' | null
          notification_email?: boolean
          notification_push?: boolean
        }
        Relationships: []
      }
      peptide_library: {
        Row: {
          id: string
          created_at: string
          name: string
          slug: string
          category: string
          description: string
          benefits: string[]
          dosing_range: string
          half_life: string
          injection_sites: string[]
          reconstitution_guide: string
          stacking_notes: string | null
          references: Json
          image_url: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          name: string
          slug: string
          category: string
          description: string
          benefits: string[]
          dosing_range: string
          half_life: string
          injection_sites: string[]
          reconstitution_guide: string
          stacking_notes?: string | null
          references?: Json
          image_url?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          name?: string
          slug?: string
          category?: string
          description?: string
          benefits?: string[]
          dosing_range?: string
          half_life?: string
          injection_sites?: string[]
          reconstitution_guide?: string
          stacking_notes?: string | null
          references?: Json
          image_url?: string | null
        }
        Relationships: []
      }
      injection_logs: {
        Row: {
          id: string
          created_at: string
          user_id: string
          logged_at: string
          peptides: Json
          injection_site: string
          notes: string | null
          photo_url: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          user_id: string
          logged_at: string
          peptides: Json
          injection_site: string
          notes?: string | null
          photo_url?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          user_id?: string
          logged_at?: string
          peptides?: Json
          injection_site?: string
          notes?: string | null
          photo_url?: string | null
        }
        Relationships: []
      }
      chat_sessions: {
        Row: {
          id: string
          created_at: string
          updated_at: string
          user_id: string
          title: string | null
          messages: Json
        }
        Insert: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id: string
          title?: string | null
          messages?: Json
        }
        Update: {
          id?: string
          created_at?: string
          updated_at?: string
          user_id?: string
          title?: string | null
          messages?: Json
        }
        Relationships: []
      }
      reminders: {
        Row: {
          id: string
          created_at: string
          user_id: string
          peptide_name: string
          frequency: 'daily' | 'eod' | 'twice_weekly' | 'weekly' | 'custom'
          custom_days: number[] | null
          next_shot: string
          time_of_day: string
          enabled: boolean
          notes: string | null
        }
        Insert: {
          id?: string
          created_at?: string
          user_id: string
          peptide_name: string
          frequency: 'daily' | 'eod' | 'twice_weekly' | 'weekly' | 'custom'
          custom_days?: number[] | null
          next_shot: string
          time_of_day?: string
          enabled?: boolean
          notes?: string | null
        }
        Update: {
          id?: string
          created_at?: string
          user_id?: string
          peptide_name?: string
          frequency?: 'daily' | 'eod' | 'twice_weekly' | 'weekly' | 'custom'
          custom_days?: number[] | null
          next_shot?: string
          time_of_day?: string
          enabled?: boolean
          notes?: string | null
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          id: string
          created_at: string
          user_id: string
          entry_date: string
          title: string | null
          content: string | null
          mood: number | null
          energy: number | null
          sleep_hours: number | null
          weight_kg: number | null
          photo_urls: string[]
          tags: string[]
        }
        Insert: {
          id?: string
          created_at?: string
          user_id: string
          entry_date?: string
          title?: string | null
          content?: string | null
          mood?: number | null
          energy?: number | null
          sleep_hours?: number | null
          weight_kg?: number | null
          photo_urls?: string[]
          tags?: string[]
        }
        Update: {
          id?: string
          created_at?: string
          user_id?: string
          entry_date?: string
          title?: string | null
          content?: string | null
          mood?: number | null
          energy?: number | null
          sleep_hours?: number | null
          weight_kg?: number | null
          photo_urls?: string[]
          tags?: string[]
        }
        Relationships: []
      }
    }
    Views: Record<string, never>

    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type PeptideLibrary = Database['public']['Tables']['peptide_library']['Row']
export type InjectionLog = Database['public']['Tables']['injection_logs']['Row']
export type ChatSession = Database['public']['Tables']['chat_sessions']['Row']
export type Reminder = Database['public']['Tables']['reminders']['Row']
export type JournalEntry = Database['public']['Tables']['journal_entries']['Row']

export interface InjectionPeptide {
  name: string
  dose_mg: number
  unit: 'mg' | 'mcg' | 'iu'
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface PubMedRef {
  title: string
  pmid?: string
  doi?: string
  year?: number
}
