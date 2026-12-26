const SKIP = new Set(
	"a an and are at be can do for from get have how i in into is it me my need of on or our that the their them this to too want what with wrong don t doesn dont".split(
		" ",
	),
);

export const words = (text: string) =>
	text
		.toLowerCase()
		.replace(/[^\p{L}\p{N}+ ]/gu, " ")
		.split(/\s+/)
		.filter(Boolean);

const stem = (word: string) =>
	word.length > 4 ? word.replace(/(ies|ing|ed|s)$/, "") : word;

/**
 * Plain-word search. A tool matches when every useful word is found, or at least two are;
 * words in its name count most. Returns null when the query has no useful word yet.
 */
export function find<T extends { name: string; words: string }>(
	query: string,
	tools: T[],
): T[] | null {
	const wanted = words(query)
		.filter((w) => !SKIP.has(w))
		.map(stem);
	if (wanted.length === 0) {
		// "me" may be the start of "merge": until a space follows, try it as a first word.
		const half = /^\s*(\p{L}+)$/u.exec(query)?.[1].toLowerCase();
		const found =
			half &&
			tools.filter((tool) => words(tool.name).some((x) => x.startsWith(half)));
		return found && found.length > 0 ? found : null;
	}
	const has = (text: string, w: string) =>
		words(text).some((x) => x.startsWith(w));
	return tools
		.map((tool) => {
			const inName = wanted.filter((w) => has(tool.name, w)).length;
			const hits = wanted.filter((w) =>
				has(`${tool.name} ${tool.words}`, w),
			).length;
			const matched = hits === wanted.length || hits >= 2;
			return { tool, score: matched ? hits * 3 + inName * 2 : 0 };
		})
		.filter(({ score }) => score > 0)
		.sort((a, b) => b.score - a.score)
		.map(({ tool }) => tool);
}
