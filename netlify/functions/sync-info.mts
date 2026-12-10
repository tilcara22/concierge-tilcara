import type { Config } from '@netlify/functions';
import { extractWebSyncData } from '../../server/webSyncExtractor.ts';

const DEFAULT_URL = 'https://g.page/r/Ca_rKz55PXjeEBE/review';

export default async (req: Request) => {
  try {
    let url = new URL(req.url).searchParams.get('url') || DEFAULT_URL;
    if (req.method === 'POST') {
      const body = await req.json().catch(() => null);
      if (body && typeof body.url === 'string' && body.url.trim()) url = body.url;
    }
    const data = await extractWebSyncData(url);
    return Response.json({ success: true, data });
  } catch (err: any) {
    return Response.json(
      { error: err?.message || 'Error extracting web sync data' },
      { status: 500 }
    );
  }
};

export const config: Config = {
  path: '/api/sync-info',
};
