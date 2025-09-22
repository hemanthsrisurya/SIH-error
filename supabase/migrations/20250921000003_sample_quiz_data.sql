-- Docs: Sample quiz data for VidyaMarg dynamic quiz engine
-- https://supabase.com/docs/guides/getting-started/quickstarts/nextjs

-- Insert sample questions for career stream assessment
INSERT INTO questions (id, text_json, type, choices_json, section, difficulty_level, is_active) VALUES

-- Core aptitude questions
(
  gen_random_uuid(),
  '{"en": "Which subject do you find most engaging?", "hi": "आपको कौन सा विषय सबसे दिलचस्प लगता है?"}',
  'mcq',
  '{
    "choices": [
      {"id": "math", "text": "Mathematics", "weights": {"science": 15, "commerce": 10, "arts": 2, "vocational": 3}},
      {"id": "english", "text": "English Literature", "weights": {"arts": 15, "commerce": 5, "science": 3, "vocational": 2}},
      {"id": "economics", "text": "Economics", "weights": {"commerce": 15, "arts": 8, "science": 2, "vocational": 5}},
      {"id": "physics", "text": "Physics", "weights": {"science": 18, "commerce": 2, "arts": 1, "vocational": 8}}
    ]
  }',
  'core',
  1,
  true
),

(
  gen_random_uuid(),
  '{"en": "How do you prefer to solve problems?", "hi": "आप समस्याओं को कैसे हल करना पसंद करते हैं?"}',
  'mcq',
  '{
    "choices": [
      {"id": "logical", "text": "Through logical reasoning and formulas", "weights": {"science": 12, "commerce": 8, "arts": 4, "vocational": 3}},
      {"id": "creative", "text": "Through creative and artistic approaches", "weights": {"arts": 15, "science": 2, "commerce": 3, "vocational": 8}},
      {"id": "practical", "text": "Through hands-on experimentation", "weights": {"vocational": 15, "science": 10, "commerce": 5, "arts": 3}},
      {"id": "analytical", "text": "Through data analysis and research", "weights": {"science": 10, "commerce": 12, "arts": 8, "vocational": 2}}
    ]
  }',
  'core',
  1,
  true
),

-- Interest-based questions
(
  gen_random_uuid(),
  '{"en": "I enjoy working with numbers and calculations", "hi": "मुझे संख्याओं और गणना के साथ काम करना पसंद है"}',
  'likert',
  '{"weights": {"science": 8, "commerce": 10, "arts": 2, "vocational": 4}}',
  'interests',
  2,
  true
),

(
  gen_random_uuid(),
  '{"en": "I am interested in understanding how things work", "hi": "मुझे यह समझने में दिलचस्पी है कि चीजें कैसे काम करती हैं"}',
  'likert',
  '{"weights": {"science": 12, "vocational": 10, "commerce": 3, "arts": 2}}',
  'interests',
  2,
  true
),

(
  gen_random_uuid(),
  '{"en": "I enjoy reading and writing creatively", "hi": "मुझे रचनात्मक रूप से पढ़ना और लिखना पसंद है"}',
  'likert',
  '{"weights": {"arts": 15, "commerce": 3, "science": 2, "vocational": 2}}',
  'interests',
  2,
  true
),

-- Career aspiration questions
(
  gen_random_uuid(),
  '{"en": "Which career path appeals to you most?", "hi": "कौन सा करियर पथ आपको सबसे आकर्षक लगता है?"}',
  'mcq',
  '{
    "choices": [
      {"id": "doctor", "text": "Doctor/Medical Professional", "weights": {"science": 20, "commerce": 2, "arts": 1, "vocational": 3}},
      {"id": "engineer", "text": "Engineer/Technical Expert", "weights": {"science": 18, "vocational": 8, "commerce": 3, "arts": 1}},
      {"id": "business", "text": "Business Owner/Manager", "weights": {"commerce": 18, "arts": 5, "science": 3, "vocational": 4}},
      {"id": "artist", "text": "Artist/Creative Professional", "weights": {"arts": 20, "vocational": 5, "commerce": 2, "science": 1}},
      {"id": "skilled", "text": "Skilled Technician/Craftsperson", "weights": {"vocational": 18, "science": 5, "commerce": 3, "arts": 2}}
    ]
  }',
  'career',
  3,
  true
),

-- Practical skills assessment
(
  gen_random_uuid(),
  '{"en": "Rate your comfort level with technology", "hi": "प्रौद्योगिकी के साथ अपने आराम के स्तर को रेट करें"}',
  'scale',
  '{"weights": {"science": 6, "vocational": 8, "commerce": 4, "arts": 2}}',
  'skills',
  2,
  true
),

(
  gen_random_uuid(),
  '{"en": "How much do you enjoy public speaking and presentation?", "hi": "आप सार्वजनिक भाषण और प्रस्तुति का कितना आनंद लेते हैं?"}',
  'scale',
  '{"weights": {"commerce": 8, "arts": 10, "science": 3, "vocational": 4}}',
  'skills',
  2,
  true
);

-- Insert question rules for adaptive logic
INSERT INTO question_rules (question_id, condition, precedence, is_active) VALUES

-- Show advanced science questions only for science-inclined students
(
  (SELECT id FROM questions WHERE text_json->>'en' LIKE '%technology%' LIMIT 1),
  '{"or": [{"equals": {"profile.current_stream": "science"}}, {"gte": {"session.current_scores.science": 20}}]}',
  1,
  true
),

-- Show business questions for commerce-interested students
(
  (SELECT id FROM questions WHERE text_json->>'en' LIKE '%public speaking%' LIMIT 1),
  '{"or": [{"equals": {"profile.current_stream": "commerce"}}, {"contains": {"profile.academic_interests": "business"}}]}',
  1,
  true
);

-- Insert sample colleges with PostGIS location data
INSERT INTO colleges (id, name, district, state, location, streams_offered, college_type, fees_range, scholarship_info, is_active) VALUES

(
  gen_random_uuid(),
  'Indian Institute of Science',
  'Bangalore Urban',
  'Karnataka',
  ST_Point(77.5946, 12.9716)::geography,
  ARRAY['science'],
  'autonomous',
  'high',
  '{"merit_based": true, "need_based": true, "research_scholarships": true}',
  true
),

(
  gen_random_uuid(),
  'St. Josephs College of Commerce',
  'Bangalore Urban', 
  'Karnataka',
  ST_Point(77.6031, 12.9279)::geography,
  ARRAY['commerce', 'arts'],
  'private',
  'medium',
  '{"merit_based": true, "sports_quota": true}',
  true
),

(
  gen_random_uuid(),
  'Government Science College',
  'Bangalore Urban',
  'Karnataka', 
  ST_Point(77.5635, 12.9698)::geography,
  ARRAY['science', 'vocational'],
  'government',
  'low',
  '{"sc_st_quota": true, "merit_based": true, "need_based": true}',
  true
),

(
  gen_random_uuid(),
  'Mount Carmel College',
  'Bangalore Urban',
  'Karnataka',
  ST_Point(77.6047, 12.9395)::geography,
  ARRAY['arts', 'science', 'commerce'],
  'private',
  'medium',
  '{"merit_based": true, "women_quota": true}',
  true
),

(
  gen_random_uuid(),
  'University of Mysore',
  'Mysore',
  'Karnataka',
  ST_Point(76.6394, 12.2958)::geography,
  ARRAY['arts', 'science', 'commerce', 'vocational'],
  'government',
  'low',
  '{"merit_based": true, "research_fellowships": true, "rural_quota": true}',
  true
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_questions_section ON questions(section);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty_level);
CREATE INDEX IF NOT EXISTS idx_colleges_type ON colleges(college_type);
CREATE INDEX IF NOT EXISTS idx_colleges_fees ON colleges(fees_range);

-- Insert sample user for testing (optional)
-- This would typically be done via Clerk webhook
/*
INSERT INTO users (clerk_id, name, email, dob, gender, class, current_stream, language_pref)
VALUES (
  'test_user_123',
  'Test Student',
  'test@example.com',
  '2007-01-01',
  'female',
  '12',
  'undecided',
  'en'
);
*/

-- Verify data insertion
DO $$
DECLARE
    question_count integer;
    college_count integer;
    rule_count integer;
BEGIN
    SELECT COUNT(*) INTO question_count FROM questions WHERE is_active = true;
    SELECT COUNT(*) INTO college_count FROM colleges WHERE is_active = true;
    SELECT COUNT(*) INTO rule_count FROM question_rules WHERE is_active = true;
    
    RAISE NOTICE 'Inserted % questions, % colleges, % rules', question_count, college_count, rule_count;
    
    ASSERT question_count >= 8, 'Should have at least 8 questions';
    ASSERT college_count >= 5, 'Should have at least 5 colleges';
    ASSERT rule_count >= 2, 'Should have at least 2 question rules';
    
    RAISE NOTICE 'Sample data inserted successfully!';
END $$;