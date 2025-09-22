"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { ArrowLeft, TrendingUp, Users, IndianRupee, Clock, BookOpen, Briefcase } from "lucide-react"

interface CareerDetailsProps {
  career: any
  onBack: () => void
}

export function CareerDetails({ career, onBack }: CareerDetailsProps) {
  const getGrowthScore = (growth: string) => {
    switch (growth) {
      case "High":
        return 85
      case "Medium":
        return 60
      case "Low":
        return 35
      default:
        return 50
    }
  }

  const getDemandScore = (demand: string) => {
    switch (demand) {
      case "High":
        return 90
      case "Medium":
        return 65
      case "Low":
        return 40
      default:
        return 50
    }
  }

  return (
    <div className="container mx-auto px-4 max-w-6xl">
      <div className="mb-6">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Career Mapping
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="p-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-balance mb-2">{career.degree}</h1>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center text-muted-foreground">
                      <Clock className="w-4 h-4 mr-2" />
                      {career.duration}
                    </div>
                    <Badge className="bg-accent text-accent-foreground">Undergraduate</Badge>
                  </div>
                </div>
              </div>

              <p className="text-muted-foreground mb-6">
                This degree program offers comprehensive knowledge and practical skills in the field, preparing students
                for diverse career opportunities in both government and private sectors. The curriculum is designed to
                meet industry standards and academic excellence.
              </p>

              <div className="grid md:grid-cols-3 gap-4">
                <Card className="p-4 text-center">
                  <Users className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                  <h3 className="font-semibold">Government Jobs</h3>
                  <p className="text-sm text-muted-foreground">
                    {career.careers.find((c: any) => c.category === "Government Jobs")?.options.length || 0}{" "}
                    opportunities
                  </p>
                </Card>
                <Card className="p-4 text-center">
                  <Briefcase className="w-8 h-8 mx-auto mb-2 text-green-600" />
                  <h3 className="font-semibold">Private Sector</h3>
                  <p className="text-sm text-muted-foreground">
                    {career.careers.find((c: any) => c.category === "Private Sector")?.options.length || 0}{" "}
                    opportunities
                  </p>
                </Card>
                <Card className="p-4 text-center">
                  <BookOpen className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                  <h3 className="font-semibold">Higher Education</h3>
                  <p className="text-sm text-muted-foreground">
                    {career.careers.find((c: any) => c.category === "Higher Education")?.options.length || 0} pathways
                  </p>
                </Card>
              </div>
            </Card>

            <Tabs defaultValue="government" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="government">Government Jobs</TabsTrigger>
                <TabsTrigger value="private">Private Sector</TabsTrigger>
                <TabsTrigger value="education">Higher Education</TabsTrigger>
              </TabsList>

              {career.careers.map((category: any, index: number) => (
                <TabsContent
                  key={index}
                  value={
                    category.category === "Government Jobs"
                      ? "government"
                      : category.category === "Private Sector"
                        ? "private"
                        : "education"
                  }
                  className="space-y-4"
                >
                  <div className="grid gap-4">
                    {category.options.map((option: any, optionIndex: number) => (
                      <Card key={optionIndex} className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-balance">{option.name}</h3>
                            <div className="flex items-center gap-4 mt-2">
                              <div className="flex items-center text-muted-foreground">
                                <IndianRupee className="w-4 h-4 mr-1" />
                                <span className="text-sm">{option.salary}</span>
                              </div>
                              <Badge variant={option.demand === "High" ? "default" : "secondary"} className="text-xs">
                                {option.demand} Demand
                              </Badge>
                            </div>
                          </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <h4 className="font-medium mb-3">Growth Potential</h4>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Career Growth</span>
                                <span>{option.growth}</span>
                              </div>
                              <Progress value={getGrowthScore(option.growth)} className="h-2" />
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium mb-3">Market Demand</h4>
                            <div className="space-y-2">
                              <div className="flex justify-between text-sm">
                                <span>Job Availability</span>
                                <span>{option.demand}</span>
                              </div>
                              <Progress value={getDemandScore(option.demand)} className="h-2" />
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t">
                          <h4 className="font-medium mb-2">Key Requirements:</h4>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            <li>• Strong academic background in relevant subjects</li>
                            <li>
                              •{" "}
                              {category.category === "Government Jobs"
                                ? "Competitive exam preparation"
                                : "Industry-relevant skills"}
                            </li>
                            <li>
                              •{" "}
                              {category.category === "Higher Education"
                                ? "Research aptitude"
                                : "Professional communication skills"}
                            </li>
                          </ul>
                        </div>
                      </Card>
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm">Total Career Options</span>
                  <span className="font-medium">
                    {career.careers.reduce((total: number, category: any) => total + category.options.length, 0)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Avg. Starting Salary</span>
                  <span className="font-medium">₹3-8 LPA</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Job Market Rating</span>
                  <div className="flex items-center">
                    <TrendingUp className="w-4 h-4 mr-1 text-green-600" />
                    <span className="font-medium">Growing</span>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4">Recommended Actions</h3>
              <div className="space-y-3">
                <Button className="w-full bg-accent hover:bg-accent/90">Find Colleges</Button>
                <Button variant="outline" className="w-full bg-transparent">
                  Talk to AI Mentor
                </Button>
                <Button variant="outline" className="w-full bg-transparent">
                  View Success Stories
                </Button>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4">Related Degrees</h3>
              <div className="space-y-2">
                <div className="p-3 bg-muted rounded-lg">
                  <span className="font-medium">B.Sc. Mathematics</span>
                  <p className="text-xs text-muted-foreground">Similar career paths</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <span className="font-medium">B.Tech</span>
                  <p className="text-xs text-muted-foreground">Higher technical focus</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
