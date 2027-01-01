import { readdir, readFile } from 'node:fs/promises';
import type { APIRoute } from 'astro';
import { dependencies } from '../../package.json';

const entry = (name: string, text: string) => `${name}\n${'='.repeat(name.length)}\n\n${text.trim()}\n`;

/** The licences of everything the page ships: "dependencies" lists those, and Newsreader is in src/fonts. */
export const GET: APIRoute = async () => {
  const texts = await Promise.all(
    Object.keys(dependencies).map(async (name) => {
      const dir = `./node_modules/${name}/`;
      const file = (await readdir(dir)).find((f) => /^licen[cs]e/i.test(f));
      if (!file) throw new Error(`${name} ships no licence file`);
      return entry(name, await readFile(dir + file, 'utf8'));
    }),
  );
  const newsreader = entry('Newsreader (weight 400 only)', await readFile('./src/fonts/newsreader-LICENSE.txt', 'utf8'));
  return new Response([newsreader, ...texts].join('\n\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
