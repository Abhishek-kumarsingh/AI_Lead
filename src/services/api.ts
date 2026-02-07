import { supabase } from '../lib/supabase';

export interface Lead {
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
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  organization_id: string;
  total_visits: number;
  pages_viewed: number;
  time_on_site_seconds: number;
  last_visit_at: string | null;
  email_opens: number;
  email_clicks: number;
  form_submissions: number;
  demo_requested: boolean;
  pricing_page_views: number;
  document_downloads: number;
  created_at: string;
  updated_at: string;
}

export interface Prediction {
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
}

export interface LeadWithPrediction extends Lead {
  prediction?: Prediction;
  activity?: LeadActivity;
}

export interface ScoringResult {
  lead_id?: string;
  conversion_probability: number;
  lead_score: number;
  category: 'hot' | 'warm' | 'cold';
  confidence_score: number;
  feature_importance: Record<string, number>;
  model_version: string;
}

export async function fetchLeads(): Promise<LeadWithPrediction[]> {
  const { data: leads, error: leadsError } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (leadsError) throw leadsError;

  const leadsWithPredictions = await Promise.all(
    (leads || []).map(async (lead) => {
      const { data: prediction } = await supabase
        .from('predictions')
        .select('*')
        .eq('lead_id', lead.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      const { data: activity } = await supabase
        .from('lead_activity')
        .select('*')
        .eq('lead_id', lead.id)
        .maybeSingle();

      return {
        ...lead,
        prediction: prediction || undefined,
        activity: activity || undefined,
      };
    })
  );

  return leadsWithPredictions;
}

export async function createLead(leadData: {
  email: string;
  full_name?: string;
  company?: string;
  job_title?: string;
  industry?: string;
  company_size?: string;
  lead_source?: string;
  country?: string;
  phone?: string;
}): Promise<Lead> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('organization_id')
    .maybeSingle();

  if (!profile) throw new Error('Profile not found');

  const { data, error } = await supabase
    .from('leads')
    .insert({
      ...leadData,
      organization_id: profile.organization_id,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function scoreLead(leadId: string): Promise<ScoringResult> {
  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;

  if (!token) throw new Error('Not authenticated');

  const response = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/score-lead`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ lead_id: leadId }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to score lead');
  }

  return response.json();
}

export async function batchScoreLeads(leadIds: string[]): Promise<{
  total: number;
  successful: number;
  failed: number;
  results: Array<{
    lead_id: string;
    success: boolean;
    prediction?: ScoringResult;
    error?: string;
  }>;
}> {
  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;

  if (!token) throw new Error('Not authenticated');

  const response = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/batch-score`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ lead_ids: leadIds }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to batch score leads');
  }

  return response.json();
}

export async function updateLeadStatus(
  leadId: string,
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'
): Promise<void> {
  const { error } = await supabase
    .from('leads')
    .update({ status })
    .eq('id', leadId);

  if (error) throw error;
}

export async function recordOutcome(
  leadId: string,
  converted: boolean,
  conversionValue?: number
): Promise<void> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('organization_id')
    .maybeSingle();

  if (!profile) throw new Error('Profile not found');

  const { data: lead } = await supabase
    .from('leads')
    .select('created_at')
    .eq('id', leadId)
    .maybeSingle();

  if (!lead) throw new Error('Lead not found');

  const daysToConversion = converted
    ? Math.floor(
        (new Date().getTime() - new Date(lead.created_at).getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : null;

  const { error } = await supabase.from('outcomes').insert({
    lead_id: leadId,
    organization_id: profile.organization_id,
    converted,
    converted_at: converted ? new Date().toISOString() : null,
    conversion_value: conversionValue || null,
    days_to_conversion: daysToConversion,
  });

  if (error) throw error;
}

export async function getAnalytics(): Promise<{
  totalLeads: number;
  hotLeads: number;
  warmLeads: number;
  coldLeads: number;
  conversionRate: number;
  avgLeadScore: number;
  leadsBySource: Record<string, number>;
  categoryDistribution: Record<string, number>;
}> {
  const { data: leads } = await supabase.from('leads').select('*');

  const { data: predictions } = await supabase
    .from('predictions')
    .select('*')
    .order('created_at', { ascending: false });

  const { data: outcomes } = await supabase.from('outcomes').select('*');

  const totalLeads = leads?.length || 0;
  const latestPredictions = new Map();

  predictions?.forEach((pred) => {
    if (!latestPredictions.has(pred.lead_id)) {
      latestPredictions.set(pred.lead_id, pred);
    }
  });

  let hotLeads = 0;
  let warmLeads = 0;
  let coldLeads = 0;
  let totalScore = 0;

  latestPredictions.forEach((pred) => {
    totalScore += pred.lead_score;
    if (pred.category === 'hot') hotLeads++;
    else if (pred.category === 'warm') warmLeads++;
    else coldLeads++;
  });

  const conversions = outcomes?.filter((o) => o.converted).length || 0;
  const conversionRate =
    outcomes && outcomes.length > 0 ? conversions / outcomes.length : 0;

  const avgLeadScore =
    latestPredictions.size > 0 ? totalScore / latestPredictions.size : 0;

  const leadsBySource: Record<string, number> = {};
  leads?.forEach((lead) => {
    const source = lead.lead_source || 'unknown';
    leadsBySource[source] = (leadsBySource[source] || 0) + 1;
  });

  const categoryDistribution = {
    hot: hotLeads,
    warm: warmLeads,
    cold: coldLeads,
  };

  return {
    totalLeads,
    hotLeads,
    warmLeads,
    coldLeads,
    conversionRate,
    avgLeadScore,
    leadsBySource,
    categoryDistribution,
  };
}
