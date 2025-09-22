"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Users,
  MessageSquare,
  Calendar,
  FileText,
  Video,
  Award,
  Briefcase,
  GraduationCap,
  Building,
  UserCheck,
  Clock,
  MapPin,
  Plus,
  Search,
} from "lucide-react"

interface Stakeholder {
  id: string
  name: string
  role: "student" | "educator" | "policymaker" | "industry" | "ngo"
  organization: string
  location: string
  expertise: string[]
  avatar: string
  verified: boolean
  activeProjects: number
  contributions: number
}

interface Discussion {
  id: string
  title: string
  category: string
  author: Stakeholder
  participants: number
  replies: number
  lastActivity: string
  tags: string[]
  priority: "low" | "medium" | "high"
}

interface Project {
  id: string
  title: string
  description: string
  lead: Stakeholder
  participants: Stakeholder[]
  status: "planning" | "active" | "completed"
  deadline: string
  category: string
  impact: string
}

interface Event {
  id: string
  title: string
  type: "webinar" | "workshop" | "conference" | "meeting"
  organizer: Stakeholder
  date: string
  time: string
  duration: string
  attendees: number
  maxAttendees: number
  description: string
  tags: string[]
}

export function CollaborationPortal() {
  const [activeTab, setActiveTab] = useState("discussions")
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const stakeholders: Stakeholder[] = [
    {
      id: "1",
      name: "Dr. Priya Sharma",
      role: "educator",
      organization: "Delhi University",
      location: "New Delhi",
      expertise: ["Career Counseling", "Psychology", "Student Development"],
      avatar: "/placeholder.svg?key=educator1",
      verified: true,
      activeProjects: 3,
      contributions: 45,
    },
    {
      id: "2",
      name: "Rajesh Kumar",
      role: "policymaker",
      organization: "Ministry of Education",
      location: "New Delhi",
      expertise: ["Education Policy", "Rural Development", "Digital Literacy"],
      avatar: "/placeholder.svg?key=policy1",
      verified: true,
      activeProjects: 5,
      contributions: 78,
    },
    {
      id: "3",
      name: "Anita Patel",
      role: "industry",
      organization: "TechCorp India",
      location: "Bangalore",
      expertise: ["Technology", "Skill Development", "Industry Partnerships"],
      avatar: "/placeholder.svg?key=industry1",
      verified: true,
      activeProjects: 2,
      contributions: 32,
    },
    {
      id: "4",
      name: "Arjun Singh",
      role: "student",
      organization: "IIT Delhi",
      location: "New Delhi",
      expertise: ["Engineering", "Innovation", "Student Leadership"],
      avatar: "/placeholder.svg?key=student1",
      verified: false,
      activeProjects: 1,
      contributions: 12,
    },
  ]

  const discussions: Discussion[] = [
    {
      id: "1",
      title: "Improving Rural Access to Career Guidance",
      category: "Policy",
      author: stakeholders[1],
      participants: 24,
      replies: 67,
      lastActivity: "2 hours ago",
      tags: ["Rural Education", "Digital Divide", "Access"],
      priority: "high",
    },
    {
      id: "2",
      title: "Industry-Academia Collaboration for Skill Development",
      category: "Partnership",
      author: stakeholders[2],
      participants: 18,
      replies: 43,
      lastActivity: "5 hours ago",
      tags: ["Skills", "Industry", "Collaboration"],
      priority: "medium",
    },
    {
      id: "3",
      title: "Mental Health Support for Career Transitions",
      category: "Student Welfare",
      author: stakeholders[0],
      participants: 31,
      replies: 89,
      lastActivity: "1 day ago",
      tags: ["Mental Health", "Career Guidance", "Support"],
      priority: "high",
    },
    {
      id: "4",
      title: "Vocational Training Integration in Schools",
      category: "Curriculum",
      author: stakeholders[1],
      participants: 15,
      replies: 28,
      lastActivity: "3 days ago",
      tags: ["Vocational", "Curriculum", "Schools"],
      priority: "medium",
    },
  ]

  const projects: Project[] = [
    {
      id: "1",
      title: "Digital Career Counseling for Rural Students",
      description:
        "Developing mobile-friendly career guidance tools and training local counselors to reach students in remote areas.",
      lead: stakeholders[1],
      participants: [stakeholders[0], stakeholders[2], stakeholders[3]],
      status: "active",
      deadline: "2024-06-30",
      category: "Rural Development",
      impact: "50,000+ students in 200+ villages",
    },
    {
      id: "2",
      title: "Industry Mentorship Program",
      description:
        "Connecting students with industry professionals for real-world career guidance and skill development.",
      lead: stakeholders[2],
      participants: [stakeholders[0], stakeholders[3]],
      status: "planning",
      deadline: "2024-08-15",
      category: "Mentorship",
      impact: "5,000+ students across 10 states",
    },
    {
      id: "3",
      title: "AI-Powered Career Assessment Tool",
      description:
        "Building advanced AI algorithms to provide personalized career recommendations based on aptitude and interests.",
      lead: stakeholders[3],
      participants: [stakeholders[0], stakeholders[2]],
      status: "active",
      deadline: "2024-05-20",
      category: "Technology",
      impact: "1M+ students nationwide",
    },
  ]

  const events: Event[] = [
    {
      id: "1",
      title: "Future of Career Guidance in India",
      type: "webinar",
      organizer: stakeholders[0],
      date: "2024-02-15",
      time: "3:00 PM",
      duration: "2 hours",
      attendees: 245,
      maxAttendees: 500,
      description: "Discussing emerging trends and technologies in career counseling and student guidance.",
      tags: ["Career Guidance", "Technology", "Future Trends"],
    },
    {
      id: "2",
      title: "Policy Workshop: Education Reform 2024",
      type: "workshop",
      organizer: stakeholders[1],
      date: "2024-02-20",
      time: "10:00 AM",
      duration: "6 hours",
      attendees: 89,
      maxAttendees: 100,
      description: "Collaborative workshop to discuss and draft new education policies for career guidance.",
      tags: ["Policy", "Education Reform", "Collaboration"],
    },
    {
      id: "3",
      title: "Industry-Student Connect Summit",
      type: "conference",
      organizer: stakeholders[2],
      date: "2024-03-05",
      time: "9:00 AM",
      duration: "8 hours",
      attendees: 156,
      maxAttendees: 300,
      description: "Annual summit bringing together students, educators, and industry leaders.",
      tags: ["Industry", "Students", "Networking"],
    },
  ]

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "student":
        return <GraduationCap className="h-4 w-4" />
      case "educator":
        return <Users className="h-4 w-4" />
      case "policymaker":
        return <Building className="h-4 w-4" />
      case "industry":
        return <Briefcase className="h-4 w-4" />
      case "ngo":
        return <Award className="h-4 w-4" />
      default:
        return <Users className="h-4 w-4" />
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "student":
        return "bg-blue-100 text-blue-800"
      case "educator":
        return "bg-green-100 text-green-800"
      case "policymaker":
        return "bg-purple-100 text-purple-800"
      case "industry":
        return "bg-orange-100 text-orange-800"
      case "ngo":
        return "bg-pink-100 text-pink-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "planning":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">Stakeholder Collaboration Portal</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Connecting students, educators, policymakers, and industry leaders to improve career guidance ecosystem
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6 text-center">
            <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">1,247</div>
            <div className="text-sm text-gray-600">Active Stakeholders</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <MessageSquare className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">89</div>
            <div className="text-sm text-gray-600">Active Discussions</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <FileText className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">23</div>
            <div className="text-sm text-gray-600">Ongoing Projects</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <Calendar className="h-8 w-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">12</div>
            <div className="text-sm text-gray-600">Upcoming Events</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="discussions">Discussions</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="stakeholders">Stakeholders</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
        </TabsList>

        <TabsContent value="discussions" className="space-y-6">
          {/* Search and Filter */}
          <Card>
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search discussions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2">
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="Policy">Policy</SelectItem>
                      <SelectItem value="Partnership">Partnership</SelectItem>
                      <SelectItem value="Student Welfare">Student Welfare</SelectItem>
                      <SelectItem value="Curriculum">Curriculum</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    New Discussion
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Discussions List */}
          <div className="space-y-4">
            {discussions.map((discussion) => (
              <Card key={discussion.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold">{discussion.title}</h3>
                        <Badge className={getPriorityColor(discussion.priority)}>{discussion.priority}</Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={discussion.author.avatar || "/placeholder.svg"} />
                            <AvatarFallback>
                              {discussion.author.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <span>{discussion.author.name}</span>
                          <Badge className={getRoleColor(discussion.author.role)} variant="outline">
                            {getRoleIcon(discussion.author.role)}
                            <span className="ml-1 capitalize">{discussion.author.role}</span>
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{discussion.lastActivity}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                        <span>{discussion.participants} participants</span>
                        <span>{discussion.replies} replies</span>
                        <Badge variant="outline">{discussion.category}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {discussion.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      Join Discussion
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="projects" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Collaborative Projects</h2>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Propose Project
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{project.title}</CardTitle>
                      <CardDescription className="mt-1">{project.description}</CardDescription>
                    </div>
                    <Badge className={getStatusColor(project.status)}>{project.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={project.lead.avatar || "/placeholder.svg"} />
                      <AvatarFallback>
                        {project.lead.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{project.lead.name}</p>
                      <p className="text-xs text-gray-600">Project Lead</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Participants:</span>
                      <span className="font-medium">{project.participants.length + 1}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Deadline:</span>
                      <span className="font-medium">{new Date(project.deadline).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Expected Impact:</span>
                      <span className="font-medium text-green-600">{project.impact}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {project.participants.slice(0, 3).map((participant, index) => (
                        <Avatar key={index} className="h-6 w-6 border-2 border-white">
                          <AvatarImage src={participant.avatar || "/placeholder.svg"} />
                          <AvatarFallback className="text-xs">
                            {participant.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                      {project.participants.length > 3 && (
                        <div className="h-6 w-6 bg-gray-100 border-2 border-white rounded-full flex items-center justify-center text-xs">
                          +{project.participants.length - 3}
                        </div>
                      )}
                    </div>
                    <Badge variant="outline">{project.category}</Badge>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" className="flex-1">
                      View Details
                    </Button>
                    <Button size="sm" variant="outline">
                      Join Project
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="events" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Upcoming Events</h2>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Event
            </Button>
          </div>

          <div className="space-y-4">
            {events.map((event) => (
              <Card key={event.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold">{event.title}</h3>
                        <Badge variant="outline" className="capitalize">
                          {event.type === "webinar" && <Video className="h-3 w-3 mr-1" />}
                          {event.type === "workshop" && <Users className="h-3 w-3 mr-1" />}
                          {event.type === "conference" && <Building className="h-3 w-3 mr-1" />}
                          {event.type === "meeting" && <MessageSquare className="h-3 w-3 mr-1" />}
                          {event.type}
                        </Badge>
                      </div>

                      <p className="text-gray-600 mb-3">{event.description}</p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-500" />
                          <span>{new Date(event.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gray-500" />
                          <span>
                            {event.time} ({event.duration})
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-gray-500" />
                          <span>
                            {event.attendees}/{event.maxAttendees} attendees
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={event.organizer.avatar || "/placeholder.svg"} />
                            <AvatarFallback>
                              {event.organizer.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm">Organized by {event.organizer.name}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1 mt-3">
                        {event.tags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button size="sm">Register</Button>
                      <Button size="sm" variant="outline">
                        Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="stakeholders" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Stakeholder Network</h2>
            <Button>
              <UserCheck className="h-4 w-4 mr-2" />
              Join Network
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stakeholders.map((stakeholder) => (
              <Card key={stakeholder.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6 text-center">
                  <Avatar className="h-16 w-16 mx-auto mb-4">
                    <AvatarImage src={stakeholder.avatar || "/placeholder.svg"} />
                    <AvatarFallback className="text-lg">
                      {stakeholder.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex items-center justify-center gap-2 mb-2">
                    <h3 className="font-semibold">{stakeholder.name}</h3>
                    {stakeholder.verified && <UserCheck className="h-4 w-4 text-blue-500" />}
                  </div>

                  <Badge className={getRoleColor(stakeholder.role)} variant="outline">
                    {getRoleIcon(stakeholder.role)}
                    <span className="ml-1 capitalize">{stakeholder.role}</span>
                  </Badge>

                  <div className="mt-3 space-y-1 text-sm text-gray-600">
                    <p>{stakeholder.organization}</p>
                    <div className="flex items-center justify-center gap-1">
                      <MapPin className="h-3 w-3" />
                      <span>{stakeholder.location}</span>
                    </div>
                  </div>

                  <div className="mt-3 flex justify-center gap-4 text-sm">
                    <div className="text-center">
                      <p className="font-medium text-blue-600">{stakeholder.activeProjects}</p>
                      <p className="text-gray-600">Projects</p>
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-green-600">{stakeholder.contributions}</p>
                      <p className="text-gray-600">Contributions</p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <p className="text-xs text-gray-600 mb-2">Expertise:</p>
                    <div className="flex flex-wrap gap-1 justify-center">
                      {stakeholder.expertise.slice(0, 2).map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {stakeholder.expertise.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                          +{stakeholder.expertise.length - 2}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button size="sm" className="flex-1">
                      Connect
                    </Button>
                    <Button size="sm" variant="outline">
                      Profile
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="resources" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Collaboration Resources</CardTitle>
              <CardDescription>Tools and guidelines for effective stakeholder collaboration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Best Practices</h3>
                  <div className="space-y-3">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-800">Effective Communication</h4>
                      <p className="text-sm text-blue-700 mt-1">
                        Use clear, respectful language and provide context for your contributions.
                      </p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <h4 className="font-medium text-green-800">Inclusive Participation</h4>
                      <p className="text-sm text-green-700 mt-1">
                        Encourage diverse perspectives and ensure all voices are heard in discussions.
                      </p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg">
                      <h4 className="font-medium text-purple-800">Data-Driven Decisions</h4>
                      <p className="text-sm text-purple-700 mt-1">
                        Support proposals with relevant data and evidence from the analytics dashboard.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Collaboration Tools</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <MessageSquare className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium">Discussion Forums</p>
                        <p className="text-sm text-gray-600">Topic-based conversations</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <FileText className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium">Project Management</p>
                        <p className="text-sm text-gray-600">Collaborative project tracking</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <Video className="h-5 w-5 text-purple-600" />
                      <div>
                        <p className="font-medium">Virtual Events</p>
                        <p className="text-sm text-gray-600">Webinars and workshops</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <Users className="h-5 w-5 text-orange-600" />
                      <div>
                        <p className="font-medium">Stakeholder Directory</p>
                        <p className="text-sm text-gray-600">Network and connect</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
