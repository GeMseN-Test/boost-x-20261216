// Boost X entry: validates POSTS.json and copies it to the output directory.
// The house reads the posts themselves; this program only has to run cleanly
// twice and write the same bytes both times.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR ?? here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "out");

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(data.posts)) {
  throw new Error("POSTS.json must hold a posts list");
}
const posts = data.posts as unknown[];
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`POSTS.json must name 1 to 4 posts, got ${posts.length}`);
}

const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string") {
    throw new Error("every post address must be a string");
  }
  const match = post.match(
    /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/,
  );
  if (!match) {
    throw new Error(`not an X post address: ${post}`);
  }
  if (seen.has(match[2])) {
    throw new Error(`duplicate post id: ${match[2]}`);
  }
  seen.add(match[2]);
}

// Keep the author's order: the first post names the account for the house.
const ordered = [...(posts as string[])];
const output = JSON.stringify({ posts: ordered }, null, 2) + "\n";

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), output);
console.log(`wrote ${ordered.length} post addresses`);
