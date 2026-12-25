import assert from "node:assert/strict";
import { test } from "node:test";
import {
	customers,
	detect,
	matches,
	merge,
	orders,
} from "./merge-sheets.data.ts";

const pair = { left: 1, right: 0 };
const reversed = (s) => ({
	...s,
	cols: s.cols.toReversed(),
	rows: s.rows.map((r) => r.toReversed()),
});
const withStatus = (s) => ({
	...s,
	cols: [...s.cols, "Status"],
	rows: s.rows.map((r) => [...r, "Paid"]),
});

test("finds the shared column, whatever the order", () => {
	assert.deepEqual(detect(orders, customers), pair);
	assert.deepEqual(detect(reversed(orders), reversed(customers)), {
		left: 2,
		right: 2,
	});
	assert.equal(matches(orders, customers, pair), 5);
});

test("a repeated value does not win", () => {
	assert.deepEqual(detect(withStatus(orders), withStatus(customers)), pair);
});

test("returns null when nothing matches or a file is empty", () => {
	assert.equal(detect(orders, { ...customers, rows: [["x", "y", "z"]] }), null);
	assert.equal(detect(orders, { ...customers, rows: [] }), null);
	assert.equal(detect({ ...orders, rows: [] }, customers), null);
});

test("keeps the right rows for each choice", () => {
	const count = (how) => merge(orders, customers, pair, how).rows.length;
	assert.deepEqual([count("left"), count("inner"), count("full")], [6, 5, 7]);
	const last = merge(orders, customers, pair, "full").rows.at(-1);
	assert.deepEqual(last.cells, [
		null,
		"C-150",
		null,
		null,
		"Anand Mart",
		"Surat",
	]);
});

test("blank keys never match each other", () => {
	const a = { ...orders, rows: [["INV-1", "", "Tea", "10"]] };
	const b = { ...customers, rows: [["", "No code shop", "Pune"]] };
	assert.equal(merge(a, b, pair, "inner").rows.length, 0);
});
