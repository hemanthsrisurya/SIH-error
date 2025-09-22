// AI Mentor Response Optimization with Caching and Context Management
import { UIMessage } from 'ai';

interface CachedResponse {
  question: string;
  response: string;
  timestamp: number;
  contextHash: string;
}

interface UserProfile {
  currentClass?: string;
  academicInterests?: string[];
  location?: string;
  lastQuizResult?: string;
  preferredLanguage?: 'en' | 'hi';
}

export class AIMentorOptimized {
  private responseCache = new Map<string, CachedResponse>();
  private readonly CACHE_TTL = 30 * 60 * 1000; // 30 minutes
  private readonly MAX_CACHE_SIZE = 100;

  async getOptimizedResponse(
    messages: UIMessage[], 
    userProfile?: UserProfile
  ): Promise<string> {
    // Create context hash for cache key
    const contextHash = this.createContextHash(messages, userProfile);
    const lastMessage = messages[messages.length - 1]?.text || '';
    
    // Check cache first for frequently asked questions
    const cached = this.responseCache.get(lastMessage);
    if (cached && 
        Date.now() - cached.timestamp < this.CACHE_TTL &&
        cached.contextHash === contextHash) {
      return cached.response;
    }

    // Enhanced system prompt with user context
    const systemPrompt = this.buildContextualPrompt(userProfile);

    // Optimize messages for context window management
    const optimizedMessages = this.optimizeMessages(messages);

    // This would integrate with your existing Groq streaming
    const response = await this.callGroqAPI(systemPrompt, optimizedMessages);
    
    // Cache response
    this.cacheResponse(lastMessage, response, contextHash);
    
    return response;
  }

  private buildContextualPrompt(userProfile?: UserProfile): string {
    let basePrompt = `You are an AI Career Mentor for Indian students. You provide personalized guidance on:

• Stream Selection (Science, Commerce, Arts) after Class 10/12
• College Guidance and Admissions  
• Career Planning and Job Opportunities
• Competitive Exam Preparation (NEET, JEE, Banking, SSC, etc.)
• Scholarship Information and Financial Aid
• Government vs Private College comparisons
• Salary expectations and career growth prospects`;

    if (userProfile) {
      basePrompt += `\n\nUser Context:
- Class: ${userProfile.currentClass || 'Not specified'}
- Interests: ${userProfile.academicInterests?.join(', ') || 'Not specified'}
- Location: ${userProfile.location || 'Not specified'}
- Previous Quiz Results: ${userProfile.lastQuizResult || 'None'}
- Language Preference: ${userProfile.preferredLanguage || 'English'}`;
    }

    basePrompt += `\n\nGuidelines:
- Be encouraging, supportive, and accurate
- Provide specific, actionable advice tailored to the user's context
- Include relevant Indian context (colleges, exams, job market)
- Mention salary ranges in INR when discussing careers
- Suggest taking aptitude tests when appropriate
- Keep responses concise but comprehensive (max 300 words)
- Use simple language appropriate for ${userProfile?.currentClass || 'students'}
- Include emojis occasionally to make responses engaging
- Always end with a helpful follow-up question or suggestion
- Prioritize government college recommendations when relevant`;

    return basePrompt;
  }

  private optimizeMessages(messages: UIMessage[]): UIMessage[] {
    // Keep only last 6 messages to manage context window efficiently
    const recentMessages = messages.slice(-6);
    
    // If conversation is longer, summarize earlier context
    if (messages.length > 6) {
      const summary = this.summarizeEarlierConversation(messages.slice(0, -6));
      return [
        { 
          id: 'context-summary', 
          text: `Previous discussion: ${summary}`,
          role: 'system'
        },
        ...recentMessages
      ];
    }
    
    return recentMessages;
  }

  private summarizeEarlierConversation(messages: UIMessage[]): string {
    // Extract key topics from earlier messages
    const topics = new Set<string>();
    
    messages.forEach(message => {
      const text = message.text?.toLowerCase() || '';
      
      // Detect common topics
      if (text.includes('stream') || text.includes('science') || text.includes('commerce') || text.includes('arts')) {
        topics.add('stream selection');
      }
      if (text.includes('college') || text.includes('admission')) {
        topics.add('college guidance');
      }
      if (text.includes('exam') || text.includes('neet') || text.includes('jee')) {
        topics.add('competitive exams');
      }
      if (text.includes('career') || text.includes('job')) {
        topics.add('career planning');
      }
    });

    return topics.size > 0 
      ? `Student discussed ${Array.from(topics).join(', ')}`
      : 'General career guidance discussion';
  }

  private createContextHash(messages: UIMessage[], userProfile?: UserProfile): string {
    const contextString = JSON.stringify({
      messageCount: messages.length,
      lastMessageType: messages[messages.length - 1]?.text?.slice(0, 50),
      userClass: userProfile?.currentClass,
      userInterests: userProfile?.academicInterests?.slice(0, 3), // Limit for consistent hashing
      hasQuizResult: !!userProfile?.lastQuizResult
    });
    
    // Simple hash function for cache key
    let hash = 0;
    for (let i = 0; i < contextString.length; i++) {
      const char = contextString.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return hash.toString();
  }

  private cacheResponse(question: string, response: string, contextHash: string) {
    // Implement LRU cache behavior
    if (this.responseCache.size >= this.MAX_CACHE_SIZE) {
      const oldestEntry = this.responseCache.keys().next().value;
      this.responseCache.delete(oldestEntry);
    }

    this.responseCache.set(question, {
      question,
      response,
      timestamp: Date.now(),
      contextHash
    });
  }

  private async callGroqAPI(systemPrompt: string, messages: UIMessage[]): Promise<string> {
    // This would integrate with your existing Groq implementation
    // For demonstration, returning a mock response
    return "This would be the optimized Groq API response with enhanced context and caching.";
  }

  // Method to clear cache when needed
  public clearCache() {
    this.responseCache.clear();
  }

  // Method to get cache statistics
  public getCacheStats() {
    return {
      size: this.responseCache.size,
      maxSize: this.MAX_CACHE_SIZE,
      hitRate: this.calculateHitRate()
    };
  }

  private calculateHitRate(): number {
    // This would require tracking hits/misses in a production implementation
    return 0;
  }
}

// Singleton instance for global use
export const aiMentorOptimized = new AIMentorOptimized();

// Frequently asked questions cache for instant responses
export const FAQ_RESPONSES = new Map([
  [
    "what streams are available after class 10",
    "After Class 10, you can choose from:\n\n🔬 **Science Stream**: Physics, Chemistry, Biology/Math - for engineering, medical, research careers\n\n💼 **Commerce Stream**: Accountancy, Business Studies, Economics - for CA, MBA, banking careers\n\n📚 **Arts/Humanities**: History, Political Science, Psychology - for civil services, journalism, teaching\n\n🛠️ **Vocational Courses**: ITI, Diploma courses - for immediate job skills\n\nWould you like detailed guidance on any specific stream?"
  ],
  [
    "best government colleges in india",
    "Top Government Colleges in India:\n\n🏛️ **IITs** (23 campuses) - Engineering excellence\n🏥 **AIIMS** (multiple locations) - Medical education\n🎓 **Delhi University** - Arts, Science, Commerce\n📊 **Shri Ram College of Commerce** - Commerce\n🔬 **Indian Statistical Institute** - Statistics, Math\n\nThese offer quality education at affordable fees with excellent placement records. Which field interests you most?"
  ]
]);

// Utility function to get instant FAQ response
export function getInstantResponse(question: string): string | null {
  const normalizedQuestion = question.toLowerCase().trim();
  
  for (const [key, response] of FAQ_RESPONSES) {
    if (normalizedQuestion.includes(key)) {
      return response;
    }
  }
  
  return null;
}