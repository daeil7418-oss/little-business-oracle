export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      action_checklists: {
        Row: {
          admin_note: string
          audience: string
          created_at: string
          done: boolean
          id: string
          sort_order: number
          status: string
          target_date: string | null
          title: string
          user_id: string
        }
        Insert: {
          admin_note?: string
          audience?: string
          created_at?: string
          done?: boolean
          id?: string
          sort_order?: number
          status?: string
          target_date?: string | null
          title: string
          user_id: string
        }
        Update: {
          admin_note?: string
          audience?: string
          created_at?: string
          done?: boolean
          id?: string
          sort_order?: number
          status?: string
          target_date?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      analysis_preferences: {
        Row: {
          grouping: string
          period: string
          updated_at: string
          user_id: string
        }
        Insert: {
          grouping?: string
          period?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          grouping?: string
          period?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      applications: {
        Row: {
          applicant_type: string
          application_number: string
          areas: string[]
          attachments: Json
          business_name: string
          concern: string
          consent: boolean
          consent_record: Json | null
          consult_method: string
          consultation_purpose: string
          consultation_schedule: Json
          created_at: string
          diagnosis_id: string | null
          id: string
          industry: string
          kind: string
          lecture_title: string | null
          material_request_message: string
          name: string
          phone: string
          preferred_date: string | null
          preferred_schedule_text: string
          preferred_slot: string | null
          rejection_reason: string
          status: string
          user_id: string | null
        }
        Insert: {
          applicant_type: string
          application_number?: string
          areas?: string[]
          attachments?: Json
          business_name?: string
          concern?: string
          consent?: boolean
          consent_record?: Json | null
          consult_method?: string
          consultation_purpose?: string
          consultation_schedule?: Json
          created_at?: string
          diagnosis_id?: string | null
          id?: string
          industry?: string
          kind: string
          lecture_title?: string | null
          material_request_message?: string
          name: string
          phone: string
          preferred_date?: string | null
          preferred_schedule_text?: string
          preferred_slot?: string | null
          rejection_reason?: string
          status?: string
          user_id?: string | null
        }
        Update: {
          applicant_type?: string
          application_number?: string
          areas?: string[]
          attachments?: Json
          business_name?: string
          concern?: string
          consent?: boolean
          consent_record?: Json | null
          consult_method?: string
          consultation_purpose?: string
          consultation_schedule?: Json
          created_at?: string
          diagnosis_id?: string | null
          id?: string
          industry?: string
          kind?: string
          lecture_title?: string | null
          material_request_message?: string
          name?: string
          phone?: string
          preferred_date?: string | null
          preferred_schedule_text?: string
          preferred_slot?: string | null
          rejection_reason?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "applications_diagnosis_id_fkey"
            columns: ["diagnosis_id"]
            isOneToOne: true
            referencedRelation: "startup_diagnostics"
            referencedColumns: ["id"]
          },
        ]
      }
      client_inventory_uploads: {
        Row: {
          application_id: string
          created_at: string
          file_name: string
          id: string
          inventory: Json
        }
        Insert: {
          application_id: string
          created_at?: string
          file_name: string
          id?: string
          inventory: Json
        }
        Update: {
          application_id?: string
          created_at?: string
          file_name?: string
          id?: string
          inventory?: Json
        }
        Relationships: [
          {
            foreignKeyName: "client_inventory_uploads_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      client_report_reviews: {
        Row: {
          analysis_opinions: Json
          application_id: string
          confirmed_at: string | null
          consultant_comment: string
          created_at: string
          revised_report: Json | null
          updated_at: string
        }
        Insert: {
          analysis_opinions?: Json
          application_id: string
          confirmed_at?: string | null
          consultant_comment?: string
          created_at?: string
          revised_report?: Json | null
          updated_at?: string
        }
        Update: {
          analysis_opinions?: Json
          application_id?: string
          confirmed_at?: string | null
          consultant_comment?: string
          created_at?: string
          revised_report?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_report_reviews_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: true
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      client_sales_uploads: {
        Row: {
          application_id: string
          created_at: string
          file_name: string
          id: string
          sales: Json
        }
        Insert: {
          application_id: string
          created_at?: string
          file_name: string
          id?: string
          sales: Json
        }
        Update: {
          application_id?: string
          created_at?: string
          file_name?: string
          id?: string
          sales?: Json
        }
        Relationships: [
          {
            foreignKeyName: "client_sales_uploads_application_id_fkey"
            columns: ["application_id"]
            isOneToOne: false
            referencedRelation: "applications"
            referencedColumns: ["id"]
          },
        ]
      }
      consultation_messages: {
        Row: {
          created_at: string
          id: string
          parts: Json
          role: string
          topic: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          parts: Json
          role: string
          topic?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          parts?: Json
          role?: string
          topic?: string
          user_id?: string
        }
        Relationships: []
      }
      contact_inquiries: {
        Row: {
          created_at: string
          handled: boolean
          id: string
          message: string
          name: string
          phone: string
        }
        Insert: {
          created_at?: string
          handled?: boolean
          id?: string
          message: string
          name: string
          phone: string
        }
        Update: {
          created_at?: string
          handled?: boolean
          id?: string
          message?: string
          name?: string
          phone?: string
        }
        Relationships: []
      }
      customer_reviews: {
        Row: {
          consent_confirmed: boolean
          content: string
          created_at: string
          display_name: string
          id: string
          is_published: boolean
        }
        Insert: {
          consent_confirmed?: boolean
          content: string
          created_at?: string
          display_name: string
          id?: string
          is_published?: boolean
        }
        Update: {
          consent_confirmed?: boolean
          content?: string
          created_at?: string
          display_name?: string
          id?: string
          is_published?: boolean
        }
        Relationships: []
      }
      daily_briefings: {
        Row: {
          briefing_date: string
          content: string
          created_at: string
          id: string
          source_summary: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          briefing_date: string
          content: string
          created_at?: string
          id?: string
          source_summary?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          briefing_date?: string
          content?: string
          created_at?: string
          id?: string
          source_summary?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      inventory_uploads: {
        Row: {
          created_at: string
          file_name: string
          id: string
          inventory: Json
          user_id: string
        }
        Insert: {
          created_at?: string
          file_name: string
          id?: string
          inventory: Json
          user_id?: string
        }
        Update: {
          created_at?: string
          file_name?: string
          id?: string
          inventory?: Json
          user_id?: string
        }
        Relationships: []
      }
      sales_uploads: {
        Row: {
          created_at: string
          file_name: string
          id: string
          sales: Json
          user_id: string
        }
        Insert: {
          created_at?: string
          file_name: string
          id?: string
          sales: Json
          user_id?: string
        }
        Update: {
          created_at?: string
          file_name?: string
          id?: string
          sales?: Json
          user_id?: string
        }
        Relationships: []
      }
      service_price_proposals: {
        Row: {
          amount: number
          confirmed: boolean
          deliverable: string
          is_published: boolean
          key: string
          monthly: boolean
          name: string
          scope: string
          sort_order: number
          starting_from: boolean
          tax_note: string
        }
        Insert: {
          amount: number
          confirmed?: boolean
          deliverable: string
          is_published?: boolean
          key: string
          monthly?: boolean
          name: string
          scope: string
          sort_order?: number
          starting_from?: boolean
          tax_note?: string
        }
        Update: {
          amount?: number
          confirmed?: boolean
          deliverable?: string
          is_published?: boolean
          key?: string
          monthly?: boolean
          name?: string
          scope?: string
          sort_order?: number
          starting_from?: boolean
          tax_note?: string
        }
        Relationships: []
      }
      service_products: {
        Row: {
          details: string
          id: string
          is_active: boolean
          name: string
          price_label: string
          sort_order: number
          summary: string
          updated_at: string
        }
        Insert: {
          details?: string
          id?: string
          is_active?: boolean
          name: string
          price_label?: string
          sort_order?: number
          summary?: string
          updated_at?: string
        }
        Update: {
          details?: string
          id?: string
          is_active?: boolean
          name?: string
          price_label?: string
          sort_order?: number
          summary?: string
          updated_at?: string
        }
        Relationships: []
      }
      startup_diagnostics: {
        Row: {
          admin_note: string
          answers: Json
          application_number: string
          consent: boolean
          consent_record: Json | null
          consult_method: string
          consult_region: string
          created_at: string
          email: string | null
          id: string
          message: string
          name: string
          phone: string
          preferred_date: string | null
          preferred_time: string | null
          revised_report: Json | null
          status: string
          updated_at: string
        }
        Insert: {
          admin_note?: string
          answers?: Json
          application_number?: string
          consent?: boolean
          consent_record?: Json | null
          consult_method: string
          consult_region?: string
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          name: string
          phone: string
          preferred_date?: string | null
          preferred_time?: string | null
          revised_report?: Json | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_note?: string
          answers?: Json
          application_number?: string
          consent?: boolean
          consent_record?: Json | null
          consult_method?: string
          consult_region?: string
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          name?: string
          phone?: string
          preferred_date?: string | null
          preferred_time?: string | null
          revised_report?: Json | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_preferences: {
        Row: {
          annual_revenue: string
          business_age: string
          industry: string
          interests: string[]
          region: string
          updated_at: string
          user_id: string
        }
        Insert: {
          annual_revenue?: string
          business_age?: string
          industry?: string
          interests?: string[]
          region?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          annual_revenue?: string
          business_age?: string
          industry?: string
          interests?: string[]
          region?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
