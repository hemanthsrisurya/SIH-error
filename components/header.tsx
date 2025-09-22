import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Menu } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import Image from "next/image"
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs"

export function Header() {
  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center space-x-3">
            <div className="relative w-10 h-10">
              <Image
                src="/vidyamarg-logo.svg"
                alt="VidyaMarg Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
            <span className="text-xl font-bold text-balance">VidyaMarg</span>
          </Link>

          {/* Main Navigation with Glass Effect */}
          <nav className="hidden md:flex items-center space-x-2">
            <Link href="/quiz" className="group">
              <div className="px-4 py-2 rounded-xl bg-white/10 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 hover:bg-white/20 dark:hover:bg-white/10 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-accent/20">
                <span className="text-sm font-medium text-foreground/90 group-hover:text-accent transition-colors">
                  Stream Assessment
                </span>
              </div>
            </Link>
            <Link href="/colleges" className="group">
              <div className="px-4 py-2 rounded-xl bg-white/10 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 hover:bg-white/20 dark:hover:bg-white/10 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-accent/20">
                <span className="text-sm font-medium text-foreground/90 group-hover:text-accent transition-colors">
                  Colleges
                </span>
              </div>
            </Link>
            <Link href="/careers" className="group">
              <div className="px-4 py-2 rounded-xl bg-white/10 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 hover:bg-white/20 dark:hover:bg-white/10 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-accent/20">
                <span className="text-sm font-medium text-foreground/90 group-hover:text-accent transition-colors">
                  Career Paths
                </span>
              </div>
            </Link>
            <Link href="/resources" className="group">
              <div className="px-4 py-2 rounded-xl bg-white/10 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 hover:bg-white/20 dark:hover:bg-white/10 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-accent/20">
                <span className="text-sm font-medium text-foreground/90 group-hover:text-accent transition-colors">
                  Resources
                </span>
              </div>
            </Link>
          </nav>

          <div className="flex items-center space-x-4">
            <ThemeToggle />
            
            {/* Authentication Section */}
            <SignedOut>
              <SignInButton>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="hidden md:inline-flex bg-white/10 dark:bg-white/5 backdrop-blur-md border border-white/20 dark:border-white/10 hover:bg-white/20 dark:hover:bg-white/10 rounded-xl"
                >
                  Sign In
                </Button>
              </SignInButton>
              <SignUpButton>
                <Button 
                  size="sm" 
                  className="bg-accent/90 hover:bg-accent backdrop-blur-md border border-white/20 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  Get Started
                </Button>
              </SignUpButton>
            </SignedOut>
            
            <SignedIn>
              <UserButton 
                afterSignOutUrl="/"
                appearance={{
                  elements: {
                    avatarBox: "w-9 h-9"
                  }
                }}
              />
            </SignedIn>
            
            <Button variant="ghost" size="sm" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Secondary Navigation with Better Alignment */}
      <div className="w-full bg-background/50 backdrop-blur-xl border-b border-white/10">
        <div className="container">
          <nav className="flex items-center justify-center py-4">
            {/* Left Group - Tools & Features */}
            <div className="flex items-center space-x-3 px-4">
              <Link href="/scholarships" className="group">
                <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 hover:border-blue-500/40 hover:bg-gradient-to-r hover:from-blue-500/20 hover:to-purple-500/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/20">
                  <span className="text-sm font-medium text-foreground/90 group-hover:text-blue-400 transition-colors">
                    💰 Scholarships
                  </span>
                </div>
              </Link>
              
              <Link href="/mentor" className="group">
                <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 hover:border-green-500/40 hover:bg-gradient-to-r hover:from-green-500/20 hover:to-emerald-500/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-green-500/20">
                  <span className="text-sm font-medium text-foreground/90 group-hover:text-green-400 transition-colors">
                    🤖 AI Mentor
                  </span>
                </div>
              </Link>
              
              <Link href="/timeline" className="group">
                <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20 hover:border-orange-500/40 hover:bg-gradient-to-r hover:from-orange-500/20 hover:to-red-500/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-orange-500/20">
                  <span className="text-sm font-medium text-foreground/90 group-hover:text-orange-400 transition-colors">
                    📅 Timeline
                  </span>
                </div>
              </Link>
            </div>

            {/* Separator */}
            <div className="h-6 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent mx-6"></div>

            {/* Right Group - Personal & Social */}
            <div className="flex items-center space-x-3 px-4">
              <Link href="/profile" className="group">
                <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 hover:border-purple-500/40 hover:bg-gradient-to-r hover:from-purple-500/20 hover:to-pink-500/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/20">
                  <span className="text-sm font-medium text-foreground/90 group-hover:text-purple-400 transition-colors">
                    👤 Profile
                  </span>
                </div>
              </Link>
              
              <Link href="/analytics" className="group">
                <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500/10 to-blue-500/10 border border-indigo-500/20 hover:border-indigo-500/40 hover:bg-gradient-to-r hover:from-indigo-500/20 hover:to-blue-500/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-indigo-500/20">
                  <span className="text-sm font-medium text-foreground/90 group-hover:text-indigo-400 transition-colors">
                    📊 Analytics
                  </span>
                </div>
              </Link>
              
              <Link href="/collaborate" className="group">
                <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500/10 to-cyan-500/10 border border-teal-500/20 hover:border-teal-500/40 hover:bg-gradient-to-r hover:from-teal-500/20 hover:to-cyan-500/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-teal-500/20">
                  <span className="text-sm font-medium text-foreground/90 group-hover:text-teal-400 transition-colors">
                    🤝 Collaborate
                  </span>
                </div>
              </Link>
            </div>
          </nav>
        </div>
      </div>
    </>
  )
}
