// Keeps every page on the shared design (design.md): values belong in global.css, not in pages.
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";

const src = import.meta.dirname;
const files = globSync("**/*.{astro,tsx}", { cwd: src }).map((name) => ({
	name,
	text: readFileSync(`${src}/${name}`, "utf8"),
}));

const banned = {
	"a colour that is not a token":
		/#[0-9a-f]{3,8}\b(?=["';\s])|\b(rgb|hsl|oklch)a?\(|\b(bg|text|border|fill|stroke)-(white|black|\w+-\d{2,3})\b/i,
	"a one-off text size": /\btext-\[(?!var)/,
	"a one-off corner": /\brounded-\[/,
	"a weight outside 400, 500 and 600":
		/\bfont-(thin|light|bold|extrabold|black)\b/,
	"a hand-written button (use .btn)": /\bmin-h-13\b/,
	"a hand-written card (use .card)": /rounded-lg border border-border bg-card/,
};

test("pages use the shared colours, sizes and pieces", () => {
	assert.ok(files.length > 10);
	for (const { name, text } of files)
		for (const [what, pattern] of Object.entries(banned))
			assert.ok(
				!pattern.test(text),
				`${name} has ${what}: ${text.match(pattern)?.[0]}`,
			);
});

test("every page uses the shared layout", () => {
	for (const { name, text } of files.filter((f) => f.name.startsWith("pages/")))
		assert.match(text, /<Base\b/, `${name} does not use layouts/Base.astro`);
});
