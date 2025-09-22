"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Filter, GraduationCap } from "lucide-react"
import { CollegeCard } from "./college-card"
import { CollegeDetails } from "./college-details"

// Mock data for government colleges
const colleges = [
  {
    id: 1,
    name: "Government Degree College, Hyderabad",
    location: "Hyderabad, Telangana",
    distance: "2.5 km",
    type: "Government",
    established: 1965,
    rating: 4.2,
    courses: ["B.A.", "B.Sc.", "B.Com.", "BBA"],
    streams: ["Arts", "Science", "Commerce"],
    cutoff: {
      general: 85,
      obc: 80,
      sc: 75,
      st: 70,
    },
    fees: {
      annual: 15000,
      hostel: 25000,
    },
    facilities: ["Library", "Hostel", "WiFi", "Labs", "Sports", "Canteen"],
    medium: ["English", "Telugu"],
    accreditation: "NAAC A+",
    totalSeats: 1200,
    placementRate: 75,
    image: "/government-college-building.jpg",
  },
  {
    id: 2,
    name: "Government Arts & Science College, Chennai",
    location: "Chennai, Tamil Nadu",
    distance: "5.2 km",
    type: "Government",
    established: 1958,
    rating: 4.0,
    courses: ["B.A.", "B.Sc.", "B.Com.", "BCA"],
    streams: ["Arts", "Science", "Commerce"],
    cutoff: {
      general: 82,
      obc: 77,
      sc: 72,
      st: 68,
    },
    fees: {
      annual: 12000,
      hostel: 20000,
    },
    facilities: ["Library", "Hostel", "WiFi", "Labs", "Sports"],
    medium: ["English", "Tamil"],
    accreditation: "NAAC A",
    totalSeats: 800,
    placementRate: 68,
    image: "/arts-science-college-campus.jpg",
  },
  {
    id: 3,
    name: "Government Commerce College, Mumbai",
    location: "Mumbai, Maharashtra",
    distance: "3.8 km",
    type: "Government",
    established: 1972,
    rating: 4.3,
    courses: ["B.Com.", "BBA", "BMS", "BAF"],
    streams: ["Commerce"],
    cutoff: {
      general: 88,
      obc: 83,
      sc: 78,
      st: 73,
    },
    fees: {
      annual: 18000,
      hostel: 30000,
    },
    facilities: ["Library", "WiFi", "Labs", "Auditorium", "Canteen"],
    medium: ["English", "Hindi", "Marathi"],
    accreditation: "NAAC A+",
    totalSeats: 600,
    placementRate: 82,
    image: "/commerce-college-modern-building.jpg",
  },
  {
    id: 4,
    name: "Government Science College, Bangalore",
    location: "Bangalore, Karnataka",
    distance: "4.1 km",
    type: "Government",
    established: 1963,
    rating: 4.4,
    courses: ["B.Sc.", "BCA", "B.Tech", "Biotechnology"],
    streams: ["Science"],
    cutoff: {
      general: 90,
      obc: 85,
      sc: 80,
      st: 75,
    },
    fees: {
      annual: 20000,
      hostel: 28000,
    },
    facilities: ["Library", "Hostel", "WiFi", "Advanced Labs", "Research Center", "Sports"],
    medium: ["English", "Kannada"],
    accreditation: "NAAC A+",
    totalSeats: 900,
    placementRate: 85,
    image: "/science-college-laboratory-building.jpg",
  },
  {
    id: 5,
    name: "Government Vocational College, Pune",
    location: "Pune, Maharashtra",
    distance: "6.3 km",
    type: "Government",
    established: 1980,
    rating: 3.9,
    courses: ["Diploma IT", "Diploma Electronics", "Hotel Management", "Fashion Design"],
    streams: ["Vocational"],
    cutoff: {
      general: 75,
      obc: 70,
      sc: 65,
      st: 60,
    },
    fees: {
      annual: 10000,
      hostel: 18000,
    },
    facilities: ["Library", "Hostel", "WiFi", "Workshop", "Industry Tie-ups"],
    medium: ["English", "Hindi", "Marathi"],
    accreditation: "NAAC B+",
    totalSeats: 500,
    placementRate: 78,
    image: "/vocational-college-workshop.jpg",
  },
  {
    id: 6,
    name: "Government Women's College, Delhi",
    location: "Delhi",
    distance: "7.2 km",
    type: "Government",
    established: 1955,
    rating: 4.1,
    courses: ["B.A.", "B.Sc.", "B.Com.", "BBA"],
    streams: ["Arts", "Science", "Commerce"],
    cutoff: {
      general: 86,
      obc: 81,
      sc: 76,
      st: 71,
    },
    fees: {
      annual: 16000,
      hostel: 22000,
    },
    facilities: ["Library", "Hostel", "WiFi", "Labs", "Women's Safety", "Counseling"],
    medium: ["English", "Hindi"],
    accreditation: "NAAC A",
    totalSeats: 1000,
    placementRate: 72,
    image: "/women-s-college-campus.jpg",
  },
]

export function CollegesDirectory() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedStream, setSelectedStream] = useState("all")
  const [selectedLocation, setSelectedLocation] = useState("all")
  const [sortBy, setSortBy] = useState("distance")
  const [selectedCollege, setSelectedCollege] = useState<(typeof colleges)[0] | null>(null)

  const filteredColleges = useMemo(() => {
    const filtered = colleges.filter((college) => {
      const matchesSearch =
        college.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        college.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        college.courses.some((course) => course.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchesStream = selectedStream === "all" || college.streams.includes(selectedStream)

      const matchesLocation =
        selectedLocation === "all" || college.location.toLowerCase().includes(selectedLocation.toLowerCase())

      return matchesSearch && matchesStream && matchesLocation
    })

    // Sort colleges
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "distance":
          return Number.parseFloat(a.distance) - Number.parseFloat(b.distance)
        case "rating":
          return b.rating - a.rating
        case "fees":
          return a.fees.annual - b.fees.annual
        case "cutoff":
          return b.cutoff.general - a.cutoff.general
        default:
          return 0
      }
    })

    return filtered
  }, [searchTerm, selectedStream, selectedLocation, sortBy])

  if (selectedCollege) {
    return (
      <CollegeDetails
        college={selectedCollege}
        onBack={() => setSelectedCollege(null)}
        onApply={() => {
          // Handle application logic
          console.log("Apply to college:", selectedCollege.name)
        }}
      />
    )
  }

  return (
    <div className="container mx-auto px-4 max-w-7xl">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <GraduationCap className="h-8 w-8 text-accent" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-balance mb-4">Government Colleges Directory</h1>
        <p className="text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
          Find the perfect government college near you with detailed information about courses, fees, and facilities
        </p>
      </div>

      {/* Search and Filters */}
      <Card className="p-6 mb-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search colleges, courses, or locations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <Select value={selectedStream} onValueChange={setSelectedStream}>
            <SelectTrigger>
              <SelectValue placeholder="Stream" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Streams</SelectItem>
              <SelectItem value="Science">Science</SelectItem>
              <SelectItem value="Commerce">Commerce</SelectItem>
              <SelectItem value="Arts">Arts</SelectItem>
              <SelectItem value="Vocational">Vocational</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedLocation} onValueChange={setSelectedLocation}>
            <SelectTrigger>
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              <SelectItem value="hyderabad">Hyderabad</SelectItem>
              <SelectItem value="chennai">Chennai</SelectItem>
              <SelectItem value="mumbai">Mumbai</SelectItem>
              <SelectItem value="bangalore">Bangalore</SelectItem>
              <SelectItem value="pune">Pune</SelectItem>
              <SelectItem value="delhi">Delhi</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger>
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="distance">Distance</SelectItem>
              <SelectItem value="rating">Rating</SelectItem>
              <SelectItem value="fees">Fees (Low to High)</SelectItem>
              <SelectItem value="cutoff">Cutoff (High to Low)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between mt-4">
          <p className="text-sm text-muted-foreground">
            Found {filteredColleges.length} colleges matching your criteria
          </p>
          <Button variant="outline" size="sm">
            <Filter className="mr-2 h-4 w-4" />
            Advanced Filters
          </Button>
        </div>
      </Card>

      {/* Results */}
      <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredColleges.map((college) => (
          <CollegeCard key={college.id} college={college} onClick={() => setSelectedCollege(college)} />
        ))}
      </div>

      {filteredColleges.length === 0 && (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No colleges found</h3>
          <p className="text-muted-foreground mb-4">
            Try adjusting your search criteria or filters to find more colleges.
          </p>
          <Button
            variant="outline"
            onClick={() => {
              setSearchTerm("")
              setSelectedStream("all")
              setSelectedLocation("all")
            }}
          >
            Clear Filters
          </Button>
        </Card>
      )}
    </div>
  )
}
