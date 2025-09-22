import { Badge } from "@/components/ui/badge"
import { GraduationCap, BookOpen, Users, Clock } from "lucide-react"

const stats = [
  {
    icon: GraduationCap,
    number: "25+",
    label: "Career Paths Covered",
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    icon: BookOpen,
    number: "500+",
    label: "Colleges Listed",
    gradient: "from-green-500 to-emerald-600",
  },
  {
    icon: Users,
    number: "95%",
    label: "Success Rate",
    gradient: "from-purple-500 to-pink-600",
  },
  {
    icon: Clock,
    number: "24/7",
    label: "AI Support",
    gradient: "from-orange-500 to-red-600",
  },
]

export function StatsSection() {
  return (
    <section className="py-20 px-4 bg-gradient-to-br from-muted/30 to-background">
      <div className="container mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="text-center group hover:scale-105 transition-all duration-300"
            >
              <div className={`w-16 h-16 mx-auto mb-4 bg-gradient-to-r ${stat.gradient} rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform duration-300`}>
                <stat.icon className="h-8 w-8 text-white" />
              </div>
              <div className="space-y-2">
                <div className={`text-4xl md:text-5xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
                  {stat.number}
                </div>
                <div className="text-muted-foreground font-medium text-sm">
                  {stat.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
