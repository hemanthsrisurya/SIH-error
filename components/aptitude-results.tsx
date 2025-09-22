"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, BookOpen, Briefcase, Wrench, RotateCcw, ArrowRight } from "lucide-react"
import Link from "next/link"

interface AptitudeResultsProps {
  scores: {
    science: number
    commerce: number
    arts: number
    vocational: number
  }
  onRestart: () => void
}

const streamInfo = {
  science: {
    title: "Science Stream",
    description: "Perfect for analytical minds who love problem-solving and discovery",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
    careers: ["Engineering", "Medicine", "Research", "Technology", "Pharmacy"],
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
  },
  commerce: {
    title: "Commerce Stream",
    description: "Ideal for business-minded individuals interested in economics and finance",
    subjects: ["Accountancy", "Business Studies", "Economics", "Mathematics"],
    careers: ["CA/CS", "Banking", "Business", "Finance", "Management"],
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
  },
  arts: {
    title: "Arts/Humanities Stream",
    description: "Great for creative and socially conscious individuals",
    subjects: ["History", "Political Science", "Psychology", "Literature"],
    careers: ["Civil Services", "Journalism", "Teaching", "Law", "Social Work"],
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
  },
  vocational: {
    title: "Vocational Stream",
    description: "Perfect for hands-on learners who prefer practical skills",
    subjects: ["IT", "Electronics", "Hospitality", "Agriculture"],
    careers: ["Technical Jobs", "Skilled Trades", "Entrepreneurship", "Industry"],
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
  },
}

export function AptitudeResults({ scores, onRestart }: AptitudeResultsProps) {
  const maxScore = Math.max(...Object.values(scores))
  const recommendedStream = Object.entries(scores).find(
    ([_, score]) => score === maxScore,
  )?.[0] as keyof typeof streamInfo

  const sortedStreams = Object.entries(scores)
    .sort(([, a], [, b]) => b - a)
    .map(([stream, score]) => ({ stream: stream as keyof typeof streamInfo, score }))

  const getPercentage = (score: number) => Math.round((score / 30) * 100) // 30 is max possible score

  const renderStreamIcon = (stream: keyof typeof streamInfo, className: string) => {
    switch (stream) {
      case "science":
        return <TrendingUp className={className} />
      case "commerce":
        return <Briefcase className={className} />
      case "arts":
        return <BookOpen className={className} />
      case "vocational":
        return <Wrench className={className} />
      default:
        return <TrendingUp className={className} />
    }
  }

  return (
    <div className="container mx-auto px-4 max-w-4xl">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <TrendingUp className="h-8 w-8 text-accent" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-balance mb-4">Your Aptitude Results</h1>
        <p className="text-lg text-muted-foreground text-pretty max-w-2xl mx-auto">
          Based on your responses, here are your personalized stream recommendations
        </p>
      </div>

      {/* Recommended Stream */}
      <Card
        className={`p-6 md:p-8 mb-8 ${streamInfo[recommendedStream].bgColor} ${streamInfo[recommendedStream].borderColor} border-2`}
      >
        <div className="flex items-start gap-4">
          <div
            className={`w-12 h-12 rounded-lg flex items-center justify-center ${streamInfo[recommendedStream].bgColor}`}
          >
            {renderStreamIcon(recommendedStream, `h-6 w-6 ${streamInfo[recommendedStream].color}`)}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h2 className="text-2xl font-bold">{streamInfo[recommendedStream].title}</h2>
              <Badge className="bg-accent text-accent-foreground">Recommended</Badge>
            </div>
            <p className="text-muted-foreground mb-4">{streamInfo[recommendedStream].description}</p>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold mb-2">Key Subjects:</h3>
                <div className="flex flex-wrap gap-2">
                  {streamInfo[recommendedStream].subjects.map((subject) => (
                    <Badge key={subject} variant="secondary">
                      {subject}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Career Opportunities:</h3>
                <div className="flex flex-wrap gap-2">
                  {streamInfo[recommendedStream].careers.map((career) => (
                    <Badge key={career} variant="outline">
                      {career}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* All Stream Scores */}
      <Card className="p-6 md:p-8 mb-8">
        <h2 className="text-xl font-bold mb-6">Your Stream Compatibility</h2>
        <div className="space-y-6">
          {sortedStreams.map(({ stream, score }, index) => {
            const info = streamInfo[stream]
            const percentage = getPercentage(score)

            return (
              <div key={stream} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {renderStreamIcon(stream, `h-5 w-5 ${info.color}`)}
                    <span className="font-medium">{info.title}</span>
                    {index === 0 && <Badge variant="secondary">Best Match</Badge>}
                  </div>
                  <span className="text-sm font-medium">{percentage}%</span>
                </div>
                <Progress value={percentage} className="h-2" />
              </div>
            )
          })}
        </div>
      </Card>

      {/* Next Steps */}
      <Card className="p-6 md:p-8 mb-8">
        <h2 className="text-xl font-bold mb-4">Recommended Next Steps</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <h3 className="font-semibold">Explore Further:</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Research colleges offering {streamInfo[recommendedStream].title}</li>
              <li>• Talk to professionals in your recommended careers</li>
              <li>• Consider your family's financial situation</li>
              <li>• Discuss with teachers and counselors</li>
            </ul>
          </div>
          <div className="space-y-3">
            <h3 className="font-semibold">Use Our Platform:</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• Browse government colleges near you</li>
              <li>• Explore detailed career paths</li>
              <li>• Chat with our AI mentor for guidance</li>
              <li>• Set up admission timeline reminders</li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
        <Link href="/colleges">
          <Button size="lg" className="bg-accent hover:bg-accent/90">
            Find Colleges
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
        <Link href="/careers">
          <Button size="lg" variant="outline">
            Explore Careers
          </Button>
        </Link>
        <Button size="lg" variant="outline" onClick={onRestart}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Retake Test
        </Button>
      </div>

      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Remember: This is a guidance tool. Consider multiple factors including your interests, family situation, and
          local opportunities when making your final decision.
        </p>
      </div>
    </div>
  )
}
