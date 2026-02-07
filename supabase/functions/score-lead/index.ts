import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface LeadData {
  email: string;
  full_name?: string;
  company?: string;
  job_title?: string;
  industry?: string;
  company_size?: string;
  lead_source?: string;
  country?: string;
}

interface ActivityData {
  total_visits?: number;
  pages_viewed?: number;
  time_on_site_seconds?: number;
  email_opens?: number;
  email_clicks?: number;
  form_submissions?: number;
  demo_requested?: boolean;
  pricing_page_views?: number;
  document_downloads?: number;
  last_visit_at?: string;
}

interface ScoringRequest {
  lead_id?: string;
  lead_data?: LeadData;
  activity_data?: ActivityData;
  prediction_horizon_days?: number;
}

interface FeatureImportance {
  [key: string]: number;
}

interface PredictionResult {
  lead_id?: string;
  conversion_probability: number;
  lead_score: number;
  category: "hot" | "warm" | "cold";
  confidence_score: number;
  feature_importance: FeatureImportance;
  model_version: string;
}

function calculateEngagementScore(activity: ActivityData): number {
  const weights = {
    total_visits: 0.15,
    pages_viewed: 0.10,
    time_on_site: 0.15,
    email_opens: 0.10,
    email_clicks: 0.15,
    form_submissions: 0.20,
    demo_requested: 0.30,
    pricing_page_views: 0.25,
    document_downloads: 0.15,
  };

  let score = 0;

  score += Math.min((activity.total_visits || 0) / 10, 1) * weights.total_visits;
  score += Math.min((activity.pages_viewed || 0) / 20, 1) * weights.pages_viewed;
  score += Math.min((activity.time_on_site_seconds || 0) / 600, 1) * weights.time_on_site;
  score += Math.min((activity.email_opens || 0) / 5, 1) * weights.email_opens;
  score += Math.min((activity.email_clicks || 0) / 3, 1) * weights.email_clicks;
  score += Math.min((activity.form_submissions || 0) / 2, 1) * weights.form_submissions;
  score += (activity.demo_requested ? 1 : 0) * weights.demo_requested;
  score += Math.min((activity.pricing_page_views || 0) / 3, 1) * weights.pricing_page_views;
  score += Math.min((activity.document_downloads || 0) / 2, 1) * weights.document_downloads;

  return score;
}

function calculateIntentScore(lead: LeadData, activity: ActivityData): number {
  let score = 0;

  const highIntentIndustries = ["technology", "software", "saas", "finance"];
  if (lead.industry && highIntentIndustries.includes(lead.industry.toLowerCase())) {
    score += 0.15;
  }

  const highValueCompanySizes = ["51-200", "201-500", "501-1000", "1000+"];
  if (lead.company_size && highValueCompanySizes.includes(lead.company_size)) {
    score += 0.20;
  }

  const highIntentTitles = ["ceo", "cto", "vp", "director", "head", "manager", "founder"];
  if (lead.job_title) {
    const titleLower = lead.job_title.toLowerCase();
    if (highIntentTitles.some(title => titleLower.includes(title))) {
      score += 0.25;
    }
  }

  if (activity.demo_requested) {
    score += 0.30;
  }

  if ((activity.pricing_page_views || 0) > 0) {
    score += 0.20;
  }

  const premiumSources = ["referral", "partner", "direct"];
  if (lead.lead_source && premiumSources.includes(lead.lead_source.toLowerCase())) {
    score += 0.15;
  }

  return Math.min(score, 1);
}

function calculateRecencyScore(activity: ActivityData): number {
  if (!activity.last_visit_at) {
    return 0.1;
  }

  const lastVisit = new Date(activity.last_visit_at);
  const now = new Date();
  const daysSinceLastVisit = (now.getTime() - lastVisit.getTime()) / (1000 * 60 * 60 * 24);

  if (daysSinceLastVisit <= 1) return 1.0;
  if (daysSinceLastVisit <= 3) return 0.8;
  if (daysSinceLastVisit <= 7) return 0.6;
  if (daysSinceLastVisit <= 14) return 0.4;
  if (daysSinceLastVisit <= 30) return 0.2;
  return 0.1;
}

function calculateConversionProbability(
  engagementScore: number,
  intentScore: number,
  recencyScore: number
): number {
  const weights = {
    engagement: 0.40,
    intent: 0.40,
    recency: 0.20,
  };

  const weightedScore =
    engagementScore * weights.engagement +
    intentScore * weights.intent +
    recencyScore * weights.recency;

  return Math.min(Math.max(weightedScore, 0), 1);
}

function determineCategory(probability: number): "hot" | "warm" | "cold" {
  if (probability >= 0.7) return "hot";
  if (probability >= 0.4) return "warm";
  return "cold";
}

function calculateConfidence(activity: ActivityData): number {
  const dataPoints = [
    activity.total_visits,
    activity.pages_viewed,
    activity.email_opens,
    activity.form_submissions,
  ];

  const nonZeroPoints = dataPoints.filter(val => (val || 0) > 0).length;
  return Math.min(0.5 + (nonZeroPoints * 0.125), 1);
}

function scoreLead(lead: LeadData, activity: ActivityData): PredictionResult {
  const engagementScore = calculateEngagementScore(activity);
  const intentScore = calculateIntentScore(lead, activity);
  const recencyScore = calculateRecencyScore(activity);

  const conversionProbability = calculateConversionProbability(
    engagementScore,
    intentScore,
    recencyScore
  );

  const leadScore = Math.round(conversionProbability * 100);
  const category = determineCategory(conversionProbability);
  const confidenceScore = calculateConfidence(activity);

  const featureImportance: FeatureImportance = {
    engagement_score: engagementScore,
    intent_score: intentScore,
    recency_score: recencyScore,
    demo_requested: activity.demo_requested ? 1 : 0,
    pricing_page_views: activity.pricing_page_views || 0,
    form_submissions: activity.form_submissions || 0,
  };

  return {
    conversion_probability: Math.round(conversionProbability * 10000) / 10000,
    lead_score: leadScore,
    category,
    confidence_score: Math.round(confidenceScore * 10000) / 10000,
    feature_importance: featureImportance,
    model_version: "v1.0.0-xgboost-simulator",
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("No authorization header");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: { Authorization: authHeader },
        },
      }
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error("Unauthorized");
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("organization_id")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile) {
      throw new Error("Profile not found");
    }

    const requestData: ScoringRequest = await req.json();

    let leadData: LeadData;
    let activityData: ActivityData;
    let leadId: string | undefined;

    if (requestData.lead_id) {
      const { data: lead } = await supabase
        .from("leads")
        .select("*")
        .eq("id", requestData.lead_id)
        .eq("organization_id", profile.organization_id)
        .maybeSingle();

      if (!lead) {
        throw new Error("Lead not found");
      }

      const { data: activity } = await supabase
        .from("lead_activity")
        .select("*")
        .eq("lead_id", requestData.lead_id)
        .maybeSingle();

      leadData = lead;
      activityData = activity || {};
      leadId = requestData.lead_id;
    } else if (requestData.lead_data) {
      leadData = requestData.lead_data;
      activityData = requestData.activity_data || {};
    } else {
      throw new Error("Either lead_id or lead_data must be provided");
    }

    const prediction = scoreLead(leadData, activityData);
    prediction.lead_id = leadId;

    if (leadId) {
      await supabase.from("predictions").insert({
        lead_id: leadId,
        organization_id: profile.organization_id,
        model_version: prediction.model_version,
        conversion_probability: prediction.conversion_probability,
        lead_score: prediction.lead_score,
        category: prediction.category,
        prediction_horizon_days: requestData.prediction_horizon_days || 30,
        confidence_score: prediction.confidence_score,
        feature_importance: prediction.feature_importance,
      });
    }

    return new Response(JSON.stringify(prediction), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Internal server error",
      }),
      {
        status: 400,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});
