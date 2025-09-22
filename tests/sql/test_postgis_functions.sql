-- Docs: PostGIS testing + Supabase geographic functions
-- Test nearby college search and geographic functions

DO $$
DECLARE
    college_1_id uuid := gen_random_uuid();
    college_2_id uuid := gen_random_uuid();
    college_3_id uuid := gen_random_uuid();
    test_lat numeric := 12.9716; -- Bangalore latitude
    test_lng numeric := 77.5946; -- Bangalore longitude
    nearby_count integer;
BEGIN
    -- Insert test colleges
    INSERT INTO colleges (id, name, district, state, location, streams_offered, college_type, is_active)
    VALUES 
        (college_1_id, 'Test College 1', 'Bangalore Urban', 'Karnataka', 
         ST_Point(77.5946, 12.9716)::geography, ARRAY['science', 'commerce'], 'government', true),
        (college_2_id, 'Test College 2', 'Bangalore Urban', 'Karnataka',
         ST_Point(77.6046, 12.9816)::geography, ARRAY['arts', 'commerce'], 'private', true),
        (college_3_id, 'Test College 3', 'Mysore', 'Karnataka',
         ST_Point(76.6394, 12.2958)::geography, ARRAY['science', 'vocational'], 'autonomous', true);

    -- Test 1: Basic nearby colleges function
    SELECT COUNT(*) INTO nearby_count
    FROM nearby_colleges(test_lat, test_lng, 10); -- 10 km radius
    
    ASSERT nearby_count >= 2, 'Should find at least 2 colleges within 10km of Bangalore';
    RAISE NOTICE 'Found % colleges within 10km', nearby_count;

    -- Test 2: Nearby colleges with stream filter
    SELECT COUNT(*) INTO nearby_count
    FROM nearby_colleges(test_lat, test_lng, 50, ARRAY['science']);
    
    ASSERT nearby_count >= 1, 'Should find at least 1 science college within 50km';
    RAISE NOTICE 'Found % science colleges within 50km', nearby_count;

    -- Test 3: Colleges by district
    SELECT COUNT(*) INTO nearby_count
    FROM colleges_by_district('Bangalore Urban');
    
    ASSERT nearby_count >= 2, 'Should find at least 2 colleges in Bangalore Urban';
    RAISE NOTICE 'Found % colleges in Bangalore Urban district', nearby_count;

    -- Test 4: Stream compatibility function
    DECLARE
        compatibility_score numeric;
    BEGIN
        SELECT calculate_stream_compatibility(
            '["mathematics", "physics"]'::jsonb,
            'science',
            'science'
        ) INTO compatibility_score;
        
        ASSERT compatibility_score > 80, 'Science student with math/physics interests should have high science compatibility';
        RAISE NOTICE 'Science compatibility score: %', compatibility_score;

        SELECT calculate_stream_compatibility(
            '["business", "economics"]'::jsonb,
            'commerce',
            'arts'
        ) INTO compatibility_score;
        
        ASSERT compatibility_score < 80, 'Commerce student should have lower arts compatibility';
        RAISE NOTICE 'Arts compatibility score for commerce student: %', compatibility_score;
    END;

    -- Test 5: Distance calculation accuracy
    DECLARE
        distance_km numeric;
    BEGIN
        SELECT distance_km INTO distance_km
        FROM nearby_colleges(test_lat, test_lng, 200)
        WHERE name = 'Test College 3'
        LIMIT 1;
        
        -- Distance from Bangalore to Mysore is approximately 140-150 km
        ASSERT distance_km BETWEEN 130 AND 160, 'Distance to Mysore should be approximately 140-150km';
        RAISE NOTICE 'Distance to Mysore: % km', distance_km;
    END;

    -- Test 6: College type filtering
    SELECT COUNT(*) INTO nearby_count
    FROM colleges
    WHERE college_type = 'government' AND is_active = true;
    
    ASSERT nearby_count >= 1, 'Should find at least 1 government college';
    RAISE NOTICE 'Found % government colleges', nearby_count;

    -- Cleanup test data
    DELETE FROM colleges WHERE id IN (college_1_id, college_2_id, college_3_id);

    RAISE NOTICE 'All PostGIS tests passed successfully!';
END $$;