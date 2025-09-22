import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { ThemeProvider } from "@/components/theme-provider"
import { AnimatedGridBackground } from "@/components/animated-grid-background"
import { ClerkProvider } from "@clerk/nextjs"
import { SyncProfile } from "@/components/sync-profile"
import "./globals.css"

export const metadata: Metadata = {
  title: "VidyaMarg - Your Education & Career Guide",
  description: "One-stop personalized career and education advisor for Indian students",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable} relative`}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            <AnimatedGridBackground />
            <SyncProfile />
            <div className="relative z-10">
              <Suspense fallback={null}>{children}</Suspense>
            </div>
          </ThemeProvider>
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  )
}
