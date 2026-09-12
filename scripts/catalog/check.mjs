import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadManifest } from './manifest.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const args = process.argv.slice(2);
if (args.some((arg) => arg !== '--release')) throw new Error('Usage: node scripts/catalog/check.mjs [--release]');
const manifest = await loadManifest(path.join(root, 'catalog/manifest.json'), path.join(root, 'icons-src'), { release: args.includes('--release') });
const pending = manifest.icons.filter((icon) => icon.quality.status !== 'approved').length;
console.log(`Validated ${manifest.icons.length} beta manifest entries; ${pending} still require visual approval. Existing packages are not yet generated from this manifest.`);
