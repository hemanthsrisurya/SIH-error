'use client';

import { useUser } from '@clerk/nextjs';
import { useState, useEffect } from 'react';

export interface UserFlowState {
  isLoading: boolean;
  isProfileComplete: boolean;
  hasCompletedQuiz: boolean;
}

export function useUserFlow(): UserFlowState {
  const { user, isLoaded } = useUser();
  const [isLoading, setIsLoading] = useState(true);
  const [isProfileComplete, setIsProfileComplete] = useState(false);
  const [hasCompletedQuiz, setHasCompletedQuiz] = useState(false);

  useEffect(() => {
    if (!isLoaded) {
      setIsLoading(true);
      return;
    }

    if (!user) {
      setIsLoading(false);
      setIsProfileComplete(false);
      setHasCompletedQuiz(false);
      return;
    }

    // Check if user has completed their profile
    // This checks for basic profile information in user metadata
    const hasProfileData = user.publicMetadata?.profileCompleted === true;
    const hasBasicInfo = Boolean(user.firstName && user.lastName && user.emailAddresses.length > 0);
    
    setIsProfileComplete(hasProfileData && hasBasicInfo);
    
    // Check if user has completed a quiz (stored in metadata)
    setHasCompletedQuiz(user.publicMetadata?.quizCompleted === true);
    
    setIsLoading(false);
  }, [user, isLoaded]);

  return {
    isLoading,
    isProfileComplete,
    hasCompletedQuiz,
  };
}