import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Debug logging
console.log('🔧 Supabase Config Debug:');
console.log('URL:', supabaseUrl);
console.log('Anon Key Length:', supabaseAnonKey?.length || 0);
console.log('Anon Key Starts With:', supabaseAnonKey?.substring(0, 20) + '...');
console.log('Anon Key Contains "secret"?:', supabaseAnonKey?.includes('secret') ? '❌ YES - WRONG KEY!' : '✅ No');

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          created_at: string;
          settings: Record<string, unknown>;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
          settings?: Record<string, unknown>;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
          settings?: Record<string, unknown>;
        };
      };
      profiles: {
        Row: {
          id: string;
          organization_id: string;
          email: string;
          full_name: string | null;
          role: 'admin' | 'manager' | 'sales_rep';
          created_at: string;
        };
        Insert: {
          id: string;
          organization_id: string;
          email: string;
          full_name?: string | null;
          role?: 'admin' | 'manager' | 'sales_rep';
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          email?: string;
          full_name?: string | null;
          role?: 'admin' | 'manager' | 'sales_rep';
          created_at?: string;
        };
      };
      leads: {
        Row: {
          id: string;
          organization_id: string;
          email: string;
          full_name: string | null;
          company: string | null;
          job_title: string | null;
          industry: string | null;
          company_size: string | null;
          lead_source: string | null;
          country: string | null;
          phone: string | null;
          status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          email: string;
          full_name?: string | null;
          company?: string | null;
          job_title?: string | null;
          industry?: string | null;
          company_size?: string | null;
          lead_source?: string | null;
          country?: string | null;
          phone?: string | null;
          status?: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          email?: string;
          full_name?: string | null;
          company?: string | null;
          job_title?: string | null;
          industry?: string | null;
          company_size?: string | null;
          lead_source?: string | null;
          country?: string | null;
          phone?: string | null;
          status?: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
          created_at?: string;
          updated_at?: string;
        };
      };
      predictions: {
        Row: {
          id: string;
          lead_id: string;
          organization_id: string;
          model_version: string;
          conversion_probability: number;
          lead_score: number;
          category: 'hot' | 'warm' | 'cold';
          prediction_horizon_days: number;
          confidence_score: number | null;
          feature_importance: Record<string, number>;
          predicted_at: string;
          created_at: string;
        };
      };
    };
  };
};
