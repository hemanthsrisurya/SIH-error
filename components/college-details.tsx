"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, MapPin, Star, BookOpen, IndianRupee, Phone, Mail, Globe, ExternalLink } from "lucide-react"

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

interface CollegeDetailsProps {
  college: College
  onBack: () => void
  onApply: () => void
}

export function CollegeDetails({ college, onBack, onApply }: CollegeDetailsProps) {
  return (
    <div className="container mx-auto px-4 max-w-6xl">
      <div className="mb-6">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Directory
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="aspect-video bg-muted rounded-lg overflow-hidden mb-6">
              <img
                src={college.image || "/placeholder.svg"}
                alt={college.name}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-balance mb-2">{college.name}</h1>
                    <div className="flex items-center text-muted-foreground mb-2">
                      <MapPin className="w-4 h-4 mr-2" />
                      {college.location} • {college.distance} away
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 mr-1 fill-current text-yellow-500" />
                        <span className="font-medium">{college.rating}</span>
                      </div>
                      <Badge className="bg-accent text-accent-foreground">{college.type}</Badge>
                      <Badge variant="outline">{college.accreditation}</Badge>
                    </div>
                  </div>
                </div>

                <p className="text-muted-foreground">
                  Established in {college.established}, this government college offers quality education across multiple
                  streams with excellent facilities and experienced faculty. The college is known for its academic
                  excellence and strong placement record.
                </p>
              </div>

              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="courses">Courses</TabsTrigger>
                  <TabsTrigger value="facilities">Facilities</TabsTrigger>
                  <TabsTrigger value="admission">Admission</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  <Card className="p-6">
                    <h3 className="font-semibold mb-4">College Statistics</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium">Placement Rate</span>
                            <span className="text-sm">{college.placementRate}%</span>
                          </div>
                          <Progress value={college.placementRate} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium">Student Satisfaction</span>
                            <span className="text-sm">{Math.round(college.rating * 20)}%</span>
                          </div>
                          <Progress value={college.rating * 20} className="h-2" />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">Total Seats:</span>
                          <span className="text-sm">{college.totalSeats}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">Established:</span>
                          <span className="text-sm">{college.established}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">Medium of Instruction:</span>
                          <span className="text-sm">{college.medium.join(", ")}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </TabsContent>

                <TabsContent value="courses" className="space-y-6">
                  <Card className="p-6">
                    <h3 className="font-semibold mb-4">Available Courses</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      {college.streams.map((stream) => (
                        <div key={stream}>
                          <h4 className="font-medium mb-3">{stream} Stream</h4>
                          <div className="space-y-2">
                            {college.courses
                              .filter((course) => {
                                if (stream === "Science")
                                  return ["B.Sc.", "BCA", "B.Tech", "Biotechnology"].includes(course)
                                if (stream === "Commerce") return ["B.Com.", "BBA", "BMS", "BAF"].includes(course)
                                if (stream === "Arts") return ["B.A."].includes(course)
                                if (stream === "Vocational")
                                  return [
                                    "Diploma IT",
                                    "Diploma Electronics",
                                    "Hotel Management",
                                    "Fashion Design",
                                  ].includes(course)
                                return true
                              })
                              .map((course) => (
                                <div key={course} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                                  <span className="font-medium">{course}</span>
                                  <Badge variant="outline">3 Years</Badge>
                                </div>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </TabsContent>

                <TabsContent value="facilities" className="space-y-6">
                  <Card className="p-6">
                    <h3 className="font-semibold mb-4">Campus Facilities</h3>
                    <div className="grid md:grid-cols-3 gap-4">
                      {college.facilities.map((facility) => (
                        <div key={facility} className="flex items-center p-3 bg-muted rounded-lg">
                          <BookOpen className="w-5 h-5 mr-3 text-accent" />
                          <span>{facility}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                </TabsContent>

                <TabsContent value="admission" className="space-y-6">
                  <Card className="p-6">
                    <h3 className="font-semibold mb-4">Admission Cutoffs (Previous Year)</h3>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <div className="flex justify-between p-3 bg-muted rounded-lg">
                          <span className="font-medium">General Category</span>
                          <span>{college.cutoff.general}%</span>
                        </div>
                        <div className="flex justify-between p-3 bg-muted rounded-lg">
                          <span className="font-medium">OBC Category</span>
                          <span>{college.cutoff.obc}%</span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between p-3 bg-muted rounded-lg">
                          <span className="font-medium">SC Category</span>
                          <span>{college.cutoff.sc}%</span>
                        </div>
                        <div className="flex justify-between p-3 bg-muted rounded-lg">
                          <span className="font-medium">ST Category</span>
                          <span>{college.cutoff.st}%</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Fee Structure</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">Annual Tuition Fee</span>
                  <div className="flex items-center">
                    <IndianRupee className="w-3 h-3 mr-1" />
                    <span className="font-medium">{college.fees.annual.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Hostel Fee (Annual)</span>
                  <div className="flex items-center">
                    <IndianRupee className="w-3 h-3 mr-1" />
                    <span className="font-medium">{college.fees.hostel.toLocaleString()}</span>
                  </div>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-semibold">
                    <span>Total (with Hostel)</span>
                    <div className="flex items-center">
                      <IndianRupee className="w-3 h-3 mr-1" />
                      <span>{(college.fees.annual + college.fees.hostel).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button onClick={onApply} className="w-full bg-accent hover:bg-accent/90">
                  Apply Now
                </Button>
                <Button variant="outline" className="w-full bg-transparent">
                  Download Brochure
                </Button>
                <Button variant="outline" className="w-full bg-transparent">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Visit Website
                </Button>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4">Contact Information</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center">
                  <Phone className="w-4 h-4 mr-3 text-muted-foreground" />
                  <span>+91 98765 43210</span>
                </div>
                <div className="flex items-center">
                  <Mail className="w-4 h-4 mr-3 text-muted-foreground" />
                  <span>admissions@college.edu.in</span>
                </div>
                <div className="flex items-center">
                  <Globe className="w-4 h-4 mr-3 text-muted-foreground" />
                  <span>www.college.edu.in</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
