import assert from "node:assert/strict";
import { test } from "node:test";
import { find } from "./search.ts";

const tools = [
	{ name: "Merge two sheets", words: "Two lists don’t match up vlookup join" },
	{ name: "Fix phone numbers", words: "mobile whatsapp +91" },
	{ name: "Remove duplicates", words: "The same customer appears twice" },
	{ name: "Fix dates", words: "day month DD/MM/YYYY" },
	{ name: "Fill empty cells", words: "blank" },
	{ name: "Convert files", words: "excel csv json" },
];
const first = (q) => find(q, tools)?.[0]?.name;

test("everyday words find the right tool", () => {
	assert.equal(first("vlookup"), "Merge two sheets");
	assert.equal(first("MOBILE"), "Fix phone numbers");
	assert.equal(first("same customer twice"), "Remove duplicates");
	assert.equal(first("my dates are wrong"), "Fix dates");
	assert.equal(first("merging sheets"), "Merge two sheets");
	assert.deepEqual(find("files", tools), [tools[5]]);
});

test("no match is an empty list, no useful word is null", () => {
	assert.deepEqual(find("wedding cards", tools), []);
	assert.equal(find("  my ", tools), null);
	assert.equal(find("", tools), null);
	assert.equal(find("what", tools), null);
});

test("results stay while a word that starts like a filler word is typed", () => {
	for (const typed of ["m", "me", "mer", "merge"])
		assert.equal(first(typed), "Merge two sheets");
});
