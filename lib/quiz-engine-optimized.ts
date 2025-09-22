// Optimized Quiz Engine Edge Function improvements
// Enhanced question selection with database-level filtering

interface RuleContext {
  profile: any;
  session: any;
}

interface OptimizedQuestionSelection {
  sessionId: string;
  userProfile: any;
  answeredIds: string[];
}

// Optimized question selection function
export async function findNextQuestionOptimized(
  supabase: any, 
  context: RuleContext, 
  session: any
): Promise<any> {
  // Get answered question IDs efficiently
  const { data: answeredQuestions } = await supabase
    .from('answers')
    .select('question_id')
    .eq('session_id', session.id);

  const answeredIds = answeredQuestions?.map((aq: any) => aq.question_id) || [];

  // Optimized query: filter at database level instead of application level
  let query = supabase
    .from('questions')
    .select(`
      id,
      text_json,
      type,
      choices_json,
      section,
      difficulty_level,
      question_rules (
        id,
        condition,
        precedence,
        is_active
      )
    `)
    .eq('is_active', true)
    .order('section', { ascending: true })  // Prioritize core sections
    .order('difficulty_level', { ascending: true });

  // Filter out answered questions at database level
  if (answeredIds.length > 0) {
    query = query.not('id', 'in', `(${answeredIds.join(',')})`);
  }

  // Limit query to reduce network transfer and improve performance
  query = query.limit(10);

  const { data: questions, error } = await query;

  if (error) {
    console.error('Error fetching questions:', error);
    return null;
  }

  if (!questions || questions.length === 0) {
    return null; // Quiz complete
  }

  // Apply rule-based filtering (now on smaller dataset)
  const eligibleQuestions = questions.filter((question: any) => {
    // If no rules, question is always eligible
    if (!question.question_rules || question.question_rules.length === 0) {
      return true;
    }

    // Check if any active rule allows this question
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

  // Return first eligible question or null if none found
  return eligibleQuestions.length > 0 ? eligibleQuestions[0] : null;
}

// Enhanced scoring calculation with optimized database queries
export async function calculatePartialScoresOptimized(
  supabase: any, 
  sessionId: string
): Promise<{ science: number; commerce: number; arts: number; vocational: number }> {
  const { data: answers } = await supabase
    .from('answers')
    .select('score_contribution')
    .eq('session_id', sessionId)
    .not('score_contribution', 'is', null); // Only get answers with scores

  const scores = { science: 0, commerce: 0, arts: 0, vocational: 0 };
  
  if (!answers) return scores;

  // Optimized scoring calculation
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

// Optimized confidence calculation with better algorithm
export function calculateConfidenceOptimized(scores: any): number {
  const scoreValues = Object.values(scores) as number[];
  
  if (scoreValues.length < 2) return 0;
  
  const sortedScores = scoreValues.sort((a, b) => b - a);
  const maxScore = sortedScores[0];
  const secondMaxScore = sortedScores[1];
  
  if (maxScore === 0) return 0;
  
  // Enhanced confidence calculation considering score distribution
  const basicConfidence = ((maxScore - secondMaxScore) / maxScore) * 100;
  
  // Adjust confidence based on total score magnitude
  const totalScore = scoreValues.reduce((sum, score) => sum + score, 0);
  const scoreDistribution = maxScore / totalScore;
  
  // Higher confidence when one stream clearly dominates
  const adjustedConfidence = basicConfidence * (0.7 + (scoreDistribution * 0.3));
  
  return Math.min(100, Math.max(0, adjustedConfidence));
}

// Mock evaluateRule function for demonstration
function evaluateRule(condition: any, context: RuleContext): boolean {
  // Simplified rule evaluation - replace with actual implementation
  try {
    // This would contain the actual JSON logic evaluation
    // For now, return true to allow most questions
    return true;
  } catch {
    return false;
  }
}

// Quiz session optimization utilities
export class QuizSessionOptimizer {
  private static questionCache = new Map<string, any[]>();
  private static readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  static async getCachedQuestions(
    supabase: any,
    cacheKey: string,
    fetcher: () => Promise<any[]>
  ): Promise<any[]> {
    const cached = this.questionCache.get(cacheKey);
    
    if (cached) {
      return cached;
    }

    const questions = await fetcher();
    this.questionCache.set(cacheKey, questions);
    
    // Clear cache after TTL
    setTimeout(() => {
      this.questionCache.delete(cacheKey);
    }, this.CACHE_TTL);
    
    return questions;
  }

  static optimizeQuestionLoad(questions: any[], userProfile: any): any[] {
    // Prioritize questions based on user profile
    return questions.sort((a, b) => {
      // Prioritize core questions
      if (a.section === 'core' && b.section !== 'core') return -1;
      if (b.section === 'core' && a.section !== 'core') return 1;
      
      // Then by difficulty
      return (a.difficulty_level || 1) - (b.difficulty_level || 1);
    });
  }
}