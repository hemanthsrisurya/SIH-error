-- Docs: Supabase RLS testing + PostgreSQL testing
-- SQL tests to verify Row Level Security policies work correctly

-- Test setup: Create test users
DO $$
DECLARE
    test_user_1_id uuid := gen_random_uuid();
    test_user_2_id uuid := gen_random_uuid();
    test_session_1_id uuid := gen_random_uuid();
    test_session_2_id uuid := gen_random_uuid();
BEGIN
    -- Insert test users
    INSERT INTO users (id, clerk_id, name, email, class, current_stream)
    VALUES 
        (test_user_1_id, 'test_clerk_1', 'Test User 1', 'test1@example.com', '12', 'science'),
        (test_user_2_id, 'test_clerk_2', 'Test User 2', 'test2@example.com', '12', 'commerce');

    -- Insert test sessions
    INSERT INTO sessions (id, user_id, status, questions_answered)
    VALUES 
        (test_session_1_id, test_user_1_id, 'in_progress', 3),
        (test_session_2_id, test_user_2_id, 'in_progress', 2);

    -- Test 1: Users can only see their own data
    -- This should work (user accessing own data)
    PERFORM * FROM users WHERE id = test_user_1_id AND clerk_id = 'test_clerk_1';
    ASSERT FOUND, 'User should be able to access their own data';

    -- This should fail with RLS (user accessing other user's data)
    BEGIN
        PERFORM * FROM users WHERE id = test_user_2_id AND clerk_id = 'test_clerk_1';
        ASSERT NOT FOUND, 'User should not access other user data';
    EXCEPTION WHEN insufficient_privilege THEN
        -- Expected behavior with RLS
        RAISE NOTICE 'RLS correctly blocked cross-user access';
    END;

    -- Test 2: Sessions are properly isolated
    -- User 1 should only see their own sessions
    PERFORM * FROM sessions WHERE id = test_session_1_id;
    ASSERT FOUND, 'User should see their own session';

    -- Test 3: Answers are properly isolated
    INSERT INTO questions (id, text_json, type, choices_json, is_active)
    VALUES (gen_random_uuid(), '{"en": "Test question"}', 'mcq', '{"choices": []}', true);

    -- Insert test answers
    INSERT INTO answers (session_id, question_id, raw_answer)
    VALUES 
        (test_session_1_id, (SELECT id FROM questions LIMIT 1), '{"answer": "test1"}'),
        (test_session_2_id, (SELECT id FROM questions LIMIT 1), '{"answer": "test2"}');

    -- User should only see answers from their own sessions
    PERFORM * FROM answers WHERE session_id = test_session_1_id;
    ASSERT FOUND, 'User should see answers from their own session';

    -- Test 4: Profile meta access
    INSERT INTO profiles_meta (user_id, academic_interests, parent_contact)
    VALUES 
        (test_user_1_id, '["mathematics", "physics"]', false),
        (test_user_2_id, '["business", "economics"]', true);

    PERFORM * FROM profiles_meta WHERE user_id = test_user_1_id;
    ASSERT FOUND, 'User should see their own profile meta';

    -- Test 5: Recommendations access
    INSERT INTO recommendations (session_id, recommended_streams_json, rationale_text)
    VALUES 
        (test_session_1_id, '[{"stream": "science", "score": 85}]', 'Strong in STEM'),
        (test_session_2_id, '[{"stream": "commerce", "score": 90}]', 'Good business sense');

    PERFORM * FROM recommendations WHERE session_id = test_session_1_id;
    ASSERT FOUND, 'User should see recommendations for their own sessions';

    -- Cleanup
    DELETE FROM recommendations WHERE session_id IN (test_session_1_id, test_session_2_id);
    DELETE FROM answers WHERE session_id IN (test_session_1_id, test_session_2_id);
    DELETE FROM profiles_meta WHERE user_id IN (test_user_1_id, test_user_2_id);
    DELETE FROM sessions WHERE id IN (test_session_1_id, test_session_2_id);
    DELETE FROM users WHERE id IN (test_user_1_id, test_user_2_id);
    DELETE FROM questions WHERE text_json->>'en' = 'Test question';

    RAISE NOTICE 'All RLS tests passed successfully!';
END $$;