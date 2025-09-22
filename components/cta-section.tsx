import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ArrowRight, Sparkles } from "lucide-react"
import Link from "next/link"

export function CTASection() {
  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="container mx-auto">
        <Card className="p-8 md:p-12 text-center bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20">
          <div className="max-w-3xl mx-auto">
            <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Sparkles className="h-8 w-8 text-accent" />
            </div>

            <h2 className="text-3xl md:text-4xl font-bold text-balance mb-4">
              Ready to Discover Your <span className="text-accent">Perfect Career Path?</span>
            </h2>

            <p className="text-lg text-muted-foreground text-pretty mb-8 max-w-2xl mx-auto">
              Join thousands of students who have found their ideal career direction with our comprehensive guidance
              platform. Start your journey today!
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/quiz">
                <Button size="lg" className="bg-accent hover:bg-accent/90">
                  Start Your Assessment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline">
                Explore Features
              </Button>
            </div>

            <p className="text-sm text-muted-foreground mt-6">
              Free to use • No registration required to explore • Available in multiple languages
            </p>
          </div>
        </Card>
      </div>
    </section>
  )
}
