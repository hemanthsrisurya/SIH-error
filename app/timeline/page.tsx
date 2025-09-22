import { TimelineDashboard } from "@/components/timeline-dashboard"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

export default function TimelinePage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <TimelineDashboard />
      </main>
      <Footer />
    </div>
  )
}
