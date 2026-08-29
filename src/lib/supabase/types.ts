// Minimal hand-maintained slice of the main Flow app's schema — only the
// tables this app actually reads/writes. Kept in sync manually with
// approval-flow/src/lib/supabase/types.ts; there is no shared package
// between the two repos.

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & {
          id: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
        Relationships: [];
      };
      organizations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          plan: "starter" | "growth" | "scale" | null;
          plan_selected_at: string | null;
          created_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["organizations"]["Row"]
        > & { name: string; slug: string };
        Update: Partial<Database["public"]["Tables"]["organizations"]["Row"]>;
        Relationships: [];
      };
      organization_members: {
        Row: {
          id: string;
          organization_id: string;
          user_id: string;
          role: "admin" | "user" | "auditor";
          created_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["organization_members"]["Row"]
        > & { organization_id: string; user_id: string; role: string };
        Update: Partial<
          Database["public"]["Tables"]["organization_members"]["Row"]
        >;
        Relationships: [];
      };
      invoices: {
        Row: {
          id: string;
          organization_id: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["invoices"]["Row"]> & {
          organization_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["invoices"]["Row"]>;
        Relationships: [];
      };
      usage_events: {
        Row: {
          id: string;
          organization_id: string;
          document_name: string;
          source: "email" | "manual";
          created_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["usage_events"]["Row"]
        > & { organization_id: string; document_name: string };
        Update: Partial<Database["public"]["Tables"]["usage_events"]["Row"]>;
        Relationships: [];
      };
      llm_usage_events: {
        Row: {
          id: string;
          organization_id: string;
          purpose: "extract" | "classify";
          model: string;
          prompt_tokens: number | null;
          completion_tokens: number | null;
          total_tokens: number | null;
          cost_usd: number | null;
          created_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["llm_usage_events"]["Row"]
        > & { organization_id: string; purpose: string; model: string };
        Update: Partial<
          Database["public"]["Tables"]["llm_usage_events"]["Row"]
        >;
        Relationships: [];
      };
      feature_flags: {
        Row: {
          key: string;
          description: string | null;
          global_enabled: boolean;
          updated_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["feature_flags"]["Row"]
        > & { key: string };
        Update: Partial<Database["public"]["Tables"]["feature_flags"]["Row"]>;
        Relationships: [];
      };
      feature_flag_overrides: {
        Row: {
          id: string;
          flag_key: string;
          organization_id: string;
          enabled: boolean;
          updated_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["feature_flag_overrides"]["Row"]
        > & { flag_key: string; organization_id: string; enabled: boolean };
        Update: Partial<
          Database["public"]["Tables"]["feature_flag_overrides"]["Row"]
        >;
        Relationships: [];
      };
      support_messages: {
        Row: {
          id: string;
          organization_id: string;
          author_id: string | null;
          body: string;
          created_at: string;
        };
        Insert: Partial<
          Database["public"]["Tables"]["support_messages"]["Row"]
        > & { organization_id: string; body: string };
        Update: Partial<
          Database["public"]["Tables"]["support_messages"]["Row"]
        >;
        Relationships: [];
      };
      support_thread_state: {
        Row: {
          organization_id: string;
          last_read_at: string | null;
        };
        Insert: Partial<
          Database["public"]["Tables"]["support_thread_state"]["Row"]
        > & { organization_id: string };
        Update: Partial<
          Database["public"]["Tables"]["support_thread_state"]["Row"]
        >;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
