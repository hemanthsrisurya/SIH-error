// Docs: Deno testing + JSON rule evaluator tests
// https://deno.land/manual/testing

import { assertEquals, assertThrows } from "https://deno.land/std@0.208.0/assert/mod.ts";
import { evaluateRule, validateRule, type RuleContext, type Rule } from "./jsonRuleEvaluator.ts";

const sampleContext: RuleContext = {
  profile: {
    age: 17,
    gender: "female",
    class: "12",
    current_stream: "science",
    academic_interests: ["mathematics", "physics", "chemistry"],
    location: { lat: 12.9716, lng: 77.5946 }
  },
  responses: {
    "q1": {
      answer: "strongly_agree",
      score_contribution: { science: 10, commerce: 2 },
      timestamp: "2024-01-01T10:00:00Z"
    },
    "q2": {
      answer: 4,
      score_contribution: { science: 8, arts: 3 },
      timestamp: "2024-01-01T10:05:00Z"
    }
  },
  session: {
    questions_answered: 2,
    current_scores: { science: 18, commerce: 2, arts: 3, vocational: 0 }
  }
};

Deno.test("evaluateRule - equals operator", () => {
  const rule: Rule = {
    equals: { "profile.current_stream": "science" }
  };
  
  assertEquals(evaluateRule(rule, sampleContext), true);
  
  const falseRule: Rule = {
    equals: { "profile.current_stream": "commerce" }
  };
  
  assertEquals(evaluateRule(falseRule, sampleContext), false);
});

Deno.test("evaluateRule - and operator", () => {
  const rule: Rule = {
    and: [
      { equals: { "profile.current_stream": "science" } },
      { gte: { "profile.age": 16 } }
    ]
  };
  
  assertEquals(evaluateRule(rule, sampleContext), true);
  
  const falseRule: Rule = {
    and: [
      { equals: { "profile.current_stream": "science" } },
      { gte: { "profile.age": 20 } }
    ]
  };
  
  assertEquals(evaluateRule(falseRule, sampleContext), false);
});

Deno.test("evaluateRule - or operator", () => {
  const rule: Rule = {
    or: [
      { equals: { "profile.current_stream": "commerce" } },
      { gte: { "profile.age": 16 } }
    ]
  };
  
  assertEquals(evaluateRule(rule, sampleContext), true);
});

Deno.test("evaluateRule - contains operator", () => {
  const rule: Rule = {
    contains: { "profile.academic_interests": "mathematics" }
  };
  
  assertEquals(evaluateRule(rule, sampleContext), true);
  
  const falseRule: Rule = {
    contains: { "profile.academic_interests": "history" }
  };
  
  assertEquals(evaluateRule(falseRule, sampleContext), false);
});

Deno.test("evaluateRule - in operator", () => {
  const rule: Rule = {
    in: { "profile.gender": ["male", "female"] }
  };
  
  assertEquals(evaluateRule(rule, sampleContext), true);
  
  const falseRule: Rule = {
    in: { "profile.gender": ["other"] }
  };
  
  assertEquals(evaluateRule(falseRule, sampleContext), false);
});

Deno.test("evaluateRule - numeric comparisons", () => {
  const gteRule: Rule = { gte: { "profile.age": 17 } };
  assertEquals(evaluateRule(gteRule, sampleContext), true);
  
  const lteRule: Rule = { lte: { "profile.age": 20 } };
  assertEquals(evaluateRule(lteRule, sampleContext), true);
  
  const gtRule: Rule = { gt: { "profile.age": 18 } };
  assertEquals(evaluateRule(gtRule, sampleContext), false);
  
  const ltRule: Rule = { lt: { "profile.age": 16 } };
  assertEquals(evaluateRule(ltRule, sampleContext), false);
});

Deno.test("evaluateRule - exists operator", () => {
  const rule: Rule = { exists: "profile.age" };
  assertEquals(evaluateRule(rule, sampleContext), true);
  
  const falseRule: Rule = { exists: "profile.nonexistent" };
  assertEquals(evaluateRule(falseRule, sampleContext), false);
});

Deno.test("evaluateRule - not operator", () => {
  const rule: Rule = {
    not: { equals: { "profile.current_stream": "commerce" } }
  };
  
  assertEquals(evaluateRule(rule, sampleContext), true);
});

Deno.test("evaluateRule - responses access", () => {
  const rule: Rule = {
    equals: { "responses.q1.answer": "strongly_agree" }
  };
  
  assertEquals(evaluateRule(rule, sampleContext), true);
  
  const inRule: Rule = {
    in: { "responses.q1.answer": ["agree", "strongly_agree"] }
  };
  
  assertEquals(evaluateRule(inRule, sampleContext), true);
});

Deno.test("evaluateRule - session data access", () => {
  const rule: Rule = {
    gte: { "session.questions_answered": 2 }
  };
  
  assertEquals(evaluateRule(rule, sampleContext), true);
  
  const scoreRule: Rule = {
    gt: { "session.current_scores.science": 15 }
  };
  
  assertEquals(evaluateRule(scoreRule, sampleContext), true);
});

Deno.test("validateRule - valid rules", () => {
  const validRules: Rule[] = [
    { equals: { "profile.age": 17 } },
    { and: [{ equals: { "profile.gender": "female" } }] },
    { or: [{ gte: { "profile.age": 16 } }] },
    { not: { equals: { "profile.current_stream": "commerce" } } },
    { contains: { "profile.academic_interests": "math" } },
    { in: { "profile.class": ["10", "12"] } },
    { exists: "profile.location" }
  ];
  
  validRules.forEach(rule => {
    assertEquals(validateRule(rule), true, `Rule should be valid: ${JSON.stringify(rule)}`);
  });
});

Deno.test("validateRule - invalid rules", () => {
  const invalidRules = [
    null,
    undefined,
    {},
    { invalid_operator: { "profile.age": 17 } },
    { and: "not_an_array" },
    { or: [{ invalid_sub_rule: true }] }
  ];
  
  invalidRules.forEach(rule => {
    assertEquals(validateRule(rule), false, `Rule should be invalid: ${JSON.stringify(rule)}`);
  });
});

Deno.test("evaluateRule - complex nested rules", () => {
  const complexRule: Rule = {
    and: [
      {
        or: [
          { equals: { "profile.current_stream": "science" } },
          { contains: { "profile.academic_interests": "mathematics" } }
        ]
      },
      {
        not: { lt: { "profile.age": 16 } }
      },
      {
        gte: { "session.questions_answered": 1 }
      }
    ]
  };
  
  assertEquals(evaluateRule(complexRule, sampleContext), true);
});

Deno.test("evaluateRule - edge cases", () => {
  // Empty rule
  assertEquals(evaluateRule({} as Rule, sampleContext), false);
  
  // Missing path
  const missingPathRule: Rule = { equals: { "nonexistent.path": "value" } };
  assertEquals(evaluateRule(missingPathRule, sampleContext), false);
  
  // Empty context
  const emptyContext: RuleContext = {
    profile: {},
    responses: {},
    session: { questions_answered: 0 }
  };
  
  const simpleRule: Rule = { exists: "profile.age" };
  assertEquals(evaluateRule(simpleRule, emptyContext), false);
});

console.log("All JSON Rule Evaluator tests completed!");