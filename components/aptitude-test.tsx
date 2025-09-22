"use client"

import { useEffect, useState } from "react"
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs"
import { Brain, ArrowRight, ArrowLeft, Loader2, CheckCircle, Globe } from "lucide-react"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

import { useQuiz, type Recommendation } from "@/hooks/quiz/useQuiz"
import { useToast } from "@/hooks/use-toast"
import { AptitudeResults } from "./aptitude-results"

interface AptitudeTestProps {
  onComplete?: (recommendation: Recommendation) => void
}

export function AptitudeTest({ onComplete }: AptitudeTestProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>("")
  const [language, setLanguage] = useState<"en" | "hi">("en")
  const { toast } = useToast()

  const {
    questions,
    currentQuestion,
    sessionId,
    loading,
    isComplete,
    recommendation,
    error,
    fetchNextQuestion,
    submitAnswer,
    progress,
  } = useQuiz()

  // Load first question
  useEffect(() => {
    fetchNextQuestion()
  }, [fetchNextQuestion])

  // Handle completion callback
  useEffect(() => {
    if (isComplete && recommendation && onComplete) {
      onComplete(recommendation)
    }
  }, [isComplete, recommendation, onComplete])

  // Error toast
  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      })
    }
  }, [error, toast])

  const handleSubmit = async () => {
    if (!selectedAnswer || !currentQuestion) return

    const success = await submitAnswer(currentQuestion.id, {
      choice_id: selectedAnswer,
      raw_answer: { choice_id: selectedAnswer },
    })

    if (success) {
      setSelectedAnswer("")
    }
  }

  // Results screen
  if (isComplete && recommendation) {
    return <AptitudeResults recommendation={recommendation} />
  }

  // Loading state
  if (loading && !currentQuestion) {
    return (
      <Card className="p-8 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Preparing Your Assessment</h3>
        <p className="text-muted-foreground">
          Our AI is selecting personalized questions based on your profile...
        </p>
      </Card>
    )
  }

  // No question available
  if (!currentQuestion) {
    return (
      <Card className="p-8 text-center">
        <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">No Questions Available</h3>
        <p className="text-muted-foreground mb-4">
          Unable to load quiz questions. This might be due to:
        </p>
        <ul className="text-sm text-muted-foreground mb-4 text-left max-w-md mx-auto">
          <li>• Database connection issues</li>
          <li>• No questions available for your profile</li>
          <li>• Edge Function service unavailable</li>
        </ul>
        <Button onClick={() => fetchNextQuestion()} variant="outline">
          Try Again
        </Button>
      </Card>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <Brain className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-3 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Aptitude & Interest Assessment
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover your ideal academic stream through our AI-powered adaptive questionnaire.
          </p>
        </div>

        {/* Authentication required */}
        <SignedOut>
          <Card className="max-w-md mx-auto text-center p-6">
            <Brain className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Sign In Required</h3>
            <p className="text-muted-foreground mb-4">
              Please sign in to access the personalized career assessment
            </p>
            <SignInButton mode="modal">
              <Button className="w-full">Sign In to Start Assessment</Button>
            </SignInButton>
          </Card>
        </SignedOut>

        {/* Quiz */}
        <SignedIn>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Badge variant="secondary">{currentQuestion.category}</Badge>
              <span className="text-sm text-muted-foreground">
                Question {progress.asked} of ~{progress.total_est}
              </span>
            </div>
            <Progress
              value={(progress.asked / Math.max(progress.total_est, 1)) * 100}
              className="h-2 mb-6"
            />

            <h2 className="text-xl md:text-2xl font-semibold mb-4">
              {currentQuestion.text_json[language] ||
                currentQuestion.text_json["en"] ||
                ""}
            </h2>

            <RadioGroup
              value={selectedAnswer}
              onValueChange={setSelectedAnswer}
              className="space-y-3"
            >
              {currentQuestion.choices_json?.choices.map((choice: any) => (
                <div key={choice.id} className="flex items-center space-x-3">
                  <RadioGroupItem value={choice.id} id={choice.id} />
                  <Label htmlFor={choice.id} className="cursor-pointer flex-1">
                    {choice.text}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            <div className="flex justify-between items-center mt-6">
              <Button
                variant="outline"
                onClick={() =>
                  setLanguage(language === "en" ? "hi" : "en")
                }
              >
                <Globe className="h-4 w-4 mr-1" />
                {language === "en" ? "हिंदी" : "English"}
              </Button>

              <Button
                onClick={handleSubmit}
                disabled={!selectedAnswer || loading}
                className="min-w-[140px]"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : currentQuestion === questions[questions.length - 1] ? (
                  <CheckCircle className="h-4 w-4 mr-2" />
                ) : (
                  <ArrowRight className="h-4 w-4 mr-2" />
                )}
                {loading
                  ? "Submitting..."
                  : currentQuestion === questions[questions.length - 1]
                  ? "Get Results"
                  : "Next Question"}
              </Button>
            </div>
          </Card>

          {sessionId && (
            <div className="text-center text-sm text-muted-foreground mt-4">
              Session ID: {sessionId.slice(0, 8)}...
            </div>
          )}
        </SignedIn>
      </div>
    </div>
  )
}

// Export for backward compatibility
export { AptitudeTest as default }
