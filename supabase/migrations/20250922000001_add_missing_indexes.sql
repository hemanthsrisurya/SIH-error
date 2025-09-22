-- Add missing indexes for performance optimization
-- Based on code analysis report recommendations

-- Add index for answers by question_id (for quiz result computation)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_answers_question_id 
  ON answers(question_id);

-- Add index for recommendations by session_id (for fetching user results)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_recommendations_session_id 
  ON recommendations(session_id);

-- Add composite index for session queries (user_id + status for better filtering)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_sessions_user_status 
  ON sessions(user_id, status);

-- Add index for question rules lookup
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_question_rules_question_id 
  ON question_rules(question_id);