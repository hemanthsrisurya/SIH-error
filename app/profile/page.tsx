'use client';

import { ProfileDashboard } from "@/components/profile-dashboard"
import { ProfileSetup } from "@/components/profile-setup"
import { UserProfile } from "@/components/sync-profile"
import AIRecommendations from "@/components/ai-recommendations"
import { useUserFlow } from "@/hooks/use-user-flow"
import { Loader2 } from "lucide-react"

export default function ProfilePage() {
  const { isLoading, isProfileComplete } = useUserFlow();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isProfileComplete) {
    return <ProfileSetup />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto py-8 space-y-8">
        <UserProfile />
        <AIRecommendations />
      </div>
      <ProfileDashboard />
    </div>
  )
}
