'use client';

import { QuizComponent } from '../../components/quiz/QuizComponent';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function QuizTestPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="py-8">
        <div className="container mx-auto px-4">
          <SignedIn>
            <QuizComponent />
          </SignedIn>

          <SignedOut>
            <div className="max-w-md mx-auto">
              <Card>
                <CardHeader>
                  <CardTitle>Authentication Required</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-muted-foreground mb-4">
                    Please sign in to access the dynamic quiz engine.
                  </p>
                  <SignInButton mode="modal">
                    <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
                      Sign In
                    </button>
                  </SignInButton>
                </CardContent>
              </Card>
            </div>
          </SignedOut>
        </div>
      </main>
      <Footer />
    </div>
  );
}