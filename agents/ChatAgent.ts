// ============================================================
// agents/ChatAgent.ts — Durable Object for chatbot
// WebSocket handler - streams responses via Workers AI
// NO D1 access - general assistant only
// ============================================================

import { Agent, routeAgentRequest, callable, StreamingResponse, type Connection } from 'agents';
import { CHAT_MODEL, CHAT_RESEARCH_DOCS, CHAT_SYSTEM_PROMPT } from '../src/types/config';

type ChatState = {
  researchDocs: string[];
  sessionStarted: number;
};

export class ChatAgent extends Agent<Env, ChatState> {
  initialState: ChatState = {
    researchDocs: [],
    sessionStarted: Date.now(),
  };

  async onConnect(connection: Connection): Promise<void> {
    console.log('ChatAgent: New WebSocket connection', connection.id);

    if (this.state.researchDocs.length === 0) {
      await this.loadResearchDocs();
    }
  }

  private async loadResearchDocs(): Promise<void> {
    const docs: string[] = [];

    for (const docPath of CHAT_RESEARCH_DOCS) {
      try {
        const key = docPath;
        const object = await this.env.IMAGES_BUCKET.get(key);

        if (object && object.body) {
          const text = await object.text();
          docs.push(`\n\n=== ${docPath} ===\n\n${text}`);
          console.log('ChatAgent: Loaded research doc:', docPath);
        } else {
          console.warn('ChatAgent: Research doc not found:', docPath);
        }
      } catch (error) {
        console.error('ChatAgent: Error loading research doc:', docPath, error);
      }
    }

    this.setState({ researchDocs: docs, sessionStarted: Date.now() });
  }

  @callable({ streaming: true })
  async chat(stream: StreamingResponse, message: string): Promise<void> {
    const context = this.state.researchDocs.join('\n\n');

    const systemMessage = context
      ? `${CHAT_SYSTEM_PROMPT}\n\nHere are research documents you can reference:\n${context}`
      : CHAT_SYSTEM_PROMPT;

    const messages = [
      { role: 'system', content: systemMessage },
      { role: 'user', content: message },
    ];

    try {
      // @ts-ignore - Workers AI model string type is not fully typed
      const aiStream = await this.env.AI.run(CHAT_MODEL, {
        messages,
        stream: true,
      });

      const reader = aiStream.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        stream.send(buffer);
        buffer = '';
      }

      stream.end();
    } catch (error) {
      console.error('ChatAgent: AI error:', error);
      stream.send('Sorry, I encountered an error processing your request.');
      stream.end();
    }
  }

  @callable()
  async getSessionInfo(): Promise<{ docsLoaded: number; sessionAge: number }> {
    return {
      docsLoaded: this.state.researchDocs.length,
      sessionAge: Date.now() - this.state.sessionStarted,
    };
  }
}

export default {
  fetch: (req: Request, env: Env) =>
    routeAgentRequest(req, env) ?? new Response('Not found', { status: 404 }),
};
