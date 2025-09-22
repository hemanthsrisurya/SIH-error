import { Card } from "@/components/ui/card"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Star, Quote } from "lucide-react"

const testimonials = [
  {
    name: "Priya Sharma",
    role: "Engineering Student",
    college: "IIT Delhi",
    content: "VidyaMarg's AI mentor helped me identify my passion for machine learning. The career mapping feature showed me exactly which courses to take and which companies to target. Now I'm interning at Google!",
    rating: 5,
    image: "/placeholder-user.jpg",
    gradient: "from-blue-500 to-purple-600",
  },
  {
    name: "Arjun Patel",
    role: "Commerce Graduate",
    college: "Delhi University",
    content: "I was confused about whether to pursue CA or MBA. The aptitude tests and mentor sessions on VidyaMarg gave me clarity. I'm now pursuing my MBA from IIM Bangalore with full confidence.",
    rating: 5,
    image: "/placeholder-user.jpg",
    gradient: "from-green-500 to-teal-600",
  },
  {
    name: "Sneha Reddy",
    role: "Arts Student",
    college: "Jawaharlal Nehru University",
    content: "The scholarship recommendations feature is amazing! I found scholarships I never knew existed. VidyaMarg helped me secure a fully-funded scholarship for my Master's in Psychology.",
    rating: 5,
    image: "/placeholder-user.jpg",
    gradient: "from-pink-500 to-red-600",
  },
  {
    name: "Rajesh Kumar",
    role: "Science Graduate",
    college: "Chennai University",
    content: "The timeline feature helped me plan my entire academic journey. From entrance exam preparation to college applications, everything was organized perfectly. Highly recommend VidyaMarg!",
    rating: 5,
    image: "/placeholder-user.jpg",
    gradient: "from-orange-500 to-yellow-600",
  },
  {
    name: "Ananya Singh",
    role: "Medical Student",
    college: "AIIMS New Delhi",
    content: "VidyaMarg's analytics dashboard kept me motivated throughout my NEET preparation. The progress tracking and performance insights helped me improve my weak areas systematically.",
    rating: 5,
    image: "/placeholder-user.jpg",
    gradient: "from-indigo-500 to-blue-600",
  },
  {
    name: "Vikram Agarwal",
    role: "Management Student",
    college: "IIM Calcutta",
    content: "The collaboration portal connected me with like-minded peers. We formed study groups and shared resources. The community aspect of VidyaMarg is truly game-changing for students.",
    rating: 5,
    image: "/placeholder-user.jpg",
    gradient: "from-purple-500 to-pink-600",
  },
]

export function TestimonialsSection() {
  return (
    <section className="py-20 px-4 bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold text-balance">
            What Students Say
          </h2>
          <p className="text-xl text-muted-foreground text-pretty max-w-3xl mx-auto">
            Join thousands of students who have transformed their academic journey with VidyaMarg
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card 
              key={index}
              className="group relative p-8 border-0 bg-card/50 backdrop-blur-sm hover:scale-105 transition-all duration-500 hover:shadow-2xl overflow-hidden"
            >
              {/* Background gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${testimonial.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />
              
              {/* Quote icon */}
              <div className="absolute top-6 right-6 opacity-20">
                <Quote className="h-8 w-8 text-muted-foreground" />
              </div>

              <div className="relative z-10 space-y-6">
                {/* Rating */}
                <div className="flex space-x-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>

                {/* Content */}
                <p className="text-muted-foreground text-pretty leading-relaxed">
                  "{testimonial.content}"
                </p>

                {/* Author */}
                <div className="flex items-center space-x-4 pt-4 border-t border-border/50">
                  <Avatar className="h-12 w-12 border-2 border-border/50">
                    <AvatarImage src={testimonial.image} alt={testimonial.name} />
                    <AvatarFallback className={`bg-gradient-to-r ${testimonial.gradient} text-white font-semibold`}>
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      {testimonial.name}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </p>
                    <p className="text-xs text-muted-foreground/70">
                      {testimonial.college}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <div className="inline-flex items-center space-x-2 bg-muted/50 backdrop-blur-sm rounded-full px-6 py-3">
            <div className="flex -space-x-2">
              {testimonials.slice(0, 4).map((testimonial, index) => (
                <Avatar key={index} className="h-8 w-8 border-2 border-background">
                  <AvatarImage src={testimonial.image} alt={testimonial.name} />
                  <AvatarFallback className="text-xs">
                    {testimonial.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              Trusted by <span className="font-semibold text-foreground">10,000+</span> students across India
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}