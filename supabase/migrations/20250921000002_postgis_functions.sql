-- Docs: https://supabase.com/docs/guides/database/extensions/postgis
-- PostGIS functions for geographic queries

-- Function to find nearby colleges
CREATE OR REPLACE FUNCTION nearby_colleges(
  lat numeric,
  lng numeric,
  radius_km integer DEFAULT 50,
  stream_filter text[] DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  name text,
  district text,
  state text,
  distance_km numeric,
  streams_offered text[],
  college_type text,
  fees_range text,
  scholarship_info jsonb
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.name,
    c.district,
    c.state,
    ROUND(ST_Distance(c.location, ST_Point(lng, lat)::geography) / 1000, 2) as distance_km,
    c.streams_offered,
    c.college_type,
    c.fees_range,
    c.scholarship_info
  FROM colleges c
  WHERE 
    c.is_active = true
    AND ST_DWithin(c.location, ST_Point(lng, lat)::geography, radius_km * 1000)
    AND (stream_filter IS NULL OR c.streams_offered && stream_filter)
  ORDER BY ST_Distance(c.location, ST_Point(lng, lat)::geography)
  LIMIT 100;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get colleges by district
CREATE OR REPLACE FUNCTION colleges_by_district(
  district_name text,
  stream_filter text[] DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  name text,
  district text,
  state text,
  streams_offered text[],
  college_type text,
  fees_range text,
  scholarship_info jsonb
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id,
    c.name,
    c.district,
    c.state,
    c.streams_offered,
    c.college_type,
    c.fees_range,
    c.scholarship_info
  FROM colleges c
  WHERE 
    c.is_active = true
    AND LOWER(c.district) = LOWER(district_name)
    AND (stream_filter IS NULL OR c.streams_offered && stream_filter)
  ORDER BY c.name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate stream compatibility score
CREATE OR REPLACE FUNCTION calculate_stream_compatibility(
  user_interests jsonb,
  user_current_stream text,
  target_stream text
)
RETURNS numeric AS $$
DECLARE
  base_score numeric := 0;
  interest_boost numeric := 0;
  stream_transition_score numeric := 0;
BEGIN
  -- Base compatibility score
  CASE target_stream
    WHEN 'science' THEN base_score := 70;
    WHEN 'commerce' THEN base_score := 65;
    WHEN 'arts' THEN base_score := 60;
    WHEN 'vocational' THEN base_score := 55;
    ELSE base_score := 50;
  END CASE;
  
  -- Boost based on interests
  IF user_interests ? 'mathematics' AND target_stream IN ('science', 'commerce') THEN
    interest_boost := interest_boost + 10;
  END IF;
  
  IF user_interests ? 'literature' AND target_stream = 'arts' THEN
    interest_boost := interest_boost + 15;
  END IF;
  
  IF user_interests ? 'business' AND target_stream = 'commerce' THEN
    interest_boost := interest_boost + 12;
  END IF;
  
  -- Stream transition compatibility
  IF user_current_stream = target_stream THEN
    stream_transition_score := 20;
  ELSIF user_current_stream = 'science' AND target_stream = 'commerce' THEN
    stream_transition_score := 10;
  ELSIF user_current_stream = 'commerce' AND target_stream = 'science' THEN
    stream_transition_score := 5;
  END IF;
  
  RETURN LEAST(100, base_score + interest_boost + stream_transition_score);
END;
$$ LANGUAGE plpgsql IMMUTABLE;