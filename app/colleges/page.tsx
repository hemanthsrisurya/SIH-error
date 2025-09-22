import { CollegesDirectory } from "@/components/colleges-directory"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CollegesRealtime } from "@/components/colleges-realtime"
import { LocationBasedCollegeSearch } from "@/components/location-based-search"
import { DataQueriesDemo } from "@/components/data-queries-demo"

export default function CollegesPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto space-y-8">
          <LocationBasedCollegeSearch />
          <CollegesRealtime />
          <DataQueriesDemo />
          <CollegesDirectory />
        </div>
      </main>
      <Footer />
    </div>
  )
}
