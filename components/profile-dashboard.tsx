"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User, BookOpen, Target, TrendingUp, MapPin, Phone, Mail, Edit3, Save, Star } from "lucide-react"

interface UserProfile {
  name: string
  age: number
  gender: string
  location: string
  phone: string
  email: string
  currentClass: string
  stream: string
  interests: string[]
  academicHistory: {
    class10Percentage: number
    class12Percentage?: number
    subjects: string[]
  }
  careerGoals: string[]
  personalityType: string
}

export function ProfileDashboard() {
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState<UserProfile>({
    name: "Priya Sharma",
    age: 17,
    gender: "Female",
    location: "Jaipur, Rajasthan",
    phone: "+91 98765 43210",
    email: "priya.sharma@email.com",
    currentClass: "Class 12",
    stream: "Science",
    interests: ["Technology", "Healthcare", "Research", "Innovation"],
    academicHistory: {
      class10Percentage: 92,
      class12Percentage: 89,
      subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "English"],
    },
    careerGoals: ["Medical Doctor", "Biomedical Engineer", "Research Scientist"],
    personalityType: "Analytical Thinker",
  })

  const aiRecommendations = [
    {
      type: "Career Path",
      title: "Biomedical Engineering",
      confidence: 94,
      reason: "Perfect match for your science background and healthcare interest",
      action: "Explore top engineering colleges",
    },
    {
      type: "College",
      title: "AIIMS Delhi",
      confidence: 87,
      reason: "Matches your medical aspirations and academic performance",
      action: "Check admission requirements",
    },
    {
      type: "Skill Development",
      title: "Advanced Biology Course",
      confidence: 91,
      reason: "Strengthen your foundation for medical entrance exams",
      action: "Start learning now",
    },
    {
      type: "Scholarship",
      title: "Merit-based Medical Scholarship",
      confidence: 88,
      reason: "Your academic performance qualifies for multiple scholarships",
      action: "Apply before deadline",
    },
  ]

  const learningProgress = [
    { subject: "Biology", progress: 85, target: 95 },
    { subject: "Chemistry", progress: 78, target: 90 },
    { subject: "Physics", progress: 82, target: 88 },
    { subject: "Mathematics", progress: 90, target: 95 },
  ]

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600">Personalized career guidance dashboard</p>
        </div>
        <Button
          onClick={() => setIsEditing(!isEditing)}
          variant={isEditing ? "default" : "outline"}
          className="flex items-center gap-2"
        >
          {isEditing ? <Save className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
          {isEditing ? "Save Changes" : "Edit Profile"}
        </Button>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="academic">Academic</TabsTrigger>
          <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Profile Card */}
            <Card className="lg:col-span-1">
              <CardHeader className="text-center">
                <Avatar className="h-24 w-24 mx-auto mb-4">
                  <AvatarImage src="/student-profile.png" />
                  <AvatarFallback className="text-2xl">
                    {profile.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <CardTitle>{profile.name}</CardTitle>
                <CardDescription>{profile.personalityType}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <User className="h-4 w-4 text-gray-500" />
                    <span>
                      {profile.age} years old, {profile.gender}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span>{profile.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <BookOpen className="h-4 w-4 text-gray-500" />
                    <span>
                      {profile.currentClass} - {profile.stream}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Interests</Label>
                  <div className="flex flex-wrap gap-1">
                    {profile.interests.map((interest, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Career Goals</Label>
                  <div className="space-y-1">
                    {profile.careerGoals.map((goal, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <Target className="h-3 w-3 text-blue-500" />
                        <span>{goal}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact & Academic Info */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Your contact details and academic background</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" value={profile.name} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="age">Age</Label>
                      <Input id="age" type="number" value={profile.age} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">Gender</Label>
                      <Select value={profile.gender}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Male">Male</SelectItem>
                          <SelectItem value="Female">Female</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="location">Location</Label>
                      <Input id="location" value={profile.location} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input id="phone" value={profile.phone} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" value={profile.email} />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Phone className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">{profile.phone}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">{profile.email}</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-medium">Academic Performance</Label>
                        <div className="mt-2 space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Class 10</span>
                            <span className="font-medium">{profile.academicHistory.class10Percentage}%</span>
                          </div>
                          {profile.academicHistory.class12Percentage && (
                            <div className="flex justify-between text-sm">
                              <span>Class 12</span>
                              <span className="font-medium">{profile.academicHistory.class12Percentage}%</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="academic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Academic History</CardTitle>
              <CardDescription>Your educational background and subjects</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Current Education</Label>
                    <div className="mt-2 p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen className="h-5 w-5 text-blue-600" />
                        <span className="font-medium">{profile.currentClass}</span>
                      </div>
                      <p className="text-sm text-gray-600">Stream: {profile.stream}</p>
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium">Subjects</Label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {profile.academicHistory.subjects.map((subject, index) => (
                        <Badge key={index} variant="outline">
                          {subject}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">Academic Performance</Label>
                    <div className="mt-2 space-y-3">
                      <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div>
                          <p className="font-medium">Class 10</p>
                          <p className="text-sm text-gray-600">Board Examination</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-600">
                            {profile.academicHistory.class10Percentage}%
                          </p>
                          <p className="text-xs text-gray-500">Excellent</p>
                        </div>
                      </div>

                      {profile.academicHistory.class12Percentage && (
                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                          <div>
                            <p className="font-medium">Class 12</p>
                            <p className="text-sm text-gray-600">Board Examination</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-blue-600">
                              {profile.academicHistory.class12Percentage}%
                            </p>
                            <p className="text-xs text-gray-500">Very Good</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-500" />
                AI-Powered Recommendations
              </CardTitle>
              <CardDescription>Personalized suggestions based on your profile and interests</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {aiRecommendations.map((rec, index) => (
                  <Card key={index} className="border-l-4 border-l-blue-500">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="text-xs">
                          {rec.type}
                        </Badge>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3 text-green-500" />
                          <span className="text-xs font-medium text-green-600">{rec.confidence}% match</span>
                        </div>
                      </div>
                      <CardTitle className="text-lg">{rec.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-sm text-gray-600 mb-3">{rec.reason}</p>
                      <Button size="sm" className="w-full">
                        {rec.action}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Learning Progress</CardTitle>
              <CardDescription>Track your academic progress and goals</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {learningProgress.map((subject, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="font-medium">{subject.subject}</Label>
                      <span className="text-sm text-gray-600">
                        {subject.progress}% / {subject.target}%
                      </span>
                    </div>
                    <div className="space-y-1">
                      <Progress value={subject.progress} className="h-2" />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Current: {subject.progress}%</span>
                        <span>Target: {subject.target}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
