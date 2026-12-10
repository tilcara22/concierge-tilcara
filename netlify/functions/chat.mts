import type { Config } from '@netlify/functions';
import { handleChat } from '../../server/chat.ts';

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }
  try {
    const body = await req.json().catch(() => null);
    const result = await handleChat(body);
    return Response.json(result.body, { status: result.status });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    return Response.json({ error: error?.message || 'Error processing request' }, { status: 500 });
  }
};

export const config: Config = {
  path: '/api/chat',
};
