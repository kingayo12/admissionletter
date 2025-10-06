import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

export type Database = {
  public: {
    Tables: {
      students: {
        Row: {
          id: string
          admission_number: string
          student_name: string
          class: string
          year: string
          gender: string
          parent_guardian_name: string
          address: string
          phone_number: string
          created_at: string
          created_by: string
        }
        Insert: {
          id?: string
          admission_number: string
          student_name: string
          class: string
          year: string
          gender: string
          parent_guardian_name: string
          address: string
          phone_number: string
          created_at?: string
          created_by: string
        }
        Update: {
          id?: string
          admission_number?: string
          student_name?: string
          class?: string
          year?: string
          gender?: string
          parent_guardian_name?: string
          address?: string
          phone_number?: string
          created_at?: string
          created_by?: string
        }
      }
      admission_letters: {
        Row: {
          id: string
          student_id: string
          letter_content: string
          generated_at: string
          generated_by: string
          status: string
        }
        Insert: {
          id?: string
          student_id: string
          letter_content: string
          generated_at?: string
          generated_by: string
          status?: string
        }
        Update: {
          id?: string
          student_id?: string
          letter_content?: string
          generated_at?: string
          generated_by?: string
          status?: string
        }
      }
      school_settings: {
        Row: {
          id: string
          school_name: string
          school_logo: string | null
          principal_name: string
          school_address: string
          contact_email: string
          contact_phone: string
          updated_at: string
          updated_by: string
        }
        Insert: {
          id?: string
          school_name: string
          school_logo?: string | null
          principal_name: string
          school_address: string
          contact_email: string
          contact_phone: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          id?: string
          school_name?: string
          school_logo?: string | null
          principal_name?: string
          school_address?: string
          contact_email?: string
          contact_phone?: string
          updated_at?: string
          updated_by?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}