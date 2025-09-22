import { QuizComponent } from "@/components/quiz/QuizComponent"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Brain } from "lucide-react"

export default function QuizPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Brain className="h-8 w-8 text-blue-600" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold mb-3 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Career Stream Assessment
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Discover your ideal academic stream through our AI-powered adaptive questionnaire
              </p>
            </div>

            <SignedIn>
              <QuizComponent />
            </SignedIn>

            <SignedOut>
              <Card className="max-w-md mx-auto">
                <CardHeader>
                  <CardTitle>Authentication Required</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground mb-4">
                    Please sign in to access the dynamic quiz engine.
                  </p>
                  <SignInButton mode="modal">
                    <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
                      Sign In
                    </button>
                  </SignInButton>
                </CardContent>
              </Card>
            </SignedOut>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}