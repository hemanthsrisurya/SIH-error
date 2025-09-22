"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, GraduationCap, Briefcase, TrendingUp } from "lucide-react"

interface CareerPathwayProps {
  streamData: {
    title: string
    color: string
    bgColor: string
    borderColor: string
  }
}

export function CareerPathway({ streamData }: CareerPathwayProps) {
  const pathwaySteps = [
    {
      stage: "Class 12",
      icon: GraduationCap,
      title: "Complete Higher Secondary",
      description: "Choose the right stream and score well in board exams",
      requirements: "60-85% depending on college",
    },
    {
      stage: "Graduation",
      icon: GraduationCap,
      title: "Bachelor's Degree",
      description: "3-4 year undergraduate program in your chosen field",
      requirements: "College admission based on merit/entrance",
    },
    {
      stage: "Entry Level",
      icon: Briefcase,
      title: "Start Career",
      description: "Begin with entry-level positions or competitive exams",
      requirements: "Skills, internships, and networking",
    },
    {
      stage: "Growth",
      icon: TrendingUp,
      title: "Career Advancement",
      description: "Gain experience, pursue higher education, or specialize",
      requirements: "Continuous learning and performance",
    },
  ]

  return (
    <Card className="p-6">
      <h3 className="text-xl font-bold mb-6">Typical Career Pathway</h3>
      <div className="relative">
        <div className="flex items-center justify-between">
          {pathwaySteps.map((step, index) => (
            <div key={index} className="flex flex-col items-center text-center max-w-48">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${streamData.bgColor} mb-3`}>
                <step.icon className={`h-6 w-6 ${streamData.color}`} />
              </div>
              <Badge variant="outline" className="mb-2">
                {step.stage}
              </Badge>
              <h4 className="font-semibold mb-2 text-balance">{step.title}</h4>
              <p className="text-sm text-muted-foreground text-pretty mb-2">{step.description}</p>
              <p className="text-xs text-muted-foreground text-pretty">{step.requirements}</p>
              {index < pathwaySteps.length - 1 && (
                <ArrowRight
                  className="absolute top-6 text-muted-foreground h-4 w-4"
                  style={{ left: `${(index + 1) * 25 - 2}%` }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
