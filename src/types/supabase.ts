export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      account_deletion_requests: {
        Row: {
          cancel_reason: string | null
          created_at: string
          execute_after: string
          id: string
          processed_at: string | null
          requested_at: string
          status: Database["public"]["Enums"]["deletion_request_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          cancel_reason?: string | null
          created_at?: string
          execute_after: string
          id?: string
          processed_at?: string | null
          requested_at?: string
          status?: Database["public"]["Enums"]["deletion_request_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_reason?: string | null
          created_at?: string
          execute_after?: string
          id?: string
          processed_at?: string | null
          requested_at?: string
          status?: Database["public"]["Enums"]["deletion_request_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_deletion_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_events: {
        Row: {
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          event_type: string
          id: string
          payload: Json
          updated_at: string
        }
        Insert: {
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          event_type: string
          id?: string
          payload?: Json
          updated_at?: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          event_type?: string
          id?: string
          payload?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_role_permissions: {
        Row: {
          can_edit: boolean
          can_view: boolean
          role_slug: string
          section: string
        }
        Insert: {
          can_edit?: boolean
          can_view?: boolean
          role_slug: string
          section: string
        }
        Update: {
          can_edit?: boolean
          can_view?: boolean
          role_slug?: string
          section?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_role_permissions_role_slug_fkey"
            columns: ["role_slug"]
            isOneToOne: false
            referencedRelation: "admin_roles"
            referencedColumns: ["slug"]
          },
          {
            foreignKeyName: "admin_role_permissions_section_fkey"
            columns: ["section"]
            isOneToOne: false
            referencedRelation: "admin_sections"
            referencedColumns: ["slug"]
          },
        ]
      }
      admin_roles: {
        Row: {
          created_at: string
          description: string | null
          is_system: boolean
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          is_system?: boolean
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          is_system?: boolean
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_sections: {
        Row: {
          label: string
          slug: string
          sort_order: number
        }
        Insert: {
          label: string
          slug: string
          sort_order?: number
        }
        Update: {
          label?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      attendance_marks: {
        Row: {
          accuracy_m: number | null
          captured_by: string | null
          client_uuid: string | null
          created_at: string
          distance_m: number | null
          employee_id: string
          id: string
          lat: number | null
          lng: number | null
          location_status: string
          mark_date: string
          mark_type: string
          marked_at: string
          method: string
          offline: boolean
          origin: string
          reason: string | null
          received_at: string
          similarity: number | null
          work_site_id: string
        }
        Insert: {
          accuracy_m?: number | null
          captured_by?: string | null
          client_uuid?: string | null
          created_at?: string
          distance_m?: number | null
          employee_id: string
          id?: string
          lat?: number | null
          lng?: number | null
          location_status: string
          mark_date: string
          mark_type: string
          marked_at?: string
          method: string
          offline?: boolean
          origin?: string
          reason?: string | null
          received_at?: string
          similarity?: number | null
          work_site_id: string
        }
        Update: {
          accuracy_m?: number | null
          captured_by?: string | null
          client_uuid?: string | null
          created_at?: string
          distance_m?: number | null
          employee_id?: string
          id?: string
          lat?: number | null
          lng?: number | null
          location_status?: string
          mark_date?: string
          mark_type?: string
          marked_at?: string
          method?: string
          offline?: boolean
          origin?: string
          reason?: string | null
          received_at?: string
          similarity?: number | null
          work_site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_marks_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_marks_work_site_id_fkey"
            columns: ["work_site_id"]
            isOneToOne: false
            referencedRelation: "work_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      checador_accounts: {
        Row: {
          all_sites: boolean
          created_at: string
          profile_id: string
          updated_at: string
          work_site_id: string | null
        }
        Insert: {
          all_sites?: boolean
          created_at?: string
          profile_id: string
          updated_at?: string
          work_site_id?: string | null
        }
        Update: {
          all_sites?: boolean
          created_at?: string
          profile_id?: string
          updated_at?: string
          work_site_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "checador_accounts_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checador_accounts_work_site_fk"
            columns: ["work_site_id"]
            isOneToOne: false
            referencedRelation: "work_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      client_addresses: {
        Row: {
          address_line: string | null
          client_id: string
          created_at: string
          id: string
          is_default: boolean
          label: string | null
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          neighborhood: string | null
          place_name: string | null
          postal_code: string | null
          raw_mapbox_feature: Json | null
          state: string | null
          updated_at: string
        }
        Insert: {
          address_line?: string | null
          client_id: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string | null
          location: unknown
          mapbox_feature_id?: string | null
          municipality?: string | null
          neighborhood?: string | null
          place_name?: string | null
          postal_code?: string | null
          raw_mapbox_feature?: Json | null
          state?: string | null
          updated_at?: string
        }
        Update: {
          address_line?: string | null
          client_id?: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string | null
          location?: unknown
          mapbox_feature_id?: string | null
          municipality?: string | null
          neighborhood?: string | null
          place_name?: string | null
          postal_code?: string | null
          raw_mapbox_feature?: Json | null
          state?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_addresses_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      client_documents: {
        Row: {
          address_id: string | null
          bucket_id: string
          client_id: string
          created_at: string
          id: string
          issued_on: string | null
          kind: Database["public"]["Enums"]["client_document_kind"]
          ocr_data: Json | null
          proof_type: Database["public"]["Enums"]["address_proof_type"] | null
          review_notes: string | null
          review_status: Database["public"]["Enums"]["document_review_status"]
          reviewed_at: string | null
          reviewed_by: string | null
          storage_path: string
          updated_at: string
        }
        Insert: {
          address_id?: string | null
          bucket_id?: string
          client_id: string
          created_at?: string
          id?: string
          issued_on?: string | null
          kind?: Database["public"]["Enums"]["client_document_kind"]
          ocr_data?: Json | null
          proof_type?: Database["public"]["Enums"]["address_proof_type"] | null
          review_notes?: string | null
          review_status?: Database["public"]["Enums"]["document_review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          storage_path: string
          updated_at?: string
        }
        Update: {
          address_id?: string | null
          bucket_id?: string
          client_id?: string
          created_at?: string
          id?: string
          issued_on?: string | null
          kind?: Database["public"]["Enums"]["client_document_kind"]
          ocr_data?: Json | null
          proof_type?: Database["public"]["Enums"]["address_proof_type"] | null
          review_notes?: string | null
          review_status?: Database["public"]["Enums"]["document_review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          storage_path?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_documents_address_id_fkey"
            columns: ["address_id"]
            isOneToOne: false
            referencedRelation: "client_addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_documents_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_documents_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      company_tool_assignments: {
        Row: {
          assign_note: string | null
          assigned_at: string
          assigned_by: string | null
          assigned_condition: Database["public"]["Enums"]["inventory_condition"]
          created_at: string
          id: string
          return_note: string | null
          returned_at: string | null
          returned_by: string | null
          returned_condition:
            | Database["public"]["Enums"]["inventory_condition"]
            | null
          technician_id: string
          tool_id: string
          updated_at: string
        }
        Insert: {
          assign_note?: string | null
          assigned_at?: string
          assigned_by?: string | null
          assigned_condition: Database["public"]["Enums"]["inventory_condition"]
          created_at?: string
          id?: string
          return_note?: string | null
          returned_at?: string | null
          returned_by?: string | null
          returned_condition?:
            | Database["public"]["Enums"]["inventory_condition"]
            | null
          technician_id: string
          tool_id: string
          updated_at?: string
        }
        Update: {
          assign_note?: string | null
          assigned_at?: string
          assigned_by?: string | null
          assigned_condition?: Database["public"]["Enums"]["inventory_condition"]
          created_at?: string
          id?: string
          return_note?: string | null
          returned_at?: string | null
          returned_by?: string | null
          returned_condition?:
            | Database["public"]["Enums"]["inventory_condition"]
            | null
          technician_id?: string
          tool_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_tool_assignments_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_tool_assignments_returned_by_fkey"
            columns: ["returned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_tool_assignments_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_tool_assignments_tool_id_fkey"
            columns: ["tool_id"]
            isOneToOne: false
            referencedRelation: "company_tools"
            referencedColumns: ["id"]
          },
        ]
      }
      company_tools: {
        Row: {
          acquired_on: string | null
          acquisition_cost_cents: number | null
          brand: string | null
          catalog_id: string | null
          category_id: string | null
          created_at: string
          id: string
          model: string | null
          name: string
          photo_path: string | null
          retired_at: string | null
          retired_by: string | null
          retired_note: string | null
          retired_reason:
            | Database["public"]["Enums"]["inventory_retire_reason"]
            | null
          serial_or_code: string
          status: Database["public"]["Enums"]["inventory_status"]
          updated_at: string
        }
        Insert: {
          acquired_on?: string | null
          acquisition_cost_cents?: number | null
          brand?: string | null
          catalog_id?: string | null
          category_id?: string | null
          created_at?: string
          id?: string
          model?: string | null
          name: string
          photo_path?: string | null
          retired_at?: string | null
          retired_by?: string | null
          retired_note?: string | null
          retired_reason?:
            | Database["public"]["Enums"]["inventory_retire_reason"]
            | null
          serial_or_code: string
          status?: Database["public"]["Enums"]["inventory_status"]
          updated_at?: string
        }
        Update: {
          acquired_on?: string | null
          acquisition_cost_cents?: number | null
          brand?: string | null
          catalog_id?: string | null
          category_id?: string | null
          created_at?: string
          id?: string
          model?: string | null
          name?: string
          photo_path?: string | null
          retired_at?: string | null
          retired_by?: string | null
          retired_note?: string | null
          retired_reason?:
            | Database["public"]["Enums"]["inventory_retire_reason"]
            | null
          serial_or_code?: string
          status?: Database["public"]["Enums"]["inventory_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_tools_catalog_id_fkey"
            columns: ["catalog_id"]
            isOneToOne: false
            referencedRelation: "tool_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_tools_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_tools_retired_by_fkey"
            columns: ["retired_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          admin_note: string | null
          consent_at: string
          contact_type: Database["public"]["Enums"]["contact_type"]
          created_at: string
          email: string
          email_status: string | null
          handled_at: string | null
          handled_by: string | null
          id: string
          ip_hash: string | null
          message: string
          name: string
          phone: string
          source: string | null
          status: Database["public"]["Enums"]["contact_status"]
          updated_at: string
          user_agent: string | null
        }
        Insert: {
          admin_note?: string | null
          consent_at: string
          contact_type: Database["public"]["Enums"]["contact_type"]
          created_at?: string
          email: string
          email_status?: string | null
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          ip_hash?: string | null
          message: string
          name: string
          phone: string
          source?: string | null
          status?: Database["public"]["Enums"]["contact_status"]
          updated_at?: string
          user_agent?: string | null
        }
        Update: {
          admin_note?: string | null
          consent_at?: string
          contact_type?: Database["public"]["Enums"]["contact_type"]
          created_at?: string
          email?: string
          email_status?: string | null
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          ip_hash?: string | null
          message?: string
          name?: string
          phone?: string
          source?: string | null
          status?: Database["public"]["Enums"]["contact_status"]
          updated_at?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contact_messages_handled_by_fkey"
            columns: ["handled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      content_reports: {
        Row: {
          admin_note: string | null
          created_at: string
          details: string | null
          id: string
          message_id: string | null
          rating_id: string | null
          reason: string
          reported_user_id: string
          reporter_id: string
          resolved_at: string | null
          resolved_by: string | null
          service_order_id: string | null
          status: string
        }
        Insert: {
          admin_note?: string | null
          created_at?: string
          details?: string | null
          id?: string
          message_id?: string | null
          rating_id?: string | null
          reason: string
          reported_user_id: string
          reporter_id: string
          resolved_at?: string | null
          resolved_by?: string | null
          service_order_id?: string | null
          status?: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          details?: string | null
          id?: string
          message_id?: string | null
          rating_id?: string | null
          reason?: string
          reported_user_id?: string
          reporter_id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          service_order_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_reports_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_rating_id_fkey"
            columns: ["rating_id"]
            isOneToOne: false
            referencedRelation: "order_ratings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_rating_id_fkey"
            columns: ["rating_id"]
            isOneToOne: false
            referencedRelation: "technician_public_reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_reported_user_id_fkey"
            columns: ["reported_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      coverage_zones: {
        Row: {
          created_at: string
          geom: unknown
          id: string
          is_active: boolean
          name: string
          slug: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          geom: unknown
          id?: string
          is_active?: boolean
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          geom?: unknown
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      deposit_accounts: {
        Row: {
          alias: string | null
          bank: string
          card_number: string | null
          clabe: string
          created_at: string
          created_by: string | null
          holder: string
          id: string
          is_active: boolean
          sort_order: number
          updated_at: string
        }
        Insert: {
          alias?: string | null
          bank: string
          card_number?: string | null
          clabe: string
          created_at?: string
          created_by?: string | null
          holder: string
          id?: string
          is_active?: boolean
          sort_order?: number
          updated_at?: string
        }
        Update: {
          alias?: string | null
          bank?: string
          card_number?: string | null
          clabe?: string
          created_at?: string
          created_by?: string | null
          holder?: string
          id?: string
          is_active?: boolean
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deposit_accounts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      device_tokens: {
        Row: {
          created_at: string
          expo_push_token: string | null
          id: string
          is_active: boolean
          last_seen_at: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          expo_push_token?: string | null
          id?: string
          is_active?: boolean
          last_seen_at?: string
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expo_push_token?: string | null
          id?: string
          is_active?: boolean
          last_seen_at?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "device_tokens_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      didit_webhook_events: {
        Row: {
          created_at: string
          error: string | null
          event_type: string
          id: string
          payload: Json
          processed_at: string | null
          session_id: string | null
          updated_at: string
          vendor_data: string | null
        }
        Insert: {
          created_at?: string
          error?: string | null
          event_type: string
          id: string
          payload?: Json
          processed_at?: string | null
          session_id?: string | null
          updated_at?: string
          vendor_data?: string | null
        }
        Update: {
          created_at?: string
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json
          processed_at?: string | null
          session_id?: string | null
          updated_at?: string
          vendor_data?: string | null
        }
        Relationships: []
      }
      disputes: {
        Row: {
          created_at: string
          id: string
          opened_by: string
          outcome: string | null
          reason: string
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["dispute_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          opened_by: string
          outcome?: string | null
          reason: string
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          service_order_id: string
          status?: Database["public"]["Enums"]["dispute_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          opened_by?: string
          outcome?: string | null
          reason?: string
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          service_order_id?: string
          status?: Database["public"]["Enums"]["dispute_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disputes_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disputes_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      emergency_dispatch_log: {
        Row: {
          created_at: string
          distance_m: number | null
          id: string
          notified_at: string
          order_id: string
          radius_m: number
          round: number
          technician_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          distance_m?: number | null
          id?: string
          notified_at?: string
          order_id: string
          radius_m: number
          round: number
          technician_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          distance_m?: number | null
          id?: string
          notified_at?: string
          order_id?: string
          radius_m?: number
          round?: number
          technician_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "emergency_dispatch_log_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_dispatch_log_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emergency_dispatch_log_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "emergency_dispatch_log_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_biometric_consents: {
        Row: {
          employee_id: string
          id: string
          registered_by: string | null
          revoked_at: string | null
          revoked_by: string | null
          revoked_reason: string | null
          signature: string
          signed_at: string
          terms_version: string
        }
        Insert: {
          employee_id: string
          id?: string
          registered_by?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          revoked_reason?: string | null
          signature: string
          signed_at?: string
          terms_version: string
        }
        Update: {
          employee_id?: string
          id?: string
          registered_by?: string | null
          revoked_at?: string | null
          revoked_by?: string | null
          revoked_reason?: string | null
          signature?: string
          signed_at?: string
          terms_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_biometric_consents_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_faces: {
        Row: {
          descriptor: number[]
          employee_id: string
          model: string
          registered_at: string
          registered_by: string | null
        }
        Insert: {
          descriptor: number[]
          employee_id: string
          model: string
          registered_at?: string
          registered_by?: string | null
        }
        Update: {
          descriptor?: number[]
          employee_id?: string
          model?: string
          registered_at?: string
          registered_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_faces_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: true
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_movements: {
        Row: {
          created_at: string
          created_by: string | null
          employee_id: string
          id: string
          kind: string
          movement_date: string
          note: string
          reason_id: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          employee_id: string
          id?: string
          kind: string
          movement_date: string
          note?: string
          reason_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          employee_id?: string
          id?: string
          kind?: string
          movement_date?: string
          note?: string
          reason_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_movements_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_movements_reason_id_fkey"
            columns: ["reason_id"]
            isOneToOne: false
            referencedRelation: "hr_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          created_at: string
          created_by: string | null
          department_id: string | null
          employee_number: string
          full_name: string
          hire_date: string | null
          id: string
          is_active: boolean
          photo_path: string | null
          position: string | null
          profile_id: string | null
          updated_at: string
          vacation_unlimited: boolean
          work_site_id: string | null
          workdays: number[]
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          employee_number?: string
          full_name: string
          hire_date?: string | null
          id?: string
          is_active?: boolean
          photo_path?: string | null
          position?: string | null
          profile_id?: string | null
          updated_at?: string
          vacation_unlimited?: boolean
          work_site_id?: string | null
          workdays?: number[]
        }
        Update: {
          created_at?: string
          created_by?: string | null
          department_id?: string | null
          employee_number?: string
          full_name?: string
          hire_date?: string | null
          id?: string
          is_active?: boolean
          photo_path?: string | null
          position?: string | null
          profile_id?: string | null
          updated_at?: string
          vacation_unlimited?: boolean
          work_site_id?: string | null
          workdays?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "employees_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "hr_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_work_site_id_fkey"
            columns: ["work_site_id"]
            isOneToOne: false
            referencedRelation: "work_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      holidays: {
        Row: {
          created_at: string
          date: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          date: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      hr_absence_types: {
        Row: {
          code: string | null
          id: string
          is_active: boolean
          is_system: boolean
          name: string
          paid: boolean
          sort_order: number
        }
        Insert: {
          code?: string | null
          id?: string
          is_active?: boolean
          is_system?: boolean
          name: string
          paid?: boolean
          sort_order?: number
        }
        Update: {
          code?: string | null
          id?: string
          is_active?: boolean
          is_system?: boolean
          name?: string
          paid?: boolean
          sort_order?: number
        }
        Relationships: []
      }
      hr_balance_adjustments: {
        Row: {
          adjustment_date: string
          created_at: string
          created_by: string | null
          days: number
          employee_id: string
          id: string
          kind: string
          reason: string
        }
        Insert: {
          adjustment_date: string
          created_at?: string
          created_by?: string | null
          days: number
          employee_id: string
          id?: string
          kind: string
          reason: string
        }
        Update: {
          adjustment_date?: string
          created_at?: string
          created_by?: string | null
          days?: number
          employee_id?: string
          id?: string
          kind?: string
          reason?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_balance_adjustments_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_catalog: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          kind: string
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          kind: string
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      hr_documents: {
        Row: {
          bytes: number
          created_at: string
          created_by: string | null
          document_type_id: string | null
          employee_id: string
          id: string
          mime: string
          movement_id: string | null
          name: string
          removed_at: string | null
          removed_by: string | null
          request_id: string | null
          storage_path: string
        }
        Insert: {
          bytes: number
          created_at?: string
          created_by?: string | null
          document_type_id?: string | null
          employee_id: string
          id?: string
          mime: string
          movement_id?: string | null
          name: string
          removed_at?: string | null
          removed_by?: string | null
          request_id?: string | null
          storage_path: string
        }
        Update: {
          bytes?: number
          created_at?: string
          created_by?: string | null
          document_type_id?: string | null
          employee_id?: string
          id?: string
          mime?: string
          movement_id?: string | null
          name?: string
          removed_at?: string | null
          removed_by?: string | null
          request_id?: string | null
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_documents_document_type_id_fkey"
            columns: ["document_type_id"]
            isOneToOne: false
            referencedRelation: "hr_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_documents_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_documents_movement_id_fkey"
            columns: ["movement_id"]
            isOneToOne: false
            referencedRelation: "employee_movements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_documents_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "hr_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_holidays: {
        Row: {
          created_at: string
          holiday_date: string
          is_active: boolean
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          holiday_date: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          holiday_date?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      hr_request_events: {
        Row: {
          action: string
          created_at: string
          created_by: string | null
          id: string
          new_status: string
          previous_status: string | null
          reason: string | null
          request_id: string
        }
        Insert: {
          action: string
          created_at?: string
          created_by?: string | null
          id?: string
          new_status: string
          previous_status?: string | null
          reason?: string | null
          request_id: string
        }
        Update: {
          action?: string
          created_at?: string
          created_by?: string | null
          id?: string
          new_status?: string
          previous_status?: string | null
          reason?: string | null
          request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hr_request_events_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "hr_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_requests: {
        Row: {
          absence_type_id: string
          advance: boolean
          created_at: string
          employee_id: string
          end_date: string
          id: string
          note: string
          origin: string
          reason: string | null
          requested_by: string | null
          resolved_at: string | null
          resolved_by: string | null
          start_date: string
          status: string
          updated_at: string
          working_days: number
        }
        Insert: {
          absence_type_id: string
          advance?: boolean
          created_at?: string
          employee_id: string
          end_date: string
          id?: string
          note?: string
          origin?: string
          reason?: string | null
          requested_by?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          start_date: string
          status: string
          updated_at?: string
          working_days: number
        }
        Update: {
          absence_type_id?: string
          advance?: boolean
          created_at?: string
          employee_id?: string
          end_date?: string
          id?: string
          note?: string
          origin?: string
          reason?: string | null
          requested_by?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          start_date?: string
          status?: string
          updated_at?: string
          working_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "hr_requests_absence_type_id_fkey"
            columns: ["absence_type_id"]
            isOneToOne: false
            referencedRelation: "hr_absence_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_requests_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_settings: {
        Row: {
          checador_radius_m: number
          consent_terms_version: string
          created_at: string
          face_identify_margin: number
          face_identify_threshold: number
          face_match_threshold: number
          id: boolean
          self_check_enabled: boolean
          updated_at: string
          vacation_expiry_months: number | null
        }
        Insert: {
          checador_radius_m?: number
          consent_terms_version?: string
          created_at?: string
          face_identify_margin?: number
          face_identify_threshold?: number
          face_match_threshold?: number
          id?: boolean
          self_check_enabled?: boolean
          updated_at?: string
          vacation_expiry_months?: number | null
        }
        Update: {
          checador_radius_m?: number
          consent_terms_version?: string
          created_at?: string
          face_identify_margin?: number
          face_identify_threshold?: number
          face_match_threshold?: number
          id?: boolean
          self_check_enabled?: boolean
          updated_at?: string
          vacation_expiry_months?: number | null
        }
        Relationships: []
      }
      hr_vacation_days: {
        Row: {
          created_at: string
          created_by: string | null
          days: number
          effective_from: string
          id: string
          seniority_year: number
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          days: number
          effective_from: string
          id?: string
          seniority_year: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          days?: number
          effective_from?: string
          id?: string
          seniority_year?: number
        }
        Relationships: []
      }
      hr_vacation_rules: {
        Row: {
          created_at: string
          created_by: string | null
          days: number | null
          effective_from: string
          effective_to: string | null
          every_years: number | null
          id: string
          is_system: boolean
          kind: string
          name: string
          year_from: number | null
          year_to: number | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          days?: number | null
          effective_from: string
          effective_to?: string | null
          every_years?: number | null
          id?: string
          is_system?: boolean
          kind: string
          name: string
          year_from?: number | null
          year_to?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          days?: number | null
          effective_from?: string
          effective_to?: string | null
          every_years?: number | null
          id?: string
          is_system?: boolean
          kind?: string
          name?: string
          year_from?: number | null
          year_to?: number | null
        }
        Relationships: []
      }
      kyc_sessions: {
        Row: {
          created_at: string
          didit_session_id: string
          id: string
          last_webhook_at: string | null
          raw_decision: Json | null
          session_token: string | null
          status: Database["public"]["Enums"]["didit_session_status"]
          technician_id: string
          updated_at: string
          vendor_data: string
          verification_url: string | null
          workflow_id: string
        }
        Insert: {
          created_at?: string
          didit_session_id: string
          id?: string
          last_webhook_at?: string | null
          raw_decision?: Json | null
          session_token?: string | null
          status?: Database["public"]["Enums"]["didit_session_status"]
          technician_id: string
          updated_at?: string
          vendor_data: string
          verification_url?: string | null
          workflow_id: string
        }
        Update: {
          created_at?: string
          didit_session_id?: string
          id?: string
          last_webhook_at?: string | null
          raw_decision?: Json | null
          session_token?: string | null
          status?: Database["public"]["Enums"]["didit_session_status"]
          technician_id?: string
          updated_at?: string
          vendor_data?: string
          verification_url?: string | null
          workflow_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "kyc_sessions_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kyc_sessions_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "kyc_sessions_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      ledger_entries: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          description: string | null
          entry_type: Database["public"]["Enums"]["ledger_entry_type"]
          id: string
          idempotency_key: string | null
          metadata: Json
          payment_id: string | null
          service_order_id: string | null
          technician_id: string
          updated_at: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          currency?: string
          description?: string | null
          entry_type: Database["public"]["Enums"]["ledger_entry_type"]
          id?: string
          idempotency_key?: string | null
          metadata?: Json
          payment_id?: string | null
          service_order_id?: string | null
          technician_id: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          description?: string | null
          entry_type?: Database["public"]["Enums"]["ledger_entry_type"]
          id?: string
          idempotency_key?: string | null
          metadata?: Json
          payment_id?: string | null
          service_order_id?: string | null
          technician_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ledger_entries_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_entries_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_entries_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_entries_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "ledger_entries_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      legal_acceptances: {
        Row: {
          accepted_at: string
          document: string
          source: string
          user_id: string
          version: string
        }
        Insert: {
          accepted_at?: string
          document: string
          source: string
          user_id: string
          version: string
        }
        Update: {
          accepted_at?: string
          document?: string
          source?: string
          user_id?: string
          version?: string
        }
        Relationships: []
      }
      message_reactions: {
        Row: {
          created_at: string
          emoji: string
          message_id: string
          service_order_id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          emoji: string
          message_id: string
          service_order_id: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          emoji?: string
          message_id?: string
          service_order_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reactions_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          sender_id: string
          service_order_id: string
          updated_at: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id: string
          service_order_id: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id?: string
          service_order_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          categories: Json
          created_at: string
          email_enabled: boolean
          push_enabled: boolean
          sms_enabled: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          categories?: Json
          created_at?: string
          email_enabled?: boolean
          push_enabled?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          categories?: Json
          created_at?: string
          email_enabled?: boolean
          push_enabled?: boolean
          sms_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          data: Json | null
          entity_id: string | null
          entity_type: string | null
          id: string
          kind: string
          read_at: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          data?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          kind: string
          read_at?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          data?: Json | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          kind?: string
          read_at?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      order_ratings: {
        Row: {
          comment: string | null
          created_at: string
          hidden_at: string | null
          hidden_by: string | null
          hidden_note: string | null
          hidden_reason:
            | Database["public"]["Enums"]["rating_moderation_reason"]
            | null
          id: string
          is_hidden: boolean
          reviewee_id: string
          reviewer_id: string
          score: number
          service_order_id: string
          updated_at: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          hidden_at?: string | null
          hidden_by?: string | null
          hidden_note?: string | null
          hidden_reason?:
            | Database["public"]["Enums"]["rating_moderation_reason"]
            | null
          id?: string
          is_hidden?: boolean
          reviewee_id: string
          reviewer_id: string
          score: number
          service_order_id: string
          updated_at?: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          hidden_at?: string | null
          hidden_by?: string | null
          hidden_note?: string | null
          hidden_reason?:
            | Database["public"]["Enums"]["rating_moderation_reason"]
            | null
          id?: string
          is_hidden?: boolean
          reviewee_id?: string
          reviewer_id?: string
          score?: number
          service_order_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_ratings_hidden_by_fkey"
            columns: ["hidden_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_ratings_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_ratings_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_ratings_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_transfers: {
        Row: {
          amount_cents: number
          client_id: string
          created_at: string
          id: string
          payment_id: string | null
          proof_path: string
          reference: string
          reject_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          service_order_id: string
          status: string
          updated_at: string
        }
        Insert: {
          amount_cents: number
          client_id: string
          created_at?: string
          id?: string
          payment_id?: string | null
          proof_path: string
          reference: string
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          service_order_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          client_id?: string
          created_at?: string
          id?: string
          payment_id?: string | null
          proof_path?: string
          reference?: string
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          service_order_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_transfers_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transfers_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transfers_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transfers_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount_cents: number
          base_included_cents: number
          cash_confirmed_at: string | null
          cash_confirmed_by: string | null
          cash_debt_recovered_cents: number
          cash_delivered_cents: number | null
          cash_delivery_id: string | null
          cash_received_cents: number | null
          cash_reported_at: string | null
          cash_reported_by: string | null
          cash_status: string | null
          client_cash_responded_at: string | null
          client_cash_response: string | null
          client_dispute_reason: string | null
          client_id: string
          client_reported_cents: number | null
          commission_cents: number
          created_at: string
          currency: string
          id: string
          idempotency_key: string | null
          kind: string
          metadata: Json
          method: Database["public"]["Enums"]["payment_method"]
          mp_payment_id: string | null
          mp_preference_id: string | null
          mp_status: string | null
          paid_at: string | null
          platform_fee_cents: number
          refund_attempts: number
          refund_reason: string | null
          refund_requested_at: string | null
          refunded_cents: number
          review_notes: string | null
          review_opened_at: string | null
          review_outcome: string | null
          review_reason: string | null
          review_resolved_at: string | null
          review_resolved_by: string | null
          review_status: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id: string | null
          stripe_checkout_session_id: string | null
          stripe_dispute_id: string | null
          stripe_fee_cents: number
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          stripe_transfer_id: string | null
          tech_credit_cents: number
          technician_id: string | null
          updated_at: string
        }
        Insert: {
          amount_cents: number
          base_included_cents?: number
          cash_confirmed_at?: string | null
          cash_confirmed_by?: string | null
          cash_debt_recovered_cents?: number
          cash_delivered_cents?: number | null
          cash_delivery_id?: string | null
          cash_received_cents?: number | null
          cash_reported_at?: string | null
          cash_reported_by?: string | null
          cash_status?: string | null
          client_cash_responded_at?: string | null
          client_cash_response?: string | null
          client_dispute_reason?: string | null
          client_id: string
          client_reported_cents?: number | null
          commission_cents?: number
          created_at?: string
          currency?: string
          id?: string
          idempotency_key?: string | null
          kind?: string
          metadata?: Json
          method: Database["public"]["Enums"]["payment_method"]
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          mp_status?: string | null
          paid_at?: string | null
          platform_fee_cents?: number
          refund_attempts?: number
          refund_reason?: string | null
          refund_requested_at?: string | null
          refunded_cents?: number
          review_notes?: string | null
          review_opened_at?: string | null
          review_outcome?: string | null
          review_reason?: string | null
          review_resolved_at?: string | null
          review_resolved_by?: string | null
          review_status?: string | null
          service_order_id: string
          status?: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id?: string | null
          stripe_checkout_session_id?: string | null
          stripe_dispute_id?: string | null
          stripe_fee_cents?: number
          stripe_payment_intent_id?: string | null
          stripe_refund_id?: string | null
          stripe_transfer_id?: string | null
          tech_credit_cents?: number
          technician_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          base_included_cents?: number
          cash_confirmed_at?: string | null
          cash_confirmed_by?: string | null
          cash_debt_recovered_cents?: number
          cash_delivered_cents?: number | null
          cash_delivery_id?: string | null
          cash_received_cents?: number | null
          cash_reported_at?: string | null
          cash_reported_by?: string | null
          cash_status?: string | null
          client_cash_responded_at?: string | null
          client_cash_response?: string | null
          client_dispute_reason?: string | null
          client_id?: string
          client_reported_cents?: number | null
          commission_cents?: number
          created_at?: string
          currency?: string
          id?: string
          idempotency_key?: string | null
          kind?: string
          metadata?: Json
          method?: Database["public"]["Enums"]["payment_method"]
          mp_payment_id?: string | null
          mp_preference_id?: string | null
          mp_status?: string | null
          paid_at?: string | null
          platform_fee_cents?: number
          refund_attempts?: number
          refund_reason?: string | null
          refund_requested_at?: string | null
          refunded_cents?: number
          review_notes?: string | null
          review_opened_at?: string | null
          review_outcome?: string | null
          review_reason?: string | null
          review_resolved_at?: string | null
          review_resolved_by?: string | null
          review_status?: string | null
          service_order_id?: string
          status?: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id?: string | null
          stripe_checkout_session_id?: string | null
          stripe_dispute_id?: string | null
          stripe_fee_cents?: number
          stripe_payment_intent_id?: string | null
          stripe_refund_id?: string | null
          stripe_transfer_id?: string | null
          tech_credit_cents?: number
          technician_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_cash_confirmed_by_fkey"
            columns: ["cash_confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_cash_delivery_id_fkey"
            columns: ["cash_delivery_id"]
            isOneToOne: false
            referencedRelation: "technician_cash_deliveries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_cash_reported_by_fkey"
            columns: ["cash_reported_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_review_resolved_by_fkey"
            columns: ["review_resolved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "payments_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_batches: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          processed_at: string | null
          status: Database["public"]["Enums"]["payout_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          processed_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string | null
          processed_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payout_batches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payout_requests: {
        Row: {
          amount_cents: number
          approved_at: string | null
          approved_by: string | null
          batch_id: string | null
          created_at: string
          currency: string
          failure_reason: string | null
          id: string
          idempotency_key: string
          platform_topup_cents: number
          platform_transfer_id: string | null
          status: Database["public"]["Enums"]["payout_status"]
          stripe_account_id: string | null
          stripe_payout_id: string | null
          technician_id: string
          updated_at: string
        }
        Insert: {
          amount_cents: number
          approved_at?: string | null
          approved_by?: string | null
          batch_id?: string | null
          created_at?: string
          currency?: string
          failure_reason?: string | null
          id?: string
          idempotency_key: string
          platform_topup_cents?: number
          platform_transfer_id?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
          stripe_account_id?: string | null
          stripe_payout_id?: string | null
          technician_id: string
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          approved_at?: string | null
          approved_by?: string | null
          batch_id?: string | null
          created_at?: string
          currency?: string
          failure_reason?: string | null
          id?: string
          idempotency_key?: string
          platform_topup_cents?: number
          platform_transfer_id?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
          stripe_account_id?: string | null
          stripe_payout_id?: string | null
          technician_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payout_requests_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payout_requests_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "payout_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payout_requests_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payout_requests_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "payout_requests_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_icon: string
          avatar_path: string | null
          birth_date: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          status: Database["public"]["Enums"]["profile_status"]
          stripe_customer_id: string | null
          updated_at: string
        }
        Insert: {
          avatar_icon?: string
          avatar_path?: string | null
          birth_date?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          status?: Database["public"]["Enums"]["profile_status"]
          stripe_customer_id?: string | null
          updated_at?: string
        }
        Update: {
          avatar_icon?: string
          avatar_path?: string | null
          birth_date?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          status?: Database["public"]["Enums"]["profile_status"]
          stripe_customer_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_outbox: {
        Row: {
          attempts: number
          created_at: string
          device_token_id: string | null
          id: string
          last_error: string | null
          notification_id: string
          sent_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          created_at?: string
          device_token_id?: string | null
          id?: string
          last_error?: string | null
          notification_id: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          device_token_id?: string | null
          id?: string
          last_error?: string | null
          notification_id?: string
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_outbox_device_token_id_fkey"
            columns: ["device_token_id"]
            isOneToOne: false
            referencedRelation: "device_tokens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "push_outbox_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "notifications"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule_surcharge_rules: {
        Row: {
          created_at: string
          end_time: string | null
          id: string
          is_active: boolean
          kind: string
          name: string
          sort_order: number
          start_time: string | null
          surcharge_type: string
          updated_at: string
          value: number
          weekdays: number[] | null
        }
        Insert: {
          created_at?: string
          end_time?: string | null
          id?: string
          is_active?: boolean
          kind: string
          name: string
          sort_order?: number
          start_time?: string | null
          surcharge_type: string
          updated_at?: string
          value: number
          weekdays?: number[] | null
        }
        Update: {
          created_at?: string
          end_time?: string | null
          id?: string
          is_active?: boolean
          kind?: string
          name?: string
          sort_order?: number
          start_time?: string | null
          surcharge_type?: string
          updated_at?: string
          value?: number
          weekdays?: number[] | null
        }
        Relationships: []
      }
      service_categories: {
        Row: {
          base_visit_fee_cents: number | null
          commission_bps: number | null
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          base_visit_fee_cents?: number | null
          commission_bps?: number | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          base_visit_fee_cents?: number | null
          commission_bps?: number | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      service_evidence: {
        Row: {
          created_at: string
          id: string
          is_final: boolean
          kind: Database["public"]["Enums"]["evidence_kind"]
          service_order_id: string
          storage_path: string
          updated_at: string
          uploaded_by: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_final?: boolean
          kind?: Database["public"]["Enums"]["evidence_kind"]
          service_order_id: string
          storage_path: string
          updated_at?: string
          uploaded_by: string
        }
        Update: {
          created_at?: string
          id?: string
          is_final?: boolean
          kind?: Database["public"]["Enums"]["evidence_kind"]
          service_order_id?: string
          storage_path?: string
          updated_at?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_evidence_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_evidence_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_order_status_events: {
        Row: {
          actor_id: string | null
          created_at: string
          from_status:
            | Database["public"]["Enums"]["service_order_status"]
            | null
          id: string
          is_revert: boolean
          note: string | null
          service_order_id: string
          to_status: Database["public"]["Enums"]["service_order_status"]
          updated_at: string
        }
        Insert: {
          actor_id?: string | null
          created_at?: string
          from_status?:
            | Database["public"]["Enums"]["service_order_status"]
            | null
          id?: string
          is_revert?: boolean
          note?: string | null
          service_order_id: string
          to_status: Database["public"]["Enums"]["service_order_status"]
          updated_at?: string
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          from_status?:
            | Database["public"]["Enums"]["service_order_status"]
            | null
          id?: string
          is_revert?: boolean
          note?: string | null
          service_order_id?: string
          to_status?: Database["public"]["Enums"]["service_order_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_order_status_events_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_order_status_events_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      service_orders: {
        Row: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        Insert: {
          accepted_at?: string | null
          address_line?: string | null
          assigned_by_admin_at?: string | null
          assigned_by_admin_id?: string | null
          assignment_ack_at?: string | null
          assignment_mode?: string
          base_fee_cents?: number
          base_fee_credited_at?: string | null
          base_fee_method?: string
          base_fee_paid_at?: string | null
          base_fee_refunded_at?: string | null
          base_fee_status?: string
          base_surcharge_cents?: number
          base_total_cents?: number | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cash_review_open?: boolean
          category_id: string
          client_address_id?: string | null
          client_id: string
          commission_bps?: number | null
          commission_cents?: number | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          dispatch_deadline_at?: string | null
          dispatch_last_round_at?: string | null
          dispatch_radius_m?: number | null
          dispatch_round?: number | null
          dispatch_started_at?: string | null
          dispatch_status?: string | null
          emergency_surcharge_cents?: number | null
          expires_at?: string | null
          folio?: number
          id?: string
          is_disputed?: boolean
          is_urgent?: boolean
          location: unknown
          mapbox_feature_id?: string | null
          municipality?: string | null
          needs_manual_assignment?: boolean
          neighborhood?: string | null
          paid_at?: string | null
          payment_model?: string
          place_name?: string | null
          postal_code?: string | null
          priority?: Database["public"]["Enums"]["service_priority"]
          proposal_note?: string | null
          proposal_source?: string | null
          proposed_at?: string | null
          proposed_by?: string | null
          proposed_for?: string | null
          proposed_until?: string | null
          quoted_subtotal_cents?: number | null
          quoted_total_cents?: number | null
          raw_mapbox_feature?: Json | null
          requested_technician_id?: string | null
          revenue_model?: string
          schedule_surcharge_bps?: number
          schedule_surcharge_cents?: number | null
          schedule_surcharge_name?: string | null
          schedule_surcharge_rule_id?: string | null
          scheduled_for?: string | null
          scheduled_until?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["service_order_status"]
          technician_id?: string | null
          title?: string | null
          unassigned_alerted_at?: string | null
          updated_at?: string
          urgent_surcharge_bps?: number
        }
        Update: {
          accepted_at?: string | null
          address_line?: string | null
          assigned_by_admin_at?: string | null
          assigned_by_admin_id?: string | null
          assignment_ack_at?: string | null
          assignment_mode?: string
          base_fee_cents?: number
          base_fee_credited_at?: string | null
          base_fee_method?: string
          base_fee_paid_at?: string | null
          base_fee_refunded_at?: string | null
          base_fee_status?: string
          base_surcharge_cents?: number
          base_total_cents?: number | null
          cancellation_reason?: string | null
          cancelled_at?: string | null
          cash_review_open?: boolean
          category_id?: string
          client_address_id?: string | null
          client_id?: string
          commission_bps?: number | null
          commission_cents?: number | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          dispatch_deadline_at?: string | null
          dispatch_last_round_at?: string | null
          dispatch_radius_m?: number | null
          dispatch_round?: number | null
          dispatch_started_at?: string | null
          dispatch_status?: string | null
          emergency_surcharge_cents?: number | null
          expires_at?: string | null
          folio?: number
          id?: string
          is_disputed?: boolean
          is_urgent?: boolean
          location?: unknown
          mapbox_feature_id?: string | null
          municipality?: string | null
          needs_manual_assignment?: boolean
          neighborhood?: string | null
          paid_at?: string | null
          payment_model?: string
          place_name?: string | null
          postal_code?: string | null
          priority?: Database["public"]["Enums"]["service_priority"]
          proposal_note?: string | null
          proposal_source?: string | null
          proposed_at?: string | null
          proposed_by?: string | null
          proposed_for?: string | null
          proposed_until?: string | null
          quoted_subtotal_cents?: number | null
          quoted_total_cents?: number | null
          raw_mapbox_feature?: Json | null
          requested_technician_id?: string | null
          revenue_model?: string
          schedule_surcharge_bps?: number
          schedule_surcharge_cents?: number | null
          schedule_surcharge_name?: string | null
          schedule_surcharge_rule_id?: string | null
          scheduled_for?: string | null
          scheduled_until?: string | null
          state?: string | null
          status?: Database["public"]["Enums"]["service_order_status"]
          technician_id?: string | null
          title?: string | null
          unassigned_alerted_at?: string | null
          updated_at?: string
          urgent_surcharge_bps?: number
        }
        Relationships: [
          {
            foreignKeyName: "service_orders_assigned_by_admin_id_fkey"
            columns: ["assigned_by_admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_orders_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_orders_client_address_id_fkey"
            columns: ["client_address_id"]
            isOneToOne: false
            referencedRelation: "client_addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_orders_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_orders_proposed_by_fkey"
            columns: ["proposed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_orders_requested_technician_id_fkey"
            columns: ["requested_technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_orders_requested_technician_id_fkey"
            columns: ["requested_technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "service_orders_requested_technician_id_fkey"
            columns: ["requested_technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_orders_schedule_surcharge_rule_id_fkey"
            columns: ["schedule_surcharge_rule_id"]
            isOneToOne: false
            referencedRelation: "schedule_surcharge_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_orders_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_orders_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "service_orders_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      service_quote_attachments: {
        Row: {
          created_at: string
          file_name: string
          id: string
          mime_type: string
          quote_id: string
          service_order_id: string
          size_bytes: number
          storage_path: string
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          created_at?: string
          file_name: string
          id?: string
          mime_type: string
          quote_id: string
          service_order_id: string
          size_bytes: number
          storage_path: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          file_name?: string
          id?: string
          mime_type?: string
          quote_id?: string
          service_order_id?: string
          size_bytes?: number
          storage_path?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_quote_attachments_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "service_quotes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_quote_attachments_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_quote_attachments_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_quote_items: {
        Row: {
          created_at: string
          description: string
          id: string
          quantity: number
          quote_id: string
          total_cents: number
          unit_cents: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description: string
          id?: string
          quantity?: number
          quote_id: string
          total_cents: number
          unit_cents: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          quantity?: number
          quote_id?: string
          total_cents?: number
          unit_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_quote_items_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "service_quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      service_quotes: {
        Row: {
          accepted_at: string | null
          created_at: string
          id: string
          labor_cents: number
          materials_cents: number
          notes: string | null
          reject_reason: string | null
          rejected_at: string | null
          service_order_id: string
          submitted_at: string | null
          surcharge_cents: number
          technician_id: string
          total_cents: number
          updated_at: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          labor_cents?: number
          materials_cents?: number
          notes?: string | null
          reject_reason?: string | null
          rejected_at?: string | null
          service_order_id: string
          submitted_at?: string | null
          surcharge_cents?: number
          technician_id: string
          total_cents: number
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          id?: string
          labor_cents?: number
          materials_cents?: number
          notes?: string | null
          reject_reason?: string | null
          rejected_at?: string | null
          service_order_id?: string
          submitted_at?: string | null
          surcharge_cents?: number
          technician_id?: string
          total_cents?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_quotes_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_quotes_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_quotes_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "service_quotes_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      service_tickets: {
        Row: {
          channel: string
          copies: string[]
          generated_at: string
          generated_by: string | null
          id: string
          service_order_id: string
          snapshot: Json
          storage_path: string
          version: number
        }
        Insert: {
          channel: string
          copies?: string[]
          generated_at?: string
          generated_by?: string | null
          id: string
          service_order_id: string
          snapshot: Json
          storage_path: string
          version: number
        }
        Update: {
          channel?: string
          copies?: string[]
          generated_at?: string
          generated_by?: string | null
          id?: string
          service_order_id?: string
          snapshot?: Json
          storage_path?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "service_tickets_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_tickets_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "service_tickets_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_tickets_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_connected_accounts: {
        Row: {
          created_at: string
          details_submitted: boolean
          last_event_id: string | null
          metadata: Json
          onboarding_status: string
          payouts_enabled: boolean
          stripe_account_id: string
          technician_id: string
          transfers_status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          details_submitted?: boolean
          last_event_id?: string | null
          metadata?: Json
          onboarding_status?: string
          payouts_enabled?: boolean
          stripe_account_id: string
          technician_id: string
          transfers_status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          details_submitted?: boolean
          last_event_id?: string | null
          metadata?: Json
          onboarding_status?: string
          payouts_enabled?: boolean
          stripe_account_id?: string
          technician_id?: string
          transfers_status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stripe_connected_accounts_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: true
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stripe_connected_accounts_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: true
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "stripe_connected_accounts_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: true
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      stripe_webhook_events: {
        Row: {
          created_at: string
          error: string | null
          event_type: string
          id: string
          payload: Json
          processed_at: string | null
          stripe_account_id: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          event_type: string
          id: string
          payload?: Json
          processed_at?: string | null
          stripe_account_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          error?: string | null
          event_type?: string
          id?: string
          payload?: Json
          processed_at?: string | null
          stripe_account_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      support_tickets: {
        Row: {
          assigned_admin_id: string | null
          client_id: string | null
          created_at: string
          id: string
          opened_by: string
          service_order_id: string | null
          status: Database["public"]["Enums"]["ticket_status"]
          subject: string
          updated_at: string
        }
        Insert: {
          assigned_admin_id?: string | null
          client_id?: string | null
          created_at?: string
          id?: string
          opened_by: string
          service_order_id?: string | null
          status?: Database["public"]["Enums"]["ticket_status"]
          subject: string
          updated_at?: string
        }
        Update: {
          assigned_admin_id?: string | null
          client_id?: string | null
          created_at?: string
          id?: string
          opened_by?: string
          service_order_id?: string | null
          status?: Database["public"]["Enums"]["ticket_status"]
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_tickets_assigned_admin_id_fkey"
            columns: ["assigned_admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "support_tickets_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_cash_deliveries: {
        Row: {
          amount_cents: number
          created_at: string
          created_by: string | null
          id: string
          method: string
          note: string | null
          received_at: string
          reference: string | null
          technician_id: string
          updated_at: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          amount_cents: number
          created_at?: string
          created_by?: string | null
          id?: string
          method: string
          note?: string | null
          received_at?: string
          reference?: string | null
          technician_id: string
          updated_at?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          created_by?: string | null
          id?: string
          method?: string
          note?: string | null
          received_at?: string
          reference?: string | null
          technician_id?: string
          updated_at?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "technician_cash_deliveries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_cash_deliveries_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_cash_deliveries_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "technician_cash_deliveries_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_cash_deliveries_voided_by_fkey"
            columns: ["voided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_categories: {
        Row: {
          category_id: string
          created_at: string
          technician_id: string
          updated_at: string
        }
        Insert: {
          category_id: string
          created_at?: string
          technician_id: string
          updated_at?: string
        }
        Update: {
          category_id?: string
          created_at?: string
          technician_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "technician_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_categories_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_categories_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "technician_categories_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_commissions: {
        Row: {
          base_collected_cents: number
          commission_cents: number
          commission_type: string
          commission_value: number
          computed_at: string
          created_at: string
          gross_collected_cents: number | null
          order_status: Database["public"]["Enums"]["service_order_status"]
          payout_id: string | null
          quote_collected_cents: number
          service_order_id: string
          snapshot_at: string
          technician_id: string
          updated_at: string
        }
        Insert: {
          base_collected_cents?: number
          commission_cents: number
          commission_type: string
          commission_value: number
          computed_at?: string
          created_at?: string
          gross_collected_cents?: number | null
          order_status: Database["public"]["Enums"]["service_order_status"]
          payout_id?: string | null
          quote_collected_cents?: number
          service_order_id: string
          snapshot_at?: string
          technician_id: string
          updated_at?: string
        }
        Update: {
          base_collected_cents?: number
          commission_cents?: number
          commission_type?: string
          commission_value?: number
          computed_at?: string
          created_at?: string
          gross_collected_cents?: number | null
          order_status?: Database["public"]["Enums"]["service_order_status"]
          payout_id?: string | null
          quote_collected_cents?: number
          service_order_id?: string
          snapshot_at?: string
          technician_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "technician_commissions_payout_id_fkey"
            columns: ["payout_id"]
            isOneToOne: false
            referencedRelation: "technician_payouts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_commissions_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: true
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_commissions_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_commissions_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "technician_commissions_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_companies: {
        Row: {
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          rfc: string | null
          updated_at: string
        }
        Insert: {
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          rfc?: string | null
          updated_at?: string
        }
        Update: {
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          rfc?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      technician_documents: {
        Row: {
          bucket_id: string
          created_at: string
          id: string
          issued_on: string | null
          kind: Database["public"]["Enums"]["technician_document_kind"]
          ocr_data: Json | null
          review_notes: string | null
          review_status: Database["public"]["Enums"]["document_review_status"]
          reviewed_at: string | null
          reviewed_by: string | null
          storage_path: string
          technician_id: string
          updated_at: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          id?: string
          issued_on?: string | null
          kind: Database["public"]["Enums"]["technician_document_kind"]
          ocr_data?: Json | null
          review_notes?: string | null
          review_status?: Database["public"]["Enums"]["document_review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          storage_path: string
          technician_id: string
          updated_at?: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          id?: string
          issued_on?: string | null
          kind?: Database["public"]["Enums"]["technician_document_kind"]
          ocr_data?: Json | null
          review_notes?: string | null
          review_status?: Database["public"]["Enums"]["document_review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          storage_path?: string
          technician_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "technician_documents_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_documents_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_locations: {
        Row: {
          address_line: string | null
          created_at: string
          id: string
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          neighborhood: string | null
          place_name: string | null
          postal_code: string | null
          raw_mapbox_feature: Json | null
          recorded_at: string
          state: string | null
          technician_id: string
          updated_at: string
        }
        Insert: {
          address_line?: string | null
          created_at?: string
          id?: string
          location: unknown
          mapbox_feature_id?: string | null
          municipality?: string | null
          neighborhood?: string | null
          place_name?: string | null
          postal_code?: string | null
          raw_mapbox_feature?: Json | null
          recorded_at?: string
          state?: string | null
          technician_id: string
          updated_at?: string
        }
        Update: {
          address_line?: string | null
          created_at?: string
          id?: string
          location?: unknown
          mapbox_feature_id?: string | null
          municipality?: string | null
          neighborhood?: string | null
          place_name?: string | null
          postal_code?: string | null
          raw_mapbox_feature?: Json | null
          recorded_at?: string
          state?: string | null
          technician_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "technician_locations_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: true
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_locations_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: true
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "technician_locations_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: true
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_order_locations: {
        Row: {
          accuracy_m: number | null
          created_at: string
          heading: number | null
          id: string
          location: unknown
          recorded_at: string
          service_order_id: string
          speed_mps: number | null
          technician_id: string
          updated_at: string
        }
        Insert: {
          accuracy_m?: number | null
          created_at?: string
          heading?: number | null
          id?: string
          location: unknown
          recorded_at?: string
          service_order_id: string
          speed_mps?: number | null
          technician_id: string
          updated_at?: string
        }
        Update: {
          accuracy_m?: number | null
          created_at?: string
          heading?: number | null
          id?: string
          location?: unknown
          recorded_at?: string
          service_order_id?: string
          speed_mps?: number | null
          technician_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "technician_order_locations_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_order_locations_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_order_locations_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "technician_order_locations_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_payouts: {
        Row: {
          amount_cents: number
          created_at: string
          created_by: string | null
          id: string
          method: string
          note: string | null
          paid_at: string
          reference: string | null
          technician_id: string
          updated_at: string
          void_reason: string | null
          voided_at: string | null
          voided_by: string | null
        }
        Insert: {
          amount_cents: number
          created_at?: string
          created_by?: string | null
          id?: string
          method: string
          note?: string | null
          paid_at?: string
          reference?: string | null
          technician_id: string
          updated_at?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          created_by?: string | null
          id?: string
          method?: string
          note?: string | null
          paid_at?: string
          reference?: string | null
          technician_id?: string
          updated_at?: string
          void_reason?: string | null
          voided_at?: string | null
          voided_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "technician_payouts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_payouts_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_payouts_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "technician_payouts_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_payouts_voided_by_fkey"
            columns: ["voided_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_rates: {
        Row: {
          category_id: string
          created_at: string
          currency: string
          hora_cents: number
          id: string
          minimo_cents: number
          technician_id: string
          updated_at: string
          visita_cents: number
        }
        Insert: {
          category_id: string
          created_at?: string
          currency?: string
          hora_cents: number
          id?: string
          minimo_cents: number
          technician_id: string
          updated_at?: string
          visita_cents: number
        }
        Update: {
          category_id?: string
          created_at?: string
          currency?: string
          hora_cents?: number
          id?: string
          minimo_cents?: number
          technician_id?: string
          updated_at?: string
          visita_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "technician_rates_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_rates_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_rates_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "technician_rates_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_schedules: {
        Row: {
          created_at: string
          ends_at: string
          id: string
          is_active: boolean
          starts_at: string
          technician_id: string
          timezone: string
          updated_at: string
          weekday: number
        }
        Insert: {
          created_at?: string
          ends_at: string
          id?: string
          is_active?: boolean
          starts_at: string
          technician_id: string
          timezone?: string
          updated_at?: string
          weekday: number
        }
        Update: {
          created_at?: string
          ends_at?: string
          id?: string
          is_active?: boolean
          starts_at?: string
          technician_id?: string
          timezone?: string
          updated_at?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "technician_schedules_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_public_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_schedules_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technician_wallet_summaries"
            referencedColumns: ["technician_id"]
          },
          {
            foreignKeyName: "technician_schedules_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "technicians"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_tools: {
        Row: {
          catalog_id: string | null
          created_at: string
          custom_category_id: string | null
          custom_name: string | null
          id: string
          technician_id: string
          updated_at: string
        }
        Insert: {
          catalog_id?: string | null
          created_at?: string
          custom_category_id?: string | null
          custom_name?: string | null
          id?: string
          technician_id: string
          updated_at?: string
        }
        Update: {
          catalog_id?: string | null
          created_at?: string
          custom_category_id?: string | null
          custom_name?: string | null
          id?: string
          technician_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "technician_tools_catalog_id_fkey"
            columns: ["catalog_id"]
            isOneToOne: false
            referencedRelation: "tool_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_tools_custom_category_id_fkey"
            columns: ["custom_category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technician_tools_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_vehicles: {
        Row: {
          color: string
          created_at: string
          id: string
          is_primary: boolean
          make: string
          model: string
          plate: string
          technician_id: string
          updated_at: string
          year: number
        }
        Insert: {
          color: string
          created_at?: string
          id?: string
          is_primary?: boolean
          make: string
          model: string
          plate: string
          technician_id: string
          updated_at?: string
          year: number
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          is_primary?: boolean
          make?: string
          model?: string
          plate?: string
          technician_id?: string
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "technician_vehicles_technician_id_fkey"
            columns: ["technician_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      technicians: {
        Row: {
          accepts_cash: boolean
          bank_name: string | null
          bio: string | null
          clabe: string | null
          company_id: string | null
          created_at: string
          curp: string | null
          display_name: string | null
          home_address: string | null
          id: string
          is_available: boolean
          kyc_status: Database["public"]["Enums"]["kyc_status"]
          rating_avg: number
          rating_count: number
          rfc: string | null
          service_radius_m: number | null
          technician_type: Database["public"]["Enums"]["technician_type"]
          updated_at: string
          zone_id: string | null
        }
        Insert: {
          accepts_cash?: boolean
          bank_name?: string | null
          bio?: string | null
          clabe?: string | null
          company_id?: string | null
          created_at?: string
          curp?: string | null
          display_name?: string | null
          home_address?: string | null
          id: string
          is_available?: boolean
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          rating_avg?: number
          rating_count?: number
          rfc?: string | null
          service_radius_m?: number | null
          technician_type?: Database["public"]["Enums"]["technician_type"]
          updated_at?: string
          zone_id?: string | null
        }
        Update: {
          accepts_cash?: boolean
          bank_name?: string | null
          bio?: string | null
          clabe?: string | null
          company_id?: string | null
          created_at?: string
          curp?: string | null
          display_name?: string | null
          home_address?: string | null
          id?: string
          is_available?: boolean
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          rating_avg?: number
          rating_count?: number
          rfc?: string | null
          service_radius_m?: number | null
          technician_type?: Database["public"]["Enums"]["technician_type"]
          updated_at?: string
          zone_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "technicians_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "technician_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technicians_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technicians_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "coverage_zones"
            referencedColumns: ["id"]
          },
        ]
      }
      ticket_messages: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          ticket_id: string
          updated_at: string
        }
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          ticket_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          ticket_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ticket_messages_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      tool_attachments: {
        Row: {
          company_tool_id: string | null
          created_at: string
          expires_on: string | null
          file_name: string
          file_path: string
          id: string
          kind: Database["public"]["Enums"]["tool_attachment_kind"]
          mime_type: string
          size_bytes: number
          technician_tool_id: string | null
          title: string | null
          uploaded_by: string | null
        }
        Insert: {
          company_tool_id?: string | null
          created_at?: string
          expires_on?: string | null
          file_name: string
          file_path: string
          id?: string
          kind: Database["public"]["Enums"]["tool_attachment_kind"]
          mime_type: string
          size_bytes: number
          technician_tool_id?: string | null
          title?: string | null
          uploaded_by?: string | null
        }
        Update: {
          company_tool_id?: string | null
          created_at?: string
          expires_on?: string | null
          file_name?: string
          file_path?: string
          id?: string
          kind?: Database["public"]["Enums"]["tool_attachment_kind"]
          mime_type?: string
          size_bytes?: number
          technician_tool_id?: string | null
          title?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tool_attachments_company_tool_id_fkey"
            columns: ["company_tool_id"]
            isOneToOne: false
            referencedRelation: "company_tools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tool_attachments_technician_tool_id_fkey"
            columns: ["technician_tool_id"]
            isOneToOne: false
            referencedRelation: "technician_tools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tool_attachments_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      tool_catalog: {
        Row: {
          category_id: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tool_catalog_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "service_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        Insert: {
          blocked_id: string
          blocker_id?: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      work_sites: {
        Row: {
          address: string | null
          auto_absences_from: string | null
          checador_radius_m: number | null
          created_at: string
          id: string
          is_active: boolean
          lat: number | null
          lng: number | null
          name: string
          updated_at: string
        }
        Insert: {
          address?: string | null
          auto_absences_from?: string | null
          checador_radius_m?: number | null
          created_at?: string
          id?: string
          is_active?: boolean
          lat?: number | null
          lng?: number | null
          name: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          auto_absences_from?: string | null
          checador_radius_m?: number | null
          created_at?: string
          id?: string
          is_active?: boolean
          lat?: number | null
          lng?: number | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      client_documents_review: {
        Row: {
          address_id: string | null
          address_label: string | null
          address_lat: number | null
          address_line: string | null
          address_lng: number | null
          address_municipality: string | null
          address_neighborhood: string | null
          address_place_name: string | null
          address_postal_code: string | null
          address_state: string | null
          bucket_id: string | null
          client_id: string | null
          created_at: string | null
          id: string | null
          issued_on: string | null
          kind: Database["public"]["Enums"]["client_document_kind"] | null
          ocr_data: Json | null
          proof_type: Database["public"]["Enums"]["address_proof_type"] | null
          review_notes: string | null
          review_status:
            | Database["public"]["Enums"]["document_review_status"]
            | null
          reviewed_at: string | null
          reviewed_by: string | null
          storage_path: string | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_documents_address_id_fkey"
            columns: ["address_id"]
            isOneToOne: false
            referencedRelation: "client_addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_documents_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_documents_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_public_profiles: {
        Row: {
          accepts_card: boolean | null
          accepts_cash: boolean | null
          avatar_icon: string | null
          avatar_path: string | null
          bio: string | null
          display_name: string | null
          id: string | null
          is_available: boolean | null
          kyc_status: Database["public"]["Enums"]["kyc_status"] | null
          rating_avg: number | null
          rating_count: number | null
          zone_id: string | null
          zone_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "technicians_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technicians_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "coverage_zones"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_public_reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string | null
          reviewee_id: string | null
          reviewer_avatar_icon: string | null
          score: number | null
          service_order_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_ratings_reviewee_id_fkey"
            columns: ["reviewee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_ratings_service_order_id_fkey"
            columns: ["service_order_id"]
            isOneToOne: false
            referencedRelation: "service_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      technician_wallet_summaries: {
        Row: {
          available_cents: number | null
          balance_cents: number | null
          held_cents: number | null
          paid_out_cents: number | null
          technician_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "technicians_id_fkey"
            columns: ["technician_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      accept_legal_documents: {
        Args: { p_documents: string[]; p_source?: string }
        Returns: undefined
      }
      accept_quote: {
        Args: { p_quote_id: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      accept_service_order: {
        Args: { p_order_id: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      acknowledge_assignment: {
        Args: { p_order_id: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      add_admin_note: {
        Args: { p_entity_id: string; p_entity_type: string; p_note: string }
        Returns: {
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          event_type: string
          id: string
          payload: Json
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "admin_events"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_accept_payment_transfer: {
        Args: { p_transfer_id: string }
        Returns: {
          amount_cents: number
          client_id: string
          created_at: string
          id: string
          payment_id: string | null
          proof_path: string
          reference: string
          reject_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          service_order_id: string
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payment_transfers"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_assign_company_tool: {
        Args: {
          p_assigned_at?: string
          p_condition?: Database["public"]["Enums"]["inventory_condition"]
          p_note?: string
          p_technician_id: string
          p_tool_id: string
        }
        Returns: {
          assign_note: string | null
          assigned_at: string
          assigned_by: string | null
          assigned_condition: Database["public"]["Enums"]["inventory_condition"]
          created_at: string
          id: string
          return_note: string | null
          returned_at: string | null
          returned_by: string | null
          returned_condition:
            | Database["public"]["Enums"]["inventory_condition"]
            | null
          technician_id: string
          tool_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "company_tool_assignments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_assign_order: {
        Args: { p_note?: string; p_order_id: string; p_technician_id: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_checador_account_save: {
        Args: {
          p_all_sites?: boolean
          p_profile_id: string
          p_work_site_id: string
        }
        Returns: {
          all_sites: boolean
          created_at: string
          profile_id: string
          updated_at: string
          work_site_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "checador_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_checador_accounts: {
        Args: never
        Returns: {
          all_sites: boolean
          email: string
          full_name: string
          profile_id: string
          status: string
          work_site: string
          work_site_id: string
        }[]
      }
      admin_company_tools_by_technician: {
        Args: never
        Returns: {
          technician_id: string
          technician_name: string
          tools: Json
          tools_count: number
          total_value_cents: number
        }[]
      }
      admin_company_tools_outstanding: {
        Args: { p_older_than_days?: number }
        Returns: {
          acquisition_cost_cents: number
          assigned_at: string
          assigned_condition: Database["public"]["Enums"]["inventory_condition"]
          assignment_id: string
          days_held: number
          serial_or_code: string
          technician_id: string
          technician_name: string
          tool_id: string
          tool_name: string
        }[]
      }
      admin_confirm_transfer_refund: {
        Args: { p_order_id: string; p_reference: string }
        Returns: {
          amount_cents: number
          base_included_cents: number
          cash_confirmed_at: string | null
          cash_confirmed_by: string | null
          cash_debt_recovered_cents: number
          cash_delivered_cents: number | null
          cash_delivery_id: string | null
          cash_received_cents: number | null
          cash_reported_at: string | null
          cash_reported_by: string | null
          cash_status: string | null
          client_cash_responded_at: string | null
          client_cash_response: string | null
          client_dispute_reason: string | null
          client_id: string
          client_reported_cents: number | null
          commission_cents: number
          created_at: string
          currency: string
          id: string
          idempotency_key: string | null
          kind: string
          metadata: Json
          method: Database["public"]["Enums"]["payment_method"]
          mp_payment_id: string | null
          mp_preference_id: string | null
          mp_status: string | null
          paid_at: string | null
          platform_fee_cents: number
          refund_attempts: number
          refund_reason: string | null
          refund_requested_at: string | null
          refunded_cents: number
          review_notes: string | null
          review_opened_at: string | null
          review_outcome: string | null
          review_reason: string | null
          review_resolved_at: string | null
          review_resolved_by: string | null
          review_status: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id: string | null
          stripe_checkout_session_id: string | null
          stripe_dispute_id: string | null
          stripe_fee_cents: number
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          stripe_transfer_id: string | null
          tech_credit_cents: number
          technician_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_custom_tools: {
        Args: never
        Returns: {
          category_ids: string[]
          first_seen: string
          name: string
          technicians_count: number
        }[]
      }
      admin_delete_deposit_account: { Args: { p_id: string }; Returns: Json }
      admin_delete_holiday: { Args: { p_date: string }; Returns: undefined }
      admin_delete_role: { Args: { p_slug: string }; Returns: Json }
      admin_delete_schedule_rule: { Args: { p_id: string }; Returns: undefined }
      admin_emergency_history: { Args: { p_order_id: string }; Returns: Json }
      admin_escalate_dispute: {
        Args: { p_dispute_id: string; p_note?: string }
        Returns: {
          created_at: string
          id: string
          opened_by: string
          outcome: string | null
          reason: string
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["dispute_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "disputes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_find_technicians_by_plate: {
        Args: { p_query: string }
        Returns: {
          color: string
          is_primary: boolean
          make: string
          model: string
          plate: string
          technician_id: string
          technician_name: string
          year: number
        }[]
      }
      admin_get_payment_transfer: {
        Args: { p_transfer_id: string }
        Returns: Json
      }
      admin_hide_rating: {
        Args: {
          p_note?: string
          p_rating_id: string
          p_reason: Database["public"]["Enums"]["rating_moderation_reason"]
        }
        Returns: {
          comment: string | null
          created_at: string
          hidden_at: string | null
          hidden_by: string | null
          hidden_note: string | null
          hidden_reason:
            | Database["public"]["Enums"]["rating_moderation_reason"]
            | null
          id: string
          is_hidden: boolean
          reviewee_id: string
          reviewer_id: string
          score: number
          service_order_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "order_ratings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_list_admin_roles: {
        Args: never
        Returns: {
          admin_role: string
          email: string
          full_name: string
          must_change_password: boolean
          user_id: string
        }[]
      }
      admin_list_assignments: { Args: { p_status?: string }; Returns: Json }
      admin_list_cash_reviews: {
        Args: never
        Returns: {
          client_dispute_reason: string
          client_id: string
          client_name: string
          client_reported_cents: number
          expected_cents: number
          folio: number
          order_id: string
          payment_id: string
          received_cents: number
          review_opened_at: string
          review_reason: string
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string
          technician_name: string
        }[]
      }
      admin_list_coverage_zones: {
        Args: never
        Returns: {
          geojson: Json
          id: string
          is_active: boolean
          name: string
          slug: string
          technician_count: number
        }[]
      }
      admin_list_deposit_accounts: { Args: never; Returns: Json }
      admin_list_payment_transfers: {
        Args: {
          p_from?: string
          p_limit?: number
          p_offset?: number
          p_search?: string
          p_status?: string
          p_to?: string
        }
        Returns: {
          amount_cents: number
          base_fee_status: string
          client_id: string
          client_name: string
          client_phone: string
          created_at: string
          folio: number
          id: string
          order_status: Database["public"]["Enums"]["service_order_status"]
          proof_path: string
          reference: string
          reject_reason: string
          reviewed_at: string
          reviewed_by: string
          reviewer_name: string
          service_order_id: string
          status: string
          total_count: number
        }[]
      }
      admin_list_roles: { Args: never; Returns: Json }
      admin_list_sections: { Args: never; Returns: Json }
      admin_list_technician_balances: {
        Args: never
        Returns: {
          avatar_icon: string
          last_delivery_at: string
          last_payout_at: string
          net_cents: number
          owed_to_admin_cents: number
          owed_to_technician_cents: number
          pending_cash_count: number
          pending_commissions_count: number
          technician_id: string
          technician_name: string
          technician_type: string
        }[]
      }
      admin_preview_schedule_surcharge: {
        Args: { p_category_id: string; p_ts?: string }
        Returns: Json
      }
      admin_promote_custom_tool: {
        Args: { p_category_id?: string; p_custom_name: string; p_name: string }
        Returns: {
          category_id: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "tool_catalog"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_propose_schedule: {
        Args: {
          p_for: string
          p_note?: string
          p_order_id: string
          p_until: string
        }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_reassign_order: {
        Args: { p_note?: string; p_order_id: string; p_technician_id: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_record_cash_delivery: {
        Args: {
          p_method?: string
          p_note?: string
          p_payment_ids?: string[]
          p_received_at?: string
          p_reference?: string
          p_technician_id: string
        }
        Returns: Json
      }
      admin_record_technician_payout: {
        Args: {
          p_commission_order_ids?: string[]
          p_method?: string
          p_note?: string
          p_paid_at?: string
          p_reference?: string
          p_technician_id: string
        }
        Returns: Json
      }
      admin_refund_order: {
        Args: {
          p_amount_cents?: number
          p_order_id: string
          p_payment_id?: string
          p_reason?: string
          p_stripe_refund_id?: string
        }
        Returns: {
          amount_cents: number
          base_included_cents: number
          cash_confirmed_at: string | null
          cash_confirmed_by: string | null
          cash_debt_recovered_cents: number
          cash_delivered_cents: number | null
          cash_delivery_id: string | null
          cash_received_cents: number | null
          cash_reported_at: string | null
          cash_reported_by: string | null
          cash_status: string | null
          client_cash_responded_at: string | null
          client_cash_response: string | null
          client_dispute_reason: string | null
          client_id: string
          client_reported_cents: number | null
          commission_cents: number
          created_at: string
          currency: string
          id: string
          idempotency_key: string | null
          kind: string
          metadata: Json
          method: Database["public"]["Enums"]["payment_method"]
          mp_payment_id: string | null
          mp_preference_id: string | null
          mp_status: string | null
          paid_at: string | null
          platform_fee_cents: number
          refund_attempts: number
          refund_reason: string | null
          refund_requested_at: string | null
          refunded_cents: number
          review_notes: string | null
          review_opened_at: string | null
          review_outcome: string | null
          review_reason: string | null
          review_resolved_at: string | null
          review_resolved_by: string | null
          review_status: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id: string | null
          stripe_checkout_session_id: string | null
          stripe_dispute_id: string | null
          stripe_fee_cents: number
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          stripe_transfer_id: string | null
          tech_credit_cents: number
          technician_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_reject_payment_transfer: {
        Args: { p_reason: string; p_transfer_id: string }
        Returns: {
          amount_cents: number
          client_id: string
          created_at: string
          id: string
          payment_id: string | null
          proof_path: string
          reference: string
          reject_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          service_order_id: string
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payment_transfers"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_reject_request: {
        Args: { p_order_id: string; p_reason: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_reorder_deposit_accounts: {
        Args: { p_ids: string[] }
        Returns: Json
      }
      admin_report_cash_by_technician: {
        Args: { p_from: string; p_technician_id?: string; p_to: string }
        Returns: {
          base_fee_credited_cents: number
          cash_awaiting_client_cents: number
          cash_client_confirmed_cents: number
          cash_disputed_cents: number
          cash_expected_cents: number
          cash_reported_cents: number
          commission_generated_cents: number
          commission_pending_cents: number
          commission_recovered_cents: number
          quotes_rejected: number
          reviews_open: number
          schedule_surcharge_credited_cents: number
          services_count: number
          technician_id: string
          technician_name: string
        }[]
      }
      admin_report_cold_zones: {
        Args: { p_from: string; p_to: string }
        Returns: {
          order_count: number
          zone_id: string
          zone_name: string
        }[]
      }
      admin_report_demand_heatmap: {
        Args: { p_from: string; p_to: string }
        Returns: {
          dow: number
          hour: number
          order_count: number
        }[]
      }
      admin_report_kpis: {
        Args: {
          p_from: string
          p_method?: Database["public"]["Enums"]["payment_method"]
          p_to: string
        }
        Returns: Json
      }
      admin_report_payments: {
        Args: {
          p_cash_status?: string
          p_from: string
          p_limit?: number
          p_method?: Database["public"]["Enums"]["payment_method"]
          p_offset?: number
          p_only_review?: boolean
          p_to: string
        }
        Returns: {
          base_fee_cents: number
          base_fee_status: string
          base_method: string
          base_refunded_cents: number
          base_surcharge_cents: number
          base_total_cents: number
          cash_expected_cents: number
          cash_received_cents: number
          cash_reported_at: string
          cash_review_open: boolean
          cash_status: string
          category_name: string
          client_id: string
          client_name: string
          client_response: string
          closed_by_quote_rejection: boolean
          commission_cents: number
          created_at: string
          emergency_surcharge_cents: number
          folio: number
          order_id: string
          payment_model: string
          quote_method: string
          quote_status: string
          quote_total_cents: number
          schedule_rule_name: string
          schedule_surcharge_cents: number
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string
          technician_name: string
          total_cents: number
          total_count: number
        }[]
      }
      admin_report_technician_commissions: {
        Args: { p_from: string; p_technician_id?: string; p_to: string }
        Returns: {
          admin_net_cents: number
          base_collected_cents: number
          commission_cents: number
          gross_collected_cents: number
          quote_collected_cents: number
          services_count: number
          technician_id: string
          technician_name: string
        }[]
      }
      admin_report_ticket_by_category: {
        Args: {
          p_from: string
          p_method?: Database["public"]["Enums"]["payment_method"]
          p_to: string
        }
        Returns: {
          avg_ticket_cents: number
          category_id: string
          category_name: string
          paid_orders: number
        }[]
      }
      admin_resolve_cash_review: {
        Args: {
          p_notes?: string
          p_order_id: string
          p_outcome: string
          p_received_cents?: number
        }
        Returns: {
          amount_cents: number
          base_included_cents: number
          cash_confirmed_at: string | null
          cash_confirmed_by: string | null
          cash_debt_recovered_cents: number
          cash_delivered_cents: number | null
          cash_delivery_id: string | null
          cash_received_cents: number | null
          cash_reported_at: string | null
          cash_reported_by: string | null
          cash_status: string | null
          client_cash_responded_at: string | null
          client_cash_response: string | null
          client_dispute_reason: string | null
          client_id: string
          client_reported_cents: number | null
          commission_cents: number
          created_at: string
          currency: string
          id: string
          idempotency_key: string | null
          kind: string
          metadata: Json
          method: Database["public"]["Enums"]["payment_method"]
          mp_payment_id: string | null
          mp_preference_id: string | null
          mp_status: string | null
          paid_at: string | null
          platform_fee_cents: number
          refund_attempts: number
          refund_reason: string | null
          refund_requested_at: string | null
          refunded_cents: number
          review_notes: string | null
          review_opened_at: string | null
          review_outcome: string | null
          review_reason: string | null
          review_resolved_at: string | null
          review_resolved_by: string | null
          review_status: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id: string | null
          stripe_checkout_session_id: string | null
          stripe_dispute_id: string | null
          stripe_fee_cents: number
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          stripe_transfer_id: string | null
          tech_credit_cents: number
          technician_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_resolve_dispute: {
        Args: { p_dispute_id: string; p_notes?: string; p_outcome: string }
        Returns: {
          created_at: string
          id: string
          opened_by: string
          outcome: string | null
          reason: string
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["dispute_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "disputes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_resolve_kyc: {
        Args: {
          p_note?: string
          p_status: Database["public"]["Enums"]["kyc_status"]
          p_technician_id: string
        }
        Returns: {
          accepts_cash: boolean
          bank_name: string | null
          bio: string | null
          clabe: string | null
          company_id: string | null
          created_at: string
          curp: string | null
          display_name: string | null
          home_address: string | null
          id: string
          is_available: boolean
          kyc_status: Database["public"]["Enums"]["kyc_status"]
          rating_avg: number
          rating_count: number
          rfc: string | null
          service_radius_m: number | null
          technician_type: Database["public"]["Enums"]["technician_type"]
          updated_at: string
          zone_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "technicians"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_restore_rating: {
        Args: { p_note?: string; p_rating_id: string }
        Returns: {
          comment: string | null
          created_at: string
          hidden_at: string | null
          hidden_by: string | null
          hidden_note: string | null
          hidden_reason:
            | Database["public"]["Enums"]["rating_moderation_reason"]
            | null
          id: string
          is_hidden: boolean
          reviewee_id: string
          reviewer_id: string
          score: number
          service_order_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "order_ratings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_retire_company_tool: {
        Args: {
          p_note?: string
          p_reason: Database["public"]["Enums"]["inventory_retire_reason"]
          p_tool_id: string
        }
        Returns: {
          acquired_on: string | null
          acquisition_cost_cents: number | null
          brand: string | null
          catalog_id: string | null
          category_id: string | null
          created_at: string
          id: string
          model: string | null
          name: string
          photo_path: string | null
          retired_at: string | null
          retired_by: string | null
          retired_note: string | null
          retired_reason:
            | Database["public"]["Enums"]["inventory_retire_reason"]
            | null
          serial_or_code: string
          status: Database["public"]["Enums"]["inventory_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "company_tools"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_retry_base_fee_refund: {
        Args: { p_order_id: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_return_company_tool: {
        Args: {
          p_condition?: Database["public"]["Enums"]["inventory_condition"]
          p_note?: string
          p_returned_at?: string
          p_to_repair?: boolean
          p_tool_id: string
        }
        Returns: {
          assign_note: string | null
          assigned_at: string
          assigned_by: string | null
          assigned_condition: Database["public"]["Enums"]["inventory_condition"]
          created_at: string
          id: string
          return_note: string | null
          returned_at: string | null
          returned_by: string | null
          returned_condition:
            | Database["public"]["Enums"]["inventory_condition"]
            | null
          technician_id: string
          tool_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "company_tool_assignments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_category_base_fee: {
        Args: { p_category_id: string; p_cents: number }
        Returns: {
          base_visit_fee_cents: number | null
          commission_bps: number | null
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "service_categories"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_company_tool_repair: {
        Args: { p_in_repair: boolean; p_note?: string; p_tool_id: string }
        Returns: {
          acquired_on: string | null
          acquisition_cost_cents: number | null
          brand: string | null
          catalog_id: string | null
          category_id: string | null
          created_at: string
          id: string
          model: string | null
          name: string
          photo_path: string | null
          retired_at: string | null
          retired_by: string | null
          retired_note: string | null
          retired_reason:
            | Database["public"]["Enums"]["inventory_retire_reason"]
            | null
          serial_or_code: string
          status: Database["public"]["Enums"]["inventory_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "company_tools"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_deposit_account_active: {
        Args: { p_active: boolean; p_id: string }
        Returns: Json
      }
      admin_set_role_permissions: {
        Args: { p_matrix: Json; p_slug: string }
        Returns: Json
      }
      admin_set_schedule_rule_active: {
        Args: { p_active: boolean; p_id: string }
        Returns: {
          created_at: string
          end_time: string | null
          id: string
          is_active: boolean
          kind: string
          name: string
          sort_order: number
          start_time: string | null
          surcharge_type: string
          updated_at: string
          value: number
          weekdays: number[] | null
        }
        SetofOptions: {
          from: "*"
          to: "schedule_surcharge_rules"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_technician_commission: {
        Args: { p_type: string; p_value: number }
        Returns: Json
      }
      admin_set_technician_type: {
        Args: {
          p_company_id?: string
          p_note?: string
          p_technician_id: string
          p_type: Database["public"]["Enums"]["technician_type"]
        }
        Returns: {
          accepts_cash: boolean
          bank_name: string | null
          bio: string | null
          clabe: string | null
          company_id: string | null
          created_at: string
          curp: string | null
          display_name: string | null
          home_address: string | null
          id: string
          is_available: boolean
          kyc_status: Database["public"]["Enums"]["kyc_status"]
          rating_avg: number
          rating_count: number
          rfc: string | null
          service_radius_m: number | null
          technician_type: Database["public"]["Enums"]["technician_type"]
          updated_at: string
          zone_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "technicians"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_transfer_deposit_account: {
        Args: {
          p_bank: string
          p_card_number?: string
          p_clabe: string
          p_holder: string
        }
        Returns: Json
      }
      admin_set_user_status: {
        Args: {
          p_status: Database["public"]["Enums"]["profile_status"]
          p_user_id: string
        }
        Returns: {
          avatar_icon: string
          avatar_path: string | null
          birth_date: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          status: Database["public"]["Enums"]["profile_status"]
          stripe_customer_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_suggest_technicians: {
        Args: { p_order_id: string }
        Returns: {
          active_orders: number
          display_name: string
          distance_m: number
          is_available: boolean
          rating_avg: number
          rating_count: number
          technician_id: string
          zone_match: boolean
        }[]
      }
      admin_update_contact_message: {
        Args: {
          p_id: string
          p_note?: string
          p_status: Database["public"]["Enums"]["contact_status"]
        }
        Returns: {
          admin_note: string | null
          consent_at: string
          contact_type: Database["public"]["Enums"]["contact_type"]
          created_at: string
          email: string
          email_status: string | null
          handled_at: string | null
          handled_by: string | null
          id: string
          ip_hash: string | null
          message: string
          name: string
          phone: string
          source: string | null
          status: Database["public"]["Enums"]["contact_status"]
          updated_at: string
          user_agent: string | null
        }
        SetofOptions: {
          from: "*"
          to: "contact_messages"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_upsert_company_tool: {
        Args: {
          p_acquired_on?: string
          p_acquisition_cost_cents?: number
          p_brand?: string
          p_catalog_id?: string
          p_category_id?: string
          p_id?: string
          p_model?: string
          p_name?: string
          p_photo_path?: string
          p_serial_or_code?: string
        }
        Returns: {
          acquired_on: string | null
          acquisition_cost_cents: number | null
          brand: string | null
          catalog_id: string | null
          category_id: string | null
          created_at: string
          id: string
          model: string | null
          name: string
          photo_path: string | null
          retired_at: string | null
          retired_by: string | null
          retired_note: string | null
          retired_reason:
            | Database["public"]["Enums"]["inventory_retire_reason"]
            | null
          serial_or_code: string
          status: Database["public"]["Enums"]["inventory_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "company_tools"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_upsert_deposit_account: {
        Args: {
          p_alias?: string
          p_bank: string
          p_card_number: string
          p_clabe: string
          p_holder: string
          p_id: string
        }
        Returns: Json
      }
      admin_upsert_holiday: {
        Args: { p_date: string; p_name: string }
        Returns: {
          created_at: string
          date: string
          name: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "holidays"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_upsert_role: {
        Args: { p_description?: string; p_name: string; p_slug: string }
        Returns: Json
      }
      admin_upsert_schedule_rule: {
        Args: {
          p_end_time?: string
          p_id: string
          p_is_active?: boolean
          p_kind: string
          p_name: string
          p_sort_order?: number
          p_start_time?: string
          p_surcharge_type?: string
          p_value?: number
          p_weekdays?: number[]
        }
        Returns: {
          created_at: string
          end_time: string | null
          id: string
          is_active: boolean
          kind: string
          name: string
          sort_order: number
          start_time: string | null
          surcharge_type: string
          updated_at: string
          value: number
          weekdays: number[] | null
        }
        SetofOptions: {
          from: "*"
          to: "schedule_surcharge_rules"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_void_settlement: {
        Args: { p_id: string; p_kind: string; p_reason?: string }
        Returns: Json
      }
      admin_waive_base_fee: {
        Args: { p_order_id: string; p_reason: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_work_site_save: {
        Args: {
          p_address?: string
          p_id: string
          p_is_active?: boolean
          p_lat?: number
          p_lng?: number
          p_name: string
          p_radius_m?: number
        }
        Returns: {
          address: string | null
          auto_absences_from: string | null
          checador_radius_m: number | null
          created_at: string
          id: string
          is_active: boolean
          lat: number | null
          lng: number | null
          name: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "work_sites"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      advance_emergency_dispatch: { Args: never; Returns: number }
      alert_unassigned_requests: { Args: never; Returns: number }
      anonymize_user_account: {
        Args: { p_user_id: string }
        Returns: undefined
      }
      api_pre_request: { Args: never; Returns: undefined }
      apply_base_fee_refund: {
        Args: { p_payment_id: string; p_stripe_refund_id: string }
        Returns: undefined
      }
      apply_stripe_account_payout: {
        Args: {
          p_amount_cents: number
          p_failure_reason?: string
          p_paid: boolean
          p_stripe_account_id: string
          p_stripe_payout_id: string
        }
        Returns: undefined
      }
      apply_stripe_dispute_closed: {
        Args: {
          p_lost: boolean
          p_payment_id: string
          p_stripe_dispute_id: string
        }
        Returns: undefined
      }
      apply_stripe_dispute_created: {
        Args: { p_payment_id: string; p_stripe_dispute_id: string }
        Returns: undefined
      }
      apply_stripe_payment_failed: {
        Args: { p_payment_id: string; p_stripe_payment_intent_id?: string }
        Returns: undefined
      }
      apply_stripe_payment_succeeded: {
        Args: {
          p_payment_id: string
          p_stripe_charge_id: string
          p_stripe_fee_cents?: number
          p_stripe_payment_intent_id: string
          p_stripe_transfer_id: string
        }
        Returns: undefined
      }
      apply_stripe_payout_result: {
        Args: {
          p_failure_reason?: string
          p_paid: boolean
          p_request_id: string
          p_stripe_payout_id: string
        }
        Returns: undefined
      }
      apply_stripe_refund: {
        Args: {
          p_amount_refunded_cents?: number
          p_payment_id: string
          p_stripe_refund_id: string
        }
        Returns: undefined
      }
      approve_payout_requests: {
        Args: { p_note?: string; p_request_ids: string[] }
        Returns: {
          created_at: string
          created_by: string | null
          id: string
          note: string | null
          processed_at: string | null
          status: Database["public"]["Enums"]["payout_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payout_batches"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      assign_technician_zone: {
        Args: { p_technician_id: string; p_zone_id: string }
        Returns: {
          accepts_cash: boolean
          bank_name: string | null
          bio: string | null
          clabe: string | null
          company_id: string | null
          created_at: string
          curp: string | null
          display_name: string | null
          home_address: string | null
          id: string
          is_available: boolean
          kyc_status: Database["public"]["Enums"]["kyc_status"]
          rating_avg: number
          rating_count: number
          rfc: string | null
          service_radius_m: number | null
          technician_type: Database["public"]["Enums"]["technician_type"]
          updated_at: string
          zone_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "technicians"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      attach_stripe_checkout_session: {
        Args: { p_checkout_session_id: string; p_payment_id: string }
        Returns: undefined
      }
      attendance_consent: { Args: { p_employee_id: string }; Returns: Json }
      attendance_face_register: {
        Args: {
          p_descriptor: number[]
          p_model: string
          p_number: string
          p_signature: string
          p_site: string
          p_terms_version: string
        }
        Returns: Json
      }
      attendance_face_remove: {
        Args: { p_employee_id: string; p_reason: string }
        Returns: undefined
      }
      attendance_faces: {
        Args: never
        Returns: {
          employee_id: string
          registered_at: string
        }[]
      }
      attendance_identify: {
        Args: { p_descriptor: number[]; p_site: string }
        Returns: Json
      }
      attendance_lookup: {
        Args: { p_number: string; p_site: string }
        Returns: Json
      }
      attendance_mark: {
        Args: {
          p_accuracy?: number
          p_client_uuid?: string
          p_descriptor?: number[]
          p_lat?: number
          p_lng?: number
          p_number: string
          p_site: string
          p_type: string
        }
        Returns: Json
      }
      attendance_mark_manual: {
        Args: {
          p_client_uuid?: string
          p_date: string
          p_employee_id: string
          p_reason: string
          p_site: string
          p_time: string
          p_type: string
        }
        Returns: Json
      }
      attendance_mark_offline: {
        Args: {
          p_accuracy?: number
          p_client_uuid: string
          p_descriptor?: number[]
          p_lat?: number
          p_lng?: number
          p_marked_at: string
          p_number: string
          p_site: string
          p_type: string
        }
        Returns: Json
      }
      attendance_mark_self: {
        Args: {
          p_accuracy?: number
          p_client_uuid?: string
          p_lat: number
          p_lng: number
          p_site: string
          p_type: string
        }
        Returns: Json
      }
      attendance_marks_list: {
        Args: {
          p_employee_id?: string
          p_from: string
          p_site: string
          p_to: string
        }
        Returns: {
          accuracy_m: number
          captured_by: string
          distance_m: number
          employee_id: string
          employee_number: string
          full_name: string
          id: string
          lat: number
          lng: number
          location_status: string
          mark_date: string
          mark_time: string
          mark_type: string
          method: string
          offline: boolean
          origin: string
          place: string
          position: string
          reason: string
          received: string
          similarity: number
          work_site: string
          work_site_id: string
        }[]
      }
      attendance_roster: {
        Args: { p_site: string }
        Returns: {
          employee_id: string
          employee_number: string
          face_registered_at: string
          full_name: string
          marks: Json
          position: string
        }[]
      }
      attendance_search: {
        Args: { p_site: string; p_text: string }
        Returns: {
          employee_number: string
          full_name: string
          has_face: boolean
          position: string
        }[]
      }
      auto_confirm_cash_payments: { Args: never; Returns: number }
      cancel_account_deletion: {
        Args: never
        Returns: {
          cancel_reason: string | null
          created_at: string
          execute_after: string
          id: string
          processed_at: string | null
          requested_at: string
          status: Database["public"]["Enums"]["deletion_request_status"]
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "account_deletion_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      cancel_payout_request: {
        Args: { p_request_id: string }
        Returns: {
          amount_cents: number
          approved_at: string | null
          approved_by: string | null
          batch_id: string | null
          created_at: string
          currency: string
          failure_reason: string | null
          id: string
          idempotency_key: string
          platform_topup_cents: number
          platform_transfer_id: string | null
          status: Database["public"]["Enums"]["payout_status"]
          stripe_account_id: string | null
          stripe_payout_id: string | null
          technician_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payout_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      checador_location_check: {
        Args: {
          p_accuracy?: number
          p_lat: number
          p_lng: number
          p_site: string
        }
        Returns: Json
      }
      checador_my_account: { Args: never; Returns: Json }
      checador_sites_nearby: {
        Args: { p_accuracy?: number; p_lat?: number; p_lng?: number }
        Returns: {
          distance_m: number
          has_pin: boolean
          inside: boolean
          name: string
          radius_m: number
          work_site_id: string
        }[]
      }
      choose_base_fee_transfer: { Args: { p_order_id: string }; Returns: Json }
      claim_didit_event: {
        Args: {
          p_event_id: string
          p_event_type: string
          p_payload?: Json
          p_session_id?: string
          p_vendor_data?: string
        }
        Returns: boolean
      }
      claim_push_outbox: {
        Args: { p_limit?: number }
        Returns: {
          attempts: number
          created_at: string
          device_token_id: string | null
          id: string
          last_error: string | null
          notification_id: string
          sent_at: string | null
          status: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "push_outbox"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_stripe_event: {
        Args: {
          p_event_id: string
          p_event_type: string
          p_payload?: Json
          p_stripe_account_id?: string
        }
        Returns: boolean
      }
      client_address_verified: {
        Args: { p_client_id: string }
        Returns: boolean
      }
      close_service_order: {
        Args: { p_note?: string; p_order_id: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      complete_push_outbox: {
        Args: { p_error?: string; p_id: string; p_ok: boolean }
        Returns: undefined
      }
      confirm_cash_payment: {
        Args: { p_order_id: string }
        Returns: {
          amount_cents: number
          base_included_cents: number
          cash_confirmed_at: string | null
          cash_confirmed_by: string | null
          cash_debt_recovered_cents: number
          cash_delivered_cents: number | null
          cash_delivery_id: string | null
          cash_received_cents: number | null
          cash_reported_at: string | null
          cash_reported_by: string | null
          cash_status: string | null
          client_cash_responded_at: string | null
          client_cash_response: string | null
          client_dispute_reason: string | null
          client_id: string
          client_reported_cents: number | null
          commission_cents: number
          created_at: string
          currency: string
          id: string
          idempotency_key: string | null
          kind: string
          metadata: Json
          method: Database["public"]["Enums"]["payment_method"]
          mp_payment_id: string | null
          mp_preference_id: string | null
          mp_status: string | null
          paid_at: string | null
          platform_fee_cents: number
          refund_attempts: number
          refund_reason: string | null
          refund_requested_at: string | null
          refunded_cents: number
          review_notes: string | null
          review_opened_at: string | null
          review_outcome: string | null
          review_reason: string | null
          review_resolved_at: string | null
          review_resolved_by: string | null
          review_status: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id: string | null
          stripe_checkout_session_id: string | null
          stripe_dispute_id: string | null
          stripe_fee_cents: number
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          stripe_transfer_id: string | null
          tech_credit_cents: number
          technician_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_emergency_request: {
        Args: {
          p_address_line?: string
          p_category_id: string
          p_client_address_id?: string
          p_client_id?: string
          p_description?: string
          p_lat: number
          p_lng: number
          p_mapbox_feature_id?: string
          p_municipality?: string
          p_neighborhood?: string
          p_place_name?: string
          p_postal_code?: string
          p_raw_mapbox_feature?: Json
          p_state?: string
        }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_service_request: {
        Args: {
          p_address_line?: string
          p_category_id: string
          p_client_address_id?: string
          p_client_id?: string
          p_description?: string
          p_is_urgent?: boolean
          p_lat: number
          p_lng: number
          p_mapbox_feature_id?: string
          p_municipality?: string
          p_neighborhood?: string
          p_place_name?: string
          p_postal_code?: string
          p_raw_mapbox_feature?: Json
          p_scheduled_for?: string
          p_scheduled_until?: string
          p_state?: string
          p_technician_id?: string
          p_title?: string
        }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_unassigned_request: {
        Args: {
          p_address_line?: string
          p_category_id: string
          p_client_address_id?: string
          p_client_id?: string
          p_description?: string
          p_lat: number
          p_lng: number
          p_mapbox_feature_id?: string
          p_municipality?: string
          p_neighborhood?: string
          p_place_name?: string
          p_postal_code?: string
          p_raw_mapbox_feature?: Json
          p_scheduled_for?: string
          p_scheduled_until?: string
          p_state?: string
        }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_admin_can: {
        Args: { p_action: string; p_section: string }
        Returns: boolean
      }
      deactivate_device_token: { Args: { p_token: string }; Returns: undefined }
      decline_service_request: {
        Args: { p_order_id: string; p_reason?: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      dispute_cash_payment: {
        Args: { p_order_id: string; p_paid_cents?: number; p_reason?: string }
        Returns: {
          amount_cents: number
          base_included_cents: number
          cash_confirmed_at: string | null
          cash_confirmed_by: string | null
          cash_debt_recovered_cents: number
          cash_delivered_cents: number | null
          cash_delivery_id: string | null
          cash_received_cents: number | null
          cash_reported_at: string | null
          cash_reported_by: string | null
          cash_status: string | null
          client_cash_responded_at: string | null
          client_cash_response: string | null
          client_dispute_reason: string | null
          client_id: string
          client_reported_cents: number | null
          commission_cents: number
          created_at: string
          currency: string
          id: string
          idempotency_key: string | null
          kind: string
          metadata: Json
          method: Database["public"]["Enums"]["payment_method"]
          mp_payment_id: string | null
          mp_preference_id: string | null
          mp_status: string | null
          paid_at: string | null
          platform_fee_cents: number
          refund_attempts: number
          refund_reason: string | null
          refund_requested_at: string | null
          refunded_cents: number
          review_notes: string | null
          review_opened_at: string | null
          review_outcome: string | null
          review_reason: string | null
          review_resolved_at: string | null
          review_resolved_by: string | null
          review_status: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id: string | null
          stripe_checkout_session_id: string | null
          stripe_dispute_id: string | null
          stripe_fee_cents: number
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          stripe_transfer_id: string | null
          tech_credit_cents: number
          technician_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      expire_stale_requests: { Args: never; Returns: number }
      expire_unpaid_base_fees: { Args: never; Returns: number }
      find_nearby_technicians: {
        Args: {
          p_accepts_cash?: boolean
          p_category_id?: string
          p_lat: number
          p_lng: number
          p_radius_m?: number
          p_scheduled_for?: string
          p_zone_id?: string
        }
        Returns: {
          accepts_cash: boolean
          avatar_icon: string
          display_name: string
          distance_m: number
          hora_cents: number
          minimo_cents: number
          rating_avg: number
          rating_count: number
          technician_id: string
          visita_cents: number
          zone_id: string
        }[]
      }
      get_deposit_accounts: { Args: never; Returns: Json }
      get_emergency_terms: {
        Args: { p_category_id: string }
        Returns: {
          mode: string
          surcharge_bps: number
          surcharge_fixed_cents: number
          timeout_minutes: number
        }[]
      }
      get_order_payment_summary: { Args: { p_order_id: string }; Returns: Json }
      get_payment_config: { Args: never; Returns: Json }
      get_request_terms: {
        Args: {
          p_category_id: string
          p_scheduled_for?: string
          p_technician_id?: string
        }
        Returns: {
          applies: boolean
          base_fee_cents: number
          base_fee_method: string
          online_payments_enabled: boolean
          schedule_rule_id: string
          schedule_rule_name: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number
          schedule_surcharge_type: string
          schedule_surcharge_value: number
          source: string
          total_cents: number
          visit_base_cents: number
        }[]
      }
      get_technician_cash_summary: {
        Args: { p_technician_id?: string }
        Returns: Json
      }
      get_technician_commission_config: { Args: never; Returns: Json }
      get_technician_wallet: {
        Args: { p_technician_id?: string }
        Returns: {
          available_cents: number | null
          balance_cents: number | null
          held_cents: number | null
          paid_out_cents: number | null
          technician_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "technician_wallet_summaries"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_transfer_deposit_account: { Args: never; Returns: Json }
      hr_absence_type_save: {
        Args: {
          p_id?: string
          p_is_active?: boolean
          p_name: string
          p_paid: boolean
        }
        Returns: string
      }
      hr_adjustment_register: {
        Args: {
          p_days: number
          p_employee_id: string
          p_kind?: string
          p_reason: string
        }
        Returns: string
      }
      hr_balance: { Args: { p_employee_id?: string }; Returns: Json }
      hr_balances: {
        Args: {
          p_department_id?: string
          p_include_terminated?: boolean
          p_only_without_hire_date?: boolean
          p_work_site_id?: string
        }
        Returns: {
          adjustments: number
          available: number
          department: string
          employee_id: string
          employee_number: string
          expired: number
          full_name: string
          granted: number
          has_face: boolean
          hire_date: string
          is_active: boolean
          next_anniversary: string
          next_anniversary_days: number
          period_start: string
          photo_path: string
          position: string
          profile_id: string
          scheduled: number
          seniority_years: number
          taken: number
          vacation_unlimited: boolean
          work_site: string
          work_site_id: string
        }[]
      }
      hr_catalog_save: {
        Args: {
          p_id: string
          p_is_active?: boolean
          p_kind: string
          p_name: string
          p_sort_order?: number
        }
        Returns: string
      }
      hr_create_employee_for_profile: {
        Args: { p_profile_id: string }
        Returns: string
      }
      hr_document_register: {
        Args: {
          p_bytes: number
          p_document_type_id?: string
          p_employee_id: string
          p_mime: string
          p_name: string
          p_path: string
          p_request_id?: string
        }
        Returns: string
      }
      hr_document_remove: { Args: { p_id: string }; Returns: undefined }
      hr_employee_file: { Args: { p_employee_id: string }; Returns: Json }
      hr_employee_save: {
        Args: { p: Json; p_id: string }
        Returns: {
          created_at: string
          created_by: string | null
          department_id: string | null
          employee_number: string
          full_name: string
          hire_date: string | null
          id: string
          is_active: boolean
          photo_path: string | null
          position: string | null
          profile_id: string | null
          updated_at: string
          vacation_unlimited: boolean
          work_site_id: string | null
          workdays: number[]
        }
        SetofOptions: {
          from: "*"
          to: "employees"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      hr_employees_import: {
        Args: { p_rows: Json; p_validate_only?: boolean }
        Returns: Json
      }
      hr_holiday_save: {
        Args: { p_date: string; p_is_active?: boolean; p_name: string }
        Returns: undefined
      }
      hr_initial_balance_apply: {
        Args: { p_rows: Json; p_validate_only?: boolean }
        Returns: Json
      }
      hr_link_candidates: {
        Args: never
        Returns: {
          email: string
          employee_id: string
          employee_number: string
          full_name: string
          kind: string
          phone: string
          profile_id: string
        }[]
      }
      hr_link_profile: {
        Args: { p_employee_id: string; p_profile_id: string }
        Returns: string
      }
      hr_movements: {
        Args: { p_from?: string; p_kind?: string; p_to?: string }
        Returns: {
          employee_id: string
          employee_number: string
          full_name: string
          id: string
          kind: string
          movement_date: string
          note: string
          reason: string
          recorded_at: string
          recorded_by: string
        }[]
      }
      hr_my_employee: { Args: never; Returns: string }
      hr_photo_save: {
        Args: { p_employee_id: string; p_path: string }
        Returns: undefined
      }
      hr_rehire: {
        Args: { p_date: string; p_employee_id: string; p_note?: string }
        Returns: Json
      }
      hr_request_create: {
        Args: {
          p_absence_type_id: string
          p_advance?: boolean
          p_approve?: boolean
          p_employee_id: string
          p_end_date: string
          p_note?: string
          p_start_date: string
        }
        Returns: Json
      }
      hr_request_detail: { Args: { p_id: string }; Returns: Json }
      hr_request_resolve: {
        Args: {
          p_action: string
          p_advance?: boolean
          p_id: string
          p_reason?: string
        }
        Returns: Json
      }
      hr_requests_search: {
        Args: {
          p_absence_type_id?: string
          p_employee_id?: string
          p_from?: string
          p_origin?: string
          p_statuses?: string[]
          p_to?: string
          p_work_site_id?: string
        }
        Returns: {
          absence_type_id: string
          advance: boolean
          can_approve: boolean
          can_cancel: boolean
          can_reject: boolean
          can_revert: boolean
          can_void: boolean
          created_at: string
          documents: number
          employee_id: string
          employee_number: string
          end_date: string
          full_name: string
          id: string
          note: string
          origin: string
          paid: boolean
          reason: string
          requested_by: string
          resolved_at: string
          resolved_by: string
          start_date: string
          status: string
          type_code: string
          type_name: string
          work_site: string
          work_site_id: string
          working_days: number
        }[]
      }
      hr_rule_deactivate: { Args: { p_id: string }; Returns: undefined }
      hr_rule_save: {
        Args: {
          p_days: number
          p_effective_from?: string
          p_every_years?: number
          p_kind: string
          p_name: string
          p_year_from?: number
          p_year_to?: number
        }
        Returns: string
      }
      hr_settings_save: {
        Args: {
          p_checador_radius_m: number
          p_consent_terms_version: string
          p_face_identify_margin: number
          p_face_identify_threshold: number
          p_face_match_threshold: number
          p_self_check_enabled: boolean
          p_vacation_expiry_months: number
        }
        Returns: {
          checador_radius_m: number
          consent_terms_version: string
          created_at: string
          face_identify_margin: number
          face_identify_threshold: number
          face_match_threshold: number
          id: boolean
          self_check_enabled: boolean
          updated_at: string
          vacation_expiry_months: number | null
        }
        SetofOptions: {
          from: "*"
          to: "hr_settings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      hr_site_auto_absences: {
        Args: { p_from: string; p_work_site_id: string }
        Returns: undefined
      }
      hr_terminate: {
        Args: {
          p_date: string
          p_employee_id: string
          p_note?: string
          p_reason_id: string
        }
        Returns: Json
      }
      hr_vacation_days_current: {
        Args: never
        Returns: {
          days: number
          effective_from: string
          previous_days: number
          seniority_year: number
        }[]
      }
      hr_vacation_days_save: {
        Args: { p_days: number; p_seniority_year: number }
        Returns: undefined
      }
      hr_working_days: {
        Args: {
          p_absence_type_id?: string
          p_employee_id: string
          p_from: string
          p_to: string
        }
        Returns: Json
      }
      kyc_simulated_decision: {
        Args: { p_technician_id: string }
        Returns: Json
      }
      list_due_account_deletions: {
        Args: never
        Returns: {
          cancel_reason: string | null
          created_at: string
          execute_after: string
          id: string
          processed_at: string | null
          requested_at: string
          status: Database["public"]["Enums"]["deletion_request_status"]
          updated_at: string
          user_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "account_deletion_requests"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      list_service_tickets: { Args: { p_order_id: string }; Returns: Json }
      mark_didit_event_processed: {
        Args: { p_error?: string; p_event_id: string }
        Returns: undefined
      }
      mark_messages_read: { Args: { p_order_id: string }; Returns: number }
      mark_notifications_read: {
        Args: { p_notification_ids?: string[] }
        Returns: number
      }
      mark_payout_processing: {
        Args: { p_request_id: string; p_stripe_payout_id: string }
        Returns: {
          amount_cents: number
          approved_at: string | null
          approved_by: string | null
          batch_id: string | null
          created_at: string
          currency: string
          failure_reason: string | null
          id: string
          idempotency_key: string
          platform_topup_cents: number
          platform_transfer_id: string | null
          status: Database["public"]["Enums"]["payout_status"]
          stripe_account_id: string | null
          stripe_payout_id: string | null
          technician_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payout_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      mark_stripe_event_processed: {
        Args: { p_error?: string; p_event_id: string }
        Returns: undefined
      }
      my_permissions: { Args: never; Returns: Json }
      notify_admins_contact_message: { Args: { p_id: string }; Returns: number }
      open_dispute: {
        Args: { p_order_id: string; p_reason: string }
        Returns: {
          created_at: string
          id: string
          opened_by: string
          outcome: string | null
          reason: string
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["dispute_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "disputes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      order_technician_location: {
        Args: { p_order_id: string }
        Returns: {
          accuracy_m: number
          heading: number
          lat: number
          lng: number
          recorded_at: string
        }[]
      }
      order_technician_vehicle: {
        Args: { p_order_id: string }
        Returns: {
          color: string
          make: string
          model: string
          plate: string
          year: number
        }[]
      }
      pending_legal_documents: { Args: never; Returns: string[] }
      prepare_payout_topup: { Args: { p_request_id: string }; Returns: Json }
      prepare_stripe_checkout: { Args: { p_order_id: string }; Returns: Json }
      propose_schedule: {
        Args: {
          p_for: string
          p_note?: string
          p_order_id: string
          p_until: string
        }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      record_base_fee_refund_failure: {
        Args: { p_error?: string; p_payment_id: string }
        Returns: {
          amount_cents: number
          base_included_cents: number
          cash_confirmed_at: string | null
          cash_confirmed_by: string | null
          cash_debt_recovered_cents: number
          cash_delivered_cents: number | null
          cash_delivery_id: string | null
          cash_received_cents: number | null
          cash_reported_at: string | null
          cash_reported_by: string | null
          cash_status: string | null
          client_cash_responded_at: string | null
          client_cash_response: string | null
          client_dispute_reason: string | null
          client_id: string
          client_reported_cents: number | null
          commission_cents: number
          created_at: string
          currency: string
          id: string
          idempotency_key: string | null
          kind: string
          metadata: Json
          method: Database["public"]["Enums"]["payment_method"]
          mp_payment_id: string | null
          mp_preference_id: string | null
          mp_status: string | null
          paid_at: string | null
          platform_fee_cents: number
          refund_attempts: number
          refund_reason: string | null
          refund_requested_at: string | null
          refunded_cents: number
          review_notes: string | null
          review_opened_at: string | null
          review_outcome: string | null
          review_reason: string | null
          review_resolved_at: string | null
          review_resolved_by: string | null
          review_status: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id: string | null
          stripe_checkout_session_id: string | null
          stripe_dispute_id: string | null
          stripe_fee_cents: number
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          stripe_transfer_id: string | null
          tech_credit_cents: number
          technician_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      record_payout_topup: {
        Args: {
          p_request_id: string
          p_topup_cents: number
          p_transfer_id: string
        }
        Returns: undefined
      }
      register_device_token: {
        Args: {
          p_expo_push_token?: string
          p_platform: string
          p_token: string
        }
        Returns: {
          created_at: string
          expo_push_token: string | null
          id: string
          is_active: boolean
          last_seen_at: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "device_tokens"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      register_service_ticket: {
        Args: {
          p_channel: string
          p_order_id: string
          p_snapshot: Json
          p_storage_path: string
        }
        Returns: {
          channel: string
          copies: string[]
          generated_at: string
          generated_by: string | null
          id: string
          service_order_id: string
          snapshot: Json
          storage_path: string
          version: number
        }
        SetofOptions: {
          from: "*"
          to: "service_tickets"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reject_quote: {
        Args: { p_quote_id: string; p_reason?: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      release_service_order: {
        Args: { p_order_id: string; p_reason?: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      report_cash_collected: {
        Args: { p_order_id: string }
        Returns: {
          amount_cents: number
          base_included_cents: number
          cash_confirmed_at: string | null
          cash_confirmed_by: string | null
          cash_debt_recovered_cents: number
          cash_delivered_cents: number | null
          cash_delivery_id: string | null
          cash_received_cents: number | null
          cash_reported_at: string | null
          cash_reported_by: string | null
          cash_status: string | null
          client_cash_responded_at: string | null
          client_cash_response: string | null
          client_dispute_reason: string | null
          client_id: string
          client_reported_cents: number | null
          commission_cents: number
          created_at: string
          currency: string
          id: string
          idempotency_key: string | null
          kind: string
          metadata: Json
          method: Database["public"]["Enums"]["payment_method"]
          mp_payment_id: string | null
          mp_preference_id: string | null
          mp_status: string | null
          paid_at: string | null
          platform_fee_cents: number
          refund_attempts: number
          refund_reason: string | null
          refund_requested_at: string | null
          refunded_cents: number
          review_notes: string | null
          review_opened_at: string | null
          review_outcome: string | null
          review_reason: string | null
          review_resolved_at: string | null
          review_resolved_by: string | null
          review_status: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id: string | null
          stripe_checkout_session_id: string | null
          stripe_dispute_id: string | null
          stripe_fee_cents: number
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          stripe_transfer_id: string | null
          tech_credit_cents: number
          technician_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      report_content: {
        Args: {
          p_details?: string
          p_message_id?: string
          p_rating_id?: string
          p_reason: string
          p_reported_user_id?: string
          p_service_order_id?: string
        }
        Returns: string
      }
      report_order_location: {
        Args: {
          p_accuracy_m?: number
          p_heading?: number
          p_lat: number
          p_lng: number
          p_order_id: string
          p_speed_mps?: number
        }
        Returns: {
          accuracy_m: number | null
          created_at: string
          heading: number | null
          id: string
          location: unknown
          recorded_at: string
          service_order_id: string
          speed_mps: number | null
          technician_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "technician_order_locations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      request_account_deletion: {
        Args: never
        Returns: {
          cancel_reason: string | null
          created_at: string
          execute_after: string
          id: string
          processed_at: string | null
          requested_at: string
          status: Database["public"]["Enums"]["deletion_request_status"]
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "account_deletion_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      request_payout: {
        Args: { p_amount_cents: number }
        Returns: {
          amount_cents: number
          approved_at: string | null
          approved_by: string | null
          batch_id: string | null
          created_at: string
          currency: string
          failure_reason: string | null
          id: string
          idempotency_key: string
          platform_topup_cents: number
          platform_transfer_id: string | null
          status: Database["public"]["Enums"]["payout_status"]
          stripe_account_id: string | null
          stripe_payout_id: string | null
          technician_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payout_requests"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      respond_schedule_proposal: {
        Args: { p_accept: boolean; p_order_id: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      revert_service_order_status: {
        Args: { p_order_id: string; p_reason?: string }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      send_quote: {
        Args: { p_quote_id: string }
        Returns: {
          accepted_at: string | null
          created_at: string
          id: string
          labor_cents: number
          materials_cents: number
          notes: string | null
          reject_reason: string | null
          rejected_at: string | null
          service_order_id: string
          submitted_at: string | null
          surcharge_cents: number
          technician_id: string
          total_cents: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "service_quotes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_technician_categories: {
        Args: { p_items: Json; p_technician_id: string }
        Returns: {
          category_id: string
          created_at: string
          currency: string
          hora_cents: number
          id: string
          minimo_cents: number
          technician_id: string
          updated_at: string
          visita_cents: number
        }[]
        SetofOptions: {
          from: "*"
          to: "technician_rates"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      set_technician_coverage: {
        Args: {
          p_lat: number
          p_lng: number
          p_place_name?: string
          p_radius_m: number
        }
        Returns: Json
      }
      set_technician_schedule: {
        Args: { p_slots: Json; p_technician_id?: string }
        Returns: {
          created_at: string
          ends_at: string
          id: string
          is_active: boolean
          starts_at: string
          technician_id: string
          timezone: string
          updated_at: string
          weekday: number
        }[]
        SetofOptions: {
          from: "*"
          to: "technician_schedules"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      submit_order_rating: {
        Args: { p_comment?: string; p_order_id: string; p_score: number }
        Returns: {
          comment: string | null
          created_at: string
          hidden_at: string | null
          hidden_by: string | null
          hidden_note: string | null
          hidden_reason:
            | Database["public"]["Enums"]["rating_moderation_reason"]
            | null
          id: string
          is_hidden: boolean
          reviewee_id: string
          reviewer_id: string
          score: number
          service_order_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "order_ratings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_payment_transfer: {
        Args: { p_order_id: string; p_proof_path: string; p_reference: string }
        Returns: {
          amount_cents: number
          client_id: string
          created_at: string
          id: string
          payment_id: string | null
          proof_path: string
          reference: string
          reject_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          service_order_id: string
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payment_transfers"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_quote: {
        Args: {
          p_items?: Json
          p_labor_cents: number
          p_materials_cents?: number
          p_notes?: string
          p_order_id: string
        }
        Returns: {
          accepted_at: string | null
          created_at: string
          id: string
          labor_cents: number
          materials_cents: number
          notes: string | null
          reject_reason: string | null
          rejected_at: string | null
          service_order_id: string
          submitted_at: string | null
          surcharge_cents: number
          technician_id: string
          total_cents: number
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "service_quotes"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      technician_confirm_cash: {
        Args: { p_order_id: string; p_received_cents?: number }
        Returns: {
          amount_cents: number
          base_included_cents: number
          cash_confirmed_at: string | null
          cash_confirmed_by: string | null
          cash_debt_recovered_cents: number
          cash_delivered_cents: number | null
          cash_delivery_id: string | null
          cash_received_cents: number | null
          cash_reported_at: string | null
          cash_reported_by: string | null
          cash_status: string | null
          client_cash_responded_at: string | null
          client_cash_response: string | null
          client_dispute_reason: string | null
          client_id: string
          client_reported_cents: number | null
          commission_cents: number
          created_at: string
          currency: string
          id: string
          idempotency_key: string | null
          kind: string
          metadata: Json
          method: Database["public"]["Enums"]["payment_method"]
          mp_payment_id: string | null
          mp_preference_id: string | null
          mp_status: string | null
          paid_at: string | null
          platform_fee_cents: number
          refund_attempts: number
          refund_reason: string | null
          refund_requested_at: string | null
          refunded_cents: number
          review_notes: string | null
          review_opened_at: string | null
          review_outcome: string | null
          review_reason: string | null
          review_resolved_at: string | null
          review_resolved_by: string | null
          review_status: string | null
          service_order_id: string
          status: Database["public"]["Enums"]["payment_status"]
          stripe_charge_id: string | null
          stripe_checkout_session_id: string | null
          stripe_dispute_id: string | null
          stripe_fee_cents: number
          stripe_payment_intent_id: string | null
          stripe_refund_id: string | null
          stripe_transfer_id: string | null
          tech_credit_cents: number
          technician_id: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "payments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      technician_list_assignments: { Args: never; Returns: Json }
      technician_settlement_summary: {
        Args: { p_technician_id?: string }
        Returns: Json
      }
      transition_service_order: {
        Args: {
          p_note?: string
          p_order_id: string
          p_to_status: Database["public"]["Enums"]["service_order_status"]
        }
        Returns: {
          accepted_at: string | null
          address_line: string | null
          assigned_by_admin_at: string | null
          assigned_by_admin_id: string | null
          assignment_ack_at: string | null
          assignment_mode: string
          base_fee_cents: number
          base_fee_credited_at: string | null
          base_fee_method: string
          base_fee_paid_at: string | null
          base_fee_refunded_at: string | null
          base_fee_status: string
          base_surcharge_cents: number
          base_total_cents: number | null
          cancellation_reason: string | null
          cancelled_at: string | null
          cash_review_open: boolean
          category_id: string
          client_address_id: string | null
          client_id: string
          commission_bps: number | null
          commission_cents: number | null
          completed_at: string | null
          created_at: string
          description: string | null
          dispatch_deadline_at: string | null
          dispatch_last_round_at: string | null
          dispatch_radius_m: number | null
          dispatch_round: number | null
          dispatch_started_at: string | null
          dispatch_status: string | null
          emergency_surcharge_cents: number | null
          expires_at: string | null
          folio: number
          id: string
          is_disputed: boolean
          is_urgent: boolean
          location: unknown
          mapbox_feature_id: string | null
          municipality: string | null
          needs_manual_assignment: boolean
          neighborhood: string | null
          paid_at: string | null
          payment_model: string
          place_name: string | null
          postal_code: string | null
          priority: Database["public"]["Enums"]["service_priority"]
          proposal_note: string | null
          proposal_source: string | null
          proposed_at: string | null
          proposed_by: string | null
          proposed_for: string | null
          proposed_until: string | null
          quoted_subtotal_cents: number | null
          quoted_total_cents: number | null
          raw_mapbox_feature: Json | null
          requested_technician_id: string | null
          revenue_model: string
          schedule_surcharge_bps: number
          schedule_surcharge_cents: number | null
          schedule_surcharge_name: string | null
          schedule_surcharge_rule_id: string | null
          scheduled_for: string | null
          scheduled_until: string | null
          state: string | null
          status: Database["public"]["Enums"]["service_order_status"]
          technician_id: string | null
          title: string | null
          unassigned_alerted_at: string | null
          updated_at: string
          urgent_surcharge_bps: number
        }
        SetofOptions: {
          from: "*"
          to: "service_orders"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      upsert_coverage_zone: {
        Args: {
          p_geojson: Json
          p_id?: string
          p_is_active?: boolean
          p_name: string
          p_slug: string
        }
        Returns: {
          created_at: string
          geom: unknown
          id: string
          is_active: boolean
          name: string
          slug: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "coverage_zones"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      upsert_notification_preferences: {
        Args: {
          p_categories?: Json
          p_email_enabled?: boolean
          p_push_enabled?: boolean
          p_sms_enabled?: boolean
        }
        Returns: {
          categories: Json
          created_at: string
          email_enabled: boolean
          push_enabled: boolean
          sms_enabled: boolean
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "notification_preferences"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      upsert_platform_setting: {
        Args: { p_description?: string; p_key: string; p_value: Json }
        Returns: {
          created_at: string
          description: string | null
          id: string
          key: string
          updated_at: string
          value: Json
        }
        SetofOptions: {
          from: "*"
          to: "platform_settings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      upsert_stripe_connected_account: {
        Args: {
          p_details_submitted: boolean
          p_last_event_id?: string
          p_metadata?: Json
          p_onboarding_status: string
          p_payouts_enabled: boolean
          p_stripe_account_id: string
          p_technician_id: string
          p_transfers_status: string
        }
        Returns: {
          created_at: string
          details_submitted: boolean
          last_event_id: string | null
          metadata: Json
          onboarding_status: string
          payouts_enabled: boolean
          stripe_account_id: string
          technician_id: string
          transfers_status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "stripe_connected_accounts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      zone_for_point: {
        Args: { p_lat: number; p_lng: number }
        Returns: {
          created_at: string
          geom: unknown
          id: string
          is_active: boolean
          name: string
          slug: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "coverage_zones"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      address_proof_type: "ine" | "electricity" | "phone" | "bank_statement"
      client_document_kind: "proof_of_address"
      contact_status: "new" | "handled" | "archived"
      contact_type: "client" | "company" | "technician" | "other"
      deletion_request_status:
        | "pending"
        | "cancelled"
        | "processing"
        | "completed"
      didit_session_status:
        | "not_started"
        | "in_progress"
        | "approved"
        | "declined"
        | "in_review"
        | "abandoned"
        | "resubmitted"
        | "awaiting_user"
        | "expired"
        | "kyc_expired"
      dispute_status: "open" | "in_review" | "resolved" | "rejected"
      document_review_status: "pending" | "approved" | "rejected"
      evidence_kind: "arrival" | "work" | "final" | "other" | "request"
      inventory_condition: "new" | "good" | "fair" | "damaged"
      inventory_retire_reason: "damage" | "loss" | "theft" | "end_of_life"
      inventory_status: "available" | "assigned" | "in_repair" | "retired"
      kyc_status:
        | "not_started"
        | "pending"
        | "in_review"
        | "approved"
        | "declined"
        | "abandoned"
        | "resubmitted"
      ledger_entry_type:
        | "commission_owed"
        | "commission_collected"
        | "payout"
        | "adjustment"
        | "refund"
        | "service_revenue"
        | "platform_commission"
        | "stripe_fee"
        | "transfer_reversal"
        | "dispute_hold"
        | "dispute_release"
      payment_method: "card" | "oxxo" | "wallet" | "cash" | "transfer"
      payment_status:
        | "pending"
        | "authorized"
        | "paid"
        | "failed"
        | "refunded"
        | "cancelled"
      payout_status:
        | "pending"
        | "approved"
        | "processing"
        | "paid"
        | "failed"
        | "cancelled"
        | "held"
      profile_status: "active" | "suspended" | "deleted"
      rating_moderation_reason:
        | "offensive"
        | "fraudulent"
        | "duplicate"
        | "cancelled_service"
        | "client_error"
        | "other"
      service_order_status:
        | "requested"
        | "accepted"
        | "enroute"
        | "onsite"
        | "quote"
        | "working"
        | "closing"
        | "completed"
        | "paid"
        | "closed"
        | "expired"
        | "cancelled"
      service_priority: "normal" | "emergency"
      technician_document_kind:
        | "criminal_record"
        | "proof_of_address"
        | "bank_statement"
      technician_type: "tumtto" | "third_party" | "independent"
      ticket_status: "open" | "pending" | "in_progress" | "resolved" | "closed"
      tool_attachment_kind:
        | "photo"
        | "warranty"
        | "manual"
        | "invoice"
        | "other"
      user_role: "client" | "technician" | "admin" | "checador"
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
      address_proof_type: ["ine", "electricity", "phone", "bank_statement"],
      client_document_kind: ["proof_of_address"],
      contact_status: ["new", "handled", "archived"],
      contact_type: ["client", "company", "technician", "other"],
      deletion_request_status: [
        "pending",
        "cancelled",
        "processing",
        "completed",
      ],
      didit_session_status: [
        "not_started",
        "in_progress",
        "approved",
        "declined",
        "in_review",
        "abandoned",
        "resubmitted",
        "awaiting_user",
        "expired",
        "kyc_expired",
      ],
      dispute_status: ["open", "in_review", "resolved", "rejected"],
      document_review_status: ["pending", "approved", "rejected"],
      evidence_kind: ["arrival", "work", "final", "other", "request"],
      inventory_condition: ["new", "good", "fair", "damaged"],
      inventory_retire_reason: ["damage", "loss", "theft", "end_of_life"],
      inventory_status: ["available", "assigned", "in_repair", "retired"],
      kyc_status: [
        "not_started",
        "pending",
        "in_review",
        "approved",
        "declined",
        "abandoned",
        "resubmitted",
      ],
      ledger_entry_type: [
        "commission_owed",
        "commission_collected",
        "payout",
        "adjustment",
        "refund",
        "service_revenue",
        "platform_commission",
        "stripe_fee",
        "transfer_reversal",
        "dispute_hold",
        "dispute_release",
      ],
      payment_method: ["card", "oxxo", "wallet", "cash", "transfer"],
      payment_status: [
        "pending",
        "authorized",
        "paid",
        "failed",
        "refunded",
        "cancelled",
      ],
      payout_status: [
        "pending",
        "approved",
        "processing",
        "paid",
        "failed",
        "cancelled",
        "held",
      ],
      profile_status: ["active", "suspended", "deleted"],
      rating_moderation_reason: [
        "offensive",
        "fraudulent",
        "duplicate",
        "cancelled_service",
        "client_error",
        "other",
      ],
      service_order_status: [
        "requested",
        "accepted",
        "enroute",
        "onsite",
        "quote",
        "working",
        "closing",
        "completed",
        "paid",
        "closed",
        "expired",
        "cancelled",
      ],
      service_priority: ["normal", "emergency"],
      technician_document_kind: [
        "criminal_record",
        "proof_of_address",
        "bank_statement",
      ],
      technician_type: ["tumtto", "third_party", "independent"],
      ticket_status: ["open", "pending", "in_progress", "resolved", "closed"],
      tool_attachment_kind: ["photo", "warranty", "manual", "invoice", "other"],
      user_role: ["client", "technician", "admin", "checador"],
    },
  },
} as const

