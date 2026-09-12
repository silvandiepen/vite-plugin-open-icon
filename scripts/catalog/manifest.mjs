import { readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';

const slug = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const statuses = new Set(['pending', 'approved']);
const directions = new Set(['none', 'up', 'right', 'down', 'left']);
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const text = (value) => typeof value === 'string' && value.trim() === value && value.length > 0;

/** Validate editorial metadata without importing icon geometry or a framework. */
export function validateManifest(manifest, { release = false } = {}) {
	const errors = [];
	const fields = (value, allowed, at) => {
		if (!object(value)) { errors.push(`${at}: expected an object`); return false; }
		for (const key of Object.keys(value)) if (!allowed.includes(key)) errors.push(`${at}.${key}: unknown field`);
		return true;
	};
	const strings = (value, at, { slugs = false, nonempty = false } = {}) => {
		if (!Array.isArray(value)) { errors.push(`${at}: expected an array`); return []; }
		if (nonempty && !value.length) errors.push(`${at}: must not be empty`);
		const seen = new Set();
		for (const item of value) {
			if (!text(item) || (slugs && !slug.test(item))) errors.push(`${at}: invalid value ${JSON.stringify(item)}`);
			if (seen.has(item)) errors.push(`${at}: duplicate value ${JSON.stringify(item)}`);
			seen.add(item);
		}
		return value.filter(text);
	};
	if (!fields(manifest, ['schemaVersion', 'categories', 'icons'], 'manifest')) return errors;
	if (manifest.schemaVersion !== 2) errors.push('schemaVersion: expected 2');
	const categories = new Set();
	if (!Array.isArray(manifest.categories) || !manifest.categories.length) errors.push('categories: expected a nonempty array');
	for (const category of Array.isArray(manifest.categories) ? manifest.categories : []) {
		if (!fields(category, ['id', 'label', 'description'], 'category')) continue;
		if (!text(category.id) || !slug.test(category.id)) errors.push('category.id: expected a slug');
		if (categories.has(category.id)) errors.push(`category.id: duplicate ${category.id}`);
		categories.add(category.id);
		for (const key of ['label', 'description']) if (!text(category[key])) errors.push(`category.${key}: required text`);
	}
	if (!Array.isArray(manifest.icons) || !manifest.icons.length) errors.push('icons: expected a nonempty array');
	const ids = new Set();
	const sources = new Set();
	const lookup = new Map();
	const claim = (name, id) => {
		if (!text(name)) return;
		if (lookup.has(name)) errors.push(`lookup collision: ${name} (${lookup.get(name)}, ${id})`);
		else lookup.set(name, id);
	};
	for (const icon of Array.isArray(manifest.icons) ? manifest.icons : []) {
		if (!fields(icon, ['id', 'name', 'label', 'description', 'source', 'category', 'tags', 'aliases', 'family', 'state', 'direction', 'quality', 'animations'], 'icon')) continue;
		const at = `icon ${icon.id ?? '(missing id)'}`;
		for (const key of ['id', 'name', 'family', 'state']) if (!text(icon[key]) || !slug.test(icon[key])) errors.push(`${at}.${key}: expected a slug`);
		if (ids.has(icon.id)) errors.push(`${at}: duplicate id`);
		ids.add(icon.id);
		for (const key of ['label', 'description']) if (!text(icon[key])) errors.push(`${at}.${key}: required text`);
		if (!categories.has(icon.category)) errors.push(`${at}.category: unknown category`);
		if (!directions.has(icon.direction)) errors.push(`${at}.direction: unknown direction`);
		if (!text(icon.source) || !icon.source.endsWith('.svg') || icon.source.startsWith('/') || /[\\:\x00]/.test(icon.source) || icon.source.split('/').some((part) => !part || part === '.' || part === '..')) errors.push(`${at}.source: expected a relative SVG path inside icons-src`);
		if (sources.has(icon.source)) errors.push(`${at}.source: duplicate source; use an alias instead`);
		sources.add(icon.source);
		strings(icon.tags, `${at}.tags`, { nonempty: true });
		const aliases = strings(icon.aliases, `${at}.aliases`, { slugs: true });
		claim(icon.name, icon.id);
		for (const alias of aliases) claim(alias, icon.id);
		if (fields(icon.quality, ['status', 'notes'], `${at}.quality`)) {
			if (!statuses.has(icon.quality.status)) errors.push(`${at}.quality.status: unknown status`);
			strings(icon.quality.notes, `${at}.quality.notes`);
			if (release && icon.quality.status !== 'approved') errors.push(`${at}: visual approval required for release`);
		}
		// No motion implementation has passed review yet. Never advertise proposed presets as working.
		if (!Array.isArray(icon.animations) || icon.animations.length) errors.push(`${at}.animations: must be empty until tested motion support is implemented`);
	}
	return errors;
}

/** Resolve sources physically, rejecting missing files and symlinks outside the source root. */
export async function loadManifest(manifestPath, sourceRoot, options) {
	const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
	const errors = validateManifest(manifest, options);
	if (errors.length) throw new Error(`Invalid Open Icon manifest:\n${errors.join('\n')}`);
	const root = await realpath(sourceRoot);
	for (const icon of manifest.icons) {
		let target;
		try { target = await realpath(path.join(root, icon.source)); }
		catch (cause) { throw new Error(`${icon.id}: source not found: ${icon.source}`, { cause }); }
		const relative = path.relative(root, target);
		if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) throw new Error(`${icon.id}: source escapes icons-src`);
		if (!(await stat(target)).isFile()) throw new Error(`${icon.id}: source is not a file`);
	}
	return manifest;
}
