// Docs: Supabase Edge Functions + JSON Logic evaluation
// Simple JSON rule evaluator for quiz engine branching logic

export interface RuleContext {
  profile: {
    age?: number;
    gender?: string;
    class?: string;
    current_stream?: string;
    academic_interests?: string[];
    location?: { lat: number; lng: number };
  };
  responses: {
    [questionId: string]: {
      answer: any;
      score_contribution?: { [stream: string]: number };
      timestamp: string;
    };
  };
  session: {
    questions_answered: number;
    current_scores?: { [stream: string]: number };
  };
}

export interface Rule {
  and?: Rule[];
  or?: Rule[];
  not?: Rule;
  equals?: { [key: string]: any };
  in?: { [key: string]: any[] };
  gte?: { [key: string]: number };
  lte?: { [key: string]: number };
  gt?: { [key: string]: number };
  lt?: { [key: string]: number };
  contains?: { [key: string]: string };
  exists?: string;
}

/**
 * Evaluates a JSON rule against the provided context
 * @param rule - The rule to evaluate
 * @param context - The context containing profile, responses, and session data
 * @returns boolean indicating if the rule passes
 */
export function evaluateRule(rule: Rule, context: RuleContext): boolean {
  if (!rule || typeof rule !== 'object') {
    return false;
  }

  // Handle logical operators
  if (rule.and) {
    return rule.and.every(subRule => evaluateRule(subRule, context));
  }

  if (rule.or) {
    return rule.or.some(subRule => evaluateRule(subRule, context));
  }

  if (rule.not) {
    return !evaluateRule(rule.not, context);
  }

  // Handle comparison operators
  if (rule.equals) {
    return Object.entries(rule.equals).every(([path, value]) => {
      const actualValue = getValueByPath(context, path);
      return actualValue === value;
    });
  }

  if (rule.in) {
    return Object.entries(rule.in).every(([path, values]) => {
      const actualValue = getValueByPath(context, path);
      return Array.isArray(values) && values.includes(actualValue);
    });
  }

  if (rule.gte) {
    return Object.entries(rule.gte).every(([path, value]) => {
      const actualValue = getValueByPath(context, path);
      return typeof actualValue === 'number' && actualValue >= value;
    });
  }

  if (rule.lte) {
    return Object.entries(rule.lte).every(([path, value]) => {
      const actualValue = getValueByPath(context, path);
      return typeof actualValue === 'number' && actualValue <= value;
    });
  }

  if (rule.gt) {
    return Object.entries(rule.gt).every(([path, value]) => {
      const actualValue = getValueByPath(context, path);
      return typeof actualValue === 'number' && actualValue > value;
    });
  }

  if (rule.lt) {
    return Object.entries(rule.lt).every(([path, value]) => {
      const actualValue = getValueByPath(context, path);
      return typeof actualValue === 'number' && actualValue < value;
    });
  }

  if (rule.contains) {
    return Object.entries(rule.contains).every(([path, searchValue]) => {
      const actualValue = getValueByPath(context, path);
      if (typeof actualValue === 'string') {
        return actualValue.toLowerCase().includes(searchValue.toLowerCase());
      }
      if (Array.isArray(actualValue)) {
        return actualValue.some(item => 
          typeof item === 'string' && 
          item.toLowerCase().includes(searchValue.toLowerCase())
        );
      }
      return false;
    });
  }

  if (rule.exists) {
    const value = getValueByPath(context, rule.exists);
    return value !== undefined && value !== null;
  }

  return false;
}

/**
 * Gets a value from the context using dot notation path
 * @param context - The context object
 * @param path - Dot notation path (e.g., "profile.age", "responses.q1.answer")
 * @returns The value at the specified path
 */
function getValueByPath(context: RuleContext, path: string): any {
  const parts = path.split('.');
  let current: any = context;

  for (const part of parts) {
    if (current === null || current === undefined) {
      return undefined;
    }

    // Handle special cases for dynamic keys
    if (part.startsWith('responses.') && parts.indexOf(part) === 1) {
      // For paths like "responses.last.answer"
      if (part === 'last') {
        const responseKeys = Object.keys(current);
        if (responseKeys.length === 0) return undefined;
        
        // Get the most recent response by timestamp
        const lastKey = responseKeys.reduce((latest, key) => {
          const currentTimestamp = new Date(current[key].timestamp).getTime();
          const latestTimestamp = new Date(current[latest].timestamp).getTime();
          return currentTimestamp > latestTimestamp ? key : latest;
        });
        
        current = current[lastKey];
        continue;
      }
    }

    current = current[part];
  }

  return current;
}

/**
 * Validates that a rule object has proper structure
 * @param rule - The rule to validate
 * @returns boolean indicating if the rule is valid
 */
export function validateRule(rule: any): rule is Rule {
  if (!rule || typeof rule !== 'object') {
    return false;
  }

  const validOperators = ['and', 'or', 'not', 'equals', 'in', 'gte', 'lte', 'gt', 'lt', 'contains', 'exists'];
  const ruleKeys = Object.keys(rule);
  
  // Must have at least one valid operator
  if (!ruleKeys.some(key => validOperators.includes(key))) {
    return false;
  }

  // Validate logical operators
  if (rule.and && (!Array.isArray(rule.and) || !rule.and.every(validateRule))) {
    return false;
  }

  if (rule.or && (!Array.isArray(rule.or) || !rule.or.every(validateRule))) {
    return false;
  }

  if (rule.not && !validateRule(rule.not)) {
    return false;
  }

  return true;
}

/**
 * Example rules for testing and documentation
 */
export const exampleRules = {
  // Show advanced math questions only for science stream students
  advancedMath: {
    and: [
      { equals: { "profile.current_stream": "science" } },
      { gte: { "profile.age": 16 } }
    ]
  },

  // Show commerce questions if interested in business or already in commerce
  commerceInterest: {
    or: [
      { equals: { "profile.current_stream": "commerce" } },
      { contains: { "profile.academic_interests": "business" } }
    ]
  },

  // Show arts questions for creative interests
  artsCreative: {
    and: [
      { contains: { "profile.academic_interests": "arts" } },
      { not: { equals: { "profile.current_stream": "science" } } }
    ]
  },

  // Show follow-up questions based on previous answers
  mathFollowUp: {
    and: [
      { exists: "responses.math_interest.answer" },
      { in: { "responses.math_interest.answer": ["strongly_agree", "agree"] } }
    ]
  }
};