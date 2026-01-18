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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          activity_type: string
          company_id: string | null
          contact_id: string | null
          created_at: string | null
          description: string | null
          entity_id: string
          entity_type: string
          id: string
          metadata: Json | null
          organization_id: string
          title: string
          user_id: string | null
        }
        Insert: {
          activity_type: string
          company_id?: string | null
          contact_id?: string | null
          created_at?: string | null
          description?: string | null
          entity_id: string
          entity_type: string
          id?: string
          metadata?: Json | null
          organization_id: string
          title: string
          user_id?: string | null
        }
        Update: {
          activity_type?: string
          company_id?: string | null
          contact_id?: string | null
          created_at?: string | null
          description?: string | null
          entity_id?: string
          entity_type?: string
          id?: string
          metadata?: Json | null
          organization_id?: string
          title?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activities_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_charges: {
        Row: {
          amount: number
          asaas_bank_slip_url: string | null
          asaas_charge_id: string | null
          asaas_payment_url: string | null
          asaas_pix_code: string | null
          asaas_pix_qrcode: string | null
          charge_number: string
          company_id: string
          contact_id: string | null
          contract_id: string | null
          created_at: string | null
          description: string
          due_date: string
          fine: number | null
          id: string
          interest: number | null
          notes: string | null
          organization_id: string
          paid_at: string | null
          paid_value: number | null
          payment_method: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          asaas_bank_slip_url?: string | null
          asaas_charge_id?: string | null
          asaas_payment_url?: string | null
          asaas_pix_code?: string | null
          asaas_pix_qrcode?: string | null
          charge_number: string
          company_id: string
          contact_id?: string | null
          contract_id?: string | null
          created_at?: string | null
          description: string
          due_date: string
          fine?: number | null
          id?: string
          interest?: number | null
          notes?: string | null
          organization_id: string
          paid_at?: string | null
          paid_value?: number | null
          payment_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          asaas_bank_slip_url?: string | null
          asaas_charge_id?: string | null
          asaas_payment_url?: string | null
          asaas_pix_code?: string | null
          asaas_pix_qrcode?: string | null
          charge_number?: string
          company_id?: string
          contact_id?: string | null
          contract_id?: string | null
          created_at?: string | null
          description?: string
          due_date?: string
          fine?: number | null
          id?: string
          interest?: number | null
          notes?: string | null
          organization_id?: string
          paid_at?: string | null
          paid_value?: number | null
          payment_method?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "billing_charges_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_charges_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_charges_contract_id_fkey"
            columns: ["contract_id"]
            isOneToOne: false
            referencedRelation: "contracts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_charges_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_events: {
        Row: {
          attendees: Json | null
          color: string | null
          company_id: string | null
          contact_id: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          end_time: string
          google_calendar_event_id: string | null
          google_calendar_id: string | null
          google_meet_link: string | null
          id: string
          is_all_day: boolean | null
          is_recurring: boolean | null
          location: string | null
          organization_id: string
          organizer_id: string | null
          recurrence_rule: string | null
          start_time: string
          status: string | null
          tags: string[] | null
          task_id: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          attendees?: Json | null
          color?: string | null
          company_id?: string | null
          contact_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_time: string
          google_calendar_event_id?: string | null
          google_calendar_id?: string | null
          google_meet_link?: string | null
          id?: string
          is_all_day?: boolean | null
          is_recurring?: boolean | null
          location?: string | null
          organization_id: string
          organizer_id?: string | null
          recurrence_rule?: string | null
          start_time: string
          status?: string | null
          tags?: string[] | null
          task_id?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          attendees?: Json | null
          color?: string | null
          company_id?: string | null
          contact_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_time?: string
          google_calendar_event_id?: string | null
          google_calendar_id?: string | null
          google_meet_link?: string | null
          id?: string
          is_all_day?: boolean | null
          is_recurring?: boolean | null
          location?: string | null
          organization_id?: string
          organizer_id?: string | null
          recurrence_rule?: string | null
          start_time?: string
          status?: string | null
          tags?: string[] | null
          task_id?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_events_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_conversations: {
        Row: {
          assigned_to: string | null
          channel: string | null
          channel_identifier: string | null
          company_id: string | null
          contact_id: string | null
          created_at: string | null
          id: string
          last_message_at: string | null
          organization_id: string
          priority: string | null
          status: string | null
          tags: string[] | null
          title: string | null
          unread_count: number | null
          updated_at: string | null
          waha_instance_id: string | null
          whatsapp_session_id: string | null
        }
        Insert: {
          assigned_to?: string | null
          channel?: string | null
          channel_identifier?: string | null
          company_id?: string | null
          contact_id?: string | null
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          organization_id: string
          priority?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string | null
          unread_count?: number | null
          updated_at?: string | null
          waha_instance_id?: string | null
          whatsapp_session_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          channel?: string | null
          channel_identifier?: string | null
          company_id?: string | null
          contact_id?: string | null
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          organization_id?: string
          priority?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string | null
          unread_count?: number | null
          updated_at?: string | null
          waha_instance_id?: string | null
          whatsapp_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_conversations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_conversations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_conversations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          attachments: Json | null
          content: string | null
          content_type: string | null
          conversation_id: string
          created_at: string | null
          id: string
          is_deleted: boolean | null
          is_read: boolean | null
          organization_id: string
          quoted_message_id: string | null
          sender_id: string | null
          sender_type: string | null
          whatsapp_message_id: string | null
        }
        Insert: {
          attachments?: Json | null
          content?: string | null
          content_type?: string | null
          conversation_id: string
          created_at?: string | null
          id?: string
          is_deleted?: boolean | null
          is_read?: boolean | null
          organization_id: string
          quoted_message_id?: string | null
          sender_id?: string | null
          sender_type?: string | null
          whatsapp_message_id?: string | null
        }
        Update: {
          attachments?: Json | null
          content?: string | null
          content_type?: string | null
          conversation_id?: string
          created_at?: string | null
          id?: string
          is_deleted?: boolean | null
          is_read?: boolean | null
          organization_id?: string
          quoted_message_id?: string | null
          sender_id?: string | null
          sender_type?: string | null
          whatsapp_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_quoted_message_id_fkey"
            columns: ["quoted_message_id"]
            isOneToOne: false
            referencedRelation: "chat_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      contracts: {
        Row: {
          attachments: Json | null
          company_id: string
          contact_id: string | null
          content: string | null
          contract_number: string
          contract_value: number
          created_at: string | null
          created_by: string | null
          end_date: string | null
          id: string
          is_renewable: boolean | null
          notes: string | null
          organization_id: string
          proposal_id: string | null
          renewal_reminder_days: number | null
          signature_url: string | null
          signed_at: string | null
          signed_by: string | null
          signed_date: string | null
          start_date: string
          status: string | null
          template_id: string | null
          terms: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          attachments?: Json | null
          company_id: string
          contact_id?: string | null
          content?: string | null
          contract_number: string
          contract_value: number
          created_at?: string | null
          created_by?: string | null
          end_date?: string | null
          id?: string
          is_renewable?: boolean | null
          notes?: string | null
          organization_id: string
          proposal_id?: string | null
          renewal_reminder_days?: number | null
          signature_url?: string | null
          signed_at?: string | null
          signed_by?: string | null
          signed_date?: string | null
          start_date: string
          status?: string | null
          template_id?: string | null
          terms?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          attachments?: Json | null
          company_id?: string
          contact_id?: string | null
          content?: string | null
          contract_number?: string
          contract_value?: number
          created_at?: string | null
          created_by?: string | null
          end_date?: string | null
          id?: string
          is_renewable?: boolean | null
          notes?: string | null
          organization_id?: string
          proposal_id?: string | null
          renewal_reminder_days?: number | null
          signature_url?: string | null
          signed_at?: string | null
          signed_by?: string | null
          signed_date?: string | null
          start_date?: string
          status?: string | null
          template_id?: string | null
          terms?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contracts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_proposal_id_fkey"
            columns: ["proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contracts_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_companies: {
        Row: {
          address_city: string | null
          address_complement: string | null
          address_country: string | null
          address_neighborhood: string | null
          address_number: string | null
          address_state: string | null
          address_street: string | null
          address_zipcode: string | null
          annual_revenue: number | null
          company_size: string | null
          created_at: string | null
          created_by: string | null
          custom_fields: Json | null
          document: string | null
          document_type: string | null
          email: string | null
          id: string
          industry: string | null
          legal_name: string | null
          lifecycle_stage: string | null
          logo_url: string | null
          municipal_registration: string | null
          name: string
          notes: string | null
          organization_id: string
          owner_id: string | null
          phone: string | null
          rating: number | null
          source: string | null
          state_registration: string | null
          status: string | null
          tags: string[] | null
          tax_regime: string | null
          updated_at: string | null
          updated_by: string | null
          website: string | null
        }
        Insert: {
          address_city?: string | null
          address_complement?: string | null
          address_country?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          address_zipcode?: string | null
          annual_revenue?: number | null
          company_size?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_fields?: Json | null
          document?: string | null
          document_type?: string | null
          email?: string | null
          id?: string
          industry?: string | null
          legal_name?: string | null
          lifecycle_stage?: string | null
          logo_url?: string | null
          municipal_registration?: string | null
          name: string
          notes?: string | null
          organization_id: string
          owner_id?: string | null
          phone?: string | null
          rating?: number | null
          source?: string | null
          state_registration?: string | null
          status?: string | null
          tags?: string[] | null
          tax_regime?: string | null
          updated_at?: string | null
          updated_by?: string | null
          website?: string | null
        }
        Update: {
          address_city?: string | null
          address_complement?: string | null
          address_country?: string | null
          address_neighborhood?: string | null
          address_number?: string | null
          address_state?: string | null
          address_street?: string | null
          address_zipcode?: string | null
          annual_revenue?: number | null
          company_size?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_fields?: Json | null
          document?: string | null
          document_type?: string | null
          email?: string | null
          id?: string
          industry?: string | null
          legal_name?: string | null
          lifecycle_stage?: string | null
          logo_url?: string | null
          municipal_registration?: string | null
          name?: string
          notes?: string | null
          organization_id?: string
          owner_id?: string | null
          phone?: string | null
          rating?: number | null
          source?: string | null
          state_registration?: string | null
          status?: string | null
          tags?: string[] | null
          tax_regime?: string | null
          updated_at?: string | null
          updated_by?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_companies_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_contacts: {
        Row: {
          avatar_url: string | null
          company_id: string | null
          created_at: string | null
          created_by: string | null
          custom_fields: Json | null
          department: string | null
          email: string | null
          facebook_url: string | null
          first_name: string
          full_name: string | null
          id: string
          instagram_url: string | null
          is_decision_maker: boolean | null
          job_title: string | null
          last_name: string | null
          linkedin_url: string | null
          mobile: string | null
          notes: string | null
          organization_id: string
          owner_id: string | null
          phone: string | null
          status: string | null
          tags: string[] | null
          updated_at: string | null
          updated_by: string | null
          whatsapp: string | null
        }
        Insert: {
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_fields?: Json | null
          department?: string | null
          email?: string | null
          facebook_url?: string | null
          first_name: string
          full_name?: string | null
          id?: string
          instagram_url?: string | null
          is_decision_maker?: boolean | null
          job_title?: string | null
          last_name?: string | null
          linkedin_url?: string | null
          mobile?: string | null
          notes?: string | null
          organization_id: string
          owner_id?: string | null
          phone?: string | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
          updated_by?: string | null
          whatsapp?: string | null
        }
        Update: {
          avatar_url?: string | null
          company_id?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_fields?: Json | null
          department?: string | null
          email?: string | null
          facebook_url?: string | null
          first_name?: string
          full_name?: string | null
          id?: string
          instagram_url?: string | null
          is_decision_maker?: boolean | null
          job_title?: string | null
          last_name?: string | null
          linkedin_url?: string | null
          mobile?: string | null
          notes?: string | null
          organization_id?: string
          owner_id?: string | null
          phone?: string | null
          status?: string | null
          tags?: string[] | null
          updated_at?: string | null
          updated_by?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_contacts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "crm_contacts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      document_templates: {
        Row: {
          content: string
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          organization_id: string
          type: string | null
          updated_at: string | null
          variables: Json | null
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          organization_id: string
          type?: string | null
          updated_at?: string | null
          variables?: Json | null
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          organization_id?: string
          type?: string | null
          updated_at?: string | null
          variables?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "document_templates_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_accounts: {
        Row: {
          account_number: string | null
          agency: string | null
          bank_code: string | null
          bank_name: string | null
          created_at: string | null
          currency: string | null
          current_balance: number | null
          id: string
          initial_balance: number | null
          is_active: boolean | null
          name: string
          organization_id: string
          type: string | null
          updated_at: string | null
        }
        Insert: {
          account_number?: string | null
          agency?: string | null
          bank_code?: string | null
          bank_name?: string | null
          created_at?: string | null
          currency?: string | null
          current_balance?: number | null
          id?: string
          initial_balance?: number | null
          is_active?: boolean | null
          name: string
          organization_id: string
          type?: string | null
          updated_at?: string | null
        }
        Update: {
          account_number?: string | null
          agency?: string | null
          bank_code?: string | null
          bank_name?: string | null
          created_at?: string | null
          currency?: string | null
          current_balance?: number | null
          id?: string
          initial_balance?: number | null
          is_active?: boolean | null
          name?: string
          organization_id?: string
          type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_accounts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_categories: {
        Row: {
          color: string | null
          created_at: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          organization_id: string
          parent_id: string | null
          type: string
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          organization_id: string
          parent_id?: string | null
          type: string
        }
        Update: {
          color?: string | null
          created_at?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          organization_id?: string
          parent_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "financial_categories_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_transactions: {
        Row: {
          account_id: string | null
          amount: number
          attachments: Json | null
          category_id: string | null
          company_id: string | null
          contact_id: string | null
          cost_center: string | null
          created_at: string | null
          created_by: string | null
          description: string
          due_date: string | null
          id: string
          is_recurring: boolean | null
          notes: string | null
          organization_id: string
          paid_date: string | null
          project_id: string | null
          recurrence_end_date: string | null
          recurrence_type: string | null
          status: string | null
          tags: string[] | null
          transaction_date: string
          type: string
          updated_at: string | null
        }
        Insert: {
          account_id?: string | null
          amount: number
          attachments?: Json | null
          category_id?: string | null
          company_id?: string | null
          contact_id?: string | null
          cost_center?: string | null
          created_at?: string | null
          created_by?: string | null
          description: string
          due_date?: string | null
          id?: string
          is_recurring?: boolean | null
          notes?: string | null
          organization_id: string
          paid_date?: string | null
          project_id?: string | null
          recurrence_end_date?: string | null
          recurrence_type?: string | null
          status?: string | null
          tags?: string[] | null
          transaction_date: string
          type: string
          updated_at?: string | null
        }
        Update: {
          account_id?: string | null
          amount?: number
          attachments?: Json | null
          category_id?: string | null
          company_id?: string | null
          contact_id?: string | null
          cost_center?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string
          due_date?: string | null
          id?: string
          is_recurring?: boolean | null
          notes?: string | null
          organization_id?: string
          paid_date?: string | null
          project_id?: string | null
          recurrence_end_date?: string | null
          recurrence_type?: string | null
          status?: string | null
          tags?: string[] | null
          transaction_date?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "financial_transactions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "financial_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transactions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "financial_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transactions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transactions_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financial_transactions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      fiscal_invoices: {
        Row: {
          access_key: string | null
          amount: number
          asaas_invoice_id: string | null
          asaas_pdf_url: string | null
          asaas_xml_url: string | null
          charge_id: string | null
          company_id: string
          created_at: string | null
          description: string | null
          id: string
          invoice_number: string | null
          issue_date: string
          notes: string | null
          organization_id: string
          series: string | null
          status: string | null
          taxes: Json | null
          updated_at: string | null
        }
        Insert: {
          access_key?: string | null
          amount: number
          asaas_invoice_id?: string | null
          asaas_pdf_url?: string | null
          asaas_xml_url?: string | null
          charge_id?: string | null
          company_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          invoice_number?: string | null
          issue_date: string
          notes?: string | null
          organization_id: string
          series?: string | null
          status?: string | null
          taxes?: Json | null
          updated_at?: string | null
        }
        Update: {
          access_key?: string | null
          amount?: number
          asaas_invoice_id?: string | null
          asaas_pdf_url?: string | null
          asaas_xml_url?: string | null
          charge_id?: string | null
          company_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          invoice_number?: string | null
          issue_date?: string
          notes?: string | null
          organization_id?: string
          series?: string | null
          status?: string | null
          taxes?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fiscal_invoices_charge_id_fkey"
            columns: ["charge_id"]
            isOneToOne: false
            referencedRelation: "billing_charges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fiscal_invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fiscal_invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      kanban_cards: {
        Row: {
          assigned_to: string[] | null
          attachments: Json | null
          column_id: string
          company_id: string | null
          completed_at: string | null
          contact_id: string | null
          created_at: string | null
          created_by: string | null
          custom_fields: Json | null
          description: string | null
          due_date: string | null
          id: string
          is_archived: boolean | null
          organization_id: string
          owner_id: string | null
          pipeline_id: string
          position: number | null
          priority: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
          value: number | null
        }
        Insert: {
          assigned_to?: string[] | null
          attachments?: Json | null
          column_id: string
          company_id?: string | null
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_fields?: Json | null
          description?: string | null
          due_date?: string | null
          id?: string
          is_archived?: boolean | null
          organization_id: string
          owner_id?: string | null
          pipeline_id: string
          position?: number | null
          priority?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
          value?: number | null
        }
        Update: {
          assigned_to?: string[] | null
          attachments?: Json | null
          column_id?: string
          company_id?: string | null
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string | null
          created_by?: string | null
          custom_fields?: Json | null
          description?: string | null
          due_date?: string | null
          id?: string
          is_archived?: boolean | null
          organization_id?: string
          owner_id?: string | null
          pipeline_id?: string
          position?: number | null
          priority?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "kanban_cards_column_id_fkey"
            columns: ["column_id"]
            isOneToOne: false
            referencedRelation: "kanban_columns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kanban_cards_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kanban_cards_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kanban_cards_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kanban_cards_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "kanban_pipelines"
            referencedColumns: ["id"]
          },
        ]
      }
      kanban_columns: {
        Row: {
          automation_rules: Json | null
          color: string | null
          created_at: string | null
          id: string
          is_final_stage: boolean | null
          name: string
          pipeline_id: string
          position: number
        }
        Insert: {
          automation_rules?: Json | null
          color?: string | null
          created_at?: string | null
          id?: string
          is_final_stage?: boolean | null
          name: string
          pipeline_id: string
          position: number
        }
        Update: {
          automation_rules?: Json | null
          color?: string | null
          created_at?: string | null
          id?: string
          is_final_stage?: boolean | null
          name?: string
          pipeline_id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "kanban_columns_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "kanban_pipelines"
            referencedColumns: ["id"]
          },
        ]
      }
      kanban_pipelines: {
        Row: {
          color: string | null
          created_at: string | null
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
          organization_id: string
          position: number | null
          type: string | null
          updated_at: string | null
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          organization_id: string
          position?: number | null
          type?: string | null
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          organization_id?: string
          position?: number | null
          type?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kanban_pipelines_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_members: {
        Row: {
          created_at: string | null
          id: string
          invited_at: string | null
          is_active: boolean | null
          joined_at: string | null
          organization_id: string
          permissions: Json | null
          role: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          invited_at?: string | null
          is_active?: boolean | null
          joined_at?: string | null
          organization_id: string
          permissions?: Json | null
          role?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          invited_at?: string | null
          is_active?: boolean | null
          joined_at?: string | null
          organization_id?: string
          permissions?: Json | null
          role?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          plan: string | null
          settings: Json | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          plan?: string | null
          settings?: Json | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          plan?: string | null
          settings?: Json | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      proposals: {
        Row: {
          accepted_date: string | null
          attachments: Json | null
          company_id: string
          contact_id: string | null
          content: string | null
          created_at: string | null
          created_by: string | null
          discount: number | null
          expiry_date: string | null
          id: string
          issue_date: string
          items: Json | null
          notes: string | null
          organization_id: string
          proposal_number: string
          signature_url: string | null
          signed_at: string | null
          signed_by: string | null
          status: string | null
          subtotal: number
          tax: number | null
          template_id: string | null
          terms: string | null
          title: string
          total: number
          updated_at: string | null
        }
        Insert: {
          accepted_date?: string | null
          attachments?: Json | null
          company_id: string
          contact_id?: string | null
          content?: string | null
          created_at?: string | null
          created_by?: string | null
          discount?: number | null
          expiry_date?: string | null
          id?: string
          issue_date: string
          items?: Json | null
          notes?: string | null
          organization_id: string
          proposal_number: string
          signature_url?: string | null
          signed_at?: string | null
          signed_by?: string | null
          status?: string | null
          subtotal?: number
          tax?: number | null
          template_id?: string | null
          terms?: string | null
          title: string
          total?: number
          updated_at?: string | null
        }
        Update: {
          accepted_date?: string | null
          attachments?: Json | null
          company_id?: string
          contact_id?: string | null
          content?: string | null
          created_at?: string | null
          created_by?: string | null
          discount?: number | null
          expiry_date?: string | null
          id?: string
          issue_date?: string
          items?: Json | null
          notes?: string | null
          organization_id?: string
          proposal_number?: string
          signature_url?: string | null
          signed_at?: string | null
          signed_by?: string | null
          status?: string | null
          subtotal?: number
          tax?: number | null
          template_id?: string | null
          terms?: string | null
          title?: string
          total?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposals_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proposals_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          assigned_to: string | null
          attachments: Json | null
          company_id: string | null
          completed_at: string | null
          contact_id: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          due_date: string | null
          google_calendar_event_id: string | null
          google_calendar_synced_at: string | null
          id: string
          kanban_card_id: string | null
          organization_id: string
          parent_task_id: string | null
          priority: string | null
          start_date: string | null
          status: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          assigned_to?: string | null
          attachments?: Json | null
          company_id?: string | null
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          google_calendar_event_id?: string | null
          google_calendar_synced_at?: string | null
          id?: string
          kanban_card_id?: string | null
          organization_id: string
          parent_task_id?: string | null
          priority?: string | null
          start_date?: string | null
          status?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          attachments?: Json | null
          company_id?: string | null
          completed_at?: string | null
          contact_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          google_calendar_event_id?: string | null
          google_calendar_synced_at?: string | null
          id?: string
          kanban_card_id?: string | null
          organization_id?: string
          parent_task_id?: string | null
          priority?: string | null
          start_date?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "crm_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "crm_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_kanban_card_id_fkey"
            columns: ["kanban_card_id"]
            isOneToOne: false
            referencedRelation: "kanban_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_parent_task_id_fkey"
            columns: ["parent_task_id"]
            isOneToOne: false
            referencedRelation: "tasks"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_organization_id: { Args: never; Returns: string }
      is_organization_admin: { Args: { org_id: string }; Returns: boolean }
      is_organization_member: { Args: { org_id: string }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
