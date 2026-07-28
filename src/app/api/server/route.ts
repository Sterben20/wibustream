import { NextRequest, NextResponse } from 'next/server';
import { getApi, Provider } from '@/lib/api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const provider = searchParams.get('provider') as Provider;
  const serverId = searchParams.get('serverId');

  if (!provider || !serverId) {
    return NextResponse.json({ error: 'Missing provider or serverId' }, { status: 400 });
  }

  try {
    const api = getApi(provider);
    const data = await api.getServerUrl(serverId);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Server URL fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch server URL' }, { status: 500 });
  }
}
