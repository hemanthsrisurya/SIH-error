"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TrendingUp, Briefcase, BookOpen, Wrench, ArrowRight, Users, IndianRupee, Clock } from "lucide-react"
import { CareerPathway } from "./career-pathway"
import { CareerDetails } from "./career-details"

const careerData = {
  science: {
    icon: TrendingUp,
    title: "Science Stream Careers",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    degrees: [
      {
        name: "B.Sc. Physics",
        duration: "3 years",
        careers: [
          {
            category: "Government Jobs",
            options: [
              { name: "ISRO Scientist", salary: "₹56,100 - ₹1,77,500", growth: "High", demand: "High" },
              { name: "DRDO Scientist", salary: "₹56,100 - ₹1,77,500", growth: "High", demand: "High" },
              { name: "Railway Technical Officer", salary: "₹35,400 - ₹1,12,400", growth: "Medium", demand: "High" },
            ],
          },
          {
            category: "Private Sector",
            options: [
              { name: "Research Analyst", salary: "₹3-8 LPA", growth: "High", demand: "Medium" },
              { name: "Quality Control Analyst", salary: "₹2.5-6 LPA", growth: "Medium", demand: "High" },
              { name: "Technical Writer", salary: "₹3-7 LPA", growth: "Medium", demand: "Medium" },
            ],
          },
          {
            category: "Higher Education",
            options: [
              { name: "M.Sc. Physics", salary: "Foundation for PhD", growth: "High", demand: "Medium" },
              { name: "M.Tech", salary: "₹6-15 LPA after completion", growth: "High", demand: "High" },
              { name: "MBA", salary: "₹8-25 LPA", growth: "High", demand: "High" },
            ],
          },
        ],
      },
      {
        name: "B.Sc. Chemistry",
        duration: "3 years",
        careers: [
          {
            category: "Government Jobs",
            options: [
              { name: "Food Inspector", salary: "₹25,500 - ₹81,100", growth: "Medium", demand: "High" },
              { name: "Lab Technician", salary: "₹19,900 - ₹63,200", growth: "Medium", demand: "High" },
              { name: "Environmental Officer", salary: "₹35,400 - ₹1,12,400", growth: "High", demand: "High" },
            ],
          },
          {
            category: "Private Sector",
            options: [
              { name: "Pharmaceutical Analyst", salary: "₹3-7 LPA", growth: "High", demand: "High" },
              { name: "Chemical Engineer", salary: "₹4-10 LPA", growth: "High", demand: "Medium" },
              { name: "Quality Assurance", salary: "₹3-8 LPA", growth: "Medium", demand: "High" },
            ],
          },
          {
            category: "Higher Education",
            options: [
              { name: "M.Sc. Chemistry", salary: "Foundation for research", growth: "High", demand: "Medium" },
              { name: "M.Pharm", salary: "₹5-12 LPA", growth: "High", demand: "High" },
              { name: "PhD Chemistry", salary: "Research career", growth: "High", demand: "Low" },
            ],
          },
        ],
      },
    ],
  },
  commerce: {
    icon: Briefcase,
    title: "Commerce Stream Careers",
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    degrees: [
      {
        name: "B.Com",
        duration: "3 years",
        careers: [
          {
            category: "Government Jobs",
            options: [
              { name: "Bank PO", salary: "₹23,700 - ₹42,020", growth: "High", demand: "High" },
              { name: "Income Tax Officer", salary: "₹44,900 - ₹1,42,400", growth: "Medium", demand: "High" },
              { name: "Customs Officer", salary: "₹44,900 - ₹1,42,400", growth: "Medium", demand: "Medium" },
            ],
          },
          {
            category: "Private Sector",
            options: [
              { name: "Chartered Accountant", salary: "₹6-25 LPA", growth: "High", demand: "High" },
              { name: "Financial Analyst", salary: "₹4-12 LPA", growth: "High", demand: "High" },
              { name: "Investment Banker", salary: "₹8-30 LPA", growth: "High", demand: "Medium" },
            ],
          },
          {
            category: "Higher Education",
            options: [
              { name: "M.Com", salary: "Foundation for teaching", growth: "Medium", demand: "Medium" },
              { name: "MBA Finance", salary: "₹8-25 LPA", growth: "High", demand: "High" },
              { name: "CA/CS/CMA", salary: "₹6-25 LPA", growth: "High", demand: "High" },
            ],
          },
        ],
      },
      {
        name: "BBA",
        duration: "3 years",
        careers: [
          {
            category: "Government Jobs",
            options: [
              { name: "Management Trainee", salary: "₹25,500 - ₹81,100", growth: "High", demand: "Medium" },
              { name: "Administrative Officer", salary: "₹35,400 - ₹1,12,400", growth: "Medium", demand: "High" },
              { name: "Project Coordinator", salary: "₹25,500 - ₹81,100", growth: "Medium", demand: "Medium" },
            ],
          },
          {
            category: "Private Sector",
            options: [
              { name: "Business Analyst", salary: "₹4-10 LPA", growth: "High", demand: "High" },
              { name: "Marketing Manager", salary: "₹5-15 LPA", growth: "High", demand: "High" },
              { name: "Operations Manager", salary: "₹6-18 LPA", growth: "High", demand: "High" },
            ],
          },
          {
            category: "Higher Education",
            options: [
              { name: "MBA", salary: "₹8-25 LPA", growth: "High", demand: "High" },
              { name: "PGDM", salary: "₹6-20 LPA", growth: "High", demand: "High" },
              { name: "M.Com", salary: "Teaching/Research", growth: "Medium", demand: "Medium" },
            ],
          },
        ],
      },
    ],
  },
  arts: {
    icon: BookOpen,
    title: "Arts/Humanities Careers",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    degrees: [
      {
        name: "B.A. Political Science",
        duration: "3 years",
        careers: [
          {
            category: "Government Jobs",
            options: [
              { name: "IAS Officer", salary: "₹56,100 - ₹2,50,000", growth: "High", demand: "High" },
              { name: "IPS Officer", salary: "₹56,100 - ₹2,25,000", growth: "High", demand: "High" },
              { name: "Foreign Service Officer", salary: "₹56,100 - ₹2,05,400", growth: "High", demand: "Medium" },
            ],
          },
          {
            category: "Private Sector",
            options: [
              { name: "Journalist", salary: "₹3-12 LPA", growth: "Medium", demand: "Medium" },
              { name: "Policy Analyst", salary: "₹4-10 LPA", growth: "High", demand: "Medium" },
              { name: "NGO Program Manager", salary: "₹3-8 LPA", growth: "Medium", demand: "Medium" },
            ],
          },
          {
            category: "Higher Education",
            options: [
              { name: "M.A. Political Science", salary: "Teaching/Research", growth: "Medium", demand: "Medium" },
              { name: "LLB", salary: "₹3-15 LPA", growth: "High", demand: "High" },
              { name: "MBA Public Policy", salary: "₹6-18 LPA", growth: "High", demand: "Medium" },
            ],
          },
        ],
      },
      {
        name: "B.A. Psychology",
        duration: "3 years",
        careers: [
          {
            category: "Government Jobs",
            options: [
              { name: "Clinical Psychologist", salary: "₹25,500 - ₹81,100", growth: "High", demand: "High" },
              { name: "Counselor", salary: "₹19,900 - ₹63,200", growth: "High", demand: "High" },
              { name: "HR Officer", salary: "₹25,500 - ₹81,100", growth: "Medium", demand: "High" },
            ],
          },
          {
            category: "Private Sector",
            options: [
              { name: "HR Manager", salary: "₹4-12 LPA", growth: "High", demand: "High" },
              { name: "Organizational Psychologist", salary: "₹5-15 LPA", growth: "High", demand: "Medium" },
              { name: "Market Research Analyst", salary: "₹3-8 LPA", growth: "Medium", demand: "High" },
            ],
          },
          {
            category: "Higher Education",
            options: [
              { name: "M.A. Psychology", salary: "Specialization", growth: "High", demand: "High" },
              { name: "M.Phil Psychology", salary: "Clinical practice", growth: "High", demand: "Medium" },
              { name: "PhD Psychology", salary: "Research/Teaching", growth: "Medium", demand: "Low" },
            ],
          },
        ],
      },
    ],
  },
  vocational: {
    icon: Wrench,
    title: "Vocational Stream Careers",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    degrees: [
      {
        name: "Diploma in IT",
        duration: "2-3 years",
        careers: [
          {
            category: "Government Jobs",
            options: [
              { name: "Computer Operator", salary: "₹19,900 - ₹63,200", growth: "Medium", demand: "High" },
              { name: "IT Support Specialist", salary: "₹25,500 - ₹81,100", growth: "High", demand: "High" },
              { name: "Data Entry Operator", salary: "₹15,000 - ₹35,000", growth: "Low", demand: "High" },
            ],
          },
          {
            category: "Private Sector",
            options: [
              { name: "Software Developer", salary: "₹3-8 LPA", growth: "High", demand: "High" },
              { name: "Web Developer", salary: "₹2.5-7 LPA", growth: "High", demand: "High" },
              { name: "System Administrator", salary: "₹3-9 LPA", growth: "Medium", demand: "High" },
            ],
          },
          {
            category: "Higher Education",
            options: [
              { name: "B.Tech CSE", salary: "₹4-15 LPA", growth: "High", demand: "High" },
              { name: "BCA", salary: "₹3-8 LPA", growth: "High", demand: "High" },
              { name: "Certification Courses", salary: "Skill enhancement", growth: "High", demand: "High" },
            ],
          },
        ],
      },
      {
        name: "Hotel Management",
        duration: "3 years",
        careers: [
          {
            category: "Government Jobs",
            options: [
              { name: "Tourism Officer", salary: "₹25,500 - ₹81,100", growth: "Medium", demand: "Medium" },
              { name: "Catering Officer", salary: "₹19,900 - ₹63,200", growth: "Medium", demand: "Medium" },
              { name: "Food Inspector", salary: "₹25,500 - ₹81,100", growth: "Medium", demand: "High" },
            ],
          },
          {
            category: "Private Sector",
            options: [
              { name: "Hotel Manager", salary: "₹4-12 LPA", growth: "High", demand: "High" },
              { name: "Event Manager", salary: "₹3-10 LPA", growth: "High", demand: "High" },
              { name: "Restaurant Manager", salary: "₹3-8 LPA", growth: "Medium", demand: "High" },
            ],
          },
          {
            category: "Higher Education",
            options: [
              { name: "MBA Hospitality", salary: "₹6-18 LPA", growth: "High", demand: "Medium" },
              { name: "Specialized Certifications", salary: "Skill enhancement", growth: "Medium", demand: "High" },
              { name: "International Programs", salary: "Global opportunities", growth: "High", demand: "Medium" },
            ],
          },
        ],
      },
    ],
  },
}

export function CareerMapping() {
  const [selectedStream, setSelectedStream] = useState<keyof typeof careerData>("science")
  const [selectedCareer, setSelectedCareer] = useState<any>(null)

  if (selectedCareer) {
    return <CareerDetails career={selectedCareer} onBack={() => setSelectedCareer(null)} />
  }

  return (
    <div className="container mx-auto px-4 max-w-7xl">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <TrendingUp className="h-8 w-8 text-accent" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-balance mb-4">Course-to-Career Mapping</h1>
        <p className="text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
          Explore detailed career paths for each degree, including government jobs, private sector opportunities, and
          higher education options
        </p>
      </div>

      <Tabs value={selectedStream} onValueChange={(value) => setSelectedStream(value as keyof typeof careerData)}>
        <TabsList className="grid w-full grid-cols-4 mb-8">
          <TabsTrigger value="science" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Science
          </TabsTrigger>
          <TabsTrigger value="commerce" className="flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            Commerce
          </TabsTrigger>
          <TabsTrigger value="arts" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Arts
          </TabsTrigger>
          <TabsTrigger value="vocational" className="flex items-center gap-2">
            <Wrench className="w-4 h-4" />
            Vocational
          </TabsTrigger>
        </TabsList>

        {Object.entries(careerData).map(([streamKey, streamData]) => (
          <TabsContent key={streamKey} value={streamKey} className="space-y-8">
            <Card className={`p-6 ${streamData.bgColor} ${streamData.borderColor} border-2`}>
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${streamData.bgColor}`}>
                  <streamData.icon className={`h-6 w-6 ${streamData.color}`} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{streamData.title}</h2>
                  <p className="text-muted-foreground">
                    Discover the career opportunities available in {streamKey} stream
                  </p>
                </div>
              </div>
            </Card>

            <div className="grid lg:grid-cols-2 gap-8">
              {streamData.degrees.map((degree, index) => (
                <Card key={index} className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-xl font-bold text-balance">{degree.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">{degree.duration}</span>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedCareer({ degree: degree.name, ...degree })}
                    >
                      View Details
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-6">
                    {degree.careers.map((category, categoryIndex) => (
                      <div key={categoryIndex}>
                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                          {category.category === "Government Jobs" && <Users className="w-4 h-4 text-blue-600" />}
                          {category.category === "Private Sector" && <Briefcase className="w-4 h-4 text-green-600" />}
                          {category.category === "Higher Education" && <BookOpen className="w-4 h-4 text-purple-600" />}
                          {category.category}
                        </h4>
                        <div className="space-y-2">
                          {category.options.slice(0, 3).map((option, optionIndex) => (
                            <div
                              key={optionIndex}
                              className="flex items-center justify-between p-3 bg-muted rounded-lg"
                            >
                              <div>
                                <span className="font-medium">{option.name}</span>
                                <div className="flex items-center gap-4 mt-1">
                                  <div className="flex items-center text-sm text-muted-foreground">
                                    <IndianRupee className="w-3 h-3 mr-1" />
                                    {option.salary}
                                  </div>
                                  <Badge
                                    variant={option.demand === "High" ? "default" : "secondary"}
                                    className="text-xs"
                                  >
                                    {option.demand} Demand
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>

            <CareerPathway streamData={streamData} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
