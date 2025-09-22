"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calendar, Bell, Clock, AlertCircle, CheckCircle, Plus, Filter } from "lucide-react"
import { TimelineCalendar } from "./timeline-calendar"
import { NotificationCenter } from "./notification-center"

const timelineEvents = [
  {
    id: 1,
    title: "CBSE Class 12 Results",
    date: "2024-05-13",
    time: "12:00 PM",
    type: "result",
    category: "Board Exams",
    status: "completed",
    description: "CBSE Class 12 board examination results declaration",
    importance: "high",
    actionRequired: false,
  },
  {
    id: 2,
    title: "DU Admission Registration Opens",
    date: "2024-05-15",
    time: "10:00 AM",
    type: "admission",
    category: "College Admission",
    status: "upcoming",
    description: "Delhi University undergraduate admission registration begins",
    importance: "high",
    actionRequired: true,
    daysLeft: 3,
  },
  {
    id: 3,
    title: "JEE Main Application Deadline",
    date: "2024-05-20",
    time: "11:59 PM",
    type: "deadline",
    category: "Entrance Exam",
    status: "urgent",
    description: "Last date to apply for JEE Main 2024 Session 2",
    importance: "critical",
    actionRequired: true,
    daysLeft: 8,
  },
  {
    id: 4,
    title: "NEET UG Exam Date",
    date: "2024-05-25",
    time: "2:00 PM",
    type: "exam",
    category: "Entrance Exam",
    status: "upcoming",
    description: "National Eligibility cum Entrance Test for Undergraduate",
    importance: "high",
    actionRequired: true,
    daysLeft: 13,
  },
  {
    id: 5,
    title: "Merit Scholarship Application",
    date: "2024-05-30",
    time: "5:00 PM",
    type: "scholarship",
    category: "Financial Aid",
    status: "upcoming",
    description: "State government merit-based scholarship application deadline",
    importance: "medium",
    actionRequired: true,
    daysLeft: 18,
  },
  {
    id: 6,
    title: "Counseling Registration - Engineering",
    date: "2024-06-05",
    time: "9:00 AM",
    type: "counseling",
    category: "Admission Process",
    status: "upcoming",
    description: "Engineering college counseling registration opens",
    importance: "high",
    actionRequired: true,
    daysLeft: 24,
  },
  {
    id: 7,
    title: "Document Verification",
    date: "2024-06-10",
    time: "10:00 AM",
    type: "verification",
    category: "Admission Process",
    status: "upcoming",
    description: "Original document verification for college admission",
    importance: "medium",
    actionRequired: true,
    daysLeft: 29,
  },
  {
    id: 8,
    title: "First Merit List Release",
    date: "2024-06-15",
    time: "3:00 PM",
    type: "result",
    category: "College Admission",
    status: "upcoming",
    description: "First merit list for undergraduate admissions",
    importance: "high",
    actionRequired: false,
    daysLeft: 34,
  },
]

const notifications = [
  {
    id: 1,
    title: "Admission Deadline Approaching",
    message: "DU admission registration closes in 3 days. Complete your application now!",
    type: "warning",
    timestamp: "2 hours ago",
    read: false,
    actionUrl: "/colleges",
  },
  {
    id: 2,
    title: "New Scholarship Available",
    message: "Central Government has announced new scholarship for SC/ST students. Apply before May 30th.",
    type: "info",
    timestamp: "5 hours ago",
    read: false,
    actionUrl: "/scholarships",
  },
  {
    id: 3,
    title: "Exam Reminder",
    message: "NEET UG exam is in 13 days. Have you downloaded your admit card?",
    type: "reminder",
    timestamp: "1 day ago",
    read: true,
    actionUrl: "/exams",
  },
  {
    id: 4,
    title: "Document Checklist",
    message:
      "Prepare these documents for college admission: Class 12 marksheet, transfer certificate, character certificate.",
    type: "info",
    timestamp: "2 days ago",
    read: true,
    actionUrl: "/documents",
  },
]

export function TimelineDashboard() {
  const [selectedFilter, setSelectedFilter] = useState("all")
  const [activeTab, setActiveTab] = useState("timeline")

  const filteredEvents = timelineEvents.filter((event) => {
    if (selectedFilter === "all") return true
    if (selectedFilter === "urgent") return event.status === "urgent" || event.daysLeft <= 7
    if (selectedFilter === "upcoming") return event.status === "upcoming"
    if (selectedFilter === "completed") return event.status === "completed"
    return event.category.toLowerCase().includes(selectedFilter.toLowerCase())
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200"
      case "urgent":
        return "bg-red-100 text-red-800 border-red-200"
      case "upcoming":
        return "bg-blue-100 text-blue-800 border-blue-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "exam":
        return <Clock className="w-4 h-4" />
      case "deadline":
        return <AlertCircle className="w-4 h-4" />
      case "result":
        return <CheckCircle className="w-4 h-4" />
      case "admission":
        return <Calendar className="w-4 h-4" />
      default:
        return <Bell className="w-4 h-4" />
    }
  }

  return (
    <div className="container mx-auto px-4 max-w-7xl">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Calendar className="h-8 w-8 text-accent" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-balance mb-4">Timeline & Notifications</h1>
        <p className="text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
          Never miss important admission dates, scholarship deadlines, or entrance exam schedules
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="notifications">
            Notifications
            {notifications.filter((n) => !n.read).length > 0 && (
              <Badge className="ml-2 bg-red-500 text-white text-xs">
                {notifications.filter((n) => !n.read).length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="space-y-6">
          {/* Quick Stats */}
          <div className="grid md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-red-600">
                {timelineEvents.filter((e) => e.status === "urgent" || e.daysLeft <= 7).length}
              </div>
              <div className="text-sm text-muted-foreground">Urgent Items</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {timelineEvents.filter((e) => e.status === "upcoming").length}
              </div>
              <div className="text-sm text-muted-foreground">Upcoming Events</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">
                {timelineEvents.filter((e) => e.status === "completed").length}
              </div>
              <div className="text-sm text-muted-foreground">Completed</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-purple-600">
                {timelineEvents.filter((e) => e.actionRequired).length}
              </div>
              <div className="text-sm text-muted-foreground">Action Required</div>
            </Card>
          </div>

          {/* Filters */}
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Filter Events</h3>
              <Button variant="outline" size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Add Event
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {["all", "urgent", "upcoming", "completed", "admission", "exam", "scholarship", "deadline"].map(
                (filter) => (
                  <Button
                    key={filter}
                    variant={selectedFilter === filter ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedFilter(filter)}
                    className={selectedFilter === filter ? "bg-accent hover:bg-accent/90" : "bg-transparent"}
                  >
                    <Filter className="mr-2 h-3 w-3" />
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </Button>
                ),
              )}
            </div>
          </Card>

          {/* Timeline Events */}
          <div className="space-y-4">
            {filteredEvents.map((event, index) => (
              <Card key={event.id} className="p-6">
                <div className="flex items-start gap-4">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusColor(event.status)}`}
                  >
                    {getTypeIcon(event.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-lg text-balance">{event.title}</h3>
                        <div className="flex items-center gap-4 mt-1">
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Calendar className="w-4 h-4 mr-1" />
                            {new Date(event.date).toLocaleDateString("en-IN", {
                              weekday: "long",
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </div>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Clock className="w-4 h-4 mr-1" />
                            {event.time}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {event.daysLeft && event.daysLeft <= 7 && (
                          <Badge variant="destructive" className="text-xs">
                            {event.daysLeft} days left
                          </Badge>
                        )}
                        {event.daysLeft && event.daysLeft > 7 && (
                          <Badge variant="secondary" className="text-xs">
                            {event.daysLeft} days left
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {event.category}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-muted-foreground text-pretty mb-4">{event.description}</p>
                    {event.actionRequired && (
                      <div className="flex items-center gap-2">
                        <Button size="sm" className="bg-accent hover:bg-accent/90">
                          Take Action
                        </Button>
                        <Button variant="outline" size="sm" className="bg-transparent">
                          Set Reminder
                        </Button>
                        <Button variant="ghost" size="sm">
                          More Info
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="calendar">
          <TimelineCalendar events={timelineEvents} />
        </TabsContent>

        <TabsContent value="notifications">
          <NotificationCenter notifications={notifications} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
