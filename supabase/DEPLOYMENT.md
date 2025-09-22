# VidyaMarg Quiz Engine Deployment Guide

## Overview

The VidyaMarg dynamic quiz engine is built using Supabase Edge Functions with Next.js frontend integration. This guide covers the complete setup and deployment process.

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Next.js App   │    │  Supabase Edge  │    │   PostgreSQL    │
│                 │───▶│   Functions     │───▶│   + PostGIS     │
│ - React Hooks   │    │                 │    │                 │
│ - Quiz UI       │    │ - quiz-engine   │    │ - User Data     │
│ - Clerk Auth    │    │ - JSON Logic    │    │ - Questions     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │
         ▼                       ▼
┌─────────────────┐    ┌─────────────────┐
│   Clerk Auth    │    │   Realtime      │
│                 │    │   Updates       │
│ - User Sessions │    │                 │
│ - JWT Tokens    │    │ - Quiz Results  │
└─────────────────┘    └─────────────────┘
```

## Prerequisites

### Required Services
1. **Supabase Project** - Database and Edge Functions hosting
2. **Clerk Account** - Authentication provider
3. **GitHub Account** - Version control and CI/CD

### Required Tools
- Node.js 18+
- Supabase CLI
- Git

## Setup Instructions

### 1. Database Setup

#### Run Migrations
```bash
# Initialize Supabase locally (for development)
supabase start

# Apply migrations
supabase db reset

# Or for production
supabase db push
```

#### Key Tables Created
- `users` - User profiles synced from Clerk
- `profiles_meta` - Extended user metadata
- `questions` - Quiz questions with localization
- `sessions` - Quiz sessions and progress
- `answers` - User responses with scoring
- `recommendations` - Final stream recommendations
- `colleges` - College database with PostGIS location data

### 2. Environment Variables

#### Supabase Dashboard
Set these secrets using `supabase secrets set`:

```bash
# Required for Edge Functions
supabase secrets set SUPABASE_URL="your_supabase_url"
supabase secrets set SUPABASE_SERVICE_ROLE_KEY="your_service_role_key"

# Optional: External AI service
supabase secrets set OPENAI_API_KEY="your_openai_key"
```

#### Next.js Application (.env.local)
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

# Optional: Analytics
NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=G-...
```

### 3. Clerk Configuration

#### Supabase Integration
1. In Clerk Dashboard, go to **JWT Templates**
2. Create new template named "supabase"
3. Set these claims:
```json
{
  "aud": "authenticated",
  "exp": {{exp}},
  "iat": {{iat}},
  "iss": "{{iss}}",
  "sub": "{{user.id}}",
  "email": "{{user.primary_email_address.email_address}}",
  "phone": "{{user.primary_phone_number.phone_number}}",
  "app_metadata": {
    "provider": "clerk",
    "providers": ["clerk"]
  },
  "user_metadata": {
    "email": "{{user.primary_email_address.email_address}}",
    "email_verified": {{user.primary_email_address.verification.status == "verified"}},
    "phone_verified": {{user.primary_phone_number.verification.status == "verified"}},
    "sub": "{{user.id}}"
  }
}
```

#### Webhook Setup (Optional)
For user synchronization, set up webhooks:
```
Endpoint: https://your-app.vercel.app/api/webhooks/clerk
Events: user.created, user.updated, user.deleted
```

### 4. Edge Functions Deployment

#### Deploy Quiz Engine
```bash
# Deploy all functions
supabase functions deploy

# Deploy specific function
supabase functions deploy quiz-engine --project-ref your_project_id
```

#### Verify Deployment
```bash
# Test the endpoint
curl -X POST "https://your_project.supabase.co/functions/v1/quiz-engine/next-question" \
  -H "Authorization: Bearer your_jwt_token" \
  -H "Content-Type: application/json" \
  -d '{"userId": "user_123"}'
```

### 5. Next.js Application Deployment

#### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

#### Manual Deployment
```bash
# Build the application
npm run build

# Start production server
npm start
```

## Testing

### Run SQL Tests
```bash
# Test RLS policies
supabase db test tests/sql/test_rls_policies.sql

# Test PostGIS functions
supabase db test tests/sql/test_postgis_functions.sql
```

### Run Edge Function Tests
```bash
# Navigate to functions directory
cd supabase/functions/_shared

# Run Deno tests
deno test --allow-read jsonRuleEvaluator.test.ts
```

### Integration Testing
```bash
# Run full integration test suite
npm run test:integration
```

## Configuration

### Quiz Engine Settings

#### Question Rules
Questions use JSON logic for adaptive branching:
```json
{
  "and": [
    { "equals": { "profile.current_stream": "science" } },
    { "gte": { "profile.age": 16 } }
  ]
}
```

#### Scoring Weights
Each question can have stream-specific weights:
```json
{
  "weights": {
    "science": 10,
    "commerce": 3,
    "arts": 1,
    "vocational": 0
  }
}
```

### Real-time Updates
Quiz completion triggers real-time notifications:
```typescript
// Client subscribes to user-specific channel
const channel = supabase.channel(`private:users:${userId}:quiz`);
```

## Monitoring and Analytics

### Supabase Dashboard
- Monitor Edge Function logs
- Track database performance
- Review real-time connections

### Custom Metrics
Key metrics to track:
- Quiz completion rate
- Average session duration
- Stream recommendation accuracy
- User engagement patterns

## Security Considerations

### Row Level Security (RLS)
All user data tables have RLS enabled:
- Users can only access their own data
- Cross-user data access is blocked
- Service role can access all data for analytics

### Data Privacy
- No PII in logs
- Quiz responses anonymized for analytics
- GDPR-compliant data retention

## Troubleshooting

### Common Issues

#### Edge Function Timeout
- Optimize database queries
- Add proper indexing
- Consider caching for heavy computations

#### RLS Policy Conflicts
```sql
-- Debug RLS issues
SELECT * FROM pg_policies WHERE tablename = 'users';
```

#### PostGIS Performance
```sql
-- Check spatial indexes
SELECT * FROM pg_indexes WHERE tablename = 'colleges';
```

### Performance Optimization

#### Database
- Add indexes on frequently queried columns
- Use PostGIS spatial indexes for location queries
- Optimize JSON queries with GIN indexes

#### Edge Functions
- Minimize database round trips
- Cache static data in function memory
- Use connection pooling

## Backup and Recovery

### Database Backups
Supabase automatically handles:
- Daily automated backups
- Point-in-time recovery
- Cross-region replication (Pro plan)

### Manual Backup
```bash
# Export schema and data
supabase db dump --data-only > backup.sql

# Restore from backup
psql -h db.xxx.supabase.co -U postgres -d postgres < backup.sql
```

## Scaling Considerations

### Database Scaling
- Monitor connection pool usage
- Consider read replicas for analytics
- Optimize expensive queries

### Edge Function Scaling
- Functions auto-scale with traffic
- Monitor execution time and memory usage
- Consider function warming for cold starts

### Client-side Caching
- Cache static question data
- Implement progressive loading
- Use service workers for offline support

## Support and Maintenance

### Regular Tasks
- Review and update question pool
- Monitor user feedback and accuracy
- Update stream recommendation algorithms
- Security updates and patches

### Monitoring Alerts
Set up alerts for:
- High error rates in Edge Functions
- Database connection exhaustion  
- Unusual user activity patterns
- Failed quiz completions

---

For technical support, contact the development team or refer to:
- [Supabase Documentation](https://supabase.com/docs)
- [Clerk Documentation](https://clerk.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)