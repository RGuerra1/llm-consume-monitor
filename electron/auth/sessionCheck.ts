import { session } from 'electron';

export async function hasValidSession(provider: 'claude' | 'openai'): Promise<boolean> {
  const partition = `persist:${provider}`;
  const ses = session.fromPartition(partition);
  const cookieFilter =
    provider === 'claude'
      ? { domain: 'claude.ai' }
      : { domain: 'openai.com' };

  const cookies = await ses.cookies.get(cookieFilter);
  return cookies.length > 0;
}
