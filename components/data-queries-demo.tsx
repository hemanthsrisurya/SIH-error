// ✅ Comprehensive data queries for courses and colleges
// Reference: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Course {
  id: number
  name: string
  stream: string
  description: string | null
  duration: string | null
  level: string | null
}

interface College {
  id: number
  name: string
  city: string | null
  state: string | null
  type: string | null
  established_year: number | null
}

interface CollegeProgram {
  id: number
  colleges: {
    name: string
    city: string
    state: string
  }
  courses: {
    name: string
    stream: string
  }
  eligibility: string | null
  cutoff: number | null
  fees_annual: number | null
  seats_available: number | null
}

interface SearchFilters {
  stream: string
  state: string
  collegeType: string
  maxFees: string
}

export function DataQueriesDemo() {
  const [courses, setCourses] = useState<Course[]>([])
  const [colleges, setColleges] = useState<College[]>([])
  const [programs, setPrograms] = useState<CollegeProgram[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState<SearchFilters>({
    stream: '',
    state: '',
    collegeType: '',
    maxFees: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'courses' | 'colleges' | 'programs'>('courses')
  
  const supabase = createClient()

  // Fetch all courses with optional search
  const fetchCourses = async (search?: string) => {
    setIsLoading(true)
    try {
      let query = supabase
        .from('courses')
        .select('*')
        .order('name')

      if (search) {
        query = query.or(`name.ilike.%${search}%,stream.ilike.%${search}%,description.ilike.%${search}%`)
      }

      const { data, error } = await query.limit(50)

      if (error) {
        console.error('Error fetching courses:', error)
      } else {
        setCourses(data || [])
      }
    } catch (error) {
      console.error('Error fetching courses:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch colleges with filters
  const fetchColleges = async () => {
    setIsLoading(true)
    try {
      let query = supabase
        .from('colleges')
        .select('id, name, city, state, type, established_year')
        .order('name')

      if (filters.state) {
        query = query.eq('state', filters.state)
      }

      if (filters.collegeType) {
        query = query.eq('type', filters.collegeType)
      }

      if (searchTerm) {
        query = query.or(`name.ilike.%${searchTerm}%,city.ilike.%${searchTerm}%`)
      }

      const { data, error } = await query.limit(50)

      if (error) {
        console.error('Error fetching colleges:', error)
      } else {
        setColleges(data || [])
      }
    } catch (error) {
      console.error('Error fetching colleges:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch college programs - simplified query
  const fetchPrograms = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('college_programs')
        .select(`
          id,
          eligibility,
          cutoff,
          fees_annual,
          seats_available,
          college_id,
          course_id
        `)
        .order('cutoff', { ascending: false })
        .limit(50)

      if (error) {
        console.error('Error fetching programs:', error)
      } else {
        // For now, we'll just show the IDs - in a real app you'd do separate queries
        // or use views to get the related data
        const simplifiedPrograms = (data || []).map(item => ({
          id: item.id,
          eligibility: item.eligibility,
          cutoff: item.cutoff,
          fees_annual: item.fees_annual,
          seats_available: item.seats_available,
          colleges: { 
            name: `College ${item.college_id}`,
            city: 'City',
            state: 'State'
          },
          courses: {
            name: `Course ${item.course_id}`,
            stream: 'Stream'
          }
        }))
        setPrograms(simplifiedPrograms)
      }
    } catch (error) {
      console.error('Error fetching programs:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Initial load
  useEffect(() => {
    if (activeTab === 'courses') {
      fetchCourses()
    } else if (activeTab === 'colleges') {
      fetchColleges()
    } else if (activeTab === 'programs') {
      fetchPrograms()
    }
  }, [activeTab])

  // Search handler
  const handleSearch = () => {
    if (activeTab === 'courses') {
      fetchCourses(searchTerm)
    } else if (activeTab === 'colleges') {
      fetchColleges()
    } else if (activeTab === 'programs') {
      fetchPrograms()
    }
  }

  // Reset filters
  const resetFilters = () => {
    setSearchTerm('')
    setFilters({
      stream: '',
      state: '',
      collegeType: '',
      maxFees: ''
    })
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>📊 Database Queries Demo</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Tab Navigation */}
          <div className="flex space-x-2 mb-6">
            {[
              { key: 'courses', label: '📚 Courses' },
              { key: 'colleges', label: '🏫 Colleges' },
              { key: 'programs', label: '🎓 Programs' }
            ].map((tab) => (
              <Button
                key={tab.key}
                variant={activeTab === tab.key ? 'default' : 'outline'}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          {/* Search and Filters */}
          <div className="space-y-4 mb-6">
            <div className="flex space-x-2">
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleSearch} disabled={isLoading}>
                🔍 Search
              </Button>
              <Button variant="outline" onClick={resetFilters}>
                🗑️ Reset
              </Button>
            </div>

            {/* Conditional Filters */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {(activeTab === 'courses' || activeTab === 'programs') && (
                <Select
                  value={filters.stream}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, stream: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Stream" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Streams</SelectItem>
                    <SelectItem value="Science">Science</SelectItem>
                    <SelectItem value="Commerce">Commerce</SelectItem>
                    <SelectItem value="Arts">Arts</SelectItem>
                    <SelectItem value="Engineering">Engineering</SelectItem>
                    <SelectItem value="Medical">Medical</SelectItem>
                  </SelectContent>
                </Select>
              )}

              {(activeTab === 'colleges' || activeTab === 'programs') && (
                <Select
                  value={filters.state}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, state: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="State" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All States</SelectItem>
                    <SelectItem value="Maharashtra">Maharashtra</SelectItem>
                    <SelectItem value="Karnataka">Karnataka</SelectItem>
                    <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
                    <SelectItem value="Delhi">Delhi</SelectItem>
                    <SelectItem value="Uttar Pradesh">Uttar Pradesh</SelectItem>
                  </SelectContent>
                </Select>
              )}

              {activeTab === 'colleges' && (
                <Select
                  value={filters.collegeType}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, collegeType: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="College Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Types</SelectItem>
                    <SelectItem value="Government">Government</SelectItem>
                    <SelectItem value="Private">Private</SelectItem>
                    <SelectItem value="Autonomous">Autonomous</SelectItem>
                    <SelectItem value="Deemed">Deemed</SelectItem>
                  </SelectContent>
                </Select>
              )}

              {activeTab === 'programs' && (
                <Input
                  placeholder="Max Fees (₹)"
                  value={filters.maxFees}
                  onChange={(e) => setFilters(prev => ({ ...prev, maxFees: e.target.value }))}
                  type="number"
                />
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-2">Loading {activeTab}...</span>
        </div>
      )}

      {/* Results */}
      {!isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeTab === 'courses' && courses.map((course) => (
            <Card key={course.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-2">{course.name}</h3>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center">
                    <span className="font-medium">Stream:</span>
                    <span className="ml-2 bg-primary/10 text-primary px-2 py-1 rounded text-xs">
                      {course.stream}
                    </span>
                  </div>
                  {course.duration && (
                    <div className="flex items-center">
                      <span className="font-medium">Duration:</span>
                      <span className="ml-2">{course.duration}</span>
                    </div>
                  )}
                  {course.level && (
                    <div className="flex items-center">
                      <span className="font-medium">Level:</span>
                      <span className="ml-2">{course.level}</span>
                    </div>
                  )}
                  {course.description && (
                    <p className="text-muted-foreground text-xs mt-2 line-clamp-2">
                      {course.description}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {activeTab === 'colleges' && colleges.map((college) => (
            <Card key={college.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-2">{college.name}</h3>
                <div className="space-y-1 text-sm">
                  {college.city && college.state && (
                    <div className="flex items-center">
                      <span>📍</span>
                      <span className="ml-1">{college.city}, {college.state}</span>
                    </div>
                  )}
                  {college.type && (
                    <div className="flex items-center">
                      <span>🏛️</span>
                      <span className="ml-1">{college.type}</span>
                    </div>
                  )}
                  {college.established_year && (
                    <div className="flex items-center">
                      <span>📅</span>
                      <span className="ml-1">Est. {college.established_year}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}

          {activeTab === 'programs' && programs.map((program) => (
            <Card key={program.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-2">{program.courses.name}</h3>
                <p className="text-muted-foreground mb-2">{program.colleges.name}</p>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center">
                    <span>📍</span>
                    <span className="ml-1">{program.colleges.city}, {program.colleges.state}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium">Stream:</span>
                    <span className="ml-2 bg-primary/10 text-primary px-2 py-1 rounded text-xs">
                      {program.courses.stream}
                    </span>
                  </div>
                  {program.cutoff && (
                    <div className="flex items-center">
                      <span>📊</span>
                      <span className="ml-1">Cutoff: {program.cutoff}%</span>
                    </div>
                  )}
                  {program.fees_annual && (
                    <div className="flex items-center">
                      <span>💰</span>
                      <span className="ml-1">₹{program.fees_annual.toLocaleString()}/year</span>
                    </div>
                  )}
                  {program.seats_available && (
                    <div className="flex items-center">
                      <span>🪑</span>
                      <span className="ml-1">{program.seats_available} seats</span>
                    </div>
                  )}
                  {program.eligibility && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Eligibility: {program.eligibility}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* No Results */}
      {!isLoading && (
        (activeTab === 'courses' && courses.length === 0) ||
        (activeTab === 'colleges' && colleges.length === 0) ||
        (activeTab === 'programs' && programs.length === 0)
      ) && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">
              No {activeTab} found with the current filters.
            </p>
            <Button variant="outline" onClick={resetFilters} className="mt-2">
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}