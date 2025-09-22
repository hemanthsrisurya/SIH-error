// Docs: https://supabase.com/docs/guides/realtime/realtime-with-nextjs + Clerk integration
// Custom React hooks for dynamic quiz engine with real-time updates

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@clerk/nextjs';
import { createClient } from '@/utils/supabaseClient';
import { useToast } from '@/hooks/use-toast';

export interface Question {
  id: string | number;
  category?: string;
  text_json: { [locale: string]: string };
  type: 'mcq' | 'likert' | 'scale' | 'text' | 'ranking';
  choices_json?: {
    choices: Array<{
      id: string;
      text: string;
      weights?: { [stream: string]: number };
    }>;
    weights?: { [stream: string]: number };
  };
  section?: string;
  difficulty_level?: number;
}

export interface QuizProgress {
  asked: number;
  total_est: number;
}

export interface StreamScores {
  science: number;
  commerce: number;
  arts: number;
  vocational: number;
}

export interface QuizSession {
  id: string;
  user_id: string;
  status: 'in_progress' | 'completed' | 'abandoned';
  scores_json?: StreamScores;
  confidence?: number;
  questions_answered: number;
}

export interface Recommendation {
  id: string;
  session_id: string;
  recommended_streams_json: Array<{
    stream: string;
    score: number;
    confidence: number;
  }>;
  rationale_text: string;
  next_steps: string[];
  requires_counseling: boolean;
  created_at: string;
}

export interface UseQuizState {
  currentQuestion: Question | null;
  questions: Question[];
  progress: QuizProgress;
  session: QuizSession | null;
  isLoading: boolean;
  isComplete: boolean;
  recommendation: Recommendation | null;
  error: string | null;
  sessionId: string | null;
  // Debug state for UI debug panel
  lastFetchStatus: {
    endpoint?: string;
    status?: number;
    statusText?: string;
    headers?: Record<string, string>;
    rawResponse?: string;
    timestamp?: string;
    error?: string;
  } | null;
}

export interface UseQuizActions {
  startQuiz: () => Promise<void>;
  submitAnswer: (questionId: string | number, answer: any) => Promise<boolean>;
  getNextQuestion: () => Promise<void>;
  fetchNextQuestion: () => Promise<void>;
  computeResult: () => Promise<void>;
  resetQuiz: () => void;
}

export function useQuiz(): UseQuizState & UseQuizActions & { loading: boolean } {
  const { getToken, userId } = useAuth();
  const { toast } = useToast();
  const supabase = createClient();

  const [state, setState] = useState<UseQuizState>({
    currentQuestion: null,
    questions: [],
    progress: { asked: 0, total_est: 8 },
    session: null,
    isLoading: false,
    isComplete: false,
    recommendation: null,
    error: null,
    sessionId: null,
    lastFetchStatus: null,
  });

  // Real-time subscription for quiz completion
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`private:users:${userId}:quiz`)
      .on('broadcast', { event: 'quiz_completed' }, (payload: any) => {
        setState(prev => ({
          ...prev,
          isComplete: true,
          recommendation: payload.recommendation,
        }));
        
        toast({
          title: "Quiz Complete!",
          description: "Your personalized recommendations are ready.",
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, supabase, toast]);

  const callEdgeFunction = useCallback(async (
    endpoint: 'next-question' | 'submit-answer' | 'compute-result' | 'result',
    method: 'GET' | 'POST' = 'POST',
    body?: any,
    query?: Record<string, string>
  ) => {
    // Verbose logging for debugging
    // References:
    // - Next.js Quickstart: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
    // - Edge Functions Quickstart: https://supabase.com/docs/guides/functions/quickstart
    // - Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
    console.group(`🔍 Quiz Engine API Call: ${endpoint}`);
    
    const token = await getToken();
    if (!token) {
      console.error('❌ Authentication token not available');
      console.groupEnd();
      throw new Error('Authentication token not available');
    }

    const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
    if (!baseUrl) {
      console.error('❌ Supabase URL not configured');
      console.groupEnd();
      throw new Error('Supabase URL not configured');
    }

    const url = new URL(`${baseUrl}/functions/v1/quiz-engine/${endpoint}`);
    if (query) {
      Object.entries(query).forEach(([k, v]) => url.searchParams.set(k, v));
    }

    const maskedUserId = userId ? `${userId.slice(0, 8)}...` : 'none';
    console.log('📝 Request Details:', {
      endpoint,
      method,
      url: url.toString(),
      userId: maskedUserId,
      hasToken: !!token,
      bodySize: body ? JSON.stringify(body).length : 0,
      timestamp: new Date().toISOString()
    });

    let rawResponseText = '';
    let responseHeaders: Record<string, string> = {};
    
    try {
      const res = await fetch(url.toString(), {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
        },
        body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
      });

      // Capture response headers for debugging
      res.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });

      console.log('📊 Response Status:', {
        status: res.status,
        statusText: res.statusText,
        ok: res.ok,
        headers: responseHeaders
      });

      // Get raw response text for debugging
      rawResponseText = await res.text();
      console.log('📄 Raw Response Text:', rawResponseText.substring(0, 500) + (rawResponseText.length > 500 ? '...' : ''));

      let data;
      try {
        data = JSON.parse(rawResponseText);
        console.log('✅ JSON Parse Success:', data);
      } catch (parseError) {
        console.error('❌ JSON Parse Error:', parseError);
        console.error('Raw response:', rawResponseText);
        data = {};
      }

      if (!res.ok) {
        const message = data?.error || `Request failed (${res.status})`;
        console.error('❌ Request Failed:', {
          status: res.status,
          statusText: res.statusText,
          error: message,
          data
        });
        
        // Store debug info for UI panel
        setState(prev => ({
          ...prev,
          lastFetchStatus: {
            endpoint,
            status: res.status,
            statusText: res.statusText,
            headers: responseHeaders,
            rawResponse: rawResponseText.substring(0, 1000),
            timestamp: new Date().toISOString(),
            error: message
          }
        }));
        
        // Check for common issues and provide suggestions
        if (res.status === 401 || res.status === 403) {
          console.warn('💡 Authentication issue detected. Check:');
          console.warn('   - Clerk authentication setup');
          console.warn('   - Supabase RLS policies: https://supabase.com/docs/guides/database/postgres/row-level-security');
          console.warn('   - Service role key configuration');
        }
        
        console.groupEnd();
        throw new Error(message);
      }
      
      // Store successful debug info for UI panel
      setState(prev => ({
        ...prev,
        lastFetchStatus: {
          endpoint,
          status: res.status,
          statusText: res.statusText,
          headers: responseHeaders,
          rawResponse: rawResponseText.substring(0, 1000),
          timestamp: new Date().toISOString(),
          error: undefined
        }
      }));
      
      console.log('✅ Request completed successfully');
      console.groupEnd();
      return data;
    } catch (error) {
      console.error('❌ Network/Fetch Error:', error);
      console.error('Raw response text:', rawResponseText);
      
      // Store error debug info for UI panel
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      setState(prev => ({
        ...prev,
        lastFetchStatus: {
          endpoint,
          status: undefined,
          statusText: 'Network Error',
          headers: responseHeaders,
          rawResponse: rawResponseText || errorMessage,
          timestamp: new Date().toISOString(),
          error: errorMessage
        }
      }));
      
      console.groupEnd();
      throw error;
    }
  }, [getToken, userId]);

  const startQuiz = useCallback(async () => {
    console.group('🚀 Starting Quiz');
    
    if (!userId) {
      console.error('❌ User not authenticated');
      setState(prev => ({ ...prev, error: 'User not authenticated' }));
      console.groupEnd();
      return;
    }

    console.log('📊 Start Quiz Details:', {
      userId: userId.slice(0, 8) + '...',
      timestamp: new Date().toISOString()
    });

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const result = await callEdgeFunction('next-question', 'POST');

      console.log('✅ Start Quiz Result:', {
        hasQuestion: !!result.question,
        questionId: result.question?.id,
        sessionId: result.sessionId?.slice(0, 8) + '...' || 'none',
        progressAsked: result.progress?.asked,
        progressTotal: result.progress?.total_est,
        isComplete: result.isComplete
      });

      setState(prev => {
        const nextQuestions = result.question
          ? [...prev.questions, result.question as Question]
          : prev.questions;
        return {
          ...prev,
          currentQuestion: result.question ?? null,
          questions: nextQuestions,
          progress: result.progress ?? prev.progress,
          sessionId: result.sessionId ?? prev.sessionId,
          session: {
            id: result.sessionId,
            user_id: userId,
            status: result.isComplete ? 'completed' : 'in_progress',
            questions_answered: result.progress?.asked ?? prev.progress.asked,
          } as QuizSession,
          isComplete: !!result.isComplete,
          isLoading: false,
        };
      });
      
      console.groupEnd();
    } catch (error) {
      console.error('❌ Start Quiz Failed:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to start quiz',
        isLoading: false,
      }));
      console.groupEnd();
    }
  }, [userId, callEdgeFunction]);

  const submitAnswer = useCallback(async (questionId: string | number, answer: any) => {
    console.group(`📝 Submit Answer: Question ${questionId}`);
    
    if (!state.sessionId && !state.session?.id) {
      console.error('❌ No active quiz session');
      setState(prev => ({ ...prev, error: 'No active quiz session' }));
      console.groupEnd();
      return false;
    }

    const sessionId = state.sessionId ?? state.session!.id;
    console.log('📊 Submit Details:', {
      questionId,
      sessionId: sessionId.slice(0, 8) + '...',
      answerType: typeof answer,
      hasSession: !!state.session,
      timestamp: new Date().toISOString()
    });

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const normalizedAnswer = (answer && typeof answer === 'object' && 'choice_id' in answer)
        ? (answer as any).choice_id
        : answer;
      
      console.log('🔄 Normalized answer:', normalizedAnswer);
      
      const result = await callEdgeFunction('submit-answer', 'POST', {
        questionId,
        answer: normalizedAnswer,
        sessionId,
      });

      console.log('✅ Submit Answer Result:', {
        isComplete: result.isComplete,
        hasNextQuestion: !!result.question,
        sessionContinues: !result.isComplete
      });

      if (result.isComplete) {
        console.log('🎯 Quiz completed, computing final result...');
        await computeResult();
      } else {
        console.log('➡️ Getting next question...');
        await getNextQuestion();
      }
      
      console.groupEnd();
      return true;
    } catch (error) {
      console.error('❌ Submit Answer Failed:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to submit answer',
        isLoading: false,
      }));
      console.groupEnd();
      return false;
    }
  }, [state.sessionId, state.session, callEdgeFunction]);

  const getNextQuestion = useCallback(async () => {
    console.group('🔄 Fetching Next Question');
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      console.log('📊 Current State:', {
        sessionId: state.sessionId?.slice(0, 8) + '...' || 'none',
        questionsAnswered: state.progress.asked,
        totalQuestions: state.progress.total_est,
        hasCurrentQuestion: !!state.currentQuestion,
        timestamp: new Date().toISOString()
      });

      const result = await callEdgeFunction('next-question', 'POST');

      console.log('✅ Next Question Result:', {
        hasQuestion: !!result.question,
        questionId: result.question?.id,
        questionType: result.question?.type,
        isComplete: result.isComplete,
        progressAsked: result.progress?.asked,
        progressTotal: result.progress?.total_est,
        sessionId: result.sessionId?.slice(0, 8) + '...' || 'none'
      });

      setState(prev => {
        const nextQuestions = result.question
          ? [...prev.questions, result.question as Question]
          : prev.questions;
        return {
          ...prev,
          currentQuestion: result.question ?? null,
          questions: nextQuestions,
          progress: result.progress ?? prev.progress,
          sessionId: result.sessionId ?? prev.sessionId,
          isComplete: !!result.isComplete,
          isLoading: false,
        };
      });

      if (result.isComplete) {
        console.log('🎯 Quiz marked as complete, computing final result...');
        await computeResult();
      }
      
      console.groupEnd();
    } catch (error) {
      console.error('❌ Get Next Question Failed:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to get next question',
        isLoading: false,
      }));
      console.groupEnd();
    }
  }, [callEdgeFunction]);

  const computeResult = useCallback(async () => {
    if (!state.sessionId && !state.session?.id) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const result = await callEdgeFunction('compute-result', 'POST', {
        sessionId: state.sessionId ?? state.session!.id,
      });

      setState(prev => ({
        ...prev,
        recommendation: result.recommendation,
        session: {
          ...(prev.session || { id: state.sessionId, user_id: userId!, status: 'completed', questions_answered: prev.progress.asked }),
          scores_json: result.stream_scores,
          status: 'completed',
        } as QuizSession,
        isComplete: true,
        isLoading: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to compute result',
        isLoading: false,
      }));
    }
  }, [state.session, state.sessionId, userId, callEdgeFunction]);

  const resetQuiz = useCallback(() => {
    setState({
      currentQuestion: null,
      questions: [],
      progress: { asked: 0, total_est: 8 },
      session: null,
      isLoading: false,
      isComplete: false,
      recommendation: null,
      error: null,
      sessionId: null,
      lastFetchStatus: null,
    });
  }, []);

  return {
    ...state,
    // Back-compat and aliasing for different components
    loading: state.isLoading,
    sessionId: state.sessionId,
    fetchNextQuestion: getNextQuestion,
    startQuiz,
    submitAnswer,
    getNextQuestion,
    computeResult,
    resetQuiz,
  };
}

// Hook for fetching quiz results
export function useQuizResults() {
  const { getToken, userId } = useAuth();
  const [results, setResults] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchResults = useCallback(async (sessionId?: string) => {
    if (!userId) return;

    setIsLoading(true);
    setError(null);

    try {
      const token = await getToken({ template: 'supabase' });
      const url = `/api/quiz-engine/result${sessionId ? `?sessionId=${sessionId}` : ''}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch results');
      }

      const result = await response.json();
      setResults(sessionId ? [result] : result);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to fetch results');
    } finally {
      setIsLoading(false);
    }
  }, [userId, getToken]);

  return {
    results,
    isLoading,
    error,
    fetchResults,
  };
}

// Hook for profile management
export function useUserProfile() {
  const { getToken, userId } = useAuth();
  const supabase = createClient();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!userId) return;

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from('users')
        .select(`
          *,
          profiles_meta (*)
        `)
        .eq('clerk_id', userId)
        .single();

      if (fetchError) throw fetchError;
      setProfile(data);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to fetch profile');
    } finally {
      setIsLoading(false);
    }
  }, [userId, supabase]);

  const updateProfile = useCallback(async (updates: any) => {
    if (!userId || !profile) return;

    setIsLoading(true);
    setError(null);

    try {
      const { error: updateError } = await supabase
        .from('users')
        .update(updates)
        .eq('id', profile.id);

      if (updateError) throw updateError;
      
      // Refresh profile
      await fetchProfile();
      
      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to update profile');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [userId, profile, supabase, fetchProfile]);

  const updateProfileMeta = useCallback(async (metaUpdates: any) => {
    if (!userId || !profile) return;

    setIsLoading(true);
    setError(null);

    try {
      const { error: updateError } = await supabase
        .from('profiles_meta')
        .upsert({
          user_id: profile.id,
          ...metaUpdates,
          updated_at: new Date().toISOString(),
        });

      if (updateError) throw updateError;
      
      // Refresh profile
      await fetchProfile();
      
      return true;
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to update profile meta');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [userId, profile, supabase, fetchProfile]);

  useEffect(() => {
    if (userId) {
      fetchProfile();
    }
  }, [userId, fetchProfile]);

  return {
    profile,
    isLoading,
    error,
    fetchProfile,
    updateProfile,
    updateProfileMeta,
  };
}