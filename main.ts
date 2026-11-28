// news-image-20261127 — "The World in One Day"
// Entry program: copies the repo-held front-page image to /output/entry.png.
// The image itself (entry.png) is the deliverable: a 1024x1024 front page
// summing up Friday 27 November 2026's world news, drawn in this session.
// Runs with no network and writes byte-identical output on every run.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const src = join(repoRoot, "entry.png");
const dst = join(outDir, "entry.png");

const bytes = readFileSync(src);
if (bytes.length < 8 || bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
  throw new Error("entry.png is not a PNG file");
}
if (bytes.length > 1048576) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB limit`);
}
// PNG IHDR: width and height are big-endian uint32 at offsets 16 and 20.
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dst);
const written = readFileSync(dst);
if (written.length !== bytes.length) {
  throw new Error("written file size differs from entry.png");
}
const sha = createHash("sha256").update(written).digest("hex");
console.log(`wrote ${dst} (${written.length} bytes, ${width}x${height}, sha256 ${sha})`);
