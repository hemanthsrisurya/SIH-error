import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Brain, MapPin, Calendar, TrendingUp, MessageCircle, Award, Clock, Globe, ArrowRight } from "lucide-react"
import Link from "next/link"

const features = [
  {
    icon: Brain,
    title: "AI-Powered Guidance",
    description: "Discover career paths tailored to your skills with AI-driven insights and comprehensive aptitude assessments.",
    buttonText: "Take Assessment",
    href: "/quiz",
    gradient: "from-blue-500 to-indigo-600",
    bgGradient: "from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950",
  },
  {
    icon: TrendingUp,
    title: "Smart College & Course Mapping",
    description: "Get personalized college recommendations with cut-offs, eligibility, and career path mapping.",
    buttonText: "Find Colleges",
    href: "/colleges",
    gradient: "from-green-500 to-emerald-600",
    bgGradient: "from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950",
  },
  {
    icon: Award,
    title: "Check Your Academic Score",
    description: "Upload your academic records and get feedback to improve your college admission chances.",
    buttonText: "Check Score",
    href: "/analytics",
    gradient: "from-purple-500 to-pink-600",
    bgGradient: "from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950",
  },
  {
    icon: MessageCircle,
    title: "Get Course Recommendations",
    description: "AI suggests the best courses and career paths to enhance your academic journey.",
    buttonText: "Find Best Courses",
    href: "/resources",
    gradient: "from-orange-500 to-red-600",
    bgGradient: "from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950",
  },
  {
    icon: Clock,
    title: "Mock Interviews & Practice",
    description: "Get AI-driven interview feedback and career guidance to enhance your preparation skills.",
    buttonText: "Practice Now",
    href: "/mentor",
    gradient: "from-teal-500 to-cyan-600",
    bgGradient: "from-teal-50 to-cyan-50 dark:from-teal-950 dark:to-cyan-950",
  },
  {
    icon: Calendar,
    title: "Know Academic Trends",
    description: "Stay updated with admission insights, scholarship deadlines, and latest educational trends.",
    buttonText: "Explore Insights",
    href: "/timeline",
    gradient: "from-indigo-500 to-purple-600",
    bgGradient: "from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950",
  },
  {
    icon: MapPin,
    title: "Get College Matches",
    description: "AI recommends the best college opportunities and admission guidance for you.",
    buttonText: "Find Colleges",
    href: "/colleges",
    gradient: "from-rose-500 to-pink-600",
    bgGradient: "from-rose-50 to-pink-50 dark:from-rose-950 dark:to-pink-950",
  },
  {
    icon: Globe,
    title: "Academic Progress Tracking",
    description: "AI-powered tools for students and parents to track academic progress efficiently.",
    buttonText: "Track Progress",
    href: "/profile",
    gradient: "from-violet-500 to-purple-600",
    bgGradient: "from-violet-50 to-purple-50 dark:from-violet-950 dark:to-purple-950",
  },
]

export function FeaturesSection() {
  return (
    <section className="py-20 px-4 bg-background relative">
      <div className="container mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold text-balance">
            AI Features to Accelerate Your{" "}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Academic Journey
            </span>
          </h2>
          <p className="text-xl text-muted-foreground text-pretty max-w-3xl mx-auto">
            Everything you need for smart educational decisions, from stream selection to college admission
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className={`group relative p-6 border-0 bg-gradient-to-br ${feature.bgGradient} hover:scale-105 transition-all duration-300 hover:shadow-xl overflow-hidden`}
            >
              {/* Background pattern */}
              <div className="absolute inset-0 opacity-[0.02] bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />
              
              <div className="relative z-10 space-y-4">
                {/* Icon */}
                <div className={`w-12 h-12 bg-gradient-to-r ${feature.gradient} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                
                {/* Content */}
                <div className="space-y-3">
                  <h3 className="font-bold text-lg text-balance leading-tight group-hover:text-primary transition-colors">
                    {feature.title}
                  </h3>
                  
                  <p className="text-muted-foreground text-sm text-pretty leading-relaxed">
                    {feature.description}
                  </p>
                </div>
                
                {/* Button */}
                <Link href={feature.href}>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="w-full justify-between group-hover:bg-white/50 dark:group-hover:bg-black/20 transition-all duration-200 font-medium"
                  >
                    {feature.buttonText}
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
