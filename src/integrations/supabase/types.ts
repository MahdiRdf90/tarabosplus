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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      ai_consultations: {
        Row: {
          answer: string | null
          category: string
          created_at: string
          id: string
          question: string
          user_id: string
        }
        Insert: {
          answer?: string | null
          category: string
          created_at?: string
          id?: string
          question: string
          user_id: string
        }
        Update: {
          answer?: string | null
          category?: string
          created_at?: string
          id?: string
          question?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_recommendations: {
        Row: {
          created_at: string | null
          id: string
          is_seen: boolean | null
          match_score: number | null
          opportunity_id: string
          reason: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_seen?: boolean | null
          match_score?: number | null
          opportunity_id: string
          reason?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_seen?: boolean | null
          match_score?: number | null
          opportunity_id?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_recommendations_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_recommendations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_recommendations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          booking_date: string | null
          completion_date: string | null
          confirmation_date: string | null
          created_at: string | null
          id: string
          notes: string | null
          opportunity_id: string
          payment_status: string | null
          points_earned: number | null
          status: Database["public"]["Enums"]["booking_status"] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          booking_date?: string | null
          completion_date?: string | null
          confirmation_date?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          opportunity_id: string
          payment_status?: string | null
          points_earned?: number | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          booking_date?: string | null
          completion_date?: string | null
          confirmation_date?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          opportunity_id?: string
          payment_status?: string | null
          points_earned?: number | null
          status?: Database["public"]["Enums"]["booking_status"] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      consultant_availability: {
        Row: {
          consultant_id: string
          created_at: string
          day_of_week: number
          end_time: string
          id: string
          is_available: boolean | null
          start_time: string
        }
        Insert: {
          consultant_id: string
          created_at?: string
          day_of_week: number
          end_time: string
          id?: string
          is_available?: boolean | null
          start_time: string
        }
        Update: {
          consultant_id?: string
          created_at?: string
          day_of_week?: number
          end_time?: string
          id?: string
          is_available?: boolean | null
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "consultant_availability_consultant_id_fkey"
            columns: ["consultant_id"]
            isOneToOne: false
            referencedRelation: "consultants"
            referencedColumns: ["id"]
          },
        ]
      }
      consultants: {
        Row: {
          avatar_url: string | null
          bio: string | null
          bio_ar: string | null
          created_at: string
          full_name: string
          full_name_ar: string | null
          id: string
          is_active: boolean | null
          rating: number | null
          session_duration_minutes: number
          session_price: number
          session_types: string[] | null
          specialization: string
          specialization_ar: string | null
          total_reviews: number | null
          updated_at: string
          user_id: string | null
          years_of_experience: number
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          bio_ar?: string | null
          created_at?: string
          full_name: string
          full_name_ar?: string | null
          id?: string
          is_active?: boolean | null
          rating?: number | null
          session_duration_minutes?: number
          session_price?: number
          session_types?: string[] | null
          specialization: string
          specialization_ar?: string | null
          total_reviews?: number | null
          updated_at?: string
          user_id?: string | null
          years_of_experience?: number
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          bio_ar?: string | null
          created_at?: string
          full_name?: string
          full_name_ar?: string | null
          id?: string
          is_active?: boolean | null
          rating?: number | null
          session_duration_minutes?: number
          session_price?: number
          session_types?: string[] | null
          specialization?: string
          specialization_ar?: string | null
          total_reviews?: number | null
          updated_at?: string
          user_id?: string | null
          years_of_experience?: number
        }
        Relationships: []
      }
      consultation_pricing: {
        Row: {
          created_at: string
          duration_minutes: number
          id: string
          is_active: boolean | null
          price: number
          session_type: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          duration_minutes: number
          id?: string
          is_active?: boolean | null
          price: number
          session_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          duration_minutes?: number
          id?: string
          is_active?: boolean | null
          price?: number
          session_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      course_enrollments: {
        Row: {
          amount: number
          completed_at: string | null
          course_id: string
          course_title: string
          created_at: string
          enrolled_at: string | null
          id: string
          payment_method: string | null
          payment_status: string
          transaction_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount: number
          completed_at?: string | null
          course_id: string
          course_title: string
          created_at?: string
          enrolled_at?: string | null
          id?: string
          payment_method?: string | null
          payment_status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount?: number
          completed_at?: string | null
          course_id?: string
          course_title?: string
          created_at?: string
          enrolled_at?: string | null
          id?: string
          payment_method?: string | null
          payment_status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          link: string | null
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message: string
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          link?: string | null
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      opportunities: {
        Row: {
          available_spots: number | null
          benefits: string[] | null
          city: string
          created_at: string | null
          description: string | null
          domain: string
          duration_weeks: number | null
          end_date: string | null
          id: string
          is_active: boolean | null
          max_spots: number | null
          organization_id: string | null
          price: number | null
          rating: number | null
          requirements: string[] | null
          start_date: string | null
          title: string
          type: string
          updated_at: string | null
        }
        Insert: {
          available_spots?: number | null
          benefits?: string[] | null
          city: string
          created_at?: string | null
          description?: string | null
          domain: string
          duration_weeks?: number | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          max_spots?: number | null
          organization_id?: string | null
          price?: number | null
          rating?: number | null
          requirements?: string[] | null
          start_date?: string | null
          title: string
          type: string
          updated_at?: string | null
        }
        Update: {
          available_spots?: number | null
          benefits?: string[] | null
          city?: string
          created_at?: string | null
          description?: string | null
          domain?: string
          duration_weeks?: number | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          max_spots?: number | null
          organization_id?: string | null
          price?: number | null
          rating?: number | null
          requirements?: string[] | null
          start_date?: string | null
          title?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "opportunities_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunities_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      paid_consultations: {
        Row: {
          amount: number
          consultant_id: string
          consultant_notes: string | null
          created_at: string
          duration_minutes: number | null
          id: string
          payment_method: string | null
          payment_status: string
          scheduled_date: string
          scheduled_time: string
          session_type: string
          status: string
          updated_at: string
          user_id: string
          user_notes: string | null
        }
        Insert: {
          amount: number
          consultant_id: string
          consultant_notes?: string | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          payment_method?: string | null
          payment_status?: string
          scheduled_date: string
          scheduled_time: string
          session_type?: string
          status?: string
          updated_at?: string
          user_id: string
          user_notes?: string | null
        }
        Update: {
          amount?: number
          consultant_id?: string
          consultant_notes?: string | null
          created_at?: string
          duration_minutes?: number | null
          id?: string
          payment_method?: string | null
          payment_status?: string
          scheduled_date?: string
          scheduled_time?: string
          session_type?: string
          status?: string
          updated_at?: string
          user_id?: string
          user_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "paid_consultations_consultant_id_fkey"
            columns: ["consultant_id"]
            isOneToOne: false
            referencedRelation: "consultants"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          badges: string[] | null
          bio: string | null
          city: string | null
          created_at: string | null
          cv_url: string | null
          education_level: string | null
          email: string | null
          field_of_study: string | null
          full_name: string | null
          graduation_year: number | null
          id: string
          is_public: boolean | null
          level: number | null
          phone: string | null
          points: number | null
          preferred_cities: string[] | null
          preferred_domains: string[] | null
          role: Database["public"]["Enums"]["user_role"]
          share_id: string | null
          skills: string[] | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          badges?: string[] | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          cv_url?: string | null
          education_level?: string | null
          email?: string | null
          field_of_study?: string | null
          full_name?: string | null
          graduation_year?: number | null
          id?: string
          is_public?: boolean | null
          level?: number | null
          phone?: string | null
          points?: number | null
          preferred_cities?: string[] | null
          preferred_domains?: string[] | null
          role?: Database["public"]["Enums"]["user_role"]
          share_id?: string | null
          skills?: string[] | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          badges?: string[] | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          cv_url?: string | null
          education_level?: string | null
          email?: string | null
          field_of_study?: string | null
          full_name?: string | null
          graduation_year?: number | null
          id?: string
          is_public?: boolean | null
          level?: number | null
          phone?: string | null
          points?: number | null
          preferred_cities?: string[] | null
          preferred_domains?: string[] | null
          role?: Database["public"]["Enums"]["user_role"]
          share_id?: string | null
          skills?: string[] | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      resumes: {
        Row: {
          created_at: string
          id: string
          is_public: boolean | null
          resume_data: Json
          share_id: string | null
          template: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_public?: boolean | null
          resume_data?: Json
          share_id?: string | null
          template?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_public?: boolean | null
          resume_data?: Json
          share_id?: string | null
          template?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          booking_id: string | null
          comment: string | null
          created_at: string | null
          id: string
          is_verified: boolean | null
          opportunity_id: string
          rating: number
          user_id: string
        }
        Insert: {
          booking_id?: string | null
          comment?: string | null
          created_at?: string | null
          id?: string
          is_verified?: boolean | null
          opportunity_id: string
          rating: number
          user_id: string
        }
        Update: {
          booking_id?: string | null
          comment?: string | null
          created_at?: string | null
          id?: string
          is_verified?: boolean | null
          opportunity_id?: string
          rating?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "opportunities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_exports: {
        Row: {
          columns: string[]
          created_at: string
          email: string
          frequency: string
          id: string
          is_active: boolean
          last_sent_at: string | null
          next_send_at: string
          report_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          columns?: string[]
          created_at?: string
          email: string
          frequency: string
          id?: string
          is_active?: boolean
          last_sent_at?: string | null
          next_send_at: string
          report_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          columns?: string[]
          created_at?: string
          email?: string
          frequency?: string
          id?: string
          is_active?: boolean
          last_sent_at?: string | null
          next_send_at?: string
          report_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      trainee_evaluations: {
        Row: {
          areas_for_improvement: string | null
          booking_id: string
          communication_rating: number | null
          created_at: string
          evaluator_id: string
          general_comment: string | null
          id: string
          initiative_rating: number | null
          overall_rating: number
          punctuality_rating: number | null
          strengths: string | null
          teamwork_rating: number | null
          technical_skills_rating: number | null
          trainee_id: string
          updated_at: string
          would_recommend: boolean | null
        }
        Insert: {
          areas_for_improvement?: string | null
          booking_id: string
          communication_rating?: number | null
          created_at?: string
          evaluator_id: string
          general_comment?: string | null
          id?: string
          initiative_rating?: number | null
          overall_rating: number
          punctuality_rating?: number | null
          strengths?: string | null
          teamwork_rating?: number | null
          technical_skills_rating?: number | null
          trainee_id: string
          updated_at?: string
          would_recommend?: boolean | null
        }
        Update: {
          areas_for_improvement?: string | null
          booking_id?: string
          communication_rating?: number | null
          created_at?: string
          evaluator_id?: string
          general_comment?: string | null
          id?: string
          initiative_rating?: number | null
          overall_rating?: number
          punctuality_rating?: number | null
          strengths?: string | null
          teamwork_rating?: number | null
          technical_skills_rating?: number | null
          trainee_id?: string
          updated_at?: string
          would_recommend?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "trainee_evaluations_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: true
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trainee_evaluations_evaluator_id_fkey"
            columns: ["evaluator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trainee_evaluations_evaluator_id_fkey"
            columns: ["evaluator_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trainee_evaluations_trainee_id_fkey"
            columns: ["trainee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trainee_evaluations_trainee_id_fkey"
            columns: ["trainee_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      user_progress: {
        Row: {
          action_description: string | null
          action_type: string
          badge_earned: string | null
          created_at: string | null
          id: string
          points_earned: number | null
          user_id: string
        }
        Insert: {
          action_description?: string | null
          action_type: string
          badge_earned?: string | null
          created_at?: string | null
          id?: string
          points_earned?: number | null
          user_id: string
        }
        Update: {
          action_description?: string | null
          action_type?: string
          badge_earned?: string | null
          created_at?: string | null
          id?: string
          points_earned?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles_public"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      profiles_public: {
        Row: {
          avatar_url: string | null
          badges: string[] | null
          bio: string | null
          city: string | null
          created_at: string | null
          education_level: string | null
          field_of_study: string | null
          full_name: string | null
          id: string | null
          is_public: boolean | null
          level: number | null
          points: number | null
          role: Database["public"]["Enums"]["user_role"] | null
          share_id: string | null
          skills: string[] | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          avatar_url?: string | null
          badges?: string[] | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          education_level?: string | null
          field_of_study?: string | null
          full_name?: string | null
          id?: string | null
          is_public?: boolean | null
          level?: number | null
          points?: number | null
          role?: Database["public"]["Enums"]["user_role"] | null
          share_id?: string | null
          skills?: string[] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          avatar_url?: string | null
          badges?: string[] | null
          bio?: string | null
          city?: string | null
          created_at?: string | null
          education_level?: string | null
          field_of_study?: string | null
          full_name?: string | null
          id?: string | null
          is_public?: boolean | null
          level?: number | null
          points?: number | null
          role?: Database["public"]["Enums"]["user_role"] | null
          share_id?: string | null
          skills?: string[] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      award_points: {
        Args: {
          p_action_type: string
          p_badge?: string
          p_description: string
          p_points: number
          p_user_id: string
        }
        Returns: undefined
      }
      can_ask_free_consultation: { Args: { p_user_id: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      booking_status: "pending" | "confirmed" | "completed" | "cancelled"
      user_role: "student" | "organization" | "admin"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "moderator", "user"],
      booking_status: ["pending", "confirmed", "completed", "cancelled"],
      user_role: ["student", "organization", "admin"],
    },
  },
} as const
