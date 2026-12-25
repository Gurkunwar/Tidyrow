// Sample data and preview logic for the Merge sheets page.
// ponytail: exact text matching on a handful of rows; `detect` and `merge` move to packages/engine (TR-75) and run on DuckDB there.

export interface Sheet {
	file: string;
	name: string;
	cols: string[];
	rows: string[][];
}
export type How = "left" | "inner" | "full";
export interface Pair {
	left: number;
	right: number;
}
export interface MergedRow {
	id: string;
	/** The matched value, so a row can light up its partners. */
	key: string;
	cells: (string | null)[];
}

export const orders: Sheet = {
	file: "Orders.xlsx",
	name: "Orders",
	cols: ["Invoice", "Customer code", "Item", "Amount (₹)"],
	rows: [
		["INV-2041", "C-104", "Basmati rice 25 kg", "2,450"],
		["INV-2042", "C-117", "Toor dal 10 kg", "1,680"],
		["INV-2043", "C-104", "Mustard oil 5 L", "890"],
		["INV-2044", "C-131", "Sugar 50 kg", "2,250"],
		["INV-2045", "C-122", "Atta 10 kg", "460"],
		["INV-2046", "C-140", "Tea 1 kg", "540"],
	],
};

export const customers: Sheet = {
	file: "Customers.csv",
	name: "Customers",
	cols: ["Code", "Shop name", "City"],
	rows: [
		["C-104", "Gupta Stores", "Ludhiana"],
		["C-117", "Meera Traders", "Jaipur"],
		["C-122", "New Bharat Kirana", "Indore"],
		["C-131", "Sai Provision", "Pune"],
		["C-150", "Anand Mart", "Surat"],
	],
};

export const norm = (value: string) => value.trim().toLowerCase();

/** How many rows of `a` find a partner in `b` on this pair of columns. */
export function matches(a: Sheet, b: Sheet, { left, right }: Pair): number {
	const seen = new Set(b.rows.map((row) => norm(row[right])).filter(Boolean));
	return a.rows.filter((row) => seen.has(norm(row[left]))).length;
}

/**
 * Finds the pair of columns that belong together, or null if nothing matches.
 * Score = share of rows that match, times how unique the right column is, so a
 * repeated value like "Paid" can't win.
 */
export function detect(a: Sheet, b: Sheet): Pair | null {
	let best: Pair | null = null;
	let top = 0;
	for (let left = 0; left < a.cols.length; left++) {
		for (let right = 0; right < b.cols.length; right++) {
			const unique =
				new Set(b.rows.map((row) => norm(row[right]))).size / b.rows.length;
			const score = (matches(a, b, { left, right }) / a.rows.length) * unique;
			if (score > top) {
				top = score;
				best = { left, right };
			}
		}
	}
	return best;
}

/** Joins two sheets the way the engine will: left, inner or full. Blank keys never match. */
export function merge(a: Sheet, b: Sheet, { left, right }: Pair, how: How) {
	const extra = b.cols.map((_, i) => i).filter((i) => i !== right);
	const used = new Set<number>();
	const rows: MergedRow[] = [];
	a.rows.forEach((row, i) => {
		const key = norm(row[left]);
		const found = b.rows.flatMap((other, j) =>
			key && norm(other[right]) === key ? [j] : [],
		);
		for (const j of found) {
			used.add(j);
			rows.push({
				id: `${i}-${j}`,
				key,
				cells: [...row, ...extra.map((n) => b.rows[j][n])],
			});
		}
		if (found.length === 0 && how !== "inner") {
			rows.push({
				id: `${i}-`,
				key,
				cells: [...row, ...extra.map(() => null)],
			});
		}
	});
	if (how === "full") {
		b.rows.forEach((row, j) => {
			if (used.has(j)) return;
			rows.push({
				id: `-${j}`,
				key: norm(row[right]),
				cells: [
					...a.cols.map((_, i) => (i === left ? row[right] : null)),
					...extra.map((n) => row[n]),
				],
			});
		});
	}
	return { cols: [...a.cols, ...extra.map((n) => b.cols[n])], rows };
}
