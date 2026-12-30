export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      archives: {
        Row: {
          checksum: string
          created_at: string
          created_by: string | null
          cutoff_date: string
          file_name: string
          household_id: string
          id: string
          restored_at: string | null
          row_counts: Json
        }
        Insert: {
          checksum: string
          created_at?: string
          created_by?: string | null
          cutoff_date: string
          file_name: string
          household_id?: string
          id?: string
          restored_at?: string | null
          row_counts: Json
        }
        Update: {
          checksum?: string
          created_at?: string
          created_by?: string | null
          cutoff_date?: string
          file_name?: string
          household_id?: string
          id?: string
          restored_at?: string | null
          row_counts?: Json
        }
        Relationships: [
          {
            foreignKeyName: "archives_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      budgets: {
        Row: {
          category_id: string
          category_kind: string
          created_at: string
          currency: string
          household_id: string
          id: string
          limit_cents: number
          month: string
        }
        Insert: {
          category_id: string
          category_kind?: string
          created_at?: string
          currency: string
          household_id?: string
          id?: string
          limit_cents: number
          month: string
        }
        Update: {
          category_id?: string
          category_kind?: string
          created_at?: string
          currency?: string
          household_id?: string
          id?: string
          limit_cents?: number
          month?: string
        }
        Relationships: [
          {
            foreignKeyName: "budgets_household_id_category_id_category_kind_fkey"
            columns: ["household_id","category_id","category_kind"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["household_id","id","kind"]
          },
          {
            foreignKeyName: "budgets_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          archived_at: string | null
          color_token: string
          created_at: string
          household_id: string
          icon: string
          id: string
          kind: string
          name: string
        }
        Insert: {
          archived_at?: string | null
          color_token: string
          created_at?: string
          household_id?: string
          icon: string
          id?: string
          kind: string
          name: string
        }
        Update: {
          archived_at?: string | null
          color_token?: string
          created_at?: string
          household_id?: string
          icon?: string
          id?: string
          kind?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "categories_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      goals: {
        Row: {
          completed_at: string | null
          created_at: string
          currency: string
          deadline: string | null
          household_id: string
          icon: string
          id: string
          name: string
          target_cents: number
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          currency: string
          deadline?: string | null
          household_id?: string
          icon?: string
          id?: string
          name: string
          target_cents: number
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          currency?: string
          deadline?: string | null
          household_id?: string
          icon?: string
          id?: string
          name?: string
          target_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "goals_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      household_members: {
        Row: {
          color_token: string
          created_at: string
          display_name: string
          household_id: string
          id: string
          user_id: string | null
        }
        Insert: {
          color_token?: string
          created_at?: string
          display_name: string
          household_id: string
          id?: string
          user_id?: string | null
        }
        Update: {
          color_token?: string
          created_at?: string
          display_name?: string
          household_id?: string
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "household_members_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      households: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      installment_plans: {
        Row: {
          category_id: string
          category_kind: string
          created_at: string
          created_by: string | null
          currency: string
          description: string
          first_due_month: string
          household_id: string
          id: string
          installments_count: number
          paid_by: string
          payment_method_id: string
          purchased_on: string
          scope: string
          total_cents: number
        }
        Insert: {
          category_id: string
          category_kind?: string
          created_at?: string
          created_by?: string | null
          currency: string
          description?: string
          first_due_month: string
          household_id?: string
          id?: string
          installments_count: number
          paid_by: string
          payment_method_id: string
          purchased_on: string
          scope?: string
          total_cents: number
        }
        Update: {
          category_id?: string
          category_kind?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          description?: string
          first_due_month?: string
          household_id?: string
          id?: string
          installments_count?: number
          paid_by?: string
          payment_method_id?: string
          purchased_on?: string
          scope?: string
          total_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "installment_plans_household_id_category_id_category_kind_fkey"
            columns: ["household_id","category_id","category_kind"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["household_id","id","kind"]
          },
          {
            foreignKeyName: "installment_plans_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "installment_plans_household_id_paid_by_fkey"
            columns: ["household_id","paid_by"]
            isOneToOne: false
            referencedRelation: "household_members"
            referencedColumns: ["household_id","id"]
          },
          {
            foreignKeyName: "installment_plans_household_id_payment_method_id_fkey"
            columns: ["household_id","payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["household_id","id"]
          },
        ]
      }
      installments: {
        Row: {
          amount_cents: number
          created_at: string
          due_month: string
          household_id: string
          id: string
          number: number
          plan_id: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          due_month: string
          household_id?: string
          id?: string
          number: number
          plan_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          due_month?: string
          household_id?: string
          id?: string
          number?: number
          plan_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "installments_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "installments_household_id_plan_id_fkey"
            columns: ["household_id","plan_id"]
            isOneToOne: false
            referencedRelation: "installment_plans"
            referencedColumns: ["household_id","id"]
          },
        ]
      }
      loan_payments: {
        Row: {
          amount_cents: number
          created_at: string
          household_id: string
          id: string
          loan_id: string
          occurred_on: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          household_id?: string
          id?: string
          loan_id: string
          occurred_on: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          household_id?: string
          id?: string
          loan_id?: string
          occurred_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "loan_payments_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loan_payments_household_id_loan_id_fkey"
            columns: ["household_id","loan_id"]
            isOneToOne: false
            referencedRelation: "loans"
            referencedColumns: ["household_id","id"]
          },
        ]
      }
      loans: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          direction: string
          due_on: string | null
          household_id: string
          id: string
          installments_count: number
          moves_cash: boolean
          occurred_on: string
          person_name: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          currency: string
          direction: string
          due_on?: string | null
          household_id?: string
          id?: string
          installments_count?: number
          moves_cash?: boolean
          occurred_on: string
          person_name: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          direction?: string
          due_on?: string | null
          household_id?: string
          id?: string
          installments_count?: number
          moves_cash?: boolean
          occurred_on?: string
          person_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "loans_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      monthly_summaries: {
        Row: {
          archive_id: string
          category_id: string | null
          created_at: string
          currency: string
          household_id: string
          id: string
          kind: string
          month: string
          total_cents: number
        }
        Insert: {
          archive_id: string
          category_id?: string | null
          created_at?: string
          currency: string
          household_id?: string
          id?: string
          kind: string
          month: string
          total_cents: number
        }
        Update: {
          archive_id?: string
          category_id?: string | null
          created_at?: string
          currency?: string
          household_id?: string
          id?: string
          kind?: string
          month?: string
          total_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "monthly_summaries_household_id_archive_id_fkey"
            columns: ["household_id","archive_id"]
            isOneToOne: false
            referencedRelation: "archives"
            referencedColumns: ["household_id","id"]
          },
          {
            foreignKeyName: "monthly_summaries_household_id_category_id_fkey"
            columns: ["household_id","category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["household_id","id"]
          },
          {
            foreignKeyName: "monthly_summaries_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_methods: {
        Row: {
          archived_at: string | null
          closing_day: number | null
          created_at: string
          due_day: number | null
          household_id: string
          id: string
          name: string
          owner_id: string | null
          type: string
        }
        Insert: {
          archived_at?: string | null
          closing_day?: number | null
          created_at?: string
          due_day?: number | null
          household_id?: string
          id?: string
          name: string
          owner_id?: string | null
          type: string
        }
        Update: {
          archived_at?: string | null
          closing_day?: number | null
          created_at?: string
          due_day?: number | null
          household_id?: string
          id?: string
          name?: string
          owner_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_methods_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_methods_household_id_owner_id_fkey"
            columns: ["household_id","owner_id"]
            isOneToOne: false
            referencedRelation: "household_members"
            referencedColumns: ["household_id","id"]
          },
        ]
      }
      recurring_occurrences: {
        Row: {
          created_at: string
          household_id: string
          id: string
          month: string
          rule_id: string
          transaction_id: string | null
        }
        Insert: {
          created_at?: string
          household_id?: string
          id?: string
          month: string
          rule_id: string
          transaction_id?: string | null
        }
        Update: {
          created_at?: string
          household_id?: string
          id?: string
          month?: string
          rule_id?: string
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recurring_occurrences_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recurring_occurrences_household_id_rule_id_fkey"
            columns: ["household_id","rule_id"]
            isOneToOne: false
            referencedRelation: "recurring_rules"
            referencedColumns: ["household_id","id"]
          },
          {
            foreignKeyName: "recurring_occurrences_household_id_transaction_id_fkey"
            columns: ["household_id","transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["household_id","id"]
          },
        ]
      }
      recurring_rules: {
        Row: {
          active: boolean
          category_id: string
          category_kind: string
          created_at: string
          currency: string
          description: string
          due_day: number
          estimated_cents: number
          household_id: string
          id: string
        }
        Insert: {
          active?: boolean
          category_id: string
          category_kind?: string
          created_at?: string
          currency: string
          description: string
          due_day: number
          estimated_cents: number
          household_id?: string
          id?: string
        }
        Update: {
          active?: boolean
          category_id?: string
          category_kind?: string
          created_at?: string
          currency?: string
          description?: string
          due_day?: number
          estimated_cents?: number
          household_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recurring_rules_household_id_category_id_category_kind_fkey"
            columns: ["household_id","category_id","category_kind"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["household_id","id","kind"]
          },
          {
            foreignKeyName: "recurring_rules_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      savings_movements: {
        Row: {
          amount_cents: number
          cost_ars_cents: number | null
          created_at: string
          currency: string
          direction: string
          goal_id: string | null
          household_id: string
          id: string
          occurred_on: string
        }
        Insert: {
          amount_cents: number
          cost_ars_cents?: number | null
          created_at?: string
          currency: string
          direction: string
          goal_id?: string | null
          household_id?: string
          id?: string
          occurred_on: string
        }
        Update: {
          amount_cents?: number
          cost_ars_cents?: number | null
          created_at?: string
          currency?: string
          direction?: string
          goal_id?: string | null
          household_id?: string
          id?: string
          occurred_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "savings_movements_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "savings_movements_household_id_goal_id_currency_fkey"
            columns: ["household_id","goal_id","currency"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["household_id","id","currency"]
          },
        ]
      }
      transactions: {
        Row: {
          amount_cents: number
          category_id: string
          created_at: string
          created_by: string | null
          currency: string
          household_id: string
          id: string
          kind: string
          note: string
          occurred_on: string
          paid_by: string
          payment_method_id: string
          scope: string
        }
        Insert: {
          amount_cents: number
          category_id: string
          created_at?: string
          created_by?: string | null
          currency: string
          household_id?: string
          id?: string
          kind: string
          note?: string
          occurred_on: string
          paid_by: string
          payment_method_id: string
          scope?: string
        }
        Update: {
          amount_cents?: number
          category_id?: string
          created_at?: string
          created_by?: string | null
          currency?: string
          household_id?: string
          id?: string
          kind?: string
          note?: string
          occurred_on?: string
          paid_by?: string
          payment_method_id?: string
          scope?: string
        }
        Relationships: [
          {
            foreignKeyName: "transactions_household_id_category_id_kind_fkey"
            columns: ["household_id","category_id","kind"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["household_id","id","kind"]
          },
          {
            foreignKeyName: "transactions_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_household_id_paid_by_fkey"
            columns: ["household_id","paid_by"]
            isOneToOne: false
            referencedRelation: "household_members"
            referencedColumns: ["household_id","id"]
          },
          {
            foreignKeyName: "transactions_household_id_payment_method_id_fkey"
            columns: ["household_id","payment_method_id"]
            isOneToOne: false
            referencedRelation: "payment_methods"
            referencedColumns: ["household_id","id"]
          },
        ]
      }
    }
    Views: {
      ledger_entries: {
        Row: {
          amount_cents: number | null
          category_id: string | null
          created_at: string | null
          currency: string | null
          description: string | null
          household_id: string | null
          id: string | null
          installment_number: number | null
          installments_count: number | null
          kind: string | null
          month: string | null
          occurred_on: string | null
          paid_by: string | null
          payment_method_id: string | null
          scope: string | null
          source: string | null
          source_id: string | null
        }
        Relationships: []
      }
      loan_balances: {
        Row: {
          amount_cents: number | null
          created_at: string | null
          currency: string | null
          direction: string | null
          due_on: string | null
          household_id: string | null
          id: string | null
          installments_count: number | null
          moves_cash: boolean | null
          occurred_on: string | null
          paid_cents: number | null
          person_name: string | null
        }
        Relationships: []
      }
      loan_flows: {
        Row: {
          amount_cents: number | null
          currency: string | null
          household_id: string | null
          id: string | null
          kind: string | null
          loan_id: string | null
          month: string | null
          occurred_on: string | null
          person_name: string | null
          source: string | null
        }
        Relationships: []
      }
      monthly_totals: {
        Row: {
          category_id: string | null
          currency: string | null
          household_id: string | null
          kind: string | null
          month: string | null
          total_cents: number | null
        }
        Relationships: []
      }
      savings_balances: {
        Row: {
          balance_cents: number | null
          currency: string | null
          goal_id: string | null
          household_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      archivable_rows: {
        Args: {
          p_cutoff: string
        }
        Returns: Json
      }
      archive_period: {
        Args: {
          p_cutoff: string
          p_row_counts: Json
          p_fingerprint: string
          p_file_name: string
        }
        Returns: string
      }
      count_rows: {
        Args: {
          p_data: Json
        }
        Returns: Json
      }
      create_installment_plan: {
        Args: {
          p_description: string
          p_total_cents: number
          p_currency: string
          p_installments_count: number
          p_purchased_on: string
          p_first_due_month: string
          p_category_id: string
          p_payment_method_id: string
          p_paid_by: string
          p_scope: string
          p_id?: string
        }
        Returns: string
      }
      current_household_id: {
        Args: never
        Returns: string
      }
      export_archive: {
        Args: {
          p_cutoff: string
        }
        Returns: Json
      }
      export_backup: {
        Args: never
        Returns: Json
      }
      is_household_member: {
        Args: {
          p_household_id: string
        }
        Returns: boolean
      }
      pay_recurring: {
        Args: {
          p_rule_id: string
          p_month: string
          p_amount_cents: number
          p_occurred_on: string
          p_payment_method_id: string
          p_paid_by: string
        }
        Returns: string
      }
      restore_backup: {
        Args: {
          p_data: Json
          p_exported_at: string
          p_fingerprint?: string
        }
        Returns: Json
      }
      update_installment_plan: {
        Args: {
          p_id: string
          p_description: string
          p_total_cents: number
          p_currency: string
          p_installments_count: number
          p_purchased_on: string
          p_first_due_month: string
          p_category_id: string
          p_payment_method_id: string
          p_paid_by: string
          p_scope: string
        }
        Returns: string
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
