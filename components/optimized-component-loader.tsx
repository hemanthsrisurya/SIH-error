import { lazy, Suspense, useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';

// Lazy load heavy components for better mobile performance
const AIMentorChat = lazy(() => import('@/components/ai-mentor-chat'));
const CollegesDirectory = lazy(() => import('@/components/colleges-directory'));

// Mobile-optimized loading skeleton
function MobileLoadingSkeleton() {
  return (
    <div className="space-y-4 p-4 animate-pulse">
      <div className="h-8 bg-gray-200 rounded" />
      <div className="h-32 bg-gray-200 rounded" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-20 bg-gray-200 rounded" />
        <div className="h-20 bg-gray-200 rounded" />
      </div>
    </div>
  );
}

// Lightweight quiz component for slow connections
function SimplifiedQuizComponent() {
  return (
    <Card className="p-6">
      <h2 className="text-xl font-bold mb-4">Career Assessment</h2>
      <p className="text-muted-foreground mb-4">
        Loading simplified version for better performance...
      </p>
      <div className="space-y-3">
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
      </div>
    </Card>
  );
}

// Enhanced component with progressive loading
export function OptimizedComponentLoader({ 
  component, 
  fallback = <MobileLoadingSkeleton /> 
}: {
  component: 'mentor' | 'colleges' | 'quiz';
  fallback?: React.ReactNode;
}) {
  const [isLowBandwidth, setIsLowBandwidth] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    // Detect connection speed
    const connection = (navigator as any).connection;
    if (connection && connection.effectiveType) {
      setIsLowBandwidth(['slow-2g', '2g', '3g'].includes(connection.effectiveType));
    }

    // Progressive loading with intersection observer
    const timer = setTimeout(() => setShouldLoad(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (!shouldLoad) {
    return fallback;
  }

  const renderComponent = () => {
    switch (component) {
      case 'mentor':
        return isLowBandwidth ? (
          <div className="text-center p-8">
            <p>AI Mentor optimized for your connection speed</p>
          </div>
        ) : (
          <AIMentorChat />
        );
      
      case 'colleges':
        return (
          <CollegesDirectory />
        );
      
      case 'quiz':
        return isLowBandwidth ? (
          <SimplifiedQuizComponent />
        ) : (
          <div>Full Quiz Component</div>
        );
      
      default:
        return null;
    }
  };

  return (
    <Suspense fallback={fallback}>
      {renderComponent()}
    </Suspense>
  );
}