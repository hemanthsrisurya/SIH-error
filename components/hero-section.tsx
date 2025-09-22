import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Play, Star } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import {
  SignUpButton,
  SignedIn,
  SignedOut,
} from "@clerk/nextjs"
import { GetStartedButton, ContinueLearningButton, TakeAssessmentButton } from '@/components/smart-redirect-button'

export function HeroSection() {
  return (
    <section className="relative pt-32 pb-20 px-4 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
      
      <div className="container mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <Badge variant="secondary" className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border-blue-200 dark:border-blue-800">
                <Star className="w-4 h-4 mr-2 text-yellow-500" />
                AI-Powered Career Assistant
              </Badge>
              
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight">
                Welcome to{" "}
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  VidyaMarg
                </span>
                <br />
                <span className="text-3xl md:text-4xl lg:text-5xl text-muted-foreground">
                  Your Education & Career Guide
                </span>
              </h1>
              
              <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
                AI-powered education assistant for smarter career planning, college selection, 
                aptitude assessment, and academic insights tailored for Indian students.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <SignedOut>
                <GetStartedButton />
              </SignedOut>
              
              <SignedIn>
                <ContinueLearningButton />
              </SignedIn>
              
              <TakeAssessmentButton />
            </div>

            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 border-2 border-background" />
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 border-2 border-background" />
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 border-2 border-background" />
                </div>
                <span className="font-medium">+2300 students joined this month</span>
              </div>
              
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
                <span className="ml-1 font-medium">95% Success Rate</span>
              </div>
            </div>
          </div>

          {/* Right content - Dashboard preview */}
          <div className="relative">
            <div className="relative group">
              {/* Floating badge */}
              <div className="absolute -top-4 -left-4 z-20 bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg animate-bounce">
                AI-powered insights
              </div>
              
              {/* Success rate badge */}
              <div className="absolute -bottom-4 -right-4 z-20 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                95% Success Rate
              </div>

              {/* Main dashboard mockup */}
              <div className="relative bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 rounded-2xl shadow-2xl p-8 border border-gray-200 dark:border-gray-700 group-hover:scale-105 transition-transform duration-500">
                <div className="space-y-6">
                  {/* Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg"></div>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">VidyaMarg Dashboard</span>
                    </div>
                    <div className="flex gap-2">
                      <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    </div>
                  </div>

                  {/* Stats cards */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 p-4 rounded-xl">
                      <div className="text-2xl font-bold text-blue-600">25+</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Career Paths</div>
                    </div>
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 p-4 rounded-xl">
                      <div className="text-2xl font-bold text-green-600">500+</div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">Colleges</div>
                    </div>
                  </div>

                  {/* Progress bars */}
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-600 dark:text-gray-400">Aptitude Assessment</span>
                        <span className="text-blue-600 font-semibold">85%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-2 rounded-full w-[85%] animate-pulse"></div>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-600 dark:text-gray-400">College Applications</span>
                        <span className="text-green-600 font-semibold">70%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full w-[70%] animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hover effect text */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/5 rounded-2xl">
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  Hover and move your mouse over the image
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
