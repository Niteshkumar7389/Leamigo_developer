import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Operation = { id: string; method: string; endpoint: string; html: string; example: string };
export function operations(): Operation[] {
  const source = readFileSync(join(process.cwd(), 'public', 'flights-reference.html'), 'utf8');
  const content = source.match(/<main>([\s\S]*?)<\/main>/i)?.[1] ?? '';
  return content.split(/(?=<h[23]\b)/i).flatMap(fragment => {
    const title = fragment.match(/^<h3[^>]*>([\s\S]*?)<\/h3>/i)?.[1]?.replace(/<[^>]*>/g, '') ?? '';
    const match = title.match(/^(GET|POST)\s+(\/api\/v1\/flights\/[^\s]+)/);
    if (!match?.[1] || !match[2]) return [];
    const endpoint = match[2];
    const id = endpoint.split('?')[0]!.replace('/api/v1/flights/', '').replaceAll('/', '-');
    const example = (fragment.match(/Request body:\s*<\/p>\s*<pre><code>([\s\S]*?)<\/code><\/pre>/i)?.[1] ?? '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    return [{ id, method: match[1], endpoint, html: fragment.replace(/^<h3[^>]*>[\s\S]*?<\/h3>/i, ''), example }];
  });
}
