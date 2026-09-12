import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, mkdir, writeFile, symlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadManifest, validateManifest } from './manifest.mjs';
import { createLookup, createSearchIndex, searchIcons } from './search.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const manifest = JSON.parse(await readFile(path.join(root, 'catalog/manifest.json'), 'utf8'));
const edit = (change) => { const copy = structuredClone(manifest); change(copy); return copy; };
const errors = (change) => validateManifest(edit(change)).join('\n');

test('50 real source-backed records form the initial beta slice', async () => {
	const result = await loadManifest(path.join(root, 'catalog/manifest.json'), path.join(root, 'icons-src'));
	assert.equal(result.icons.length, 50);
	assert.deepEqual(validateManifest(result), []);
});

test('pending visual reviews explicitly block release', () => {
	assert.equal(validateManifest(manifest, { release: true }).filter((message) => message.includes('visual approval')).length, 50);
});

test('approved metadata passes the editorial release check', () => {
	const approved = edit((m) => m.icons.forEach((icon) => { icon.quality.status = 'approved'; }));
	assert.deepEqual(validateManifest(approved, { release: true }), []);
});

for (const [name, mutate, expected] of [
	['duplicate IDs', (m) => { m.icons[1].id = m.icons[0].id; }, /duplicate id/],
	['duplicate names', (m) => { m.icons[1].name = m.icons[0].name; }, /lookup collision/],
	['alias against a later canonical name', (m) => { m.icons[0].aliases.push(m.icons[1].name); }, /lookup collision/],
	['ambiguous aliases', (m) => { m.icons[1].aliases.push(m.icons[0].aliases[0]); }, /lookup collision/],
	['duplicate source', (m) => { m.icons[1].source = m.icons[0].source; }, /duplicate source/],
	['unknown category', (m) => { m.icons[0].category = 'typo'; }, /unknown category/],
	['empty description', (m) => { m.icons[0].description = ''; }, /description/],
	['empty tags', (m) => { m.icons[0].tags = []; }, /must not be empty/],
	['unknown metadata field', (m) => { m.icons[0].alaises = []; }, /unknown field/],
	['unimplemented motion', (m) => { m.icons[0].animations = ['bounce']; }, /tested motion/],
	['unknown quality', (m) => { m.icons[0].quality.status = 'maybe'; }, /unknown status/],
	['unknown direction', (m) => { m.icons[0].direction = 'sideways'; }, /unknown direction/],
	['invalid aliases', (m) => { m.icons[0].aliases = ['Search Icon']; }, /invalid value/],
]) test(`rejects ${name}`, () => assert.match(errors(mutate), expected));

for (const source of ['../secret.svg', '/absolute.svg', 'ui/../../secret.svg', 'ui\\file.svg', 'ui//file.svg', 'ui/./file.svg', 'C:/file.svg', 'ui/file.png']) {
	test(`rejects unsafe source ${source}`, () => assert.match(errors((m) => { m.icons[0].source = source; }), /relative SVG path/));
}

test('malformed records yield diagnostics instead of crashing', () => {
	for (const value of [null, [], {}, { schemaVersion: 2, categories: [null], icons: [null] }]) assert.ok(validateManifest(value).length);
});

test('missing sources and escaping symlinks fail physical validation', async (t) => {
	const directory = await mkdtemp(path.join(tmpdir(), 'open-icon-manifest-'));
	t.after(() => rm(directory, { recursive: true, force: true }));
	const sourceRoot = path.join(directory, 'icons-src');
	await mkdir(sourceRoot);
	const single = edit((m) => { m.icons = [m.icons[0]]; m.icons[0].source = 'test.svg'; });
	const file = path.join(directory, 'manifest.json');
	await writeFile(file, JSON.stringify(single));
	await assert.rejects(loadManifest(file, sourceRoot), /source not found/);
	const outside = path.join(directory, 'outside.svg');
	await writeFile(outside, '<svg/>');
	await symlink(outside, path.join(sourceRoot, 'test.svg'));
	await assert.rejects(loadManifest(file, sourceRoot), /escapes icons-src/);
});

const index = createSearchIndex(manifest);
test('canonical name and alias searches rank their exact result first', () => {
	assert.equal(searchIcons(index, 'search')[0].name, 'search');
	assert.equal(searchIcons(index, 'cog')[0].name, 'gear');
	assert.equal(searchIcons(index, 'settings')[0].name, 'gear');
});

test('search uses descriptions and all query tokens, regardless of order', () => {
	assert.equal(searchIcons(index, 'folded corner')[0].name, 'file');
	assert.equal(searchIcons(index, 'folder create')[0].name, 'folder-add');
	assert.deepEqual(searchIcons(index, 'folder submarine'), []);
});

test('search normalizes punctuation, case and accents', () => {
	assert.equal(searchIcons(index, '  WI-FI ')[0].name, 'wifi');
	assert.equal(searchIcons(index, 'ÉMAIL')[0].name, 'mail');
});

test('one-character typos are supported without turning tags into aliases', () => {
	assert.equal(searchIcons(index, 'searh')[0].name, 'search');
	const lookup = createLookup(manifest);
	assert.equal(lookup.cog, 'gear');
	assert.equal(lookup.preferences, undefined);
	assert.ok(searchIcons(index, 'preferences').some((icon) => icon.name === 'sliders'));
});

test('category and limits work with deterministic empty-query results', () => {
	assert.ok(searchIcons(index, '', { category: 'security' }).every((icon) => icon.category === 'security'));
	assert.equal(searchIcons(index, '', { limit: 2 }).length, 2);
	assert.deepEqual(searchIcons(index, '', { limit: 0 }), []);
	assert.deepEqual(searchIcons(index, '', { category: 'missing' }), []);
	assert.throws(() => searchIcons(index, '', { limit: -1 }), /limit/);
	assert.throws(() => searchIcons(index, 'a'.repeat(201)), /query/);
});

test('recategorizing an icon leaves its ID, name and lookup unchanged', () => {
	const moved = edit((m) => { m.icons.find((icon) => icon.name === 'wallet').category = 'actions'; });
	assert.deepEqual(validateManifest(moved), []);
	assert.deepEqual(createLookup(moved), createLookup(manifest));
});

test('lookup generation independently refuses collisions', () => {
	assert.throws(() => createLookup(edit((m) => { m.icons[1].aliases.push('search'); })), /collision/);
});
