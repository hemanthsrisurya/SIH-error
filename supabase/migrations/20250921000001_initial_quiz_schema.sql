-- Docs: https://supabase.com/docs/guides/auth/auth-clerk + https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
-- Initial schema for dynamic quiz engine with Clerk authentication

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Users table (synced from Clerk)
CREATE TABLE users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_id text UNIQUE NOT NULL,
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  dob date,
  gender text CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  class text CHECK (class IN ('10', '12', 'graduate', 'other')),
  current_stream text CHECK (current_stream IN ('science', 'commerce', 'arts', 'vocational', 'undecided')),
  location geography(POINT),
  language_pref text DEFAULT 'en',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Profiles metadata table
CREATE TABLE profiles_meta (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  academic_interests jsonb DEFAULT '[]'::jsonb,
  currently_pursuing text,
  parent_contact boolean DEFAULT false,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Questions table with localization support
CREATE TABLE questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text_json jsonb NOT NULL, -- {"en": "Question text", "hi": "प्रश्न टेक्स्ट"}
  type text NOT NULL CHECK (type IN ('mcq', 'likert', 'scale', 'text', 'ranking')),
  choices_json jsonb, -- {"choices": [...], "weights": {"science": {...}, "commerce": {...}}}
  tags text[] DEFAULT '{}',
  prereqs jsonb DEFAULT '{}'::jsonb, -- conditions for showing this question
  section text,
  difficulty_level integer DEFAULT 1 CHECK (difficulty_level BETWEEN 1 AND 5),
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Quiz sessions table
CREATE TABLE sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  last_q_id uuid REFERENCES questions(id),
  scores_json jsonb DEFAULT '{}'::jsonb, -- {"science": 85, "commerce": 60, "arts": 45}
  confidence numeric(5,2), -- 0.00 to 100.00
  status text DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  total_questions integer DEFAULT 0,
  questions_answered integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Answers table
CREATE TABLE answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES sessions(id) ON DELETE CASCADE,
  question_id uuid REFERENCES questions(id) ON DELETE CASCADE,
  choice_id text, -- for MCQ questions
  raw_answer jsonb, -- flexible storage for any answer type
  score_contribution jsonb, -- how this answer contributes to stream scores
  timestamp timestamptz DEFAULT now(),
  
  -- Ensure one answer per question per session
  UNIQUE(session_id, question_id)
);

-- Colleges table with geographic support
CREATE TABLE colleges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  district text,
  state text,
  location geography(POINT),
  streams_offered text[] DEFAULT '{}',
  college_type text CHECK (college_type IN ('government', 'private', 'autonomous', 'deemed')),
  fees_range text, -- "low", "medium", "high"
  scholarship_info jsonb DEFAULT '{}'::jsonb,
  contact_info jsonb DEFAULT '{}'::jsonb,
  website text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Recommendations table
CREATE TABLE recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES sessions(id) ON DELETE CASCADE,
  recommended_streams_json jsonb NOT NULL, -- [{"stream": "science", "score": 85, "confidence": 0.8}]
  rationale_text text,
  suggested_colleges jsonb DEFAULT '[]'::jsonb, -- array of college IDs with reasons
  next_steps jsonb DEFAULT '[]'::jsonb, -- actionable recommendations
  requires_counseling boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Question rules for adaptive logic
CREATE TABLE question_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid REFERENCES questions(id) ON DELETE CASCADE,
  condition jsonb NOT NULL, -- JSON logic for when to show this question
  next_question_id uuid REFERENCES questions(id),
  precedence integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_users_clerk_id ON users(clerk_id);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_status ON sessions(status);
CREATE INDEX idx_answers_session_id ON answers(session_id);
CREATE INDEX idx_questions_active ON questions(is_active);
CREATE INDEX idx_colleges_location ON colleges USING GIST(location);
CREATE INDEX idx_colleges_streams ON colleges USING GIN(streams_offered);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can only see and update their own data
CREATE POLICY "users_own_data" ON users
  FOR ALL USING (clerk_id = current_setting('request.jwt.claims', true)::json->>'sub');

CREATE POLICY "profiles_meta_own_data" ON profiles_meta
  FOR ALL USING (user_id IN (
    SELECT id FROM users WHERE clerk_id = current_setting('request.jwt.claims', true)::json->>'sub'
  ));

CREATE POLICY "sessions_own_data" ON sessions
  FOR ALL USING (user_id IN (
    SELECT id FROM users WHERE clerk_id = current_setting('request.jwt.claims', true)::json->>'sub'
  ));

CREATE POLICY "answers_own_data" ON answers
  FOR ALL USING (session_id IN (
    SELECT s.id FROM sessions s 
    JOIN users u ON s.user_id = u.id 
    WHERE u.clerk_id = current_setting('request.jwt.claims', true)::json->>'sub'
  ));

CREATE POLICY "recommendations_own_data" ON recommendations
  FOR ALL USING (session_id IN (
    SELECT s.id FROM sessions s 
    JOIN users u ON s.user_id = u.id 
    WHERE u.clerk_id = current_setting('request.jwt.claims', true)::json->>'sub'
  ));

-- Questions and colleges are readable by all authenticated users
CREATE POLICY "questions_read_all" ON questions
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = true);

CREATE POLICY "colleges_read_all" ON colleges
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = true);

CREATE POLICY "question_rules_read_all" ON question_rules
  FOR SELECT USING (auth.role() = 'authenticated' AND is_active = true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_meta_updated_at BEFORE UPDATE ON profiles_meta
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();