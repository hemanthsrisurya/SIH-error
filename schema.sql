-- ✅ SUPABASE SCHEMA FOR EDUCATION PLATFORM
-- Reference: https://supabase.com/docs/guides/database/extensions/postgis

-- Enable PostGIS extension for location-based queries
CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;

-- Grant usage on extensions schema
GRANT USAGE ON SCHEMA extensions TO anon, authenticated;

-- ✅ PROFILES (linked to Clerk user.id)
CREATE TABLE IF NOT EXISTS public.profiles (
  id text PRIMARY KEY,               -- Clerk user.id
  full_name text,
  age int,
  gender text,
  class_level text,
  academic_interests text[],
  location geography(Point, 4326),   -- Using geography for better distance calculations
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access their own profile
CREATE POLICY "Individuals can manage their profile"
ON public.profiles FOR ALL
USING (auth.uid() = id);

-- ✅ PROFILES METADATA (additional profile information)
CREATE TABLE IF NOT EXISTS public.profiles_meta (
  user_id text PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  budget_monthly int,
  can_relocate boolean DEFAULT false,
  parent_contact text,
  notes text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on profiles_meta
ALTER TABLE public.profiles_meta ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access their own profile metadata
CREATE POLICY "Individuals can manage their profile metadata"
ON public.profiles_meta FOR ALL
USING (auth.uid() = user_id);

-- ✅ COURSES
CREATE TABLE IF NOT EXISTS public.courses (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  stream text NOT NULL,
  description text,
  duration text,
  level text,
  created_at timestamp with time zone DEFAULT now()
);

-- ✅ CAREER PATHS
CREATE TABLE IF NOT EXISTS public.career_paths (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  sector text,
  description text,
  avg_salary_range text,
  growth_prospects text,
  created_at timestamp with time zone DEFAULT now()
);

-- Junction table for course-career relationships
CREATE TABLE IF NOT EXISTS public.course_career (
  course_id bigint REFERENCES public.courses(id) ON DELETE CASCADE,
  career_id bigint REFERENCES public.career_paths(id) ON DELETE CASCADE,
  relevance_score int DEFAULT 5, -- 1-10 scale
  PRIMARY KEY (course_id, career_id)
);

-- ✅ COLLEGES
CREATE TABLE IF NOT EXISTS public.colleges (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  location geography(Point, 4326),   -- Using geography for distance calculations
  address text,
  city text,
  state text,
  facilities text[],
  type text, -- Government, Private, Autonomous, etc.
  established_year int,
  website text,
  contact_info jsonb,
  created_at timestamp with time zone DEFAULT now()
);

-- Create spatial index for efficient location queries
CREATE INDEX IF NOT EXISTS colleges_location_idx ON public.colleges USING GIST (location);

-- ✅ COLLEGE PROGRAMS
CREATE TABLE IF NOT EXISTS public.college_programs (
  id bigserial PRIMARY KEY,
  college_id bigint REFERENCES public.colleges(id) ON DELETE CASCADE,
  course_id bigint REFERENCES public.courses(id) ON DELETE CASCADE,
  eligibility text,
  cutoff numeric,
  fees_annual numeric,
  seats_available int,
  admission_process text,
  created_at timestamp with time zone DEFAULT now()
);

-- ✅ QUESTIONS (for dynamic quiz engine)
CREATE TABLE IF NOT EXISTS public.questions (
  id bigserial PRIMARY KEY,
  text_json jsonb NOT NULL, -- Multilingual support: {"en": "Question text", "hi": "हिंदी में प्रश्न"}
  type text NOT NULL, -- mcq, likert, scale, text, ranking
  choices_json jsonb, -- For MCQ: {"choices": [{"id": "a", "text": "Option A", "weights": {"science": 3}}]}
  tags text[],
  prereqs text[], -- Prerequisites for this question
  created_at timestamp with time zone DEFAULT now()
);

-- ✅ SESSIONS (quiz sessions)
CREATE TABLE IF NOT EXISTS public.sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text REFERENCES public.profiles(id) ON DELETE CASCADE,
  started_at timestamp with time zone DEFAULT now(),
  last_q_id bigint REFERENCES public.questions(id),
  scores_json jsonb, -- {"science": 85, "commerce": 70, "arts": 60, "vocational": 50}
  confidence numeric, -- Confidence level in recommendation
  status text DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned'))
);

-- Enable RLS on sessions
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access their own sessions
CREATE POLICY "Users can manage their own quiz sessions"
ON public.sessions FOR ALL
USING (auth.uid() = user_id);

-- ✅ ANSWERS (quiz answers)
CREATE TABLE IF NOT EXISTS public.answers (
  id bigserial PRIMARY KEY,
  session_id uuid REFERENCES public.sessions(id) ON DELETE CASCADE,
  question_id bigint REFERENCES public.questions(id) ON DELETE CASCADE,
  choice_id text, -- For MCQ answers
  raw_answer text, -- For text/scale answers
  timestamp timestamp with time zone DEFAULT now()
);

-- Enable RLS on answers
ALTER TABLE public.answers ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access answers from their own sessions
CREATE POLICY "Users can manage their own quiz answers"
ON public.answers FOR ALL
USING (
  auth.uid() = (
    SELECT user_id FROM public.sessions WHERE id = session_id
  )
);

-- ✅ RECOMMENDATIONS (AI-generated career recommendations)
CREATE TABLE IF NOT EXISTS public.recommendations (
  id bigserial PRIMARY KEY,
  session_id uuid REFERENCES public.sessions(id) ON DELETE CASCADE,
  recommended_streams_json jsonb NOT NULL, -- [{"stream": "science", "score": 85, "confidence": 80}]
  rationale_text text NOT NULL,
  next_steps text[],
  requires_counseling boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on recommendations
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only access recommendations from their own sessions
CREATE POLICY "Users can access their own recommendations"
ON public.recommendations FOR ALL
USING (
  auth.uid() = (
    SELECT user_id FROM public.sessions WHERE id = session_id
  )
);

-- ✅ STUDY MATERIALS
CREATE TABLE IF NOT EXISTS public.study_materials (
  id bigserial PRIMARY KEY,
  title text NOT NULL,
  subject text,
  url text,
  type text, -- PDF, Video, Article, etc.
  tags text[],
  course_id bigint REFERENCES public.courses(id) ON DELETE CASCADE,
  difficulty_level text, -- Beginner, Intermediate, Advanced
  created_at timestamp with time zone DEFAULT now()
);

-- ✅ SCHOLARSHIPS
CREATE TABLE IF NOT EXISTS public.scholarships (
  id bigserial PRIMARY KEY,
  name text NOT NULL,
  description text,
  eligibility text[],
  amount numeric,
  deadline date,
  provider text,
  category text, -- Merit, Need-based, Minority, etc.
  application_url text,
  created_at timestamp with time zone DEFAULT now()
);

-- ✅ USER RECOMMENDATIONS
CREATE TABLE IF NOT EXISTS public.user_recommendations (
  id bigserial PRIMARY KEY,
  user_id text REFERENCES public.profiles(id) ON DELETE CASCADE,
  recommended_courses bigint[],
  recommended_colleges bigint[],
  recommended_careers bigint[],
  recommended_materials bigint[],
  generated_at timestamp with time zone DEFAULT now(),
  confidence_score numeric DEFAULT 0.5 -- AI confidence in recommendations
);

-- Enable realtime for tables that need live updates
ALTER PUBLICATION supabase_realtime ADD TABLE colleges;
ALTER PUBLICATION supabase_realtime ADD TABLE courses;
ALTER PUBLICATION supabase_realtime ADD TABLE scholarships;

-- Sample data insertion functions for testing
-- ✅ Function to find nearby colleges (PostGIS)
-- Reference: https://supabase.com/docs/guides/database/extensions/postgis
CREATE OR REPLACE FUNCTION nearby_colleges(lat float, lng float, radius_km float DEFAULT 50)
RETURNS TABLE (
  id bigint,
  name text,
  lat float,
  lng float,
  distance_km float,
  address text,
  city text,
  state text
)
SET search_path = ''
LANGUAGE sql
AS $$
  SELECT 
    c.id,
    c.name,
    ST_Y(c.location::geometry) as lat,
    ST_X(c.location::geometry) as lng,
    ST_Distance(c.location, ST_Point(lng, lat)::geography) / 1000 as distance_km,
    c.address,
    c.city,
    c.state
  FROM public.colleges c
  WHERE ST_Distance(c.location, ST_Point(lng, lat)::geography) <= radius_km * 1000
  ORDER BY distance_km;
$$;

-- Grant access to the function
GRANT EXECUTE ON FUNCTION nearby_colleges TO anon, authenticated;