// Docs: Supabase Edge Functions quickstart + AI prompts (include URL)
// https://supabase.com/docs/guides/getting-started/ai-prompts/edge-functions

import { createClient } from "npm:@supabase/supabase-js@2.32.0";
import { evaluateRule, type RuleContext } from "../_shared/jsonRuleEvaluator.ts";
import { calculateStreamScores, generateRecommendation, type StreamScores, type UserProfile } from "../_shared/scoringEngine.ts";

interface QuizEngineRequest {
  userId?: string;
  lastResponseId?: string;
  questionId?: string;
  answer?: any;
  sessionId?: string;
}

interface NextQuestionResponse {
  question: any | null;
  progress: {
    asked: number;
    total_est: number;
  };
  sessionId: string;
  isComplete: boolean;
}

interface SubmitAnswerResponse {
  success: boolean;
  nextQuestionId?: string;
  partialScores?: Partial<StreamScores>;
  sessionId: string;
  isComplete: boolean;
}

Deno.serve(async (req: Request) => {
  // CORS headers
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  };

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Parse URL and route to appropriate handler
    const url = new URL(req.url);
    const path = url.pathname.split('/').pop();

    // Get auth header for user context
    const authHeader = req.headers.get('Authorization');
    let userId: string | null = null;
    
    if (authHeader) {
      // Extract user from JWT - this assumes Clerk JWT format
      try {
        const token = authHeader.replace('Bearer ', '');
        const payload = JSON.parse(atob(token.split('.')[1]));
        const clerkId = payload.sub;
        
        // In this schema, user ID is directly the Clerk ID (stored in profiles.id)
        // Verify the profile exists
        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', clerkId)
          .single();
        
        userId = profile?.id;
      } catch (error) {
        console.error('Error parsing auth token:', error);
      }
    }

    switch (path) {
      case 'next-question':
        return await handleNextQuestion(req, supabase, userId, corsHeaders);
      
      case 'submit-answer':
        return await handleSubmitAnswer(req, supabase, userId, corsHeaders);
      
      case 'compute-result':
        return await handleComputeResult(req, supabase, userId, corsHeaders);
      
      case 'result':
        return await handleGetResult(req, supabase, userId, corsHeaders);
      
      default:
        return new Response(
          JSON.stringify({ error: 'Unknown endpoint' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
  } catch (error) {
    console.error('Quiz engine error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

async function handleNextQuestion(
  req: Request,
  supabase: any,
  userId: string | null,
  corsHeaders: Record<string, string>
): Promise<Response> {
  if (!userId) {
    return new Response(
      JSON.stringify({ error: 'User authentication required' }),
      { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const body: QuizEngineRequest = await req.json();
  
  try {
    // Get or create active session
    let session = await getActiveSession(supabase, userId);
    if (!session) {
      session = await createNewSession(supabase, userId);
    }

    // Get user profile for context
    const userProfile = await getUserProfile(supabase, userId);
    
    // Build rule context
    const context = await buildRuleContext(supabase, session.id, userProfile);
    
    // Find next question based on rules and answered questions
    const nextQuestion = await findNextQuestion(supabase, context, session);
    
    if (!nextQuestion) {
      // Quiz complete - trigger result computation
      await markSessionComplete(supabase, session.id);
      
      return new Response(
        JSON.stringify({
          question: null,
          progress: { asked: session.questions_answered, total_est: session.questions_answered },
          sessionId: session.id,
          isComplete: true
        } as NextQuestionResponse),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Estimate total questions (adaptive, so approximate)
    const totalEstimate = Math.max(8, session.questions_answered + 3);

    const response: NextQuestionResponse = {
      question: nextQuestion,
      progress: {
        asked: session.questions_answered,
        total_est: totalEstimate
      },
      sessionId: session.id,
      isComplete: false
    };

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in next-question:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Failed to get next question', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
}

async function handleSubmitAnswer(
  req: Request,
  supabase: any,
  userId: string | null,
  corsHeaders: Record<string, string>
): Promise<Response> {
  if (!userId) {
    return new Response(
      JSON.stringify({ error: 'User authentication required' }),
      { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const body: QuizEngineRequest = await req.json();
  const { questionId, answer, sessionId } = body;

  if (!questionId || !sessionId || answer === undefined) {
    return new Response(
      JSON.stringify({ error: 'Missing required fields: questionId, answer, sessionId' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  try {
    // Verify session belongs to user
    const { data: session } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId)
      .eq('user_id', userId)
      .single();

    if (!session) {
      return new Response(
        JSON.stringify({ error: 'Session not found or unauthorized' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get question details for scoring
    const { data: question } = await supabase
      .from('questions')
      .select('*')
      .eq('id', questionId)
      .single();

    if (!question) {
      return new Response(
        JSON.stringify({ error: 'Question not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Calculate score contribution
    const scoreContribution = calculateAnswerScore(question, answer);

    // Store answer (idempotent - upsert)
    const { error: answerError } = await supabase
      .from('answers')
      .upsert({
        session_id: sessionId,
        question_id: questionId,
        choice_id: typeof answer === 'string' ? answer : null,
        raw_answer: answer,
        score_contribution: scoreContribution,
        timestamp: new Date().toISOString()
      }, {
        onConflict: 'session_id,question_id'
      });

    if (answerError) {
      throw answerError;
    }

    // Update session progress
    await supabase
      .from('sessions')
      .update({
        questions_answered: session.questions_answered + 1,
        last_q_id: questionId,
        updated_at: new Date().toISOString()
      })
      .eq('id', sessionId);

    // Calculate partial scores
    const partialScores = await calculatePartialScores(supabase, sessionId);

    // Check if quiz should end (adaptive logic)
    const shouldEnd = await shouldEndQuiz(supabase, sessionId, partialScores);

    const response: SubmitAnswerResponse = {
      success: true,
      partialScores,
      sessionId,
      isComplete: shouldEnd
    };

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in submit-answer:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Failed to submit answer', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
}

async function handleComputeResult(
  req: Request,
  supabase: any,
  userId: string | null,
  corsHeaders: Record<string, string>
): Promise<Response> {
  if (!userId) {
    return new Response(
      JSON.stringify({ error: 'User authentication required' }),
      { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const body: QuizEngineRequest = await req.json();
  const { sessionId } = body;

  try {
    // Get session and verify ownership
    const { data: session } = await supabase
      .from('sessions')
      .select('*')
      .eq('id', sessionId || '')
      .eq('user_id', userId)
      .single();

    if (!session) {
      return new Response(
        JSON.stringify({ error: 'Session not found or unauthorized' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get all answers for this session
    const { data: answers } = await supabase
      .from('answers')
      .select(`
        *,
        questions (*)
      `)
      .eq('session_id', session.id);

    // Get user profile
    const userProfile = await getUserProfile(supabase, userId);

    // Calculate final scores
    const questions = answers.map((a: any) => a.questions);
    const recommendation = generateRecommendation(
      calculateStreamScores(answers, questions, userProfile),
      userProfile
    );

    // Store recommendation
    const { data: savedRecommendation, error: recError } = await supabase
      .from('recommendations')
      .insert({
        session_id: session.id,
        recommended_streams_json: [{
          stream: recommendation.top_recommendation.stream,
          score: recommendation.top_recommendation.score,
          confidence: recommendation.confidence
        }],
        rationale_text: recommendation.top_recommendation.rationale.join('. '),
        next_steps: recommendation.suggested_actions,
        requires_counseling: recommendation.requires_counseling
      })
      .select()
      .single();

    if (recError) {
      throw recError;
    }

    // Update session with final scores
    await supabase
      .from('sessions')
      .update({
        scores_json: recommendation.stream_scores,
        confidence: recommendation.confidence,
        status: 'completed',
        completed_at: new Date().toISOString()
      })
      .eq('id', session.id);

    // Broadcast result via Realtime
    const channel = supabase.channel(`private:users:${userId}:quiz`);
    await channel.send({
      type: 'broadcast',
      event: 'quiz_completed',
      payload: {
        sessionId: session.id,
        recommendation: savedRecommendation
      }
    });

    return new Response(
      JSON.stringify({
        success: true,
        recommendation: savedRecommendation,
        stream_scores: recommendation.stream_scores
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in compute-result:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Failed to compute result', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
}

async function handleGetResult(
  req: Request,
  supabase: any,
  userId: string | null,
  corsHeaders: Record<string, string>
): Promise<Response> {
  if (!userId) {
    return new Response(
      JSON.stringify({ error: 'User authentication required' }),
      { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const url = new URL(req.url);
  const sessionId = url.searchParams.get('sessionId');

  try {
    let query = supabase
      .from('recommendations')
      .select(`
        *,
        sessions!inner (
          id,
          user_id,
          scores_json,
          confidence,
          completed_at
        )
      `)
      .eq('sessions.user_id', userId)
      .eq('sessions.status', 'completed')
      .order('created_at', { ascending: false });

    if (sessionId) {
      query = query.eq('session_id', sessionId);
    }

    const { data: recommendation } = await query.limit(1).single();

    if (!recommendation) {
      return new Response(
        JSON.stringify({ error: 'No completed quiz results found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify(recommendation),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in get-result:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: 'Failed to get result', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
}

// Helper functions

async function getActiveSession(supabase: any, userId: string) {
  const { data } = await supabase
    .from('sessions')
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'in_progress')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  return data;
}

async function createNewSession(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from('sessions')
    .insert({
      user_id: userId,
      status: 'in_progress',
      total_questions: 0,
      questions_answered: 0
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

async function getUserProfile(supabase: any, userId: string): Promise<UserProfile> {
  const { data: user } = await supabase
    .from('users')
    .select(`
      *,
      profiles_meta (*)
    `)
    .eq('id', userId)
    .single();

  return {
    age: user?.dob ? new Date().getFullYear() - new Date(user.dob).getFullYear() : undefined,
    gender: user?.gender,
    class: user?.class,
    current_stream: user?.current_stream,
    location: user?.location ? { lat: user.location.coordinates[1], lng: user.location.coordinates[0] } : undefined,
    academic_interests: user?.profiles_meta?.[0]?.academic_interests || [],
    finances: (user?.profiles_meta?.[0]?.finances as 'low' | 'medium' | 'high') || 'medium'
  };
}

async function buildRuleContext(supabase: any, sessionId: string, userProfile: any): Promise<RuleContext> {
  // Get all answers for this session
  const { data: answers } = await supabase
    .from('answers')
    .select('*')
    .eq('session_id', sessionId);

  const responses = answers.reduce((acc: any, answer: any) => {
    acc[answer.question_id] = {
      answer: answer.raw_answer,
      score_contribution: answer.score_contribution,
      timestamp: answer.timestamp
    };
    return acc;
  }, {});

  // Get session info
  const { data: session } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', sessionId)
    .single();

  return {
    profile: userProfile,
    responses,
    session: {
      questions_answered: session?.questions_answered || 0,
      current_scores: session?.scores_json || {}
    }
  };
}

async function findNextQuestion(supabase: any, context: RuleContext, session: any) {
  // Get answered question IDs
  const { data: answeredQuestions } = await supabase
    .from('answers')
    .select('question_id')
    .eq('session_id', session.id);

  const answeredIds = answeredQuestions.map((aq: any) => aq.question_id);

  // Get available questions with their rules
  const { data: questions } = await supabase
    .from('questions')
    .select(`
      *,
      question_rules (*)
    `)
    .eq('is_active', true)
    .not('id', 'in', `(${answeredIds.join(',')})`)
    .limit(50);

  // Filter questions based on rules
  const eligibleQuestions = questions.filter((question: any) => {
    // If no rules, question is always eligible
    if (!question.question_rules || question.question_rules.length === 0) {
      return true;
    }

    // Check if any rule allows this question
    return question.question_rules.some((rule: any) => {
      if (!rule.is_active) return false;
      
      try {
        return evaluateRule(rule.condition, context);
      } catch (error) {
        console.error('Error evaluating rule:', error);
        return false;
      }
    });
  });

  // Select question based on adaptive logic
  if (eligibleQuestions.length === 0) {
    return null; // Quiz complete
  }

  // Simple selection: prioritize by section and difficulty
  const sortedQuestions = eligibleQuestions.sort((a: any, b: any) => {
    // Prioritize core questions first
    if (a.section === 'core' && b.section !== 'core') return -1;
    if (b.section === 'core' && a.section !== 'core') return 1;
    
    // Then by difficulty (easier first)
    return (a.difficulty_level || 1) - (b.difficulty_level || 1);
  });

  return sortedQuestions[0];
}

function calculateAnswerScore(question: any, answer: any) {
  if (question.type === 'mcq' && question.choices_json?.choices) {
    const choice = question.choices_json.choices.find((c: any) => c.id === answer);
    return choice?.weights || {};
  }

  if (question.type === 'likert' || question.type === 'scale') {
    const baseWeights = question.choices_json?.weights || {};
    const normalizedValue = question.type === 'likert' 
      ? (answer - 1) / 4  // 1-5 to 0-1
      : (answer - 1) / 9; // 1-10 to 0-1

    return Object.entries(baseWeights).reduce((acc: any, [stream, weight]) => {
      acc[stream] = (weight as number) * normalizedValue;
      return acc;
    }, {});
  }

  return {};
}

async function calculatePartialScores(supabase: any, sessionId: string) {
  const { data: answers } = await supabase
    .from('answers')
    .select('score_contribution')
    .eq('session_id', sessionId);

  const scores = { science: 0, commerce: 0, arts: 0, vocational: 0 };
  
  for (const answer of answers) {
    if (answer.score_contribution) {
      Object.entries(answer.score_contribution).forEach(([stream, value]) => {
        if (stream in scores && typeof value === 'number') {
          scores[stream as keyof typeof scores] += value;
        }
      });
    }
  }

  return scores;
}

async function shouldEndQuiz(supabase: any, sessionId: string, partialScores: any): Promise<boolean> {
  const { data: session } = await supabase
    .from('sessions')
    .select('questions_answered')
    .eq('id', sessionId)
    .single();

  const questionsAnswered = session?.questions_answered || 0;

  // Minimum questions threshold
  if (questionsAnswered < 5) {
    return false;
  }

  // Maximum questions threshold
  if (questionsAnswered >= 12) {
    return true;
  }

  // Check confidence in current leader
  const scores = Object.values(partialScores) as number[];
  const maxScore = Math.max(...scores);
  const secondMaxScore = scores.sort((a, b) => b - a)[1];
  
  const confidence = maxScore > 0 ? ((maxScore - secondMaxScore) / maxScore) * 100 : 0;

  // End if high confidence and sufficient questions
  return questionsAnswered >= 8 && confidence > 40;
}

async function markSessionComplete(supabase: any, sessionId: string) {
  await supabase
    .from('sessions')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString()
    })
    .eq('id', sessionId);
}