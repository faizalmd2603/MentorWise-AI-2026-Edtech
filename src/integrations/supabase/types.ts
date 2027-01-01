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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      announcement_email_log: {
        Row: {
          announcement_id: string
          error_message: string | null
          id: string
          recipient_email: string
          sent_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          error_message?: string | null
          id?: string
          recipient_email: string
          sent_at?: string
          status: string
        }
        Update: {
          announcement_id?: string
          error_message?: string | null
          id?: string
          recipient_email?: string
          sent_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_email_log_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          author_id: string
          author_name: string
          body: string
          body_html: string | null
          created_at: string
          id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          author_name: string
          body: string
          body_html?: string | null
          created_at?: string
          id?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          author_name?: string
          body?: string
          body_html?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      api_usage_events: {
        Row: {
          duration_ms: number
          id: string
          input_tokens: number | null
          model: string
          operation: string
          output_tokens: number | null
          provider: string
          quota_reset: string | null
          recorded_at: string
          remaining_requests: number | null
          remaining_tokens: number | null
          status: number
          total_tokens: number | null
        }
        ComputedFields: never
        Insert: {
          duration_ms: number
          id?: string
          input_tokens?: number | null
          model: string
          operation: string
          output_tokens?: number | null
          provider: string
          quota_reset?: string | null
          recorded_at?: string
          remaining_requests?: number | null
          remaining_tokens?: number | null
          status: number
          total_tokens?: number | null
        }
        Update: {
          duration_ms?: number
          id?: string
          input_tokens?: number | null
          model?: string
          operation?: string
          output_tokens?: number | null
          provider?: string
          quota_reset?: string | null
          recorded_at?: string
          remaining_requests?: number | null
          remaining_tokens?: number | null
          status?: number
          total_tokens?: number | null
        }
        Relationships: []
      }
      articles: {
        Row: {
          content: string
          cover_image: string | null
          created_at: string
          excerpt: string | null
          focus_keyword: string | null
          id: string
          internal_link_slugs: NonNullable<Json>
          key_takeaways: NonNullable<Json>
          language_code: string
          language_name: string | null
          meta_description: string | null
          og_description: string | null
          og_title: string | null
          reading_time_minutes: number
          secondary_keywords: NonNullable<Json>
          slug: string
          status: string
          title: string
          updated_at: string
          website_domain: string | null
          word_count: number
        }
        ComputedFields: never
        Insert: {
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          focus_keyword?: string | null
          id?: string
          internal_link_slugs?: NonNullable<Json>
          key_takeaways?: NonNullable<Json>
          language_code?: string
          language_name?: string | null
          meta_description?: string | null
          og_description?: string | null
          og_title?: string | null
          reading_time_minutes?: number
          secondary_keywords?: NonNullable<Json>
          slug: string
          status?: string
          title: string
          updated_at?: string
          website_domain?: string | null
          word_count?: number
        }
        Update: {
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          focus_keyword?: string | null
          id?: string
          internal_link_slugs?: NonNullable<Json>
          key_takeaways?: NonNullable<Json>
          language_code?: string
          language_name?: string | null
          meta_description?: string | null
          og_description?: string | null
          og_title?: string | null
          reading_time_minutes?: number
          secondary_keywords?: NonNullable<Json>
          slug?: string
          status?: string
          title?: string
          updated_at?: string
          website_domain?: string | null
          word_count?: number
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          attachment_names: string[] | null
          content: string
          created_at: string
          id: string
          role: string
          search_query: string | null
          sources: Json | null
          thread_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_names?: string[] | null
          content?: string
          created_at?: string
          id?: string
          role: string
          search_query?: string | null
          sources?: Json | null
          thread_id: string
          user_id: string
        }
        Update: {
          attachment_names?: string[] | null
          content?: string
          created_at?: string
          id?: string
          role?: string
          search_query?: string | null
          sources?: Json | null
          thread_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_threads: {
        Row: {
          agent_id: string
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      contact_rate_limit: {
        Row: {
          count: number
          ip: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          ip: string
          window_start?: string
        }
        Update: {
          count?: number
          ip?: string
          window_start?: string
        }
        Relationships: []
      }
      email_otps: {
        Row: {
          attempts: number
          challenge_hash: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          otp_hash: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          challenge_hash?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          otp_hash: string
          used_at?: string | null
        }
        Update: {
          attempts?: number
          challenge_hash?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          otp_hash?: string
          used_at?: string | null
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      event_messages: {
        Row: {
          content: string
          created_at: string
          event_id: string
          id: string
          is_host: boolean
          kind: string
          user_id: string
          user_name: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          event_id: string
          id?: string
          is_host?: boolean
          kind?: string
          user_id: string
          user_name: string
        }
        Update: {
          content?: string
          created_at?: string
          event_id?: string
          id?: string
          is_host?: boolean
          kind?: string
          user_id?: string
          user_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_messages_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "live_events"
            referencedColumns: ["id"]
          },
        ]
      }
      live_events: {
        Row: {
          created_at: string
          description: string | null
          host_id: string
          host_name: string
          id: string
          meeting_url: string | null
          room_name: string
          scheduled_at: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          host_id: string
          host_name: string
          id?: string
          meeting_url?: string | null
          room_name: string
          scheduled_at?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          host_id?: string
          host_name?: string
          id?: string
          meeting_url?: string | null
          room_name?: string
          scheduled_at?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          age: number | null
          avatar_url: string | null
          contact_number: string | null
          created_at: string
          degree: string | null
          designation: string | null
          display_name: string | null
          email: string
          full_name: string | null
          id: string
          institute: string | null
          linkedin_url: string | null
          phone: string | null
          updated_at: string
          year_of_study: string | null
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          age?: number | null
          avatar_url?: string | null
          contact_number?: string | null
          created_at?: string
          degree?: string | null
          designation?: string | null
          display_name?: string | null
          email: string
          full_name?: string | null
          id: string
          institute?: string | null
          linkedin_url?: string | null
          phone?: string | null
          updated_at?: string
          year_of_study?: string | null
        }
        Update: {
          account_type?: string
          age?: number | null
          avatar_url?: string | null
          contact_number?: string | null
          created_at?: string
          degree?: string | null
          designation?: string | null
          display_name?: string | null
          email?: string
          full_name?: string | null
          id?: string
          institute?: string | null
          linkedin_url?: string | null
          phone?: string | null
          updated_at?: string
          year_of_study?: string | null
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          count: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          key: string
          window_start?: string
        }
        Update: {
          count?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      resume_drafts: {
        Row: {
          assistant_messages: NonNullable<Json>
          data: NonNullable<Json>
          template_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assistant_messages?: NonNullable<Json>
          data?: NonNullable<Json>
          template_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          assistant_messages?: NonNullable<Json>
          data?: NonNullable<Json>
          template_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      security_alerts: {
        Row: {
          kind: string
          last_sent_at: string
        }
        ComputedFields: never
        Insert: {
          kind: string
          last_sent_at?: string
        }
        Update: {
          kind?: string
          last_sent_at?: string
        }
        Relationships: []
      }
      security_events: {
        Row: {
          actor_email: string | null
          actor_id: string | null
          created_at: string
          detail: NonNullable<Json>
          id: number
          ip_hash: string | null
          kind: string
          severity: string
        }
        ComputedFields: never
        Insert: {
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          detail?: NonNullable<Json>
          id?: never
          ip_hash?: string | null
          kind: string
          severity?: string
        }
        Update: {
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          detail?: NonNullable<Json>
          id?: never
          ip_hash?: string | null
          kind?: string
          severity?: string
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      trial_usage: {
        Row: {
          count: number
          day: string
          visitor_key: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          day?: string
          visitor_key: string
        }
        Update: {
          count?: number
          day?: string
          visitor_key?: string
        }
        Relationships: []
      }
      user_reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          reason: string
          reported_user_id: string
          reporter_id: string
          resolved_at: string | null
          resolved_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reported_user_id: string
          reporter_id: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reported_user_id?: string
          reporter_id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      [_ in never]: never
    }
    Functions: {
      account_active: { Args: Record<PropertyKey, never>; Returns: boolean }
      api_usage_report: { Args: Record<PropertyKey, never>; Returns: Json }
      claim_security_alert: {
        Args: { p_cooldown_seconds: number; p_kind: string }
        Returns: boolean
      }
      consume_rate: {
        Args: { p_key: string; p_limit: number; p_window_seconds: number }
        Returns: boolean
      }
      consume_trial: {
        Args: { p_key: string; p_limit: number; p_site_limit: number }
        Returns: boolean
      }
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      log_security_event: {
        Args: {
          p_actor: string
          p_cap: number
          p_detail: Json
          p_email: string
          p_ip_hash: string
          p_kind: string
          p_severity: string
        }
        Returns: number
      }
      mfa_ok: { Args: Record<PropertyKey, never>; Returns: boolean }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      security_overview: { Args: { p_hours: number }; Returns: Json }
    }
    Enums: {
      app_role: "admin" | "member" | "team"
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
      app_role: ["admin", "member", "team"],
    },
  },
} as const
