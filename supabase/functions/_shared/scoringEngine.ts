// Docs: Dynamic quiz scoring algorithm for stream recommendations
// https://supabase.com/docs/guides/getting-started/ai-prompts

export interface StreamScores {
  science: number;
  commerce: number;
  arts: number;
  vocational: number;
}

export interface Answer {
  question_id: string;
  choice_id?: string;
  raw_answer: any;
  score_contribution?: Partial<StreamScores>;
}

export interface Question {
  id: string;
  type: 'mcq' | 'likert' | 'scale' | 'text' | 'ranking';
  choices_json?: {
    choices: Array<{
      id: string;
      text: string;
      weights: Partial<StreamScores>;
    }>;
    weights?: Partial<StreamScores>;
  };
}

export interface UserProfile {
  age?: number;
  gender?: string;
  class?: string;
  current_stream?: string;
  location?: { lat: number; lng: number };
  academic_interests?: string[];
  finances?: 'low' | 'medium' | 'high';
}

export interface RecommendationResult {
  stream_scores: StreamScores;
  confidence: number;
  top_recommendation: {
    stream: keyof StreamScores;
    score: number;
    rationale: string[];
  };
  requires_counseling: boolean;
  suggested_actions: string[];
}

/**
 * Calculates stream scores based on quiz answers and user profile
 */
export function calculateStreamScores(
  answers: Answer[],
  questions: Question[],
  userProfile: UserProfile
): StreamScores {
  const scores: StreamScores = {
    science: 0,
    commerce: 0,
    arts: 0,
    vocational: 0
  };

  // Process each answer
  for (const answer of answers) {
    const question = questions.find(q => q.id === answer.question_id);
    if (!question) continue;

    let answerContribution: Partial<StreamScores> = {};

    if (question.type === 'mcq' && answer.choice_id) {
      // For MCQ, use the choice weights
      const choice = question.choices_json?.choices.find(c => c.id === answer.choice_id);
      answerContribution = choice?.weights || {};
    } else if (question.type === 'likert' || question.type === 'scale') {
      // For Likert/scale, multiply base weights by normalized answer value
      const baseWeights = question.choices_json?.weights || {};
      const normalizedValue = normalizeAnswerValue(answer.raw_answer, question.type);
      
      answerContribution = Object.entries(baseWeights).reduce((acc, [stream, weight]) => {
        acc[stream as keyof StreamScores] = (weight || 0) * normalizedValue;
        return acc;
      }, {} as Partial<StreamScores>);
    } else if (answer.score_contribution) {
      // Use pre-calculated contribution
      answerContribution = answer.score_contribution;
    }

    // Add to total scores
    Object.entries(answerContribution).forEach(([stream, value]) => {
      if (stream in scores && typeof value === 'number') {
        scores[stream as keyof StreamScores] += value;
      }
    });
  }

  // Apply profile modifiers
  applyProfileModifiers(scores, userProfile);

  // Normalize scores to 0-100 range
  return normalizeScores(scores);
}

/**
 * Normalizes answer values to 0-1 range for consistent scoring
 */
function normalizeAnswerValue(answer: any, questionType: string): number {
  if (questionType === 'likert') {
    // Assuming 1-5 Likert scale
    if (typeof answer === 'number' && answer >= 1 && answer <= 5) {
      return (answer - 1) / 4; // Convert to 0-1 range
    }
  } else if (questionType === 'scale') {
    // Assuming 1-10 scale
    if (typeof answer === 'number' && answer >= 1 && answer <= 10) {
      return (answer - 1) / 9; // Convert to 0-1 range
    }
  }
  
  return 0.5; // Default neutral value
}

/**
 * Applies profile-based modifiers to stream scores
 */
function applyProfileModifiers(scores: StreamScores, profile: UserProfile): void {
  // Age-based modifiers
  if (profile.age && profile.age < 16) {
    // Younger students might be less suited for high-intensity streams
    scores.science *= 0.9;
    scores.vocational *= 1.1;
  }

  // Current stream continuity bonus
  if (profile.current_stream && profile.current_stream in scores) {
    scores[profile.current_stream as keyof StreamScores] *= 1.15;
  }

  // Interest-based modifiers
  if (profile.academic_interests) {
    const interests = profile.academic_interests;
    
    if (interests.includes('mathematics') || interests.includes('physics')) {
      scores.science *= 1.2;
      scores.commerce *= 1.1;
    }
    
    if (interests.includes('literature') || interests.includes('history')) {
      scores.arts *= 1.25;
    }
    
    if (interests.includes('business') || interests.includes('economics')) {
      scores.commerce *= 1.2;
    }
    
    if (interests.includes('practical') || interests.includes('technology')) {
      scores.vocational *= 1.2;
    }
  }

  // Financial constraints
  if (profile.finances === 'low') {
    // Favor streams with better government college availability
    scores.science *= 1.1; // Government medical/engineering colleges
    scores.arts *= 1.05;   // Generally lower fees
    scores.commerce *= 0.95; // Often requires private colleges
  }
}

/**
 * Normalizes scores to 0-100 range
 */
function normalizeScores(scores: StreamScores): StreamScores {
  const maxScore = Math.max(...Object.values(scores));
  if (maxScore === 0) {
    return { science: 25, commerce: 25, arts: 25, vocational: 25 };
  }

  const normalizedScores = Object.entries(scores).reduce((acc, [stream, score]) => {
    acc[stream as keyof StreamScores] = Math.round((score / maxScore) * 100);
    return acc;
  }, {} as StreamScores);

  // Ensure minimum viable scores
  Object.keys(normalizedScores).forEach(stream => {
    if (normalizedScores[stream as keyof StreamScores] < 10) {
      normalizedScores[stream as keyof StreamScores] = 10;
    }
  });

  return normalizedScores;
}

/**
 * Generates final recommendation based on scores
 */
export function generateRecommendation(
  scores: StreamScores,
  userProfile: UserProfile
): RecommendationResult {
  const sortedScores = Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .map(([stream, score]) => ({ stream: stream as keyof StreamScores, score }));

  const topStream = sortedScores[0];
  const secondStream = sortedScores[1];
  
  // Calculate confidence as the gap between top and second choice
  const confidence = Math.min(100, Math.max(0, 
    ((topStream.score - secondStream.score) / topStream.score) * 100
  ));

  // Determine if counseling is needed
  const requiresCounseling = confidence < 30 || topStream.score < 60;

  // Generate rationale
  const rationale = generateRationale(topStream.stream, scores, userProfile);

  // Generate suggested actions
  const suggestedActions = generateSuggestedActions(topStream.stream, confidence, userProfile);

  return {
    stream_scores: scores,
    confidence: Math.round(confidence),
    top_recommendation: {
      stream: topStream.stream,
      score: topStream.score,
      rationale
    },
    requires_counseling: requiresCounseling,
    suggested_actions: suggestedActions
  };
}

/**
 * Generates rationale for the recommendation
 */
function generateRationale(
  recommendedStream: keyof StreamScores,
  scores: StreamScores,
  profile: UserProfile
): string[] {
  const rationale: string[] = [];

  // Stream-specific rationale
  switch (recommendedStream) {
    case 'science':
      rationale.push('Strong aptitude for analytical and logical thinking');
      if (profile.academic_interests?.includes('mathematics')) {
        rationale.push('Demonstrated interest in mathematics and problem-solving');
      }
      rationale.push('Good foundation for careers in medicine, engineering, and research');
      break;

    case 'commerce':
      rationale.push('Strong business acumen and quantitative skills');
      if (profile.academic_interests?.includes('economics')) {
        rationale.push('Interest in economics and business studies');
      }
      rationale.push('Well-suited for careers in finance, management, and entrepreneurship');
      break;

    case 'arts':
      rationale.push('Creative thinking and strong communication skills');
      if (profile.academic_interests?.includes('literature')) {
        rationale.push('Passion for literature and creative expression');
      }
      rationale.push('Potential for careers in media, education, and social sciences');
      break;

    case 'vocational':
      rationale.push('Practical skills and hands-on learning preference');
      rationale.push('Direct pathway to employment with specialized skills');
      break;
  }

  // Add comparative rationale
  const otherScores = Object.entries(scores)
    .filter(([stream]) => stream !== recommendedStream)
    .sort(([, a], [, b]) => b - a);

  if (scores[recommendedStream] - otherScores[0][1] > 20) {
    rationale.push(`Significantly stronger fit than ${otherScores[0][0]} stream`);
  }

  return rationale;
}

/**
 * Generates suggested next actions
 */
function generateSuggestedActions(
  recommendedStream: keyof StreamScores,
  confidence: number,
  profile: UserProfile
): string[] {
  const actions: string[] = [];

  if (confidence < 50) {
    actions.push('Consider speaking with a career counselor for personalized guidance');
    actions.push('Take additional aptitude tests to confirm your strengths');
  }

  // Stream-specific actions
  switch (recommendedStream) {
    case 'science':
      actions.push('Focus on strengthening mathematics and science subjects');
      actions.push('Explore entrance exam preparation for medical/engineering colleges');
      actions.push('Consider science olympiads and research projects');
      break;

    case 'commerce':
      actions.push('Develop strong foundation in mathematics and economics');
      actions.push('Consider internships in business or finance sectors');
      actions.push('Explore commerce competitions and case study challenges');
      break;

    case 'arts':
      actions.push('Build a portfolio showcasing your creative work');
      actions.push('Participate in debates, writing competitions, or cultural activities');
      actions.push('Explore liberal arts colleges and their admission requirements');
      break;

    case 'vocational':
      actions.push('Research specific vocational courses aligned with your interests');
      actions.push('Look for hands-on training opportunities and apprenticeships');
      actions.push('Connect with industry professionals in your area of interest');
      break;
  }

  // Location-based actions
  if (profile.location) {
    actions.push('Research colleges in your area offering the recommended stream');
  }

  // Financial considerations
  if (profile.finances === 'low') {
    actions.push('Look into scholarship opportunities and government college options');
    actions.push('Consider merit-based financial aid programs');
  }

  return actions;
}