"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MapPin, Star, Users, BookOpen, Wifi, Home, IndianRupee } from "lucide-react"

interface College {
  id: number
  name: string
  location: string
  distance: string
  type: string
  established: number
  rating: number
  courses: string[]
  streams: string[]
  cutoff: {
    general: number
    obc: number
    sc: number
    st: number
  }
  fees: {
    annual: number
    hostel: number
  }
  facilities: string[]
  medium: string[]
  accreditation: string
  totalSeats: number
  placementRate: number
  image: string
}

interface CollegeCardProps {
  college: College
  onClick: () => void
}

export function CollegeCard({ college, onClick }: CollegeCardProps) {
  const facilityIcons = {
    Library: BookOpen,
    Hostel: Home,
    WiFi: Wifi,
    Labs: Users,
    Sports: Users,
    Canteen: Users,
    Auditorium: Users,
    "Research Center": Users,
    Workshop: Users,
    "Industry Tie-ups": Users,
    "Women's Safety": Users,
    Counseling: Users,
    "Advanced Labs": Users,
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer" onClick={onClick}>
      <div className="aspect-video bg-muted relative">
        <img src={college.image || "/placeholder.svg"} alt={college.name} className="w-full h-full object-cover" />
        <div className="absolute top-4 left-4">
          <Badge className="bg-accent text-accent-foreground">{college.type}</Badge>
        </div>
        <div className="absolute top-4 right-4">
          <Badge variant="secondary" className="bg-background/90">
            <Star className="w-3 h-3 mr-1 fill-current" />
            {college.rating}
          </Badge>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-semibold text-lg text-balance mb-1">{college.name}</h3>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 mr-1" />
              {college.location} • {college.distance}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium mb-2">Available Courses:</p>
            <div className="flex flex-wrap gap-1">
              {college.courses.slice(0, 4).map((course) => (
                <Badge key={course} variant="outline" className="text-xs">
                  {course}
                </Badge>
              ))}
              {college.courses.length > 4 && (
                <Badge variant="outline" className="text-xs">
                  +{college.courses.length - 4} more
                </Badge>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="font-medium">Annual Fees</p>
              <div className="flex items-center text-muted-foreground">
                <IndianRupee className="w-3 h-3 mr-1" />
                {college.fees.annual.toLocaleString()}
              </div>
            </div>
            <div>
              <p className="font-medium">Cutoff (General)</p>
              <p className="text-muted-foreground">{college.cutoff.general}%</p>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Key Facilities:</p>
            <div className="flex flex-wrap gap-1">
              {college.facilities.slice(0, 3).map((facility) => {
                const Icon = facilityIcons[facility as keyof typeof facilityIcons] || Users
                return (
                  <div key={facility} className="flex items-center text-xs text-muted-foreground">
                    <Icon className="w-3 h-3 mr-1" />
                    {facility}
                  </div>
                )
              })}
              {college.facilities.length > 3 && (
                <span className="text-xs text-muted-foreground">+{college.facilities.length - 3} more</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center justify-between">
            <div className="text-sm">
              <span className="font-medium">{college.accreditation}</span>
              <span className="text-muted-foreground"> • Est. {college.established}</span>
            </div>
            <Button size="sm" className="bg-accent hover:bg-accent/90">
              View Details
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
