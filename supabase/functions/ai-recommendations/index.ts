// ✅ Official Reference: https://supabase.com/docs/guides/functions/quickstart
// Edge Function for AI-powered course, college, and career recommendations

import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

// CORS headers for browser requests
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
}

interface Profile {
  id: string
  full_name: string | null
  age: number | null
  gender: string | null
  class_level: string | null
  academic_interests: string[] | null
  location: any | null
  location_lat?: number
  location_lng?: number
}

interface QuizResponse {
  id: number
  user_id: string
  quiz_id: number
  answer: string
  score: number
  aptitude_stream?: string
  created_at: string
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client with service role key (safe on server only)
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    const { userId } = await req.json()

    if (!userId) {
      return new Response(JSON.stringify({ error: "Missing userId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    console.log(`Generating recommendations for user: ${userId}`)

    // 1. Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single()

    if (profileError || !profile) {
      console.error('Profile fetch error:', profileError)
      return new Response(JSON.stringify({ error: "User profile not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      })
    }

    console.log('Found profile:', profile.full_name)

    // 2. Fetch latest quiz sessions with recommendations
    const { data: latestSessions, error: sessionsError } = await supabase
      .from("sessions")
      .select(`
        *,
        recommendations (
          recommended_streams_json,
          rationale_text,
          created_at
        )
      `)
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("completed_at", { ascending: false })
      .limit(1)

    console.log(`Found ${latestSessions?.length || 0} completed sessions`)

    if (sessionsError) {
      console.error('Sessions fetch error:', sessionsError)
      // Continue with empty quiz data rather than failing completely
    }

    // Extract interests from profile and latest quiz results
    const userInterests = profile?.academic_interests || []
    const latestSession = latestSessions?.[0]
    const latestRecommendation = latestSession?.recommendations?.[0]
    
    // Get recommended streams from latest quiz
    const recommendedStreams = latestRecommendation?.recommended_streams_json || []
    const topStream = Array.isArray(recommendedStreams) && recommendedStreams.length > 0 
      ? recommendedStreams[0]?.stream 
      : null
    
    const combinedInterests = [...userInterests, topStream].filter(Boolean)

    console.log('Combined interests:', combinedInterests)
    console.log('Latest quiz recommendation:', latestRecommendation?.rationale_text)

    // 3. Match courses based on profile + quiz interests
    let coursesQuery = supabase
      .from("courses")
      .select("*")
      .limit(10)

    // Apply interest-based filtering if we have interests
    if (combinedInterests.length > 0) {
      const interestPattern = combinedInterests.join('|')
      coursesQuery = coursesQuery.or(
        `stream.ilike.%${interestPattern}%,name.ilike.%${interestPattern}%,description.ilike.%${interestPattern}%`
      )
    }

    const { data: courses, error: coursesError } = await coursesQuery

    if (coursesError) {
      console.error('Courses fetch error:', coursesError)
    }

    console.log(`Found ${courses?.length || 0} matching courses`)

    // 4. Match career paths based on courses and interests
    let careersQuery = supabase
      .from("career_paths")
      .select("*")
      .limit(10)

    if (combinedInterests.length > 0) {
      const interestPattern = combinedInterests.join('|')
      careersQuery = careersQuery.or(
        `sector.ilike.%${interestPattern}%,name.ilike.%${interestPattern}%,description.ilike.%${interestPattern}%`
      )
    }

    const { data: careers, error: careersError } = await careersQuery

    if (careersError) {
      console.error('Careers fetch error:', careersError)
    }

    console.log(`Found ${careers?.length || 0} matching careers`)

    // 5. Nearby colleges using PostGIS query (if lat/lng available)
    let colleges: any[] = []
    if (profile?.location_lat && profile?.location_lng) {
      console.log(`Searching for colleges near ${profile.location_lat}, ${profile.location_lng}`)
      
      const { data: nearbyColleges, error: collegesError } = await supabase.rpc("nearby_colleges", {
        lat: profile.location_lat,
        lng: profile.location_lng,
        radius_km: 50, // adjustable search radius
      })

      if (collegesError) {
        console.error('Nearby colleges error:', collegesError)
        // Fallback to general college search
        const { data: fallbackColleges } = await supabase
          .from("colleges")
          .select("id, name, city, state, type")
          .limit(10)
        colleges = fallbackColleges || []
      } else {
        colleges = nearbyColleges || []
      }
    } else {
      // Fallback: get colleges from user's state if available
      let fallbackQuery = supabase
        .from("colleges")
        .select("id, name, city, state, type")
        .limit(10)

      // Try to filter by preferred states if available
      const { data: fallbackColleges } = await fallbackQuery
      colleges = fallbackColleges || []
    }

    console.log(`Found ${colleges.length} colleges`)

    // 6. Recommend study materials (filter by chosen course/subject)
    let materialsQuery = supabase
      .from("study_materials")
      .select("*")
      .limit(10)

    if (combinedInterests.length > 0) {
      // Try to match materials with user interests
      const interestPattern = combinedInterests.join('|')
      materialsQuery = materialsQuery.or(
        `subject.ilike.%${interestPattern}%,title.ilike.%${interestPattern}%`
      )
    }

    const { data: materials, error: materialsError } = await materialsQuery

    if (materialsError) {
      console.error('Materials fetch error:', materialsError)
    }

    console.log(`Found ${materials?.length || 0} study materials`)

    // Add relevance scores to results
    const scoredCourses = (courses || []).map((course: any) => ({
      ...course,
      relevance_score: calculateCourseRelevance(course, profile, quizResponses),
      reason: generateCourseReason(course, profile, quizResponses)
    })).sort((a: any, b: any) => b.relevance_score - a.relevance_score)

    const scoredColleges = colleges.map((college: any) => ({
      ...college,
      relevance_score: calculateCollegeRelevance(college, profile),
      reason: generateCollegeReason(college, profile)
    })).sort((a: any, b: any) => b.relevance_score - a.relevance_score)

    const scoredCareers = (careers || []).map((career: any) => ({
      ...career,
      relevance_score: calculateCareerRelevance(career, profile, quizResponses),
      reason: generateCareerReason(career, profile, quizResponses)
    })).sort((a: any, b: any) => b.relevance_score - a.relevance_score)

    const scoredMaterials = (materials || []).map((material: any) => ({
      ...material,
      relevance_score: calculateMaterialRelevance(material, combinedInterests),
      reason: generateMaterialReason(material, combinedInterests)
    })).sort((a: any, b: any) => b.relevance_score - a.relevance_score)

    // Calculate confidence score
    const confidenceScore = calculateConfidenceScore(profile, quizResponses, scoredCourses, scoredColleges)

    // 7. Return JSON response
    const response = {
      courses: scoredCourses.slice(0, 8),
      colleges: scoredColleges.slice(0, 8),
      careers: scoredCareers.slice(0, 8),
      materials: scoredMaterials.slice(0, 8),
      confidence_score: confidenceScore,
      generated_at: new Date().toISOString(),
      user_profile: {
        interests: combinedInterests,
        class_level: profile.class_level,
        location_available: !!(profile.location_lat && profile.location_lng)
      }
    }

    console.log('Recommendations generated successfully')

    return new Response(
      JSON.stringify(response),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" }, 
        status: 200 
      }
    )

  } catch (err) {
    console.error("AI-Recommendations Error:", err)
    return new Response(JSON.stringify({ 
      error: "Internal server error",
      message: err.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    })
  }
})

// Helper functions for calculating relevance scores
function calculateCourseRelevance(course: any, profile: Profile, quizResponses: QuizResponse[]): number {
  let score = 0.5 // Base score

  // Match with academic interests
  if (profile?.academic_interests) {
    const hasInterestMatch = profile.academic_interests.some(interest =>
      course.name.toLowerCase().includes(interest.toLowerCase()) ||
      course.stream.toLowerCase().includes(interest.toLowerCase()) ||
      (course.description && course.description.toLowerCase().includes(interest.toLowerCase()))
    )
    if (hasInterestMatch) score += 0.3
  }

  // Match with quiz results
  if (quizResponses && quizResponses.length > 0) {
    const avgQuizScore = quizResponses.reduce((sum, r) => sum + (r.score || 0), 0) / quizResponses.length
    if (avgQuizScore > 0.7) score += 0.1
    
    // Check if course stream matches quiz stream
    const latestQuiz = quizResponses[0]
    if (latestQuiz?.aptitude_stream && course.stream.toLowerCase().includes(latestQuiz.aptitude_stream.toLowerCase())) {
      score += 0.2
    }
  }

  // Class level appropriateness
  if (profile?.class_level) {
    if (profile.class_level === '12th' && course.level === 'Undergraduate') score += 0.1
    if (profile.class_level === 'Undergraduate' && course.level === 'Postgraduate') score += 0.1
  }

  return Math.min(score, 1.0)
}

function calculateCollegeRelevance(college: any, profile: Profile): number {
  let score = 0.5

  // Location proximity (if distance is available)
  if (college.distance_km) {
    if (college.distance_km <= 25) score += 0.3
    else if (college.distance_km <= 50) score += 0.2
    else if (college.distance_km <= 100) score += 0.1
  }

  // College type preference
  if (college.type === 'Government') score += 0.1 // Slight preference for government colleges

  return Math.min(score, 1.0)
}

function calculateCareerRelevance(career: any, profile: Profile, quizResponses: QuizResponse[]): number {
  let score = 0.5

  // Match with interests
  if (profile?.academic_interests) {
    const hasMatch = profile.academic_interests.some(interest =>
      career.name.toLowerCase().includes(interest.toLowerCase()) ||
      career.sector.toLowerCase().includes(interest.toLowerCase())
    )
    if (hasMatch) score += 0.3
  }

  // Match with quiz aptitude
  if (quizResponses && quizResponses.length > 0) {
    const latestQuiz = quizResponses[0]
    if (latestQuiz?.aptitude_stream) {
      if (career.sector.toLowerCase().includes(latestQuiz.aptitude_stream.toLowerCase()) ||
          career.name.toLowerCase().includes(latestQuiz.aptitude_stream.toLowerCase())) {
        score += 0.2
      }
    }
  }

  return Math.min(score, 1.0)
}

function calculateMaterialRelevance(material: any, interests: string[]): number {
  let score = 0.5

  if (interests.length > 0) {
    const hasMatch = interests.some(interest =>
      material.title.toLowerCase().includes(interest.toLowerCase()) ||
      material.subject.toLowerCase().includes(interest.toLowerCase())
    )
    if (hasMatch) score += 0.4
  }

  return Math.min(score, 1.0)
}

// Helper functions for generating reasons
function generateCourseReason(course: any, profile: Profile, quizResponses: QuizResponse[]): string {
  const reasons = []

  if (profile?.academic_interests) {
    const hasInterestMatch = profile.academic_interests.some(interest =>
      course.name.toLowerCase().includes(interest.toLowerCase()) ||
      course.stream.toLowerCase().includes(interest.toLowerCase())
    )
    if (hasInterestMatch) reasons.push('matches your academic interests')
  }

  if (profile?.class_level === '12th' && course.level === 'Undergraduate') {
    reasons.push('suitable for your education level')
  }

  if (quizResponses && quizResponses.length > 0) {
    const latestQuiz = quizResponses[0]
    if (latestQuiz?.aptitude_stream && course.stream.toLowerCase().includes(latestQuiz.aptitude_stream.toLowerCase())) {
      reasons.push('aligns with your aptitude test results')
    }
  }

  return reasons.length > 0 ? reasons.join(', ') : 'recommended based on your profile'
}

function generateCollegeReason(college: any, profile: Profile): string {
  const reasons = []

  if (college.distance_km) {
    if (college.distance_km <= 25) reasons.push('very close to your location')
    else if (college.distance_km <= 50) reasons.push('nearby location')
    else reasons.push('within reasonable distance')
  }

  if (college.type === 'Government') reasons.push('government institution')
  if (college.type === 'Private') reasons.push('private institution')

  return reasons.length > 0 ? reasons.join(', ') : 'matches your preferences'
}

function generateCareerReason(career: any, profile: Profile, quizResponses: QuizResponse[]): string {
  const reasons = []

  if (profile?.academic_interests) {
    const hasMatch = profile.academic_interests.some(interest =>
      career.name.toLowerCase().includes(interest.toLowerCase()) ||
      career.sector.toLowerCase().includes(interest.toLowerCase())
    )
    if (hasMatch) reasons.push('aligns with your interests')
  }

  if (quizResponses && quizResponses.length > 0) {
    reasons.push('matches your aptitude profile')
  }

  return reasons.length > 0 ? reasons.join(', ') : 'good career prospect'
}

function generateMaterialReason(material: any, interests: string[]): string {
  if (interests.length > 0) {
    const hasMatch = interests.some(interest =>
      material.title.toLowerCase().includes(interest.toLowerCase()) ||
      material.subject.toLowerCase().includes(interest.toLowerCase())
    )
    if (hasMatch) return 'relevant to your interests'
  }
  return 'recommended study material'
}

function calculateConfidenceScore(profile: Profile, quizResponses: QuizResponse[], courses: any[], colleges: any[]): number {
  let confidence = 0.5

  // Profile completeness
  if (profile?.academic_interests && profile.academic_interests.length > 0) confidence += 0.15
  if (profile?.class_level) confidence += 0.1
  if (profile?.age) confidence += 0.05
  if (profile?.location_lat && profile?.location_lng) confidence += 0.1

  // Quiz data availability
  if (quizResponses && quizResponses.length > 0) confidence += 0.1
  if (quizResponses && quizResponses.length > 3) confidence += 0.1

  // Quality of matches
  if (courses.length > 0) {
    const avgCourseScore = courses.reduce((sum, c) => sum + c.relevance_score, 0) / courses.length
    confidence += avgCourseScore * 0.2
  }

  return Math.min(confidence, 1.0)
}