"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts"
import {
  Users,
  TrendingUp,
  BookOpen,
  Award,
  Download,
  Eye,
  Target,
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react"

export function AnalyticsDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState("last-30-days")
  const [selectedRegion, setSelectedRegion] = useState("all-india")

  // Mock data for analytics
  const overviewStats = [
    {
      title: "Total Active Users",
      value: "2,45,678",
      change: "+12.5%",
      trend: "up",
      icon: Users,
      description: "Students actively using the platform",
    },
    {
      title: "Aptitude Tests Taken",
      value: "89,432",
      change: "+8.3%",
      trend: "up",
      icon: Target,
      description: "Career assessments completed",
    },
    {
      title: "College Applications",
      value: "45,789",
      change: "+15.2%",
      trend: "up",
      icon: BookOpen,
      description: "Applications submitted through platform",
    },
    {
      title: "Scholarships Applied",
      value: "23,456",
      change: "+22.1%",
      trend: "up",
      icon: Award,
      description: "Scholarship applications facilitated",
    },
  ]

  const userGrowthData = [
    { month: "Jan", users: 45000, newUsers: 8500 },
    { month: "Feb", users: 52000, newUsers: 9200 },
    { month: "Mar", users: 61000, newUsers: 10800 },
    { month: "Apr", users: 73000, newUsers: 12500 },
    { month: "May", users: 89000, newUsers: 15200 },
    { month: "Jun", users: 108000, newUsers: 18900 },
    { month: "Jul", users: 132000, newUsers: 23400 },
    { month: "Aug", users: 162000, newUsers: 28700 },
    { month: "Sep", users: 198000, newUsers: 34200 },
    { month: "Oct", users: 245000, newUsers: 42100 },
  ]

  const streamDistribution = [
    { name: "Science", value: 45, students: 110250, color: "#3B82F6" },
    { name: "Commerce", value: 28, students: 68789, color: "#10B981" },
    { name: "Arts", value: 18, students: 44222, color: "#8B5CF6" },
    { name: "Vocational", value: 9, students: 22117, color: "#F59E0B" },
  ]

  const regionalData = [
    { state: "Uttar Pradesh", users: 45678, colleges: 234, scholarships: 1234 },
    { state: "Maharashtra", users: 38945, colleges: 189, scholarships: 987 },
    { state: "Bihar", users: 34567, colleges: 156, scholarships: 876 },
    { state: "West Bengal", users: 29876, colleges: 145, scholarships: 765 },
    { state: "Rajasthan", users: 25432, colleges: 123, scholarships: 654 },
    { state: "Madhya Pradesh", users: 23456, colleges: 112, scholarships: 543 },
    { state: "Tamil Nadu", users: 21345, colleges: 98, scholarships: 432 },
    { state: "Karnataka", users: 19876, colleges: 87, scholarships: 321 },
  ]

  const engagementData = [
    { feature: "Aptitude Test", usage: 89, satisfaction: 4.6 },
    { feature: "College Directory", usage: 76, satisfaction: 4.4 },
    { feature: "Career Mapping", usage: 68, satisfaction: 4.5 },
    { feature: "AI Mentor", usage: 54, satisfaction: 4.7 },
    { feature: "Scholarship Hub", usage: 43, satisfaction: 4.3 },
    { feature: "Resources Library", usage: 38, satisfaction: 4.2 },
    { feature: "Timeline Tracker", usage: 32, satisfaction: 4.1 },
  ]

  const outcomeMetrics = [
    { metric: "College Admission Success Rate", value: "78%", target: "75%", status: "achieved" },
    { metric: "Scholarship Award Rate", value: "34%", target: "30%", status: "achieved" },
    { metric: "Career Path Clarity", value: "82%", target: "80%", status: "achieved" },
    { metric: "Platform Satisfaction", value: "4.5/5", target: "4.0/5", status: "achieved" },
    { metric: "Rural Student Reach", value: "42%", target: "50%", status: "in-progress" },
    { metric: "Female Participation", value: "46%", target: "50%", status: "in-progress" },
  ]

  const COLORS = ["#3B82F6", "#10B981", "#8B5CF6", "#F59E0B"]

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600">Real-time insights for educational policymakers</p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last-7-days">Last 7 days</SelectItem>
              <SelectItem value="last-30-days">Last 30 days</SelectItem>
              <SelectItem value="last-90-days">Last 90 days</SelectItem>
              <SelectItem value="last-year">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedRegion} onValueChange={setSelectedRegion}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all-india">All India</SelectItem>
              <SelectItem value="north">North India</SelectItem>
              <SelectItem value="south">South India</SelectItem>
              <SelectItem value="east">East India</SelectItem>
              <SelectItem value="west">West India</SelectItem>
            </SelectContent>
          </Select>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {overviewStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
                </div>
                <div className="flex flex-col items-end">
                  <stat.icon className="h-8 w-8 text-blue-600 mb-2" />
                  <Badge variant={stat.trend === "up" ? "default" : "secondary"} className="text-xs">
                    {stat.change}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="demographics">Demographics</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
          <TabsTrigger value="outcomes">Outcomes</TabsTrigger>
          <TabsTrigger value="regional">Regional</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User Growth Chart */}
            <Card>
              <CardHeader>
                <CardTitle>User Growth Trend</CardTitle>
                <CardDescription>Monthly active users and new registrations</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={userGrowthData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="users"
                      stackId="1"
                      stroke="#3B82F6"
                      fill="#3B82F6"
                      fillOpacity={0.6}
                    />
                    <Area
                      type="monotone"
                      dataKey="newUsers"
                      stackId="2"
                      stroke="#10B981"
                      fill="#10B981"
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Stream Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Stream Distribution</CardTitle>
                <CardDescription>Student preferences across academic streams</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={streamDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {streamDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  {streamDistribution.map((stream, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stream.color }}></div>
                      <div>
                        <p className="text-sm font-medium">{stream.name}</p>
                        <p className="text-xs text-gray-500">{stream.students.toLocaleString()} students</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="demographics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Age Distribution</CardTitle>
                <CardDescription>User age groups across the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={[
                      { age: "15-16", students: 45678, percentage: 18.6 },
                      { age: "17-18", students: 89234, percentage: 36.3 },
                      { age: "19-20", students: 67891, percentage: 27.6 },
                      { age: "21-22", students: 32456, percentage: 13.2 },
                      { age: "23+", students: 10389, percentage: 4.3 },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="age" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="students" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Gender Distribution</CardTitle>
                <CardDescription>Platform usage by gender</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Male</span>
                    <span className="text-sm text-gray-600">54% (132,666 students)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: "54%" }}></div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Female</span>
                    <span className="text-sm text-gray-600">46% (113,012 students)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-pink-600 h-2 rounded-full" style={{ width: "46%" }}></div>
                  </div>

                  <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm font-medium text-yellow-800">Policy Insight</span>
                    </div>
                    <p className="text-sm text-yellow-700 mt-1">
                      Female participation is below the 50% target. Consider targeted outreach programs for girls'
                      education.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Feature Usage & Satisfaction</CardTitle>
              <CardDescription>How students interact with different platform features</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={engagementData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="feature" type="category" width={120} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="usage" fill="#3B82F6" name="Usage %" />
                  <Bar dataKey="satisfaction" fill="#10B981" name="Satisfaction (1-5)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Daily Active Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">89,432</div>
                <p className="text-sm text-gray-600">Average session: 24 minutes</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Peak Usage Hours
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">6-9 PM</div>
                <p className="text-sm text-gray-600">Evening study hours</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Retention Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">76%</div>
                <p className="text-sm text-gray-600">30-day retention</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="outcomes" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Key Performance Indicators</CardTitle>
              <CardDescription>Measuring the impact of the career guidance platform</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {outcomeMetrics.map((metric, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <h3 className="font-medium">{metric.metric}</h3>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-2xl font-bold text-blue-600">{metric.value}</span>
                        <span className="text-sm text-gray-600">Target: {metric.target}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {metric.status === "achieved" ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <Clock className="h-5 w-5 text-yellow-500" />
                      )}
                      <Badge variant={metric.status === "achieved" ? "default" : "secondary"}>
                        {metric.status === "achieved" ? "Achieved" : "In Progress"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Success Stories</CardTitle>
                <CardDescription>Platform impact on student outcomes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-medium text-green-800">College Admissions</h4>
                  <p className="text-2xl font-bold text-green-600">45,789</p>
                  <p className="text-sm text-green-700">Students successfully admitted to colleges</p>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-800">Scholarships Awarded</h4>
                  <p className="text-2xl font-bold text-blue-600">₹12.4 Cr</p>
                  <p className="text-sm text-blue-700">Total scholarship amount facilitated</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-medium text-purple-800">Career Clarity</h4>
                  <p className="text-2xl font-bold text-purple-600">82%</p>
                  <p className="text-sm text-purple-700">Students report improved career direction</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Areas for Improvement</CardTitle>
                <CardDescription>Policy recommendations based on data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
                  <h4 className="font-medium text-yellow-800">Rural Outreach</h4>
                  <p className="text-sm text-yellow-700">
                    Only 42% rural student participation. Recommend mobile awareness campaigns and local language
                    support.
                  </p>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-400">
                  <h4 className="font-medium text-orange-800">Digital Divide</h4>
                  <p className="text-sm text-orange-700">
                    Low smartphone penetration in remote areas. Consider offline resources and community centers.
                  </p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg border-l-4 border-red-400">
                  <h4 className="font-medium text-red-800">Vocational Stream</h4>
                  <p className="text-sm text-red-700">
                    Only 9% students choose vocational courses. Need better awareness about skill-based careers.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="regional" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>State-wise Performance</CardTitle>
              <CardDescription>Regional adoption and usage patterns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {regionalData.map((state, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-medium">{state.state}</h3>
                        <p className="text-sm text-gray-600">{state.users.toLocaleString()} active users</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <p className="font-medium">{state.colleges}</p>
                        <p className="text-gray-600">Colleges</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium">{state.scholarships}</p>
                        <p className="text-gray-600">Scholarships</p>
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
