/**
 * Debug Panel for Quiz Engine
 * 
 * Shows detailed debugging information when ?debug=1 is in the URL.
 * Helps developers diagnose issues with quiz functionality.
 * 
 * References:
 * - Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
 * - Edge Functions Quickstart: https://supabase.com/docs/guides/functions/quickstart
 */

"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { 
  Bug, 
  ChevronDown, 
  ChevronRight, 
  Clock, 
  Database, 
  ExternalLink, 
  AlertTriangle, 
  CheckCircle,
  XCircle,
  Info
} from "lucide-react"
import { UseQuizState } from "@/hooks/quiz/useQuiz"

interface QuizDebugPanelProps {
  quizState: UseQuizState & { loading: boolean }
}

export function QuizDebugPanel({ quizState }: QuizDebugPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [showRawResponse, setShowRawResponse] = useState(false)

  const {
    currentQuestion,
    session,
    sessionId,
    progress,
    isLoading,
    error,
    lastFetchStatus,
    loading
  } = quizState

  const getStatusColor = (status?: number) => {
    if (!status) return "destructive"
    if (status >= 200 && status < 300) return "default"
    if (status >= 400 && status < 500) return "destructive"
    return "secondary"
  }

  const getStatusIcon = (status?: number, error?: string) => {
    if (error) return <XCircle className="h-4 w-4 text-red-500" />
    if (!status) return <AlertTriangle className="h-4 w-4 text-yellow-500" />
    if (status >= 200 && status < 300) return <CheckCircle className="h-4 w-4 text-green-500" />
    return <XCircle className="h-4 w-4 text-red-500" />
  }

  return (
    <Card className="border-orange-200 bg-orange-50 mt-4">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Bug className="h-4 w-4 text-orange-600" />
          Quiz Debug Panel
          <Badge variant="outline" className="text-xs">
            Development Only
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Quick Status Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
          <div className="bg-white p-2 rounded border">
            <div className="font-medium text-gray-600">Session ID</div>
            <div className="font-mono text-xs">
              {sessionId ? `${sessionId.slice(0, 8)}...` : 'None'}
            </div>
          </div>
          
          <div className="bg-white p-2 rounded border">
            <div className="font-medium text-gray-600">Progress</div>
            <div>{progress.asked}/{progress.total_est}</div>
          </div>
          
          <div className="bg-white p-2 rounded border">
            <div className="font-medium text-gray-600">Loading</div>
            <div className="flex items-center gap-1">
              {isLoading || loading ? (
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              ) : null}
              {isLoading || loading ? 'Yes' : 'No'}
            </div>
          </div>
          
          <div className="bg-white p-2 rounded border">
            <div className="font-medium text-gray-600">Has Question</div>
            <div>{currentQuestion ? 'Yes' : 'No'}</div>
          </div>
        </div>

        {/* Current Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded p-3">
            <div className="flex items-start gap-2">
              <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <div className="font-medium text-red-800 text-sm">Current Error</div>
                <div className="text-red-700 text-xs mt-1">{error}</div>
                <div className="mt-2 text-xs text-red-600">
                  💡 <strong>Troubleshooting Tips:</strong>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Check authentication with Clerk</li>
                    <li>Verify Supabase connection and API keys</li>
                    <li>Review RLS policies: <a href="https://supabase.com/docs/guides/database/postgres/row-level-security" target="_blank" rel="noopener noreferrer" className="underline hover:text-red-800">Row Level Security Docs <ExternalLink className="inline h-3 w-3" /></a></li>
                    <li>Check Edge Function deployment status</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Last API Call Details */}
        {lastFetchStatus && (
          <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="w-full justify-between h-auto p-3">
                <div className="flex items-center gap-2">
                  {getStatusIcon(lastFetchStatus.status, lastFetchStatus.error)}
                  <span className="font-medium">Last API Call: {lastFetchStatus.endpoint}</span>
                  <Badge variant={getStatusColor(lastFetchStatus.status)}>
                    {lastFetchStatus.status || 'Error'}
                  </Badge>
                </div>
                {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </Button>
            </CollapsibleTrigger>
            
            <CollapsibleContent className="mt-2">
              <div className="bg-white border rounded p-3 space-y-3">
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="font-medium text-gray-600 mb-1">Status</div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getStatusColor(lastFetchStatus.status)}>
                        {lastFetchStatus.status} {lastFetchStatus.statusText}
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <div className="font-medium text-gray-600 mb-1">Timestamp</div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {lastFetchStatus.timestamp ? new Date(lastFetchStatus.timestamp).toLocaleTimeString() : 'Unknown'}
                    </div>
                  </div>
                </div>

                {lastFetchStatus.error && (
                  <div>
                    <div className="font-medium text-gray-600 mb-1 text-xs">Error</div>
                    <div className="bg-red-50 border border-red-200 rounded p-2 text-xs font-mono text-red-800">
                      {lastFetchStatus.error}
                    </div>
                  </div>
                )}

                {lastFetchStatus.headers && Object.keys(lastFetchStatus.headers).length > 0 && (
                  <div>
                    <div className="font-medium text-gray-600 mb-1 text-xs">Response Headers</div>
                    <div className="bg-gray-50 border rounded p-2 text-xs font-mono max-h-32 overflow-y-auto">
                      {Object.entries(lastFetchStatus.headers).map(([key, value]) => (
                        <div key={key}>
                          <span className="text-blue-600">{key}:</span> {value}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {lastFetchStatus.rawResponse && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <div className="font-medium text-gray-600 text-xs">Raw Response</div>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setShowRawResponse(!showRawResponse)}
                        className="text-xs h-6"
                      >
                        {showRawResponse ? 'Hide' : 'Show'}
                      </Button>
                    </div>
                    {showRawResponse && (
                      <div className="bg-gray-50 border rounded p-2 text-xs font-mono max-h-40 overflow-auto">
                        <pre className="whitespace-pre-wrap">
                          {lastFetchStatus.rawResponse}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CollapsibleContent>
          </Collapsible>
        )}

        {/* Helpful Links */}
        <div className="bg-blue-50 border border-blue-200 rounded p-3">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
            <div>
              <div className="font-medium text-blue-800 text-sm">Helpful Resources</div>
              <div className="text-xs text-blue-700 mt-1 space-y-1">
                <div>
                  <a 
                    href="https://supabase.com/docs/guides/functions/quickstart" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    Edge Functions Quickstart <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div>
                  <a 
                    href="https://supabase.com/docs/guides/getting-started/quickstarts/nextjs" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    Next.js Quickstart <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div>
                  <a 
                    href="https://supabase.com/docs/guides/database/postgres/row-level-security" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    Row Level Security <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <div>
                  <a 
                    href="https://supabase.com/docs/reference/javascript/select" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:underline"
                  >
                    JS Select Documentation <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Debug API Link */}
        <div className="bg-gray-50 border rounded p-3">
          <div className="flex items-center gap-2 mb-2">
            <Database className="h-4 w-4 text-gray-600" />
            <span className="font-medium text-gray-800 text-sm">Debug API</span>
          </div>
          <div className="text-xs text-gray-600 mb-2">
            Test server-side debug endpoint with current session:
          </div>
          <div className="space-y-2">
            <Button 
              variant="outline" 
              size="sm"
              className="text-xs h-8"
              onClick={() => {
                const url = `/api/debug/quiz-next?session_id=${sessionId || 'none'}&user_id=${session?.user_id || 'none'}`
                window.open(url, '_blank')
              }}
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Open Debug API
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}