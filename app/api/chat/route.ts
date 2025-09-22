import { groq } from '@ai-sdk/groq';
import { convertToModelMessages, streamText, UIMessage } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json();

    const result = streamText({
      model: groq('llama-3.3-70b-versatile'),
      system: `You are an AI Career Mentor for Indian students. You provide personalized guidance on:

• Stream Selection (Science, Commerce, Arts) after Class 10/12
• College Guidance and Admissions
• Career Planning and Job Opportunities
• Competitive Exam Preparation (NEET, JEE, Banking, SSC, etc.)
• Scholarship Information and Financial Aid
• Government vs Private College comparisons
• Salary expectations and career growth prospects

Guidelines:
- Be encouraging, supportive, and accurate
- Provide specific, actionable advice
- Include relevant Indian context (colleges, exams, job market)
- Mention salary ranges in INR when discussing careers
- Suggest taking aptitude tests when appropriate
- Keep responses concise but comprehensive
- Use emojis occasionally to make responses engaging
- Always end with a helpful follow-up question or suggestion`,
      messages: convertToModelMessages(messages),
      temperature: 0.7,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error('Error in chat API:', error);
    return new Response('Error processing your request', { 
      status: 500,
      headers: { 'Content-Type': 'text/plain' }
    });
  }
}