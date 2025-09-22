// ✅ Reference: Supabase Realtime with Next.js
// https://supabase.com/docs/guides/realtime/realtime-with-nextjs
'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

interface College {
  id: number
  name: string
  city: string
  state: string
  type: string
}

export function CollegesRealtime() {
  const [colleges, setColleges] = useState<College[]>([])
  const [recentChanges, setRecentChanges] = useState<string[]>([])
  const supabase = createClient()

  useEffect(() => {
    // Fetch initial colleges data
    const fetchColleges = async () => {
      const { data, error } = await supabase
        .from('colleges')
        .select('id, name, city, state, type')
        .limit(10)
      
      if (data) {
        setColleges(data)
      }
    }

    fetchColleges()

    // ✅ Subscribe to realtime changes using new channel API
    // Reference: https://supabase.com/docs/guides/realtime/realtime-with-nextjs
    const channel = supabase
      .channel('colleges-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'colleges' },
        (payload) => {
          console.log('New college added:', payload.new)
          const newCollege = payload.new as College
          setColleges(prev => [newCollege, ...prev])
          setRecentChanges(prev => [
            `New college added: ${newCollege.name}`,
            ...prev.slice(0, 4)
          ])
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'colleges' },
        (payload) => {
          console.log('College updated:', payload.new)
          const updatedCollege = payload.new as College
          setColleges(prev => 
            prev.map(college => 
              college.id === updatedCollege.id ? updatedCollege : college
            )
          )
          setRecentChanges(prev => [
            `College updated: ${updatedCollege.name}`,
            ...prev.slice(0, 4)
          ])
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'colleges' },
        (payload) => {
          console.log('College deleted:', payload.old)
          const deletedCollege = payload.old as College
          setColleges(prev => 
            prev.filter(college => college.id !== deletedCollege.id)
          )
          setRecentChanges(prev => [
            `College removed: ${deletedCollege.name}`,
            ...prev.slice(0, 4)
          ])
        }
      )
      .subscribe()

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4">Live Colleges Directory</h2>
        <p className="text-muted-foreground">
          This component demonstrates real-time updates when colleges data changes.
        </p>
      </div>

      {/* Recent Changes */}
      {recentChanges.length > 0 && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border">
          <h3 className="text-lg font-semibold mb-2 text-green-800 dark:text-green-200">
            Recent Changes
          </h3>
          <ul className="space-y-1">
            {recentChanges.map((change, index) => (
              <li key={index} className="text-sm text-green-700 dark:text-green-300">
                • {change}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Colleges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {colleges.map((college) => (
          <div
            key={college.id}
            className="p-4 border rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <h3 className="font-semibold text-lg mb-2">{college.name}</h3>
            <p className="text-sm text-muted-foreground mb-1">
              📍 {college.city}, {college.state}
            </p>
            <p className="text-sm text-muted-foreground">
              🏛️ {college.type}
            </p>
          </div>
        ))}
      </div>

      {colleges.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <p>No colleges found. Add some colleges to see real-time updates!</p>
        </div>
      )}
    </div>
  )
}