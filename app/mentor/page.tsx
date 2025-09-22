import AIMentorChat from "@/components/ai-mentor-chat"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"

export default function MentorPage() {
  return (
    <div className="min-h-screen bg-background chat-container">
      <Header />
      <main className="py-8 px-4">
        <div className="container mx-auto">
          <AIMentorChat />
        </div>
      </main>
      <Footer />
    </div>
  )
}
