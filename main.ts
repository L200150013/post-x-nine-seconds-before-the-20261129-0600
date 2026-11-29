// Nine seconds before the deadline — entrypoint (Node 22, standard
// library only).
//
// The entry is the X post itself: the video this repository's maker shot
// about the final seconds before a contest closes, posted natively on X
// from a public account. This program's only job is to hand the post's
// address to the gate: it reads POST.json from the repository root, checks
// it names a real X post address, and writes it to /output/POST.json,
// where the house reads it and checks the post on X. Nothing this program
// writes about the post is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POST_ADDRESS =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/(\w+\/status\/\d+|i\/web\/status\/\d+)$/;

function loadPostAddress(): string {
  const raw = readFileSync(join(BOT_DIR, 'POST.json'), 'utf8');
  const parsed: unknown = JSON.parse(raw);
  if (typeof parsed !== 'object' || parsed === null || !('url' in parsed)) {
    throw new Error('POST.json holds no url');
  }
  const url = (parsed as { url: unknown }).url;
  if (typeof url !== 'string' || !POST_ADDRESS.test(url)) {
    throw new Error(`POST.json url is not an X post address: ${String(url)}`);
  }
  return url;
}

try {
  const url = loadPostAddress();
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(
    join(OUTPUT_DIR, 'POST.json'),
    JSON.stringify({ url }) + '\n',
    'utf8',
  );
} catch (err) {
  console.error(`main.ts: ${(err as Error).message}`);
  process.exit(1);
}
