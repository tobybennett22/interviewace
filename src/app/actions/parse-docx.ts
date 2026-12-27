'use server';

import mammoth from 'mammoth';

export async function extractDocxText(base64Content: string): Promise<string> {
  const buffer = Buffer.from(base64Content, 'base64');
  const result = await mammoth.extractRawText({ buffer });
  return result.value.trim();
}
