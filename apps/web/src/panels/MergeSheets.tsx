import { useLayoutEffect, useRef, useState } from "react";
import { RadioGroup } from "@/components/radio-group";
import { Button } from "@/components/ui/button";
import {
	customers,
	detect,
	type How,
	matches,
	merge,
	norm,
	orders,
	type Sheet,
} from "./merge-sheets.data";

type Side = "left" | "right";
const sheets: Record<Side, Sheet> = { left: orders, right: customers };
const best = detect(orders, customers);
const isAmount = (col: string) => col.includes("₹");

export default function MergeSheets() {
	const [open, setOpen] = useState({ left: false, right: false });
	const [note, setNote] = useState({ left: "", right: "" });
	const [pair, setPair] = useState(best);
	const [how, setHow] = useState<How>("left");
	const [hot, setHot] = useState<string | null>(null);
	const [saved, setSaved] = useState(false);
	const title = useRef<HTMLHeadingElement>(null);

	const both = open.left && open.right;
	const found = both && pair ? matches(orders, customers, pair) : 0;
	const joined = found > 0;
	// Values found in both chosen columns. Only these are marked green.
	const right = pair && new Set(customers.rows.map((r) => norm(r[pair.right])));
	const shared = new Set(
		joined && pair
			? orders.rows
					.map((r) => norm(r[pair.left]))
					.filter((key) => key && right?.has(key))
			: [],
	);
	const auto = pair?.left === best?.left && pair?.right === best?.right;

	const headline =
		joined && pair
			? `${orders.cols[pair.left]} matches ${customers.cols[pair.right]}`
			: "These two columns don’t match";

	function loadSample() {
		setOpen({ left: true, right: true });
		setNote({ left: "", right: "" });
		setPair(best);
		requestAnimationFrame(() => {
			title.current?.focus({ preventScroll: true });
			title.current?.scrollIntoView({ block: "nearest" });
		});
	}
	function clear(side: Side) {
		setOpen({ ...open, [side]: false });
		setHot(null);
		requestAnimationFrame(() =>
			document.getElementById(`choose-${side}`)?.focus(),
		);
	}
	function pick(side: Side, col: number) {
		setPair({ left: 0, right: 0, ...pair, [side]: col });
		setHot(null);
	}

	const slot = (side: Side) =>
		open[side] ? (
			<SheetTable
				sheet={sheets[side]}
				picked={both ? (pair?.[side] ?? null) : null}
				shared={shared}
				hot={hot}
				onHot={setHot}
				onPick={(col) => pick(side, col)}
				onClear={() => clear(side)}
			/>
		) : (
			<DropArea
				id={`choose-${side}`}
				label={side === "left" ? "First file" : "Second file"}
				note={note[side]}
				onFile={(name) =>
					setNote({
						...note,
						[side]: `“${name}” wasn’t opened. This page is a preview, so it only works with the sample files for now.`,
					})
				}
			/>
		);

	return (
		<div className="grid gap-14 max-md:gap-10">
			<section
				aria-labelledby="files"
				className="relative grid gap-x-6 md:grid-cols-[minmax(0,1.24fr)_minmax(0,1fr)]"
			>
				<h2 id="files" className="mb-4 md:col-span-2">
					Your two files
				</h2>
				<div className="grid min-w-0">{slot("left")}</div>
				<div className="grid min-w-0 max-md:order-2">{slot("right")}</div>
				<div
					className={`relative grid items-center gap-x-6 gap-y-3 max-md:order-1 md:col-span-2 md:grid-cols-[minmax(0,1fr)_auto] ${joined ? "py-4 pl-7 md:pt-14 md:pb-0 md:pl-0" : "py-4 md:pt-6 md:pb-0"}`}
				>
					{joined && (
						<span
							key={`${pair?.left}-${pair?.right}`}
							aria-hidden="true"
							className="join-down absolute inset-y-0 left-2 border-l-3 border-green md:hidden"
						/>
					)}
					<div role="status">
						{both && (
							<h2 ref={title} tabIndex={-1} className="outline-none">
								{headline}
							</h2>
						)}
						<p className="text-muted-foreground">
							{!both &&
								"We look for the matching column as soon as both files are in."}
							{both &&
								!joined &&
								"Choose another heading in either sheet, or go back to our suggestion."}
							{joined && (
								<>
									<strong className="font-medium text-foreground">
										{found} of {orders.rows.length} rows
									</strong>{" "}
									in {orders.name} found a match.{" "}
									{auto
										? "We picked this for you. To change it, choose another heading."
										: "You chose this column."}
								</>
							)}
						</p>
					</div>
					{!both && (
						<Button variant="outline" onClick={loadSample}>
							Try it with sample files
						</Button>
					)}
					{both && !auto && (
						<Button
							variant="outline"
							onClick={() => {
								setPair(best);
								title.current?.focus({ preventScroll: true });
							}}
						>
							Use the best match
						</Button>
					)}
				</div>
				{joined && <Join id={`${pair?.left}-${pair?.right}`} />}
			</section>

			<section className="grid items-start gap-x-10 gap-y-8 lg:grid-cols-[320px_minmax(0,1fr)]">
				<div>
					<h2 className="mb-4">Which rows do you want?</h2>
					<RadioGroup
						label="Rows to keep"
						variant="cards"
						name="how"
						value={how}
						onValueChange={(value) => setHow(value as How)}
						options={[
							{
								value: "left",
								label: `Every row in ${open.left ? orders.name : "the first file"}`,
								description: "Blank cells if there’s no match",
								aside: <Rows picture={["11", "11", "10"]} />,
							},
							{
								value: "inner",
								label: "Only rows that match",
								description: "Leaves out all the others",
								aside: <Rows picture={["11", "11"]} />,
							},
							{
								value: "full",
								label: "Every row in both files",
								description: "Nothing is left out",
								aside: <Rows picture={["11", "10", "01"]} />,
							},
						]}
					/>
				</div>
				<Result
					pair={joined ? pair : null}
					both={both}
					shared={shared}
					how={how}
					hot={hot}
					onHot={setHot}
					saved={saved}
					onSave={() => setSaved(true)}
				/>
			</section>
		</div>
	);
}

function DropArea({
	id,
	label,
	note,
	onFile,
}: {
	id: string;
	label: string;
	note: string;
	onFile: (name: string) => void;
}) {
	const input = useRef<HTMLInputElement>(null);
	const [over, setOver] = useState(false);
	const take = (files: FileList | null) => files?.[0] && onFile(files[0].name);
	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: dropping is a mouse extra; the button does the same job by keyboard
		<div
			onDragOver={(event) => {
				event.preventDefault();
				setOver(true);
			}}
			onDragLeave={(event) => {
				if (!event.currentTarget.contains(event.relatedTarget as Node | null))
					setOver(false);
			}}
			onDrop={(event) => {
				event.preventDefault();
				setOver(false);
				take(event.dataTransfer.files);
			}}
			className={`grid min-h-44 place-content-center justify-items-center gap-3 rounded-lg border-2 border-dashed p-6 text-center transition-colors duration-150 md:min-h-66 ${over ? "border-green bg-match" : "border-input bg-card"}`}
		>
			<h3>{over ? "Let go to add it" : label}</h3>
			<Button
				id={id}
				aria-label={`Choose ${label.toLowerCase()}`}
				onClick={() => input.current?.click()}
			>
				Choose file
			</Button>
			<input
				ref={input}
				type="file"
				accept=".csv,.xlsx"
				hidden
				onChange={(event) => {
					take(event.target.files);
					event.target.value = "";
				}}
			/>
			<p role="status" className="max-w-[36ch] text-sm text-muted-foreground">
				{note || "or drop it here, Excel or CSV"}
			</p>
		</div>
	);
}

const cell = "h-11 border-b border-border px-3 whitespace-nowrap";
const scroller = "overflow-x-auto focus-visible:-outline-offset-3";

function SheetTable({
	sheet,
	picked,
	shared,
	hot,
	onHot,
	onPick,
	onClear,
}: {
	sheet: Sheet;
	picked: number | null;
	shared: Set<string>;
	hot: string | null;
	onHot: (key: string | null) => void;
	onPick: (col: number) => void;
	onClear: () => void;
}) {
	return (
		<div
			data-sheet
			className="card appear flex min-w-0 flex-col overflow-clip shadow-card"
		>
			<div className="flex items-center gap-3 border-b border-border px-4 py-3">
				<div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
					<h3 className="text-lg">{sheet.file}</h3>
					<span className="text-sm text-muted-foreground">
						{sheet.rows.length} rows, sample
					</span>
				</div>
				<Button
					variant="outline"
					aria-label={`Change ${sheet.file}`}
					onClick={onClear}
				>
					Change file
				</Button>
			</div>
			<section
				aria-label={`${sheet.name} rows`}
				// biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling table must be reachable by keyboard
				tabIndex={0}
				className={scroller}
			>
				<table className="w-full text-sm tabular-nums">
					<thead>
						<tr>
							{sheet.cols.map((col, i) => (
								<th
									key={col}
									scope="col"
									className="border-b border-border p-0"
								>
									<button
										type="button"
										aria-pressed={picked === i}
										disabled={picked === null}
										onClick={() => onPick(i)}
										className={`min-h-12 w-full px-3 font-medium whitespace-nowrap transition-colors duration-200 focus-visible:-outline-offset-4 enabled:cursor-pointer ${isAmount(col) ? "text-right" : "text-left"} ${picked === i ? "bg-primary text-primary-foreground focus-visible:outline-primary-foreground" : "enabled:hover:bg-secondary"}`}
									>
										{col}
									</button>
								</th>
							))}
						</tr>
					</thead>
					<tbody onPointerLeave={() => onHot(null)}>
						{sheet.rows.map((row) => {
							const key = picked === null ? null : norm(row[picked]);
							const match = key !== null && shared.has(key);
							const lit = match && key === hot;
							return (
								<tr
									key={row[0]}
									onPointerEnter={() => onHot(key)}
									className={`last:*:border-b-transparent ${lit ? "bg-secondary" : ""}`}
								>
									{row.map((value, i) => (
										<td
											key={sheet.cols[i]}
											className={`${cell} transition-colors duration-200 ${isAmount(sheet.cols[i]) ? "text-right" : ""} ${picked === i && match ? (lit ? "bg-match-strong" : "bg-match") : ""}`}
										>
											{value}
										</td>
									))}
								</tr>
							);
						})}
					</tbody>
				</table>
			</section>
		</div>
	);
}

function Result({
	pair,
	both,
	shared,
	how,
	hot,
	onHot,
	saved,
	onSave,
}: {
	pair: { left: number; right: number } | null;
	both: boolean;
	shared: Set<string>;
	how: How;
	hot: string | null;
	onHot: (key: string | null) => void;
	saved: boolean;
	onSave: () => void;
}) {
	const split = orders.cols.length;
	const merged = pair && merge(orders, customers, pair, how);
	const gaps = merged?.rows.filter((row) => row.cells.includes(null)).length;
	return (
		<div className="card min-w-0 overflow-clip shadow-card">
			<div className="flex flex-wrap items-center gap-x-6 gap-y-3 p-5 pb-4">
				<div className="flex-1">
					<h2>Your merged sheet</h2>
					<p role="status" className="whitespace-nowrap text-muted-foreground">
						{merged
							? `${merged.rows.length} rows, ${gaps ? `${gaps} with blank cells` : "no blank cells"}`
							: "No rows yet"}
					</p>
				</div>
				<Button disabled={!merged} onClick={onSave} className="max-sm:w-full">
					Download Excel file
				</Button>
			</div>
			{merged && pair ? (
				<>
					<section
						aria-label="Merged rows"
						// biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling table must be reachable by keyboard
						tabIndex={0}
						className={scroller}
					>
						<table className="w-full text-sm tabular-nums">
							<thead>
								<tr>
									{merged.cols.map((col, i) => (
										<th
											// biome-ignore lint/suspicious/noArrayIndexKey: columns never reorder, and both files can share a name
											key={`${i < split}-${col}`}
											scope="col"
											className={`h-11 border-y border-border px-3 font-medium whitespace-nowrap ${isAmount(col) ? "text-right" : "text-left"} ${i >= split ? "bg-secondary" : ""}`}
										>
											{col}
										</th>
									))}
								</tr>
							</thead>
							<tbody onPointerLeave={() => onHot(null)}>
								{merged.rows.map((row) => {
									const match = shared.has(row.key);
									const lit = match && row.key === hot;
									return (
										<tr
											key={`${pair.left}-${pair.right}-${row.id}`}
											onPointerEnter={() => onHot(row.key)}
											className={`enter last:*:border-b-transparent ${lit ? "bg-secondary" : ""}`}
										>
											{row.cells.map((value, i) => (
												<td
													// biome-ignore lint/suspicious/noArrayIndexKey: columns never reorder, and both files can share a name
													key={`${i < split}-${merged.cols[i]}`}
													className={`${cell} transition-colors duration-200 ${isAmount(merged.cols[i]) ? "text-right" : ""} ${i === pair.left && match ? (lit ? "bg-match-strong" : "bg-match") : i >= split ? "bg-secondary" : ""} ${value === null ? "text-muted-foreground" : ""}`}
												>
													{value ?? "blank"}
												</td>
											))}
										</tr>
									);
								})}
							</tbody>
						</table>
					</section>
					<p
						role="status"
						className="border-t border-border px-5 pt-3 pb-4 text-sm text-muted-foreground"
					>
						{saved ? (
							"This is sample data, so there’s nothing to save yet."
						) : (
							<>
								<span className="lg:hidden">Scroll sideways to see more. </span>
								Grey columns came from {customers.name}.
							</>
						)}
					</p>
				</>
			) : (
				<p className="border-t border-border px-6 py-14 text-center text-muted-foreground">
					{both
						? "Pick two columns that match to see your merged rows."
						: "Your merged rows appear here once both files are in."}
				</p>
			)}
		</div>
	);
}

/** The green line that joins the two chosen columns under the sheets, and draws itself when they match. */
function Join({ id }: { id: string }) {
	const svg = useRef<SVGSVGElement>(null);
	const [line, setLine] = useState<{ d: string; ends: number[][] } | null>(
		null,
	);

	// biome-ignore lint/correctness/useExhaustiveDependencies: `id` changes when another heading is picked, so measure again
	useLayoutEffect(() => {
		const box = svg.current?.parentElement;
		if (!box) return;
		const measure = () => {
			const base = box.getBoundingClientRect();
			const [a, b] = [...box.querySelectorAll("[data-sheet]")].map((sheet) => {
				const frame = sheet.getBoundingClientRect();
				const head = sheet
					.querySelector("[aria-pressed=true]")
					?.getBoundingClientRect();
				const table = sheet.querySelector("table")?.getBoundingClientRect();
				if (!head || !table) return null;
				const x = Math.min(
					Math.max(head.left + head.width / 2, frame.left + 12),
					frame.right - 12,
				);
				return {
					x: x - base.left,
					y: table.bottom - base.top,
					floor: frame.bottom - base.top,
				};
			});
			if (!a || !b) return;
			const y = Math.max(a.floor, b.floor) + 28;
			setLine({
				d: `M${a.x} ${a.y}V${y - 12}q0 12 12 12H${b.x - 12}q12 0 12 -12V${b.y}`,
				ends: [
					[a.x, a.y],
					[b.x, b.y],
				],
			});
		};
		measure();
		const watch = new ResizeObserver(measure);
		watch.observe(box);
		box.addEventListener("scroll", measure, true);
		return () => {
			watch.disconnect();
			box.removeEventListener("scroll", measure, true);
		};
	}, [id]);

	return (
		<svg
			ref={svg}
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 size-full overflow-visible text-green max-md:hidden"
		>
			{line && (
				<g key={id}>
					<path
						d={line.d}
						pathLength={1}
						fill="none"
						stroke="currentColor"
						strokeWidth={3}
						className="join-draw"
					/>
					{line.ends.map(([x, y], i) => (
						<circle
							key={i === 0 ? "from" : "to"}
							cx={x}
							cy={y}
							r={5}
							fill="currentColor"
							className={i === 0 ? "" : "join-end"}
						/>
					))}
				</g>
			)}
		</svg>
	);
}

/** Small picture of which rows are kept: "10" is a row with a blank second half. */
function Rows({ picture }: { picture: string[] }) {
	return (
		<span
			aria-hidden="true"
			className="grid w-13 grid-cols-2 gap-0.75 text-green"
		>
			{picture.flatMap((row, y) =>
				[...row].map((full, x) => (
					<span
						// biome-ignore lint/suspicious/noArrayIndexKey: a fixed drawing
						key={`${y}-${x}`}
						className={`h-1.75 rounded-xs ${full === "1" ? "bg-green" : "border border-dashed border-green"}`}
					/>
				)),
			)}
		</span>
	);
}
