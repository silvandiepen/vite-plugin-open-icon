/** Build-time/site metadata only. Never import this module into rendering packages. */
const normalize = (value) => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const distance = (left, right) => {
	let previous = Array.from({ length: right.length + 1 }, (_, index) => index);
	for (let i = 1; i <= left.length; i++) {
		const next = [i];
		for (let j = 1; j <= right.length; j++) next[j] = Math.min(next[j - 1] + 1, previous[j] + 1, previous[j - 1] + (left[i - 1] === right[j - 1] ? 0 : 1));
		previous = next;
	}
	return previous[right.length];
};

export function createSearchIndex(manifest) {
	return manifest.icons.map((icon) => ({
		icon,
		names: [icon.name, ...icon.aliases].map(normalize),
		words: normalize([icon.name, icon.label, icon.description, icon.category, icon.family, icon.state, ...icon.tags, ...icon.aliases].join(' ')).split(/\s+/),
	}));
}

/** Exact identities first, then all-token matches, then conservative single-edit matches. */
export function searchIcons(index, query, { category, limit = 24 } = {}) {
	if (typeof query !== 'string' || query.length > 200) throw new TypeError('query must be a string of at most 200 characters');
	if (!Number.isInteger(limit) || limit < 0 || limit > 1000) throw new RangeError('limit must be an integer from 0 to 1000');
	const normalized = normalize(query);
	const tokens = [...new Set(normalized.split(/\s+/).filter(Boolean))];
	return index.filter(({ icon }) => !category || icon.category === category).map(({ icon, names, words }) => {
		if (!tokens.length) return { icon, score: 0 };
		if (names.includes(normalized)) return { icon, score: normalize(icon.name) === normalized ? 1000 : 900 };
		let score = 0;
		for (const token of tokens) {
			if (words.includes(token)) score += 20;
			else if (words.some((word) => word.startsWith(token))) score += 10;
			else if (token.length >= 4 && words.some((word) => Math.abs(word.length - token.length) <= 1 && distance(word, token) === 1)) score += 1;
			else return null;
		}
		return { icon, score };
	}).filter(Boolean).sort((a, b) => b.score - a.score || a.icon.name.localeCompare(b.icon.name, 'en')).slice(0, limit).map(({ icon }) => icon);
}

/** Tags broaden discovery but can never select a runtime identity. */
export function createLookup(manifest) {
	const lookup = Object.create(null);
	for (const icon of manifest.icons) for (const name of [icon.name, ...icon.aliases]) {
		if (Object.hasOwn(lookup, name)) throw new Error(`lookup collision: ${name}`);
		lookup[name] = icon.id;
	}
	return lookup;
}
