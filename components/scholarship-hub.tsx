"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import {
  Calendar,
  Search,
  Award,
  Clock,
  Users,
  MapPin,
  DollarSign,
  FileText,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  BookOpen,
} from "lucide-react"

interface Scholarship {
  id: string
  name: string
  provider: string
  amount: string
  type: "merit" | "need" | "minority" | "sports" | "arts" | "research"
  eligibility: string[]
  deadline: string
  description: string
  requirements: string[]
  applicationUrl: string
  category: string
  stream: string[]
  class: string[]
  location: string
  applicants: number
  awarded: number
  status: "open" | "closing-soon" | "closed"
}

interface Application {
  id: string
  scholarshipId: string
  scholarshipName: string
  status: "draft" | "submitted" | "under-review" | "approved" | "rejected"
  submittedDate?: string
  deadline: string
  progress: number
  nextStep: string
}

export function ScholarshipHub() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedStream, setSelectedStream] = useState("all")
  const [selectedClass, setSelectedClass] = useState("all")

  const scholarships: Scholarship[] = [
    {
      id: "1",
      name: "National Merit Scholarship",
      provider: "Ministry of Education, Govt. of India",
      amount: "₹50,000 per year",
      type: "merit",
      eligibility: ["Class 12 passed with 85%+", "Family income < ₹8 LPA", "Indian citizen"],
      deadline: "2024-03-15",
      description:
        "Merit-based scholarship for academically excellent students pursuing higher education in recognized institutions.",
      requirements: ["Academic transcripts", "Income certificate", "Caste certificate (if applicable)", "Bank details"],
      applicationUrl: "https://scholarships.gov.in",
      category: "Government",
      stream: ["Science", "Commerce", "Arts"],
      class: ["Class 12", "Undergraduate"],
      location: "All India",
      applicants: 45000,
      awarded: 5000,
      status: "open",
    },
    {
      id: "2",
      name: "Dr. APJ Abdul Kalam Scholarship",
      provider: "AICTE",
      amount: "₹75,000 per year",
      type: "merit",
      eligibility: ["Engineering/Technology courses", "JEE Main rank < 50,000", "Family income < ₹6 LPA"],
      deadline: "2024-02-28",
      description: "Scholarship for engineering students to promote technical education and innovation.",
      requirements: ["JEE scorecard", "Admission letter", "Income certificate", "Academic records"],
      applicationUrl: "https://aicte-india.org",
      category: "Technical Education",
      stream: ["Science"],
      class: ["Undergraduate"],
      location: "All India",
      applicants: 25000,
      awarded: 2500,
      status: "closing-soon",
    },
    {
      id: "3",
      name: "Minority Community Scholarship",
      provider: "Ministry of Minority Affairs",
      amount: "₹30,000 per year",
      type: "minority",
      eligibility: ["Minority community student", "Class 10 passed with 60%+", "Family income < ₹2.5 LPA"],
      deadline: "2024-04-30",
      description: "Financial assistance for students from minority communities to pursue education.",
      requirements: ["Community certificate", "Income certificate", "Academic transcripts", "Aadhaar card"],
      applicationUrl: "https://minorityaffairs.gov.in",
      category: "Government",
      stream: ["Science", "Commerce", "Arts", "Vocational"],
      class: ["Class 11", "Class 12", "Undergraduate"],
      location: "All India",
      applicants: 35000,
      awarded: 8000,
      status: "open",
    },
    {
      id: "4",
      name: "Sports Excellence Scholarship",
      provider: "Sports Authority of India",
      amount: "₹40,000 per year",
      type: "sports",
      eligibility: ["State/National level sports participation", "Academic performance 70%+", "Age < 25 years"],
      deadline: "2024-03-31",
      description: "Support for talented athletes to balance sports and academics.",
      requirements: ["Sports certificates", "Academic records", "Medical certificate", "Coach recommendation"],
      applicationUrl: "https://sai.gov.in",
      category: "Sports",
      stream: ["Science", "Commerce", "Arts"],
      class: ["Class 11", "Class 12", "Undergraduate"],
      location: "All India",
      applicants: 8000,
      awarded: 1200,
      status: "open",
    },
    {
      id: "5",
      name: "Women in STEM Scholarship",
      provider: "Department of Science & Technology",
      amount: "₹60,000 per year",
      type: "merit",
      eligibility: ["Female students", "STEM courses", "Class 12 with 80%+ in Science", "Family income < ₹10 LPA"],
      deadline: "2024-02-15",
      description: "Encouraging women participation in Science, Technology, Engineering, and Mathematics.",
      requirements: ["Gender certificate", "Academic transcripts", "Course admission letter", "Income proof"],
      applicationUrl: "https://dst.gov.in",
      category: "STEM",
      stream: ["Science"],
      class: ["Undergraduate", "Postgraduate"],
      location: "All India",
      applicants: 15000,
      awarded: 3000,
      status: "closing-soon",
    },
    {
      id: "6",
      name: "Rural Student Support Scheme",
      provider: "Ministry of Rural Development",
      amount: "₹25,000 per year",
      type: "need",
      eligibility: ["Rural area residence", "Family income < ₹1.5 LPA", "Academic performance 65%+"],
      deadline: "2024-05-15",
      description: "Financial support for students from rural backgrounds to access quality education.",
      requirements: ["Rural residence certificate", "Income certificate", "Academic records", "Bank passbook"],
      applicationUrl: "https://rural.gov.in",
      category: "Government",
      stream: ["Science", "Commerce", "Arts", "Vocational"],
      class: ["Class 11", "Class 12", "Undergraduate"],
      location: "Rural Areas",
      applicants: 50000,
      awarded: 12000,
      status: "open",
    },
  ]

  const myApplications: Application[] = [
    {
      id: "1",
      scholarshipId: "1",
      scholarshipName: "National Merit Scholarship",
      status: "submitted",
      submittedDate: "2024-01-15",
      deadline: "2024-03-15",
      progress: 75,
      nextStep: "Document verification in progress",
    },
    {
      id: "2",
      scholarshipId: "2",
      scholarshipName: "Dr. APJ Abdul Kalam Scholarship",
      status: "draft",
      deadline: "2024-02-28",
      progress: 40,
      nextStep: "Complete income certificate upload",
    },
    {
      id: "3",
      scholarshipId: "5",
      scholarshipName: "Women in STEM Scholarship",
      status: "approved",
      submittedDate: "2024-01-10",
      deadline: "2024-02-15",
      progress: 100,
      nextStep: "Scholarship disbursement initiated",
    },
  ]

  const filteredScholarships = scholarships.filter((scholarship) => {
    const matchesSearch =
      scholarship.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scholarship.provider.toLowerCase().includes(searchQuery.toLowerCase()) ||
      scholarship.description.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesType = selectedType === "all" || scholarship.type === selectedType
    const matchesStream = selectedStream === "all" || scholarship.stream.includes(selectedStream)
    const matchesClass = selectedClass === "all" || scholarship.class.includes(selectedClass)

    return matchesSearch && matchesType && matchesStream && matchesClass
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-green-100 text-green-800"
      case "closing-soon":
        return "bg-yellow-100 text-yellow-800"
      case "closed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "merit":
        return "bg-blue-100 text-blue-800"
      case "need":
        return "bg-purple-100 text-purple-800"
      case "minority":
        return "bg-orange-100 text-orange-800"
      case "sports":
        return "bg-green-100 text-green-800"
      case "arts":
        return "bg-pink-100 text-pink-800"
      case "research":
        return "bg-indigo-100 text-indigo-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getApplicationStatusIcon = (status: string) => {
    switch (status) {
      case "draft":
        return <FileText className="h-4 w-4 text-gray-500" />
      case "submitted":
        return <Clock className="h-4 w-4 text-blue-500" />
      case "under-review":
        return <AlertCircle className="h-4 w-4 text-yellow-500" />
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "rejected":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      default:
        return <FileText className="h-4 w-4 text-gray-500" />
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">Scholarship Hub</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Discover, apply, and track scholarships to fund your education journey
        </p>
      </div>

      <Tabs defaultValue="discover" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="discover">Discover</TabsTrigger>
          <TabsTrigger value="applications">My Applications</TabsTrigger>
          <TabsTrigger value="guidance">Application Guide</TabsTrigger>
          <TabsTrigger value="deadlines">Deadlines</TabsTrigger>
        </TabsList>

        <TabsContent value="discover" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search scholarships by name, provider, or keywords..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>

                <div className="flex gap-2">
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="merit">Merit</SelectItem>
                      <SelectItem value="need">Need-based</SelectItem>
                      <SelectItem value="minority">Minority</SelectItem>
                      <SelectItem value="sports">Sports</SelectItem>
                      <SelectItem value="arts">Arts</SelectItem>
                      <SelectItem value="research">Research</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={selectedStream} onValueChange={setSelectedStream}>
                    <SelectTrigger className="w-32">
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

                  <Select value={selectedClass} onValueChange={setSelectedClass}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Class" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Classes</SelectItem>
                      <SelectItem value="Class 11">Class 11</SelectItem>
                      <SelectItem value="Class 12">Class 12</SelectItem>
                      <SelectItem value="Undergraduate">Undergraduate</SelectItem>
                      <SelectItem value="Postgraduate">Postgraduate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results Summary */}
          <div className="flex items-center justify-between">
            <p className="text-gray-600">
              Showing {filteredScholarships.length} of {scholarships.length} scholarships
            </p>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Open</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <span>Closing Soon</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                <span>Closed</span>
              </div>
            </div>
          </div>

          {/* Scholarships Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredScholarships.map((scholarship) => (
              <Card key={scholarship.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg line-clamp-2">{scholarship.name}</CardTitle>
                      <CardDescription className="mt-1">{scholarship.provider}</CardDescription>
                    </div>
                    <Badge className={getStatusColor(scholarship.status)}>{scholarship.status.replace("-", " ")}</Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      <span className="font-medium text-green-600">{scholarship.amount}</span>
                    </div>
                    <Badge className={getTypeColor(scholarship.type)}>{scholarship.type}</Badge>
                  </div>

                  <p className="text-sm text-gray-600 line-clamp-2">{scholarship.description}</p>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="h-3 w-3 text-gray-500" />
                      <span>Deadline: {new Date(scholarship.deadline).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-3 w-3 text-gray-500" />
                      <span>{scholarship.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-3 w-3 text-gray-500" />
                      <span>
                        {scholarship.awarded.toLocaleString()} awarded out of {scholarship.applicants.toLocaleString()}{" "}
                        applicants
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Eligibility:</p>
                    <div className="flex flex-wrap gap-1">
                      {scholarship.eligibility.slice(0, 2).map((criteria, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {criteria}
                        </Badge>
                      ))}
                      {scholarship.eligibility.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{scholarship.eligibility.length - 2} more
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1">
                      <Award className="h-4 w-4 mr-2" />
                      Apply Now
                    </Button>
                    <Button size="sm" variant="outline">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="applications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>My Scholarship Applications</CardTitle>
              <CardDescription>Track the status of your scholarship applications</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {myApplications.map((application) => (
                  <Card key={application.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="font-medium">{application.scholarshipName}</h3>
                        <div className="flex items-center gap-2">
                          {getApplicationStatusIcon(application.status)}
                          <Badge variant="outline" className="capitalize">
                            {application.status.replace("-", " ")}
                          </Badge>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span>Progress</span>
                          <span>{application.progress}%</span>
                        </div>
                        <Progress value={application.progress} className="h-2" />

                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Next Step:</span>
                          <span className="font-medium">{application.nextStep}</span>
                        </div>

                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span>Deadline: {new Date(application.deadline).toLocaleDateString()}</span>
                          {application.submittedDate && (
                            <span>Submitted: {new Date(application.submittedDate).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4">
                        <Button size="sm" variant="outline">
                          View Application
                        </Button>
                        {application.status === "draft" && <Button size="sm">Continue Application</Button>}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="guidance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Application Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                      1
                    </div>
                    <div>
                      <h4 className="font-medium">Start Early</h4>
                      <p className="text-sm text-gray-600">
                        Begin your application process at least 2-3 months before the deadline.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                      2
                    </div>
                    <div>
                      <h4 className="font-medium">Gather Documents</h4>
                      <p className="text-sm text-gray-600">
                        Collect all required documents like transcripts, certificates, and income proof.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                      3
                    </div>
                    <div>
                      <h4 className="font-medium">Write Strong Essays</h4>
                      <p className="text-sm text-gray-600">
                        Craft compelling personal statements that highlight your achievements and goals.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                      4
                    </div>
                    <div>
                      <h4 className="font-medium">Follow Up</h4>
                      <p className="text-sm text-gray-600">
                        Track your application status and respond promptly to any requests.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Required Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    "Academic transcripts (Class 10, 12)",
                    "Income certificate from competent authority",
                    "Caste certificate (if applicable)",
                    "Domicile certificate",
                    "Bank account details",
                    "Passport size photographs",
                    "Aadhaar card copy",
                    "Admission letter (for college scholarships)",
                    "Fee structure from institution",
                    "Character certificate from school/college",
                  ].map((doc, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-3 w-3 text-green-500" />
                      <span>{doc}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="deadlines" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Deadlines</CardTitle>
              <CardDescription>Don't miss these important scholarship deadlines</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {scholarships
                  .filter((s) => s.status !== "closed")
                  .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
                  .map((scholarship) => {
                    const daysLeft = Math.ceil(
                      (new Date(scholarship.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
                    )
                    return (
                      <div key={scholarship.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h3 className="font-medium">{scholarship.name}</h3>
                          <p className="text-sm text-gray-600">{scholarship.provider}</p>
                          <p className="text-sm font-medium text-green-600">{scholarship.amount}</p>
                        </div>
                        <div className="text-right">
                          <div
                            className={`text-sm font-medium ${daysLeft <= 7 ? "text-red-600" : daysLeft <= 30 ? "text-yellow-600" : "text-green-600"}`}
                          >
                            {daysLeft > 0 ? `${daysLeft} days left` : "Deadline passed"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {new Date(scholarship.deadline).toLocaleDateString()}
                          </div>
                        </div>
                        <Button size="sm" className="ml-4">
                          Apply
                        </Button>
                      </div>
                    )
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
