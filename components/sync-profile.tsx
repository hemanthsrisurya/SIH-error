// ✅ Clerk integration with Supabase
// Clerk doc: https://clerk.com/docs/nextjs
// Supabase doc: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
'use client'

import { useUser } from '@clerk/nextjs'
import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'

interface Profile {
  id: string
  full_name: string | null
  age: number | null
  gender: string | null
  class_level: string | null
  academic_interests: string[] | null
  created_at: string
  updated_at: string
}

export function SyncProfile() {
  const { user, isLoaded } = useUser()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (!isLoaded || !user) return

    const syncProfile = async () => {
      setIsLoading(true)
      try {
        // Check if profile already exists
        const { data: existingProfile, error: fetchError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (fetchError && fetchError.code !== 'PGRST116') {
          // PGRST116 is "not found" error, which is expected for new users
          console.error('Error fetching profile:', fetchError)
          return
        }

        if (existingProfile) {
          setProfile(existingProfile)
        } else {
          // Create new profile
          const newProfile = {
            id: user.id,
            full_name: user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }

          const { data, error } = await supabase
            .from('profiles')
            .insert(newProfile)
            .select()
            .single()

          if (error) {
            console.error('Error creating profile:', error)
          } else {
            setProfile(data)
            console.log('Profile created successfully:', data)
          }
        }
      } catch (error) {
        console.error('Error syncing profile:', error)
      } finally {
        setIsLoading(false)
      }
    }

    syncProfile()
  }, [user, isLoaded, supabase])

  // This component doesn't render anything, it just handles the sync
  return null
}

// Component to display and update user profile
export function UserProfile() {
  const { user, isLoaded } = useUser()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    if (!isLoaded || !user) return

    const fetchProfile = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (data) {
        setProfile(data)
      }
      setIsLoading(false)
    }

    fetchProfile()
  }, [user, isLoaded, supabase])

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user) return

    setIsUpdating(true)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
        .select()
        .single()

      if (error) {
        console.error('Error updating profile:', error)
      } else {
        setProfile(data)
        console.log('Profile updated successfully')
      }
    } catch (error) {
      console.error('Error updating profile:', error)
    } finally {
      setIsUpdating(false)
    }
  }

  if (!isLoaded || isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Please sign in to view your profile.</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-card rounded-lg border p-6">
        <div className="flex items-center space-x-4 mb-6">
          <img
            src={user.imageUrl}
            alt={user.fullName || 'User'}
            className="w-16 h-16 rounded-full"
          />
          <div>
            <h2 className="text-2xl font-bold">{user.fullName}</h2>
            <p className="text-muted-foreground">{user.primaryEmailAddress?.emailAddress}</p>
          </div>
        </div>

        {profile && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Age</label>
              <input
                type="number"
                value={profile.age || ''}
                onChange={(e) => updateProfile({ age: parseInt(e.target.value) || null })}
                className="w-full p-2 border rounded-md"
                placeholder="Enter your age"
                disabled={isUpdating}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Gender</label>
              <select
                value={profile.gender || ''}
                onChange={(e) => updateProfile({ gender: e.target.value || null })}
                className="w-full p-2 border rounded-md"
                disabled={isUpdating}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Class Level</label>
              <select
                value={profile.class_level || ''}
                onChange={(e) => updateProfile({ class_level: e.target.value || null })}
                className="w-full p-2 border rounded-md"
                disabled={isUpdating}
              >
                <option value="">Select Class Level</option>
                <option value="10th">10th Standard</option>
                <option value="12th">12th Standard</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Postgraduate">Postgraduate</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Academic Interests</label>
              <input
                type="text"
                value={profile.academic_interests?.join(', ') || ''}
                onChange={(e) => updateProfile({ 
                  academic_interests: e.target.value.split(',').map(s => s.trim()).filter(Boolean) 
                })}
                className="w-full p-2 border rounded-md"
                placeholder="e.g., Science, Technology, Arts (comma-separated)"
                disabled={isUpdating}
              />
            </div>

            {isUpdating && (
              <div className="text-sm text-muted-foreground">
                Updating profile...
              </div>
            )}
          </div>
        )}

        <div className="mt-6 text-xs text-muted-foreground">
          Profile ID: {user.id}
          <br />
          Last updated: {profile?.updated_at ? new Date(profile.updated_at).toLocaleString() : 'Never'}
        </div>
      </div>
    </div>
  )
}