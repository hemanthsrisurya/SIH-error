"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BookOpen, Download, Eye, Search, Filter, Star, Clock, Play, FileText, Video, Headphones } from "lucide-react"

interface Resource {
  id: string
  title: string
  description: string
  type: "ebook" | "video" | "audio" | "document" | "course"
  category: string
  stream: string
  level: "beginner" | "intermediate" | "advanced"
  duration: string
  rating: number
  downloads: number
  author: string
  thumbnail: string
  tags: string[]
  isOpenSource: boolean
  fileSize?: string
}

export function ResourcesLibrary() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStream, setSelectedStream] = useState("all")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedLevel, setSelectedLevel] = useState("all")

  const resources: Resource[] = [
    {
      id: "1",
      title: "Complete Physics for JEE Main & Advanced",
      description:
        "Comprehensive physics textbook covering all topics for engineering entrance exams with solved examples and practice questions.",
      type: "ebook",
      category: "Entrance Exam Prep",
      stream: "Science",
      level: "advanced",
      duration: "500 pages",
      rating: 4.8,
      downloads: 15420,
      author: "Dr. Rajesh Kumar",
      thumbnail: "/physics-textbook.png",
      tags: ["JEE", "Physics", "Engineering", "Problem Solving"],
      isOpenSource: true,
      fileSize: "25 MB",
    },
    {
      id: "2",
      title: "Business Studies Class 12 Complete Course",
      description:
        "Full video course covering all chapters of Class 12 Business Studies with real-world examples and case studies.",
      type: "video",
      category: "Academic Curriculum",
      stream: "Commerce",
      level: "intermediate",
      duration: "45 hours",
      rating: 4.6,
      downloads: 8930,
      author: "Prof. Meera Agarwal",
      thumbnail: "/business-studies-course.jpg",
      tags: ["Business", "Commerce", "Class 12", "CBSE"],
      isOpenSource: true,
    },
    {
      id: "3",
      title: "Indian History & Culture Audio Series",
      description:
        "Engaging audio lectures on Indian history and culture, perfect for UPSC and general knowledge preparation.",
      type: "audio",
      category: "General Knowledge",
      stream: "Arts",
      level: "intermediate",
      duration: "20 hours",
      rating: 4.7,
      downloads: 12350,
      author: "Dr. Priya Nair",
      thumbnail: "/indian-history-audio.jpg",
      tags: ["History", "Culture", "UPSC", "General Knowledge"],
      isOpenSource: true,
    },
    {
      id: "4",
      title: "Digital Marketing Fundamentals",
      description: "Learn the basics of digital marketing including SEO, social media marketing, and content creation.",
      type: "course",
      category: "Skill Development",
      stream: "Vocational",
      level: "beginner",
      duration: "8 weeks",
      rating: 4.5,
      downloads: 6780,
      author: "Rohit Sharma",
      thumbnail: "/digital-marketing-course.png",
      tags: ["Marketing", "Digital Skills", "Career", "Online Business"],
      isOpenSource: true,
    },
    {
      id: "5",
      title: "Mathematics Problem Solving Techniques",
      description: "Advanced problem-solving strategies for competitive exams with step-by-step solutions.",
      type: "document",
      category: "Problem Solving",
      stream: "Science",
      level: "advanced",
      duration: "200 pages",
      rating: 4.9,
      downloads: 18920,
      author: "Prof. Ankit Verma",
      thumbnail: "/mathematics-problem-solving.jpg",
      tags: ["Mathematics", "Problem Solving", "Competitive Exams"],
      isOpenSource: true,
      fileSize: "15 MB",
    },
    {
      id: "6",
      title: "English Literature Classics Collection",
      description: "Collection of important English literature works with analysis and critical notes for Class 11-12.",
      type: "ebook",
      category: "Literature",
      stream: "Arts",
      level: "intermediate",
      duration: "800 pages",
      rating: 4.4,
      downloads: 9650,
      author: "Dr. Sarah Johnson",
      thumbnail: "/english-literature-classics.jpg",
      tags: ["Literature", "English", "Classics", "Analysis"],
      isOpenSource: true,
      fileSize: "40 MB",
    },
  ]

  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStream = selectedStream === "all" || resource.stream === selectedStream
    const matchesType = selectedType === "all" || resource.type === selectedType
    const matchesLevel = selectedLevel === "all" || resource.level === selectedLevel

    return matchesSearch && matchesStream && matchesType && matchesLevel
  })

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "ebook":
        return <BookOpen className="h-4 w-4" />
      case "video":
        return <Video className="h-4 w-4" />
      case "audio":
        return <Headphones className="h-4 w-4" />
      case "document":
        return <FileText className="h-4 w-4" />
      case "course":
        return <Play className="h-4 w-4" />
      default:
        return <BookOpen className="h-4 w-4" />
    }
  }

  const getStreamColor = (stream: string) => {
    switch (stream) {
      case "Science":
        return "bg-blue-100 text-blue-800"
      case "Commerce":
        return "bg-green-100 text-green-800"
      case "Arts":
        return "bg-purple-100 text-purple-800"
      case "Vocational":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">Learning Resources Library</h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Access thousands of free educational materials including e-books, videos, courses, and study guides
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search resources, topics, or authors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex gap-2">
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

              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="ebook">E-books</SelectItem>
                  <SelectItem value="video">Videos</SelectItem>
                  <SelectItem value="audio">Audio</SelectItem>
                  <SelectItem value="document">Documents</SelectItem>
                  <SelectItem value="course">Courses</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-gray-600">
          Showing {filteredResources.length} of {resources.length} resources
        </p>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <span className="text-sm text-gray-500">Open Source Materials</span>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((resource) => (
          <Card key={resource.id} className="group hover:shadow-lg transition-shadow">
            <div className="relative">
              <img
                src={resource.thumbnail || "/placeholder.svg"}
                alt={resource.title}
                className="w-full h-48 object-cover rounded-t-lg"
              />
              <div className="absolute top-2 left-2">
                <Badge className={getStreamColor(resource.stream)}>{resource.stream}</Badge>
              </div>
              <div className="absolute top-2 right-2">
                <Badge variant="secondary" className="flex items-center gap-1">
                  {getTypeIcon(resource.type)}
                  {resource.type}
                </Badge>
              </div>
              {resource.isOpenSource && (
                <div className="absolute bottom-2 left-2">
                  <Badge variant="outline" className="bg-white/90">
                    Open Source
                  </Badge>
                </div>
              )}
            </div>

            <CardHeader className="pb-3">
              <CardTitle className="text-lg line-clamp-2">{resource.title}</CardTitle>
              <CardDescription className="line-clamp-2">{resource.description}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>By {resource.author}</span>
                <Badge variant="outline" className="capitalize">
                  {resource.level}
                </Badge>
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{resource.duration}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span>{resource.rating}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Download className="h-3 w-3" />
                  <span>{resource.downloads.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                {resource.tags.slice(0, 3).map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
                {resource.tags.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{resource.tags.length - 3}
                  </Badge>
                )}
              </div>

              <div className="flex gap-2">
                <Button size="sm" className="flex-1">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Button size="sm" variant="outline" className="flex-1 bg-transparent">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                  {resource.fileSize && <span className="ml-1 text-xs">({resource.fileSize})</span>}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Categories Section */}
      <Card>
        <CardHeader>
          <CardTitle>Popular Categories</CardTitle>
          <CardDescription>Explore resources by subject and category</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { name: "Entrance Exam Prep", count: 245, icon: "🎯" },
              { name: "Academic Curriculum", count: 189, icon: "📚" },
              { name: "Skill Development", count: 156, icon: "💡" },
              { name: "Career Guidance", count: 98, icon: "🚀" },
              { name: "General Knowledge", count: 134, icon: "🌍" },
              { name: "Problem Solving", count: 87, icon: "🧩" },
              { name: "Language Learning", count: 76, icon: "🗣️" },
              { name: "Research Methods", count: 54, icon: "🔬" },
            ].map((category, index) => (
              <Card key={index} className="text-center p-4 hover:bg-gray-50 cursor-pointer transition-colors">
                <div className="text-2xl mb-2">{category.icon}</div>
                <h3 className="font-medium text-sm">{category.name}</h3>
                <p className="text-xs text-gray-500">{category.count} resources</p>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
