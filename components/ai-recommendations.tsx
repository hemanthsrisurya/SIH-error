'use client'

import { useState, useEffect } from 'react'
import { useUser } from '@clerk/nextjs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Brain, BookOpen, GraduationCap, TrendingUp, FileText, RefreshCw } from 'lucide-react'
import { supabase } from '@/utils/supabaseClient'

interface RecommendationData {
  courses: Array<{
    id: number
    name: string
    stream: string
    relevance_score: number
    reason: string
    level?: string
    description?: string
  }>
  colleges: Array<{
    id: number
    name: string
    city: string
    state: string
    distance_km?: number
    relevance_score: number
    reason: string
    type?: string
  }>
  careers: Array<{
    id: number
    name: string
    sector: string
    relevance_score: number
    reason: string
    description?: string
  }>
  materials: Array<{
    id: number
    title: string
    subject: string
    url?: string
    relevance_score: number
    reason: string
    type?: string
  }>
  confidence_score: number
  generated_at: string
  user_profile?: {
    interests: string[]
    class_level: string | null
    location_available: boolean
  }
}

export default function AIRecommendations() {
  const { user, isLoaded } = useUser()
  const [recommendations, setRecommendations] = useState<RecommendationData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateRecommendations = async () => {
    if (!user) return

    setLoading(true)
    setError(null)

    try {
      // Call the updated Edge Function with simplified request structure
      const { data, error: functionError } = await supabase.functions.invoke('ai-recommendations', {
        body: {
          userId: user.id // Use the simplified parameter name from updated function
        }
      })

      if (functionError) {
        console.error('Function Error:', functionError)
        throw new Error(functionError.message || 'Failed to generate recommendations')
      }

      if (data?.error) {
        throw new Error(data.error)
      }

      console.log('AI Recommendations received:', data)
      setRecommendations(data)
    } catch (err) {
      console.error('AI Recommendations Error:', err)
      setError(err instanceof Error ? err.message : 'Failed to generate AI recommendations')
      
      // Enhanced fallback data that matches the new structure
      setRecommendations({
        courses: [
          {
            id: 1,
            name: 'Computer Science Engineering',
            stream: 'Engineering',
            level: 'Undergraduate',
            relevance_score: 0.9,
            reason: 'matches your programming interests and aptitude test results'
          },
          {
            id: 2,
            name: 'Data Science',
            stream: 'Technology',
            level: 'Undergraduate',
            relevance_score: 0.85,
            reason: 'aligns with analytics aptitude and suitable for your education level'
          },
          {
            id: 3,
            name: 'Information Technology',
            stream: 'Engineering',
            level: 'Undergraduate',
            relevance_score: 0.82,
            reason: 'matches your academic interests'
          }
        ],
        colleges: [
          {
            id: 1,
            name: 'IIT Bombay',
            city: 'Mumbai',
            state: 'Maharashtra',
            type: 'Government',
            distance_km: 15,
            relevance_score: 0.95,
            reason: 'very close to your location, government institution'
          },
          {
            id: 2,
            name: 'VJTI Mumbai',
            city: 'Mumbai',
            state: 'Maharashtra',
            type: 'Government',
            distance_km: 8,
            relevance_score: 0.88,
            reason: 'very close to your location, government institution'
          }
        ],
        careers: [
          {
            id: 1,
            name: 'Software Engineer',
            sector: 'Technology',
            relevance_score: 0.9,
            reason: 'aligns with your interests, matches your aptitude profile'
          },
          {
            id: 2,
            name: 'Data Analyst',
            sector: 'Technology',
            relevance_score: 0.85,
            reason: 'matches your aptitude profile'
          }
        ],
        materials: [
          {
            id: 1,
            title: 'Programming Fundamentals',
            subject: 'Computer Science',
            url: '/resources/programming-basics',
            type: 'Book',
            relevance_score: 0.85,
            reason: 'relevant to your interests'
          },
          {
            id: 2,
            title: 'Data Structures and Algorithms',
            subject: 'Computer Science',
            type: 'Video',
            relevance_score: 0.83,
            reason: 'relevant to your interests'
          }
        ],
        confidence_score: 0.82,
        generated_at: new Date().toISOString(),
        user_profile: {
          interests: ['Technology', 'Programming', 'Science'],
          class_level: '12th',
          location_available: true
        }
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (isLoaded && user) {
      generateRecommendations()
    }
  }, [isLoaded, user])

  if (!isLoaded) {
    return <div className="text-center p-8">Loading...</div>
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Brain className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-lg">Please sign in to get personalized AI recommendations</p>
        </CardContent>
      </Card>
    )
  }

  const getRelevanceColor = (score: number) => {
    if (score >= 0.8) return 'bg-green-500'
    if (score >= 0.6) return 'bg-yellow-500'
    return 'bg-gray-500'
  }

  const formatScore = (score: number) => Math.round(score * 100)

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="h-6 w-6 text-blue-600" />
              <CardTitle>AI-Powered Recommendations</CardTitle>
            </div>
            <Button 
              onClick={generateRecommendations} 
              disabled={loading}
              variant="outline"
              size="sm"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
          {recommendations && (
            <div className="text-sm text-muted-foreground">
              <div className="flex items-center space-x-4">
                <span>Confidence Score: {formatScore(recommendations.confidence_score)}%</span>
                {recommendations.user_profile && (
                  <>
                    <span>•</span>
                    <span>Based on: {recommendations.user_profile.interests.join(', ')}</span>
                    {recommendations.user_profile.location_available && (
                      <>
                        <span>•</span>
                        <span className="text-green-600">Location-based results</span>
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </CardHeader>
        {error && (
          <CardContent>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800 text-sm">
                ⚠️ {error} - Showing demo data below
              </p>
            </div>
          </CardContent>
        )}
      </Card>

      {loading && (
        <Card>
          <CardContent className="p-8 text-center">
            <Brain className="h-12 w-12 mx-auto animate-pulse text-blue-600 mb-4" />
            <p className="text-lg">Generating personalized recommendations...</p>
            <p className="text-sm text-muted-foreground mt-2">
              Analyzing your profile, interests, and quiz results using AI
            </p>
          </CardContent>
        </Card>
      )}

      {recommendations && !loading && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Course Recommendations */}
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <BookOpen className="h-5 w-5 text-green-600" />
                <CardTitle className="text-lg">Recommended Courses</CardTitle>
                <Badge variant="outline" className="text-xs">
                  {recommendations.courses.length} found
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendations.courses.slice(0, 5).map((course) => (
                <div key={course.id} className="border rounded-lg p-3 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-sm">{course.name}</h4>
                    <div className="flex items-center space-x-2">
                      {course.level && (
                        <Badge variant="secondary" className="text-xs">
                          {course.level}
                        </Badge>
                      )}
                      <Badge 
                        variant="secondary" 
                        className={`text-xs text-white ${getRelevanceColor(course.relevance_score)}`}
                      >
                        {formatScore(course.relevance_score)}%
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Stream: {course.stream}
                  </p>
                  <p className="text-xs text-blue-600">{course.reason}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* College Recommendations */}
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <GraduationCap className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-lg">Recommended Colleges</CardTitle>
                <Badge variant="outline" className="text-xs">
                  {recommendations.colleges.length} found
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendations.colleges.slice(0, 5).map((college) => (
                <div key={college.id} className="border rounded-lg p-3 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-sm">{college.name}</h4>
                    <div className="flex items-center space-x-2">
                      {college.type && (
                        <Badge variant="outline" className="text-xs">
                          {college.type}
                        </Badge>
                      )}
                      <Badge 
                        variant="secondary" 
                        className={`text-xs text-white ${getRelevanceColor(college.relevance_score)}`}
                      >
                        {formatScore(college.relevance_score)}%
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">
                    {college.city}, {college.state}
                    {college.distance_km && (
                      <span className="ml-2 text-green-600 font-medium">
                        {college.distance_km}km away
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-blue-600">{college.reason}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Career Recommendations */}
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-purple-600" />
                <CardTitle className="text-lg">Career Paths</CardTitle>
                <Badge variant="outline" className="text-xs">
                  {recommendations.careers.length} found
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendations.careers.slice(0, 5).map((career) => (
                <div key={career.id} className="border rounded-lg p-3 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-sm">{career.name}</h4>
                    <Badge 
                      variant="secondary" 
                      className={`text-xs text-white ${getRelevanceColor(career.relevance_score)}`}
                    >
                      {formatScore(career.relevance_score)}%
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Sector: {career.sector}
                  </p>
                  <p className="text-xs text-blue-600">{career.reason}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Study Materials */}
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-orange-600" />
                <CardTitle className="text-lg">Study Materials</CardTitle>
                <Badge variant="outline" className="text-xs">
                  {recommendations.materials.length} found
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendations.materials.slice(0, 5).map((material) => (
                <div key={material.id} className="border rounded-lg p-3 hover:shadow-sm transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-sm">{material.title}</h4>
                    <div className="flex items-center space-x-2">
                      {material.type && (
                        <Badge variant="outline" className="text-xs">
                          {material.type}
                        </Badge>
                      )}
                      <Badge 
                        variant="secondary" 
                        className={`text-xs text-white ${getRelevanceColor(material.relevance_score)}`}
                      >
                        {formatScore(material.relevance_score)}%
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">
                    Subject: {material.subject}
                  </p>
                  <p className="text-xs text-blue-600 mb-2">{material.reason}</p>
                  {material.url && (
                    <Button variant="link" size="sm" className="p-0 h-auto text-xs">
                      View Resource →
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {recommendations && (
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground text-center space-y-1">
              <p>
                Recommendations generated at {new Date(recommendations.generated_at).toLocaleString()}
              </p>
              <p className="text-blue-600">
                ✨ Powered by AI analysis of your profile, interests, location, and quiz performance
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}