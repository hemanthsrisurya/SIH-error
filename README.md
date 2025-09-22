# VidyaMarg - Education & Career Platform

A Next.js application with Clerk authentication and Supabase backend for personalized education and career guidance.

## 🚀 Features

- **Authentication**: Clerk integration for secure user management
- **Real-time Updates**: Supabase Realtime for live data updates
- **Location-based Search**: PostGIS integration for nearby college searches
- **AI Recommendations**: Edge Functions for personalized course/career suggestions
- **Responsive Design**: Modern UI with Tailwind CSS and shadcn/ui components

## 📋 Prerequisites

- Node.js 18+ 
- Supabase account
- Clerk account

## 🛠️ Setup Instructions

### 1. Clone and Install Dependencies

```bash
git clone <your-repo-url>
cd SIH
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Update `.env.local` with:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Clerk Configuration  
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
```

### 3. Database Setup

1. Create a new Supabase project
2. Run the SQL schema from `schema.sql` in your Supabase SQL Editor
3. Enable PostGIS extension:
   - Go to Database > Extensions
   - Search for "postgis" and enable it
   - Create a new schema called "gis"

### 4. Edge Functions (Optional)

Deploy the AI recommendations function:

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-ref

# Deploy the function
supabase functions deploy ai-recommendations
```

### 5. Run the Application

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 🗂️ Project Structure

```
├── app/                          # Next.js 13+ app directory
│   ├── colleges/                 # Colleges listing page
│   ├── profile/                  # User profile page
│   └── layout.tsx               # Root layout with Clerk Provider
├── components/                   # React components
│   ├── ai-recommendations.tsx   # AI-powered recommendations
│   ├── colleges-realtime.tsx    # Real-time college updates
│   ├── courses-realtime.tsx     # Real-time course updates
│   ├── data-queries-demo.tsx    # Database query demonstrations
│   ├── location-based-search.tsx # PostGIS location search
│   ├── sync-profile.tsx         # Clerk-Supabase profile sync
│   └── ui/                      # shadcn/ui components
├── utils/                       # Utility functions
│   ├── supabase/               # Supabase client configurations
│   │   ├── client.ts           # Browser client
│   │   └── server.ts           # Server client
│   └── supabaseClient.ts       # Simple client
├── supabase/                   # Supabase configuration
│   └── functions/              # Edge Functions
│       └── ai-recommendations/ # AI recommendation function
└── schema.sql                 # Database schema
```

## 🔧 Key Components

### Authentication Flow
- **Clerk**: Handles user authentication and session management
- **Profile Sync**: Automatically syncs Clerk user data to Supabase profiles table
- **RLS**: Row Level Security ensures users can only access their own data

### Real-time Features
- **Colleges**: Live updates when college data changes
- **Courses**: Real-time course information updates
- **Channel Management**: Proper subscription cleanup to prevent memory leaks

### Location Services
- **PostGIS**: Efficient geographic queries for nearby colleges
- **Distance Calculation**: Accurate distance measurements using geography data types
- **Spatial Indexing**: Optimized location-based searches

### AI Recommendations
- **Edge Functions**: Server-side AI logic for personalized recommendations
- **Multi-factor Analysis**: Considers user profile, quiz responses, and preferences
- **Confidence Scoring**: Provides transparency in recommendation quality

## 📊 Database Schema

Key tables:
- `profiles`: User profiles linked to Clerk user IDs
- `colleges`: College information with geographic locations
- `courses`: Available courses and programs
- `college_programs`: Junction table linking colleges and courses
- `quiz_responses`: User quiz answers for recommendation engine
- `user_recommendations`: Generated AI recommendations

## 🎯 API Endpoints

### Supabase Functions
- `/functions/v1/ai-recommendations`: Generate personalized recommendations

### Database Functions
- `nearby_colleges(lat, lng, radius_km)`: Find colleges within radius
- Standard CRUD operations via Supabase auto-generated API

## 🔐 Security

- **Row Level Security (RLS)**: Enabled on all user data tables
- **Authentication**: Required for all protected routes
- **API Keys**: Environment variables for secure credential management
- **CORS**: Properly configured for Edge Functions

## 🚀 Deployment

### Vercel (Recommended)
```bash
npm run build
# Deploy to Vercel
```

### Environment Variables for Production
Ensure all environment variables are set in your deployment platform.

## 🧪 Development

### Adding New Features
1. Create new components in `/components`
2. Add database schema changes to `schema.sql`
3. Update TypeScript types as needed
4. Test with real data or create seed scripts

### Testing PostGIS Features
Use the sample locations provided in the location search component to test geographic queries.

## 📝 Notes

- The AI recommendation system uses a simplified algorithm for demonstration
- In production, you'd integrate with actual AI/ML services
- The Edge Function includes fallback mock data for development
- PostGIS functions require proper spatial data setup

## 🆘 Troubleshooting

### Common Issues
1. **PostGIS not found**: Ensure the extension is enabled in Supabase
2. **Clerk authentication**: Check environment variables and provider setup
3. **Edge Function errors**: Verify deployment and environment variables
4. **Real-time not working**: Check Supabase Realtime is enabled for tables

### Support
- Supabase Documentation: https://supabase.com/docs
- Clerk Documentation: https://clerk.com/docs
- Next.js Documentation: https://nextjs.org/docs

## 📄 License

This project is licensed under the MIT License.