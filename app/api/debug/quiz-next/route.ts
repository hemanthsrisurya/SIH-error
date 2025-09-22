/**
 * Debug API for Quiz Engine - Development Only
 * 
 * This endpoint mirrors the logic of the quiz-engine Edge Function
 * to help debug issues with question fetching.
 * 
 * References:
 * - Next.js App Router API Routes: https://nextjs.org/docs/app/building-your-application/routing/route-handlers
 * - Supabase Server Components: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
 * - Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
 * - JS Select Docs: https://supabase.com/docs/reference/javascript/select
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Only allow in development environment
const isDevelopment = process.env.NODE_ENV !== 'production';

export async function GET(request: NextRequest) {
  // Security: Block in production
  if (!isDevelopment) {
    return NextResponse.json(
      { error: 'Debug endpoint only available in development' },
      { status: 403 }
    );
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('session_id');
    const userId = searchParams.get('user_id');

    console.group('🔍 Debug API: quiz-next');
    console.log('📊 Request params:', { sessionId, userId });

    // Initialize Supabase with service role key for debugging
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      console.error('❌ Missing Supabase configuration');
      console.groupEnd();
      return NextResponse.json(
        { error: 'Supabase configuration missing' },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Debug: Check questions table
    console.log('🔍 Checking questions table...');
    const { data: questionsCheck, error: questionsError } = await supabase
      .from('questions')
      .select('id, category, type, is_active')
      .eq('is_active', true)
      .limit(5);

    if (questionsError) {
      console.error('❌ Questions table error:', questionsError);
    } else {
      console.log('✅ Active questions found:', questionsCheck?.length || 0);
    }

    // Debug: Check question_rules table
    console.log('🔍 Checking question_rules table...');
    const { data: rulesCheck, error: rulesError } = await supabase
      .from('question_rules')
      .select('id, rule_json, priority')
      .limit(5);

    if (rulesError) {
      console.error('❌ Question rules table error:', rulesError);
    } else {
      console.log('✅ Question rules found:', rulesCheck?.length || 0);
    }

    // Debug: Check user sessions (if sessionId provided)
    let sessionCheck = null;
    if (sessionId) {
      console.log('🔍 Checking quiz session...');
      const { data: sessionData, error: sessionError } = await supabase
        .from('quiz_sessions')
        .select('*')
        .eq('id', sessionId)
        .single();

      if (sessionError) {
        console.error('❌ Session lookup error:', sessionError);
      } else {
        sessionCheck = sessionData;
        console.log('✅ Session found:', {
          id: sessionData?.id?.slice(0, 8) + '...',
          status: sessionData?.status,
          questionsAnswered: sessionData?.questions_answered
        });
      }
    }

    // Debug: Check user data (if userId provided)
    let userCheck = null;
    if (userId) {
      console.log('🔍 Checking user...');
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, clerk_id, created_at')
        .eq('id', userId)
        .single();

      if (userError) {
        console.error('❌ User lookup error:', userError);
      } else {
        userCheck = userData;
        console.log('✅ User found:', {
          id: userData?.id?.slice(0, 8) + '...',
          clerkId: userData?.clerk_id?.slice(0, 8) + '...',
          hasProfile: !!userData
        });
      }
    }

    // Try to simulate the next question logic
    let nextQuestionSimulation = null;
    if (sessionId || userId) {
      console.log('🔍 Simulating next question logic...');
      
      try {
        // Get a sample question using similar logic to Edge Function
        const { data: sampleQuestion, error: questionError } = await supabase
          .from('questions')
          .select(`
            id,
            category,
            text_json,
            type,
            choices_json,
            section,
            difficulty_level,
            is_active
          `)
          .eq('is_active', true)
          .limit(1)
          .single();

        if (questionError) {
          console.error('❌ Sample question error:', questionError);
        } else {
          nextQuestionSimulation = sampleQuestion;
          console.log('✅ Sample question retrieved:', {
            id: sampleQuestion?.id,
            type: sampleQuestion?.type,
            category: sampleQuestion?.category
          });
        }
      } catch (error) {
        console.error('❌ Next question simulation error:', error);
      }
    }

    console.groupEnd();

    // Return comprehensive debug information
    return NextResponse.json({
      debug: true,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      supabaseUrl: supabaseUrl?.slice(0, 20) + '...',
      hasServiceKey: !!serviceRoleKey,
      
      // Table checks
      tables: {
        questions: {
          accessible: !questionsError,
          error: questionsError?.message,
          sampleData: questionsCheck,
          activeCount: questionsCheck?.length || 0
        },
        questionRules: {
          accessible: !rulesError,
          error: rulesError?.message,
          sampleData: rulesCheck,
          count: rulesCheck?.length || 0
        }
      },

      // Entity checks
      session: sessionCheck ? {
        found: true,
        status: sessionCheck.status,
        questionsAnswered: sessionCheck.questions_answered,
        createdAt: sessionCheck.created_at
      } : { found: false },

      user: userCheck ? {
        found: true,
        hasClerkId: !!userCheck.clerk_id,
        createdAt: userCheck.created_at
      } : { found: false },

      // Simulation
      nextQuestionSimulation: nextQuestionSimulation ? {
        success: true,
        questionId: nextQuestionSimulation.id,
        type: nextQuestionSimulation.type,
        category: nextQuestionSimulation.category,
        hasTextJson: !!nextQuestionSimulation.text_json,
        hasChoicesJson: !!nextQuestionSimulation.choices_json
      } : { success: false },

      // Troubleshooting tips
      troubleshooting: {
        commonIssues: [
          'Check RLS policies on questions table',
          'Verify user authentication with Clerk',
          'Ensure questions.is_active = true',
          'Check question_rules table has data',
          'Verify service role key permissions'
        ],
        links: [
          'https://supabase.com/docs/guides/database/postgres/row-level-security',
          'https://supabase.com/docs/guides/getting-started/quickstarts/nextjs',
          'https://supabase.com/docs/reference/javascript/select'
        ]
      }
    });

  } catch (error) {
    console.error('❌ Debug API Error:', error);
    return NextResponse.json(
      { 
        error: 'Debug API failed',
        message: error instanceof Error ? error.message : 'Unknown error',
        troubleshooting: {
          suggestions: [
            'Check environment variables are set',
            'Verify Supabase connection',
            'Check database permissions',
            'Review RLS policies: https://supabase.com/docs/guides/database/postgres/row-level-security'
          ]
        }
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  // Security: Block in production
  if (!isDevelopment) {
    return NextResponse.json(
      { error: 'Debug endpoint only available in development' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { sessionId, userId } = body;

    console.group('🔍 Debug API: quiz-next (POST)');
    console.log('📊 Request body:', { sessionId, userId });

    // Similar logic to GET but with POST body data
    return await GET(request);

  } catch (error) {
    console.error('❌ Debug API POST Error:', error);
    return NextResponse.json(
      { 
        error: 'Debug API POST failed',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}