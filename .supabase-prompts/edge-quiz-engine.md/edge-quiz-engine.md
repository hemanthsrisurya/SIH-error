# Specify the following for Cursor rules
description: Coding rules and contracts for the VidyaMarg dynamic quiz engine (Supabase Edge Functions)
alwaysApply: false
---

# Repo prompt: Supabase Edge Quiz Engine (for GitHub Copilot / Cursor)
You are GitHub Copilot / Cursor. Generate production-quality TypeScript (Deno runtime) code for Supabase Edge Functions and Next.js client hooks that implement a **dynamic quiz engine**. Follow these guardrails exactly. Include a one-line comment at top of each generated file with the primary doc used.

## Always-follow global rules (supabase Edge Functions)
1. Use Deno runtime APIs and Web APIs where possible. Use `Deno.serve` for functions (do **not** import `serve` from deno.land std). :contentReference[oaicite:1]{index=1}  
2. Use `npm:` or `jsr:` specifiers when importing external packages (for example `npm:@supabase/supabase-js@2`). Do **not** use bare specifiers. Always pin versions. :contentReference[oaicite:2]{index=2}  
3. Place shared helpers in `supabase/functions/_shared/*` and import via relative paths. No circular/cross-function imports. :contentReference[oaicite:3]{index=3}  
4. Edge Functions must be stateless. Read secrets from environment only (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY are pre-populated). Use `supabase secrets set` for other secrets. :contentReference[oaicite:4]{index=4}  
5. File writes only to `/tmp`. Use `EdgeRuntime.waitUntil(promise)` for background jobs. :contentReference[oaicite:5]{index=5}

## Quiz-engine specific rules & contracts
- **DB-first, data-driven**: All questions, rules, and weights live in Postgres. Code must not hardcode questions.
- **Use declarative migrations** (SQL in `/supabase/migrations`) for schema changes.
- **RLS policies**: provide SQL skeleton for owner-only access to `responses`/`results`. Always include RLS SQL snippets.

### Required DB tables (short SQL skeleton — Copilot should produce full SQL when asked)
```sql
-- .supabase-prompts/quiz-schema.sql (example)
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  class_year text,
  location_lat numeric,
  location_lng numeric,
  interests jsonb,
  finances text,
  parent_involvement boolean,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE,
  title text,
  type text, -- 'screening','detailed','parent'
  is_active boolean DEFAULT true
);

CREATE TABLE questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id uuid REFERENCES quizzes(id) ON DELETE CASCADE,
  section text,
  kind text, -- 'mcq','likert','scale','text'
  payload jsonb, -- { "text": "...", "options": [...], "meta": {...} }
  weight jsonb,  -- { "science": 2, "commerce": 1, "arts": 0 }
  created_at timestamptz DEFAULT now()
);

CREATE TABLE question_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid REFERENCES questions(id) ON DELETE CASCADE,
  condition jsonb, -- JSON rule applied against profile+responses
  next_question_id uuid, -- branch
  precedence int DEFAULT 0
);

CREATE TABLE quiz_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  question_id uuid REFERENCES questions(id),
  answer jsonb,
  score_value numeric,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  stream_scores jsonb,
  recommendation jsonb,
  confidence numeric,
  created_at timestamptz DEFAULT now()
);
RLS policy skeleton (owner-only read/write)
sql
Copy code
-- enable RLS and a sample policy
ALTER TABLE quiz_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "responses_owner" ON quiz_responses
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
(When generating SQL, include CREATE EXTENSION IF NOT EXISTS pgcrypto; if you use gen_random_uuid()).

Geospatial / Nearby colleges
Use PostGIS for efficient radius queries. Include SQL to enable PostGIS and create a geography(POINT) column for colleges. Use ST_DWithin in RPC nearby_colleges(lat numeric, lng numeric, radius_km integer). 
Supabase

Edge Function routes & API contract
Create one Edge Function quiz-engine with routes:

POST /quiz-engine/next-question
Request: { userId: uuid, lastResponseId?: uuid }
Response: { question: Question | null, progress: { asked: number, total_est: number } }

POST /quiz-engine/submit-answer
Request: { userId: uuid, questionId: uuid, answer: any }
Behavior: persist quiz_responses, evaluate weights, return { nextQuestionId?, partialScores }

POST /quiz-engine/compute-result
Request: { userId: uuid }
Behavior: aggregate responses, apply scoring rules from questions.weight and question_rules, compute results row and return recommendations.

GET /quiz-engine/result?userId=<uuid>
Return last computed result for the user.

Edge function constraints:

Use npm:@supabase/supabase-js@2 to create server client with SUPABASE_SERVICE_ROLE_KEY. Keep service key server-only. 
Supabase
+1

Do not embed secrets; read via Deno.env.get(...).

The function must be stateless: any model weights/config must come from the DB (table recommendation_rules) or an external model provider.

Rule format & evaluation
Store branching conditions as small JSON logic objects (structure example below). Prefer simple operators (equals, in, gte, lte, contains) to avoid pulling big external rule engines.

Example rule (in question_rules.condition):

json
Copy code
{ "and": [ { "profile.class_year": "12" }, { "responses.last.answer": { "contains": "math" } } ] }
Provide a small helper to evaluate these conditions (pure JS) in _shared/jsonRuleEvaluator.ts. Keep it deterministic, testable, and minimal.

Scoring algorithm (deterministic first)
For each question answered, take question.weight (json of stream→weight) and multiply by normalized answer value (for likert/scale). Sum into stream_scores.

Apply constraints modifiers (e.g., location, finances) from profiles to down-rank options requiring relocation or high tuition.

Compute confidence as normalized difference between best and runner-up streams.

If confidence < threshold then tag requires_counseling:true in results.

Caching & idempotency
Cache computed recommendations in results table. Invalidate on profile change or new relevant response.

All /submit-answer writes MUST be idempotent (generate a composite key or dedupe using questionId + userId + attemptId).

Telemetry & logging
Add structured logs. Use console.info/console.error. Keep PII out of logs (mask or omit user profile fields).

Realtime hints
When a final result is written, broadcast to a private Realtime channel private:users:<userId>:quiz so frontends can subscribe. Use Broadcast for scale (see Realtime docs & Next.js examples). 
Supabase
+1

Testing & CI
Include SQL unit tests that verify RLS blocks cross-user access (simple psql script).

Add a GitHub Action that: runs migrations, runs a small Node/Deno test suite for rule evaluator and Edge Function handlers (happy + unhappy paths). Include a step that checks for npm: imports (fail if bare specifiers found).

Minimal Edge Function skeleton (example comment to keep Copilot on track)
At top of any generated function file include this exact comment:

ts
Copy code
// Docs: Supabase Edge Functions quickstart + AI prompts (include URL)
// https://supabase.com/docs/guides/getting-started/ai-prompts/edge-functions
Follow this skeleton when generating code:

ts
Copy code
// example skeleton - Copilot should expand with actual logic / typed interfaces
import { createClient } from "npm:@supabase/supabase-js@2.32.0"; // pinned version
import { evaluateRule } from "../_shared/jsonRuleEvaluator.ts";

Deno.serve(async (req: Request) => {
  // parse path and route to handlers: next-question, submit-answer, compute-result
  // create supabase client with SERVICE_ROLE_KEY via Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  // each handler must validate input, enforce auth (if called from client),
  // and return JSON with proper HTTP codes.
});
How to use this prompt
Save as .supabase-prompts/edge-quiz-engine.md.

