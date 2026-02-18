import type { APIRoute } from 'astro';
import { CHAT_MODEL, CHAT_SYSTEM_PROMPT } from '../../types/config';

export const POST: APIRoute = async ({ request, locals }) => {
  const ai = locals.runtime.env.AI;
  
  try {
    const body = await request.json() as { message?: unknown };
    const message = body.message;

    if (!message || typeof message !== 'string') {
      return Response.json({ error: 'Message is required' }, { status: 400 });
    }

    const messages = [
      { role: 'system' as const, content: CHAT_SYSTEM_PROMPT },
      { role: 'user' as const, content: message },
    ];

    // @ts-ignore - Workers AI model string type is not fully typed
    const stream = await ai.run(CHAT_MODEL, {
      messages,
      stream: true,
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return Response.json({ error: 'Chat request failed' }, { status: 500 });
  }
};
