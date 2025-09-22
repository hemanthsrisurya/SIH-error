'use client';

import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowRight, Play } from 'lucide-react';
import { ReactNode } from 'react';
import { SignUpButton } from '@clerk/nextjs';

interface SmartRedirectButtonProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'outline';
  size?: 'default' | 'lg';
}

export function SmartRedirectButton({ children, className, variant = 'default', size = 'default' }: SmartRedirectButtonProps) {
  const { user } = useUser();
  const router = useRouter();

  const handleClick = () => {
    if (!user) {
      return; // Let the parent component handle sign-up
    }

    // Check if user has completed profile setup
    // For now, let's assume if they have publicMetadata.profileCompleted = true
    const hasCompletedProfile = user.publicMetadata?.profileCompleted;
    
    if (hasCompletedProfile) {
      // User has completed profile - go to dashboard
      router.push('/profile');
    } else {
      // User needs to complete profile - go to quiz/assessment
      router.push('/quiz');
    }
  };

  return (
    <Button 
      variant={variant} 
      size={size} 
      className={className}
      onClick={handleClick}
    >
      {children}
    </Button>
  );
}

export function GetStartedButton() {
  const { user } = useUser();
  
  if (!user) {
    return (
      <SignUpButton mode="modal">
        <Button 
          size="lg" 
          className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
        >
          Get Started Free
          <ArrowRight className="ml-2 h-5 w-5" />
        </Button>
      </SignUpButton>
    );
  }

  return (
    <SmartRedirectButton 
      size="lg" 
      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
    >
      Get Started Free
      <ArrowRight className="ml-2 h-5 w-5" />
    </SmartRedirectButton>
  );
}

export function ContinueLearningButton() {
  return (
    <SmartRedirectButton 
      size="lg" 
      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-6 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
    >
      Continue Learning
      <ArrowRight className="ml-2 h-5 w-5" />
    </SmartRedirectButton>
  );
}

export function TakeAssessmentButton() {
  const { user } = useUser();
  
  if (!user) {
    return (
      <SignUpButton mode="modal">
        <Button 
          variant="outline" 
          size="lg" 
          className="px-8 py-6 text-lg font-semibold rounded-xl border-2 hover:bg-accent/5 transition-all duration-300"
        >
          <Play className="mr-2 h-5 w-5" />
          Take Assessment
        </Button>
      </SignUpButton>
    );
  }

  return (
    <SmartRedirectButton 
      variant="outline" 
      size="lg" 
      className="px-8 py-6 text-lg font-semibold rounded-xl border-2 hover:bg-accent/5 transition-all duration-300"
    >
      <Play className="mr-2 h-5 w-5" />
      Take Assessment
    </SmartRedirectButton>
  );
}