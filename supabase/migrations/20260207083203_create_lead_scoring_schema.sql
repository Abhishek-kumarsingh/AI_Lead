/*
  # AI Lead Scoring Platform - Complete Database Schema

  ## Overview
  Production-ready multi-tenant SaaS platform for AI-powered lead scoring and conversion prediction.

  ## 1. New Tables

  ### `organizations`
  Multi-tenant container for SaaS isolation
  - `id` (uuid, primary key) - Unique organization identifier
  - `name` (text) - Organization name
  - `created_at` (timestamptz) - Creation timestamp
  - `settings` (jsonb) - Organization-specific settings

  ### `profiles`
  User profiles linked to organizations and auth.users
  - `id` (uuid, primary key, references auth.users)
  - `organization_id` (uuid, references organizations)
  - `email` (text) - User email
  - `full_name` (text) - User's full name
  - `role` (text) - User role: 'admin', 'manager', 'sales_rep'
  - `created_at` (timestamptz) - Profile creation date

  ### `leads`
  Core lead information and demographic data
  - `id` (uuid, primary key) - Lead identifier
  - `organization_id` (uuid, references organizations)
  - `email` (text) - Lead email address
  - `full_name` (text) - Lead full name
  - `company` (text) - Company name
  - `job_title` (text) - Job title
  - `industry` (text) - Industry sector
  - `company_size` (text) - Company size category
  - `lead_source` (text) - Source of lead (website, referral, etc.)
  - `country` (text) - Country
  - `phone` (text) - Phone number
  - `status` (text) - Current status: 'new', 'contacted', 'qualified', 'converted', 'lost'
  - `created_at` (timestamptz) - Lead creation date
  - `updated_at` (timestamptz) - Last update timestamp

  ### `lead_activity`
  Behavioral tracking data for ML features
  - `id` (uuid, primary key)
  - `lead_id` (uuid, references leads)
  - `organization_id` (uuid, references organizations)
  - `total_visits` (integer) - Total website visits
  - `pages_viewed` (integer) - Total pages viewed
  - `time_on_site_seconds` (integer) - Total time spent on site
  - `last_visit_at` (timestamptz) - Last visit timestamp
  - `email_opens` (integer) - Total email opens
  - `email_clicks` (integer) - Total email clicks
  - `form_submissions` (integer) - Number of forms submitted
  - `demo_requested` (boolean) - Demo request flag
  - `pricing_page_views` (integer) - Pricing page views
  - `document_downloads` (integer) - Document downloads
  - `created_at` (timestamptz) - Record creation
  - `updated_at` (timestamptz) - Last activity update

  ### `predictions`
  ML model outputs and lead scores
  - `id` (uuid, primary key)
  - `lead_id` (uuid, references leads)
  - `organization_id` (uuid, references organizations)
  - `model_version` (text) - Model version identifier
  - `conversion_probability` (numeric) - Probability score (0-1)
  - `lead_score` (integer) - Normalized score (0-100)
  - `category` (text) - Lead category: 'hot', 'warm', 'cold'
  - `prediction_horizon_days` (integer) - Prediction timeframe (7, 30, etc.)
  - `confidence_score` (numeric) - Model confidence
  - `feature_importance` (jsonb) - Top contributing features
  - `predicted_at` (timestamptz) - Prediction timestamp
  - `created_at` (timestamptz) - Record creation

  ### `outcomes`
  Actual conversion results for model training feedback loop
  - `id` (uuid, primary key)
  - `lead_id` (uuid, references leads)
  - `organization_id` (uuid, references organizations)
  - `prediction_id` (uuid, references predictions)
  - `converted` (boolean) - Actual conversion outcome
  - `converted_at` (timestamptz) - Conversion timestamp
  - `conversion_value` (numeric) - Deal value
  - `days_to_conversion` (integer) - Days from lead creation to conversion
  - `created_at` (timestamptz) - Record creation

  ### `model_versions`
  MLOps tracking for model versioning and performance
  - `id` (uuid, primary key)
  - `version` (text, unique) - Model version identifier
  - `algorithm` (text) - Algorithm used (logistic_regression, xgboost, etc.)
  - `training_date` (timestamptz) - Training completion date
  - `training_samples` (integer) - Number of training samples
  - `accuracy` (numeric) - Model accuracy
  - `precision` (numeric) - Precision score
  - `recall` (numeric) - Recall score
  - `f1_score` (numeric) - F1 score
  - `auc_roc` (numeric) - AUC-ROC score
  - `is_active` (boolean) - Currently active model
  - `features_used` (jsonb) - Feature list and engineering details
  - `hyperparameters` (jsonb) - Model hyperparameters
  - `created_at` (timestamptz) - Version creation

  ## 2. Security (Row Level Security)

  All tables have RLS enabled with policies ensuring:
  - Users can only access data from their organization
  - Authentication is required for all operations
  - Role-based access control where applicable

  ## 3. Indexes

  Performance indexes on:
  - Foreign keys for join optimization
  - Frequently queried fields (email, status, category)
  - Timestamp fields for time-based queries

  ## 4. Important Notes

  - Multi-tenant isolation via organization_id on all tables
  - Comprehensive behavioral tracking for ML features
  - Prediction versioning for A/B testing and rollbacks
  - Feedback loop through outcomes table
  - MLOps support with model performance tracking
*/

-- Create organizations table
CREATE TABLE IF NOT EXISTS organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  settings jsonb DEFAULT '{}'::jsonb
);

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  email text NOT NULL,
  full_name text,
  role text NOT NULL DEFAULT 'sales_rep' CHECK (role IN ('admin', 'manager', 'sales_rep')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  email text NOT NULL,
  full_name text,
  company text,
  job_title text,
  industry text,
  company_size text CHECK (company_size IN ('1-10', '11-50', '51-200', '201-500', '501-1000', '1000+')),
  lead_source text,
  country text,
  phone text,
  status text DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Create lead_activity table
CREATE TABLE IF NOT EXISTS lead_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES leads(id) ON DELETE CASCADE NOT NULL,
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  total_visits integer DEFAULT 0,
  pages_viewed integer DEFAULT 0,
  time_on_site_seconds integer DEFAULT 0,
  last_visit_at timestamptz,
  email_opens integer DEFAULT 0,
  email_clicks integer DEFAULT 0,
  form_submissions integer DEFAULT 0,
  demo_requested boolean DEFAULT false,
  pricing_page_views integer DEFAULT 0,
  document_downloads integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(lead_id)
);

ALTER TABLE lead_activity ENABLE ROW LEVEL SECURITY;

-- Create predictions table
CREATE TABLE IF NOT EXISTS predictions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES leads(id) ON DELETE CASCADE NOT NULL,
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  model_version text NOT NULL,
  conversion_probability numeric(5,4) NOT NULL CHECK (conversion_probability >= 0 AND conversion_probability <= 1),
  lead_score integer NOT NULL CHECK (lead_score >= 0 AND lead_score <= 100),
  category text NOT NULL CHECK (category IN ('hot', 'warm', 'cold')),
  prediction_horizon_days integer DEFAULT 30,
  confidence_score numeric(5,4),
  feature_importance jsonb DEFAULT '{}'::jsonb,
  predicted_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;

-- Create outcomes table
CREATE TABLE IF NOT EXISTS outcomes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES leads(id) ON DELETE CASCADE NOT NULL,
  organization_id uuid REFERENCES organizations(id) ON DELETE CASCADE NOT NULL,
  prediction_id uuid REFERENCES predictions(id) ON DELETE SET NULL,
  converted boolean NOT NULL,
  converted_at timestamptz,
  conversion_value numeric(12,2),
  days_to_conversion integer,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE outcomes ENABLE ROW LEVEL SECURITY;

-- Create model_versions table
CREATE TABLE IF NOT EXISTS model_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  version text UNIQUE NOT NULL,
  algorithm text NOT NULL,
  training_date timestamptz DEFAULT now(),
  training_samples integer,
  accuracy numeric(5,4),
  precision numeric(5,4),
  recall numeric(5,4),
  f1_score numeric(5,4),
  auc_roc numeric(5,4),
  is_active boolean DEFAULT false,
  features_used jsonb DEFAULT '[]'::jsonb,
  hyperparameters jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE model_versions ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_organization ON profiles(organization_id);
CREATE INDEX IF NOT EXISTS idx_leads_organization ON leads(organization_id);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_lead_activity_lead ON lead_activity(lead_id);
CREATE INDEX IF NOT EXISTS idx_lead_activity_organization ON lead_activity(organization_id);
CREATE INDEX IF NOT EXISTS idx_predictions_lead ON predictions(lead_id);
CREATE INDEX IF NOT EXISTS idx_predictions_organization ON predictions(organization_id);
CREATE INDEX IF NOT EXISTS idx_predictions_category ON predictions(category);
CREATE INDEX IF NOT EXISTS idx_predictions_created ON predictions(created_at);
CREATE INDEX IF NOT EXISTS idx_outcomes_lead ON outcomes(lead_id);
CREATE INDEX IF NOT EXISTS idx_outcomes_organization ON outcomes(organization_id);
CREATE INDEX IF NOT EXISTS idx_outcomes_converted ON outcomes(converted);

-- RLS Policies for organizations
CREATE POLICY "Users can view own organization"
  ON organizations FOR SELECT
  TO authenticated
  USING (
    id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update own organization"
  ON organizations FOR UPDATE
  TO authenticated
  USING (
    id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for profiles
CREATE POLICY "Users can view profiles in own organization"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- RLS Policies for leads
CREATE POLICY "Users can view leads in own organization"
  ON leads FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert leads in own organization"
  ON leads FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update leads in own organization"
  ON leads FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can delete leads in own organization"
  ON leads FOR DELETE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- RLS Policies for lead_activity
CREATE POLICY "Users can view activity in own organization"
  ON lead_activity FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert activity in own organization"
  ON lead_activity FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update activity in own organization"
  ON lead_activity FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- RLS Policies for predictions
CREATE POLICY "Users can view predictions in own organization"
  ON predictions FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert predictions in own organization"
  ON predictions FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- RLS Policies for outcomes
CREATE POLICY "Users can view outcomes in own organization"
  ON outcomes FOR SELECT
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can insert outcomes in own organization"
  ON outcomes FOR INSERT
  TO authenticated
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

CREATE POLICY "Users can update outcomes in own organization"
  ON outcomes FOR UPDATE
  TO authenticated
  USING (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  )
  WITH CHECK (
    organization_id IN (
      SELECT organization_id FROM profiles WHERE id = auth.uid()
    )
  );

-- RLS Policies for model_versions (read-only for most users)
CREATE POLICY "Authenticated users can view model versions"
  ON model_versions FOR SELECT
  TO authenticated
  USING (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_leads_updated_at
  BEFORE UPDATE ON leads
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER update_lead_activity_updated_at
  BEFORE UPDATE ON lead_activity
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();