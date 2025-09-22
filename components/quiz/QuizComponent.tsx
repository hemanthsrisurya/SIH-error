"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Brain, ArrowRight, Loader2, CheckCircle, Globe, AlertCircle } from "lucide-react"
import { useQuiz, type Question, type Recommendation } from "@/hooks/quiz/useQuiz"
import { useToast } from "@/hooks/use-toast"
import { QuizDebugPanel } from "@/components/quiz/QuizDebugPanel"

interface QuizComponentProps {
  onComplete?: (recommendation: Recommendation) => void
}

/**
 * Dynamic Quiz Component
 * ✅ Fetches questions dynamically from Supabase DB queries
 * ✅ Uses quiz-engine Edge Function for adaptive questioning
 * ✅ Implements one-question-at-a-time UI pattern
 * ✅ Includes realtime updates and proper state management
 * ✅ Mobile-first design with regional language support
 * ✅ NO hardcoded questions - all data from database
 */
export function QuizComponent({ onComplete }: QuizComponentProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>("")
  const [language, setLanguage] = useState<'en' | 'hi'>('en')
  const { toast } = useToast()
  const searchParams = useSearchParams()

  // Check if debug mode is enabled via URL parameter
  const isDebugMode = searchParams?.get('debug') === '1'

  const quizState = useQuiz()
  
  const {
    currentQuestion,
    progress,
    session,
    isLoading,
    isComplete,
    recommendation,
    error,
    startQuiz,
    submitAnswer,
    getNextQuestion,
  } = quizState

  // Load first question on mount
  useEffect(() => {
    startQuiz()
  }, [startQuiz])

  // Handle completion
  useEffect(() => {
    if (isComplete && recommendation && onComplete) {
      onComplete(recommendation)
    }
  }, [isComplete, recommendation, onComplete])

  // Show error toast
  useEffect(() => {
    if (error) {
      toast({
        title: "Quiz Error",
        description: error,
        variant: "destructive",
      })
    }
  }, [error, toast])

  const handleSubmit = async () => {
    if (!selectedAnswer || !currentQuestion) return

    await submitAnswer(currentQuestion.id, {
      choice_id: selectedAnswer,
      raw_answer: { choice_id: selectedAnswer },
    })

    setSelectedAnswer("")
  }

  const getQuestionText = () => {
    if (!currentQuestion?.text_json) return ""
    return currentQuestion.text_json[language] || currentQuestion.text_json['en'] || ""
  }

  const getChoices = () => {
    if (!currentQuestion?.choices_json?.choices) return []
    return currentQuestion.choices_json.choices
  }

  // Initial loading state
  if (isLoading && !currentQuestion) {
    const loadingCard = (
      <Card className="p-8">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Preparing Your Assessment</h3>
          <p className="text-muted-foreground">
            Loading personalized questions from our database...
          </p>
        </div>
      </Card>
    )
    
    return (
      <>
        {loadingCard}
        {isDebugMode && <QuizDebugPanel quizState={quizState} />}
      </>
    )
  }

  // Quiz complete - show results
  if (isComplete && recommendation) {
    const resultsCard = (
      <Card className="p-8">
        <div className="text-center mb-6">
          <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Assessment Complete!</h2>
          <p className="text-muted-foreground">
            Your personalized stream recommendation is ready.
          </p>
        </div>
        
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Recommended Streams:</h3>
          {recommendation.recommended_streams_json.map((stream: any, index: number) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <span className="font-medium capitalize">{stream.stream}</span>
                <span className="text-sm text-muted-foreground ml-2">
                  ({Math.round(stream.confidence * 100)}% confidence)
                </span>
              </div>
              <Badge variant="outline">
                {stream.score} points
              </Badge>
            </div>
          ))}
          
          {recommendation.rationale_text && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium mb-2">Why this recommendation?</h4>
              <p className="text-sm text-muted-foreground">
                {recommendation.rationale_text}
              </p>
            </div>
          )}
        </div>
      </Card>
    )
    
    return (
      <>
        {resultsCard}
        {isDebugMode && <QuizDebugPanel quizState={quizState} />}
      </>
    )
  }

  // Quiz in progress - show current question
  if (currentQuestion) {
    return (
      <div className="space-y-6">
        {/* Progress Bar */}
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Assessment Progress</span>
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {progress.asked} of ~{progress.total_est} questions
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                title="Switch language"
              >
                <Globe className="h-4 w-4 mr-1" />
                {language === 'en' ? 'हिंदी' : 'English'}
              </Button>
            </div>
          </div>
          <Progress 
            value={(progress.asked / Math.max(progress.total_est, 1)) * 100} 
            className="h-2"
          />
        </Card>

        {/* Question Card */}
        <Card className="p-6">
          <div className="space-y-6">
            {/* Question Header */}
            <div>
              {currentQuestion.section && (
                <Badge variant="secondary" className="mb-3">
                  {currentQuestion.section}
                </Badge>
              )}
              <h2 className="text-xl md:text-2xl font-semibold leading-relaxed">
                {getQuestionText()}
              </h2>
              {currentQuestion.difficulty_level && (
                <div className="flex items-center mt-2 text-sm text-muted-foreground">
                  <span>Difficulty: </span>
                  {Array.from({ length: currentQuestion.difficulty_level }, (_, i) => (
                    <span key={i} className="text-yellow-500">●</span>
                  ))}
                </div>
              )}
            </div>

            {/* Answer Options */}
            <RadioGroup
              value={selectedAnswer}
              onValueChange={setSelectedAnswer}
              className="space-y-3"
            >
              {getChoices().map((choice) => (
                <div key={choice.id} className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                  <RadioGroupItem 
                    value={choice.id} 
                    id={choice.id}
                    className="mt-1"
                  />
                  <Label 
                    htmlFor={choice.id} 
                    className="text-base leading-relaxed cursor-pointer flex-1 py-2"
                  >
                    {choice.text}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            {/* Submit Button */}
            <div className="flex justify-between items-center pt-4">
              <div className="text-sm text-muted-foreground">
                {session && `Session: ${session.id.slice(0, 8)}...`}
              </div>
              <Button
                onClick={handleSubmit}
                disabled={!selectedAnswer || isLoading}
                className="min-w-[140px]"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <ArrowRight className="h-4 w-4 mr-2" />
                )}
                {isLoading ? "Submitting..." : "Next Question"}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  // Error state - no questions available
  const errorCard = (
    <Card className="p-8">
      <div className="text-center">
        <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Unable to Load Questions</h3>
        <p className="text-muted-foreground mb-4">
          We couldn't load quiz questions from the database. This might be due to:
        </p>
        <ul className="text-sm text-muted-foreground mb-4 text-left max-w-md mx-auto space-y-1">
          <li>• Database connection issues</li>
          <li>• No questions available for your profile</li>
          <li>• Quiz engine service temporarily unavailable</li>
        </ul>
        <div className="space-x-2">
          <Button onClick={() => getNextQuestion()} variant="outline">
            Try Again
          </Button>
          <Button onClick={() => window.location.reload()} variant="secondary">
            Refresh Page
          </Button>
        </div>
      </div>
    </Card>
  )
  
  return (
    <>
      {errorCard}
      {isDebugMode && <QuizDebugPanel quizState={quizState} />}
    </>
  )
}