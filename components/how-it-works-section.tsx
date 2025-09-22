import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, User, FileText, Target, TrendingUp } from "lucide-react"
import Link from "next/link"

const steps = [
  {
    number: "1",
    icon: User,
    title: "Student Onboarding",
    description: "Share your academic background and interests for personalized guidance",
    gradient: "from-blue-500 to-indigo-600",
    bgGradient: "from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950",
  },
  {
    number: "2",
    icon: FileText,
    title: "Take Assessments",
    description: "Complete aptitude tests and interest evaluations to discover your strengths",
    gradient: "from-green-500 to-emerald-600",
    bgGradient: "from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950",
  },
  {
    number: "3",
    icon: Target,
    title: "Get Recommendations",
    description: "Receive AI-powered college and career path suggestions tailored to your profile",
    gradient: "from-purple-500 to-pink-600",
    bgGradient: "from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950",
  },
  {
    number: "4",
    icon: TrendingUp,
    title: "Track Your Progress",
    description: "Monitor your academic journey with detailed analytics and milestone tracking",
    gradient: "from-orange-500 to-red-600",
    bgGradient: "from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950",
  },
]

export function HowItWorksSection() {
  return (
    <section className="py-20 px-4 bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold text-balance">
            How it Works
          </h2>
          <p className="text-xl text-muted-foreground text-pretty max-w-3xl mx-auto">
            Four simple steps to accelerate your academic growth with AI-powered guidance
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {steps.map((step, index) => (
            <Card 
              key={index}
              className={`group relative p-8 border-0 bg-gradient-to-br ${step.bgGradient} hover:scale-105 transition-all duration-300 hover:shadow-xl overflow-hidden`}
            >
              {/* Step number badge */}
              <div className={`absolute -top-4 -right-4 w-12 h-12 bg-gradient-to-r ${step.gradient} rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                {step.number}
              </div>

              {/* Background pattern */}
              <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />
              
              <div className="relative z-10 space-y-6">
                {/* Icon */}
                <div className={`w-16 h-16 bg-gradient-to-r ${step.gradient} rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-300`}>
                  <step.icon className="h-8 w-8 text-white" />
                </div>
                
                {/* Content */}
                <div className="space-y-3">
                  <h3 className="font-bold text-xl text-balance leading-tight group-hover:text-primary transition-colors">
                    {step.title}
                  </h3>
                  
                  <p className="text-muted-foreground text-sm text-pretty leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Link href="/quiz">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <p className="text-sm text-muted-foreground mt-4">
            Try hovering over the steps to see details
          </p>
        </div>
      </div>
    </section>
  )
}