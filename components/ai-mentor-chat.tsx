'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Send, Bot, User, Lightbulb, MessageCircle, GraduationCap } from 'lucide-react';

interface SuggestedAction {
  label: string;
  action: string;
}

const SUGGESTED_QUESTIONS: SuggestedAction[] = [
  {
    label: "Stream Selection Help",
    action: "I'm confused about choosing between Science, Commerce, and Arts streams after Class 10. Can you help me decide?"
  },
  {
    label: "College Guidance",
    action: "What are the best colleges in India for Computer Science Engineering? Please include both government and private options."
  },
  {
    label: "Career Planning",
    action: "I'm interested in a career in digital marketing. What should I study and what are the salary expectations?"
  },
  {
    label: "Competitive Exams",
    action: "Tell me about JEE Main preparation strategy and important topics to focus on."
  },
  {
    label: "Scholarship Info",
    action: "What scholarships are available for engineering students from middle-class families?"
  }
];

export default function AIMentorChat() {
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
    onError: (error: Error) => {
      console.error('Chat error:', error);
    },
  });

  const [input, setInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(messages.length === 0);

  const handleSuggestionClick = (suggestion: SuggestedAction) => {
    setInput(suggestion.action);
    setShowSuggestions(false);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (input.trim() && status === 'ready') {
      setShowSuggestions(false);
      sendMessage({ text: input.trim() });
      setInput('');
    }
  };

  const isLoading = status === 'streaming' || status === 'submitted';

  return (
    <Card className="h-[600px] flex flex-col">
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-blue-600" />
          AI Career Mentor
          <Badge variant="secondary" className="ml-auto">
            <GraduationCap className="w-3 h-3 mr-1" />
            India-focused
          </Badge>
        </CardTitle>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-0">
        <ScrollArea className="flex-1 p-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <Bot className="w-12 h-12 mx-auto text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Welcome to AI Career Mentor!</h3>
              <p className="text-muted-foreground mb-6">
                Get personalized guidance for your career journey in India. Ask about streams, colleges, 
                competitive exams, scholarships, and more.
              </p>
              
              {showSuggestions && (
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Lightbulb className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-medium">Suggested Questions</span>
                  </div>
                  {SUGGESTED_QUESTIONS.map((suggestion, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      className="w-full text-left justify-start h-auto p-3"
                      onClick={() => handleSuggestionClick(suggestion)}
                    >
                      <MessageCircle className="w-4 h-4 mr-2 shrink-0" />
                      <span className="text-sm">{suggestion.label}</span>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.role === 'assistant' && (
                    <Avatar className="w-8 h-8 shrink-0">
                      <AvatarFallback>
                        <Bot className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                  
                  <div
                    className={`rounded-lg px-4 py-2 max-w-[80%] ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white ml-12'
                        : 'bg-muted'
                    }`}
                  >
                    <div className="text-sm whitespace-pre-wrap">
                      {message.parts.map((part, index) => (
                        <span key={index}>
                          {part.type === 'text' ? part.text : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  {message.role === 'user' && (
                    <Avatar className="w-8 h-8 shrink-0">
                      <AvatarFallback>
                        <User className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
              
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <Avatar className="w-8 h-8 shrink-0">
                    <AvatarFallback>
                      <Bot className="w-4 h-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-lg px-4 py-2">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {error && (
            <div className="text-center py-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                <p className="text-sm">
                  Sorry, there was an error processing your message. Please try again.
                </p>
              </div>
            </div>
          )}
        </ScrollArea>

        <div className="border-t p-4">
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your career, colleges, exams, or anything else..."
              disabled={status !== 'ready'}
              className="flex-1"
            />
            <Button 
              type="submit" 
              disabled={status !== 'ready' || !input.trim()}
              size="icon"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
          
          {messages.length > 0 && showSuggestions && (
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-xs text-muted-foreground">Quick actions:</span>
              {SUGGESTED_QUESTIONS.slice(0, 3).map((suggestion, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="text-xs h-6"
                  onClick={() => handleSuggestionClick(suggestion)}
                  disabled={status !== 'ready'}
                >
                  {suggestion.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
