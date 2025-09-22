// ✅ Reference: Supabase Realtime with Next.js
// https://supabase.com/docs/guides/realtime/realtime-with-nextjs
'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

interface Course {
  id: number
  name: string
  stream: string
  description: string | null
  duration: string | null
  level: string | null
}

export function CoursesRealtime() {
  const [courses, setCourses] = useState<Course[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // Fetch initial courses data
    const fetchCourses = async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20)
      
      if (data) {
        setCourses(data)
      }
      setIsLoading(false)
    }

    fetchCourses()

    // ✅ Subscribe to realtime changes using new channel API
    // Reference: https://supabase.com/docs/guides/realtime/realtime-with-nextjs
    const channel = supabase
      .channel('courses-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'courses' },
        (payload) => {
          console.log('Course change detected:', payload)
          
          if (payload.eventType === 'INSERT') {
            const newCourse = payload.new as Course
            setCourses(prev => [newCourse, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            const updatedCourse = payload.new as Course
            setCourses(prev => 
              prev.map(course => 
                course.id === updatedCourse.id ? updatedCourse : course
              )
            )
          } else if (payload.eventType === 'DELETE') {
            const deletedCourse = payload.old as Course
            setCourses(prev => 
              prev.filter(course => course.id !== deletedCourse.id)
            )
          }
        }
      )
      .subscribe()

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Available Courses</h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-muted-foreground">Live updates</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map((course) => (
          <div
            key={course.id}
            className="p-4 border rounded-lg hover:shadow-md transition-shadow bg-card"
          >
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-medium text-lg">{course.name}</h4>
              <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                {course.stream}
              </span>
            </div>
            
            {course.description && (
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                {course.description}
              </p>
            )}
            
            <div className="flex justify-between text-xs text-muted-foreground">
              {course.duration && (
                <span>📅 {course.duration}</span>
              )}
              {course.level && (
                <span>📊 {course.level}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {courses.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <p>No courses available yet.</p>
        </div>
      )}
    </div>
  )
}