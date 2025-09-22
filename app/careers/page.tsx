import { CareerMapping } from "@/components/career-mapping"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

export default function CareersPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <CareerMapping />
      </main>
      <Footer />
    </div>
  )
}
