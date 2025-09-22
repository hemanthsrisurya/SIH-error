import Link from "next/link"
import { GraduationCap, Mail } from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground py-12 px-4">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-4 gap-8">
          <div>
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <GraduationCap className="h-8 w-8" />
              <span className="text-xl font-bold">Career Pathfinder</span>
            </Link>
            <p className="text-sm text-primary-foreground/80 text-pretty mb-4">
              Empowering Indian students with personalized career guidance and education opportunities.
            </p>
            <div className="flex space-x-4">
              <div className="flex items-center space-x-2 text-sm">
                <Mail className="h-4 w-4" />
                <span>support@careerpathfinder.in</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Features</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li>
                <Link href="/quiz" className="hover:text-primary-foreground transition-colors">
                  Stream Assessment
                </Link>
              </li>
              <li>
                <Link href="/colleges" className="hover:text-primary-foreground transition-colors">
                  College Directory
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-primary-foreground transition-colors">
                  Career Mapping
                </Link>
              </li>
              <li>
                <Link href="/mentor" className="hover:text-primary-foreground transition-colors">
                  AI Mentor
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Resources</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li>
                <Link href="/guides" className="hover:text-primary-foreground transition-colors">
                  Study Guides
                </Link>
              </li>
              <li>
                <Link href="/success-stories" className="hover:text-primary-foreground transition-colors">
                  Success Stories
                </Link>
              </li>
              <li>
                <Link href="/scholarships" className="hover:text-primary-foreground transition-colors">
                  Scholarships
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-primary-foreground transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/80">
              <li>
                <Link href="/help" className="hover:text-primary-foreground transition-colors">
                  Help Center
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-primary-foreground transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-primary-foreground transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-primary-foreground transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-8 pt-8 text-center">
          <p className="text-sm text-primary-foreground/80">
            © 2024 Career Pathfinder. Made with ❤️ for Indian students.
          </p>
        </div>
      </div>
    </footer>
  )
}
