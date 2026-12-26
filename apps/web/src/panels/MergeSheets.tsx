import {
	type ReactNode,
	type Ref,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import {
	customers,
	detect,
	type How,
	merge,
	norm,
	orders,
	type Pair,
	type Sheet,
} from "./merge-sheets.data";

type Side = "left" | "right";
const sheets: Record<Side, Sheet> = { left: orders, right: customers };
const best = detect(orders, customers);
const isAmount = (col: string) => col.includes("₹");
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Changes the page and lets the browser morph the old boxes into the new ones. */
async function morph(update: () => void) {
	if (!document.startViewTransition || calm()) flushSync(update);
	else
		await document.startViewTransition(() => flushSync(update))
			.updateCallbackDone;
}

export default function MergeSheets() {
	const [open, setOpen] = useState({ left: false, right: false });
	const [note, setNote] = useState({ left: "", right: "" });
	const [pair, setPair] = useState(best);
	const [how, setHow] = useState<How>("left");
	const [hot, setHot] = useState<string | null>(null);
	const stage = useRef<HTMLDivElement>(null);
	const status = useRef<HTMLDivElement>(null);

	const both = open.left && open.right;
	const keys = (side: Side) =>
		pair ? sheets[side].rows.map((row) => norm(row[pair[side]])) : [];
	const partners = new Set(keys("right"));
	// Values found in both chosen columns. Only these are marked green.
	const shared = new Set(
		both ? keys("left").filter((key) => key && partners.has(key)) : [],
	);
	const joined = shared.size > 0;
	const auto = pair?.left === best?.left && pair?.right === best?.right;

	async function loadSample() {
		await morph(() => {
			setOpen({ left: true, right: true });
			setNote({ left: "", right: "" });
			setPair(best);
		});
		status.current?.focus({ preventScroll: true });
		stage.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });
	}
	async function clear(side: Side) {
		await morph(() => {
			setOpen({ ...open, [side]: false });
			setHot(null);
		});
		document.getElementById(`choose-${side}`)?.focus();
	}
	function pick(side: Side, col: number) {
		setPair({ left: 0, right: 0, ...pair, [side]: col });
		setHot(null);
	}

	const slot = (side: Side) =>
		open[side] ? (
			<SheetCard
				side={side}
				picked={both ? (pair?.[side] ?? null) : null}
				shared={shared}
				hot={hot}
				onHot={setHot}
				onPick={(col) => pick(side, col)}
				onClear={() => clear(side)}
			/>
		) : (
			<DropCard
				side={side}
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
		<div
			ref={stage}
			className="stage scroll-mt-20 rounded-xl p-3 [view-transition-name:stage] md:p-8 lg:p-11"
		>
			<div className="relative grid grid-cols-[minmax(0,1fr)]">
				<div
					className={`grid gap-3 md:gap-6 ${both ? "md:grid-cols-[minmax(0,1.24fr)_minmax(0,1fr)]" : "relative md:grid-cols-2"}`}
				>
					{slot("left")}
					{slot("right")}
					{!both && (
						<span
							aria-hidden="true"
							className="absolute top-1/2 left-1/2 flex size-11 -translate-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground"
						>
							<Icon path="M12 5v14M5 12h14" />
						</span>
					)}
				</div>

				{both && pair ? (
					<Match
						ref={status}
						pair={pair}
						joined={joined}
						found={keys("left").filter((key) => shared.has(key)).length}
					>
						{!auto && (
							<Button
								variant="outline"
								className="max-sm:w-full"
								onClick={() => {
									setPair(best);
									status.current?.focus({ preventScroll: true });
								}}
							>
								Use the best match
							</Button>
						)}
					</Match>
				) : (
					<div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 px-2 pt-6 pb-3 text-center md:pt-8 md:pb-0">
						<p className="font-medium text-balance">No files ready?</p>
						<Button variant="outline" onClick={loadSample}>
							Try it with sample files
						</Button>
					</div>
				)}

				{joined && pair && (
					<>
						<Join id={`${pair.left}-${pair.right}`} />
						<Result
							pair={pair}
							shared={shared}
							how={how}
							onHow={setHow}
							hot={hot}
							onHot={setHot}
						/>
					</>
				)}
			</div>
		</div>
	);
}

function Icon({ path }: { path: string }) {
	return (
		<svg
			aria-hidden="true"
			width="22"
			height="22"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={path} />
		</svg>
	);
}

const FILE =
	"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5";

function DropCard({
	side,
	note,
	onFile,
}: {
	side: Side;
	note: string;
	onFile: (name: string) => void;
}) {
	const input = useRef<HTMLInputElement>(null);
	const [over, setOver] = useState(false);
	const label = side === "left" ? "First file" : "Second file";
	const take = (files: FileList | null) => files?.[0] && onFile(files[0].name);
	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: dropping is a mouse extra; the button does the same job by keyboard
		<div
			style={{ viewTransitionName: `sheet-${side}` }}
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
			className={`card grid min-h-56 content-center justify-items-center gap-3 p-6 text-center transition-colors duration-150 md:min-h-76 ${over ? "border-green bg-match" : ""}`}
		>
			<span
				className={`icon-tile transition-[translate] duration-150 motion-reduce:transition-none ${over ? "-translate-y-1" : ""}`}
			>
				<Icon path={FILE} />
			</span>
			<h2>{over ? "Let go to add it" : label}</h2>
			<Button
				id={`choose-${side}`}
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

const cell = "h-10 border-b border-border px-3 whitespace-nowrap md:px-4";
const scroller = "overflow-x-auto focus-visible:-outline-offset-3";
/** Rows shown on phones, so the result stays close. */
const PHONE_ROWS = 3;

function SheetCard({
	side,
	picked,
	shared,
	hot,
	onHot,
	onPick,
	onClear,
}: {
	side: Side;
	picked: number | null;
	shared: Set<string>;
	hot: string | null;
	onHot: (key: string | null) => void;
	onPick: (col: number) => void;
	onClear: () => void;
}) {
	const sheet = sheets[side];
	return (
		<div
			data-sheet
			style={{ viewTransitionName: `sheet-${side}` }}
			className="card relative flex min-w-0 flex-col overflow-clip"
		>
			<div className="flex items-center gap-3 p-3 md:px-4">
				<span className="icon-tile md:max-lg:hidden">
					<Icon path={FILE} />
				</span>
				<div className="min-w-0 flex-1">
					<h2 className="truncate text-lg md:text-lg">{sheet.file}</h2>
					<p className="text-sm text-muted-foreground">
						{count(sheet.rows.length, "row")}, sample
					</p>
				</div>
				<Button
					variant="outline"
					aria-label={`Change ${sheet.file}`}
					onClick={onClear}
				>
					Change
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
									className="border-y border-border bg-background p-0"
								>
									<button
										type="button"
										aria-pressed={picked === i}
										disabled={picked === null}
										onClick={() => onPick(i)}
										className={`min-h-11 w-full px-3 font-medium whitespace-nowrap transition-colors duration-150 focus-visible:-outline-offset-4 enabled:cursor-pointer md:px-4 ${isAmount(col) ? "text-right" : "text-left"} ${picked === i ? "bg-primary text-primary-foreground focus-visible:outline-primary-foreground" : "enabled:hover:bg-border"}`}
									>
										{col}
									</button>
								</th>
							))}
						</tr>
					</thead>
					<tbody onPointerLeave={() => onHot(null)}>
						{sheet.rows.map((row, r) => {
							const key = picked === null ? null : norm(row[picked]);
							const match = key !== null && shared.has(key);
							const lit = match && key === hot;
							return (
								<tr
									key={row[0]}
									onPointerEnter={() => onHot(key)}
									className={`last:*:border-b-transparent ${lit ? "bg-secondary" : ""} ${r >= PHONE_ROWS ? "max-md:hidden" : ""}`}
								>
									{row.map((value, i) => (
										<td
											key={sheet.cols[i]}
											className={`${cell} ${isAmount(sheet.cols[i]) ? "text-right" : ""} ${picked === i && match ? (lit ? "bg-match-strong" : "bg-match") : ""}`}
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
			{sheet.rows.length > PHONE_ROWS && (
				<p className="px-3 py-2.5 text-sm text-muted-foreground md:hidden">
					and {count(sheet.rows.length - PHONE_ROWS, "more row")}
				</p>
			)}
		</div>
	);
}

/** The step between the files and the result: which columns were matched, and how well. */
function Match({
	ref,
	pair,
	joined,
	found,
	children,
}: {
	ref: Ref<HTMLDivElement>;
	pair: Pair;
	joined: boolean;
	found: number;
	children: ReactNode;
}) {
	return (
		<div
			className={`grid justify-items-center ${joined ? "py-8 md:pt-16 md:pb-10" : "pt-3 md:pt-6"}`}
		>
			<div
				ref={ref}
				data-match
				role="status"
				tabIndex={-1}
				className="card arrive flex max-w-full flex-wrap items-center gap-x-4 gap-y-3 p-3 pr-5 shadow-card outline-none [animation-delay:240ms] max-sm:w-full"
			>
				<span
					className={`icon-tile ${joined ? "" : "bg-secondary text-foreground"}`}
				>
					<Icon
						path={joined ? "m5 12.5 4.5 4.5L19 7.5" : "M12 7v6M12 17h.01"}
					/>
				</span>
				<div className="min-w-0 flex-1">
					<h2 className="text-lg md:text-lg">
						{joined
							? `${orders.cols[pair.left]} matches ${customers.cols[pair.right]}`
							: "These two columns don’t match"}
					</h2>
					<p className="text-sm text-muted-foreground">
						{joined
							? `${found} of ${count(orders.rows.length, "row")} found a partner. Pick another heading to change it.`
							: "Pick another heading in either file."}
					</p>
				</div>
				{children}
			</div>
		</div>
	);
}

const choices: { value: How; label: string }[] = [
	{ value: "left", label: "First file" },
	{ value: "inner", label: "Matches" },
	{ value: "full", label: "Both files" },
];

function Result({
	pair,
	shared,
	how,
	onHow,
	hot,
	onHot,
}: {
	pair: Pair;
	shared: Set<string>;
	how: How;
	onHow: (how: How) => void;
	hot: string | null;
	onHot: (key: string | null) => void;
}) {
	const [saved, setSaved] = useState(false);
	const split = orders.cols.length;
	const { cols, rows } = merge(orders, customers, pair, how);
	const alone = (sheet: Sheet, col: number) =>
		sheet.rows.filter((row) => !shared.has(norm(row[col]))).length;
	const left = alone(orders, pair.left);
	const right = alone(customers, pair.right);
	const about = {
		left: left
			? `Every row in ${orders.name}. ${count(left, "row")} had no match, so the new cells are blank.`
			: `Every row in ${orders.name}. All of them found a match.`,
		inner: `Only rows found in both files. ${left} from ${orders.name} and ${right} from ${customers.name} are left out.`,
		full: "Every row from both files. Cells are blank where there was no match.",
	}[how];

	return (
		<section
			data-result
			aria-labelledby="merged"
			className="card arrive min-w-0 overflow-clip shadow-float [animation-delay:420ms]"
		>
			<div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 p-4 md:p-6">
				<div>
					<h2 id="merged">Your merged sheet</h2>
					<p role="status" className="text-muted-foreground tabular-nums">
						{count(rows.length, "row")}, {count(cols.length, "column")}
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-3 max-sm:w-full">
					<div
						role="radiogroup"
						aria-label="Rows to keep"
						className="segments max-sm:w-full"
					>
						{choices.map(({ value, label }) => (
							<label key={value}>
								<input
									type="radio"
									name="how"
									value={value}
									checked={how === value}
									onChange={() => onHow(value)}
								/>
								{label}
							</label>
						))}
					</div>
					<Button onClick={() => setSaved(true)} className="max-sm:w-full">
						Download Excel file
					</Button>
				</div>
				<p role="status" className="w-full text-sm text-muted-foreground">
					{saved
						? "This is sample data, so there’s nothing to save yet."
						: about}
				</p>
			</div>
			<div key={`${pair.left}-${pair.right}`} className="relative">
				<section
					aria-label="Merged rows"
					// biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling table must be reachable by keyboard
					tabIndex={0}
					className={`wipe-after ${scroller}`}
				>
					<table className="w-full text-sm tabular-nums">
						<thead>
							<tr className="bg-background">
								{cols.map((col, i) => (
									<th
										// biome-ignore lint/suspicious/noArrayIndexKey: columns never reorder, and both files can share a name
										key={`${i < split}-${col}`}
										scope="col"
										className={`h-11 border-y border-border px-3 font-medium whitespace-nowrap md:px-4 ${isAmount(col) ? "text-right" : "text-left"}`}
									>
										{col}
									</th>
								))}
							</tr>
						</thead>
						<tbody onPointerLeave={() => onHot(null)}>
							{rows.map((row) => {
								const lit = shared.has(row.key) && row.key === hot;
								return (
									<tr
										key={row.id}
										onPointerEnter={() => onHot(row.key)}
										className={`enter last:*:border-b-transparent ${lit ? "bg-secondary" : ""}`}
									>
										{row.cells.map((value, i) => (
											<td
												// biome-ignore lint/suspicious/noArrayIndexKey: columns never reorder, and both files can share a name
												key={`${i < split}-${cols[i]}`}
												className={`${cell} ${isAmount(cols[i]) ? "text-right" : ""} ${value === null ? "text-muted-foreground" : i >= split ? (lit ? "bg-match-strong" : "bg-match") : ""}`}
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
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 overflow-clip"
				>
					<div className="wipe-line h-full" />
				</div>
			</div>
			<p className="border-t border-border px-4 py-3 text-sm text-muted-foreground md:px-6">
				<span className="lg:hidden">Scroll sideways to see more. </span>
				Green cells came from {customers.name}.
			</p>
		</section>
	);
}

const ROUND = 14;

/** Lines from the two chosen columns that meet above the match and run on into the result. */
function Join({ id }: { id: string }) {
	const svg = useRef<SVGSVGElement>(null);
	const [paths, setPaths] = useState<string[]>([]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: `id` changes when another heading is picked, so measure again
	useLayoutEffect(() => {
		const box = svg.current?.parentElement;
		if (!box) return;
		// offset* values ignore the cards' entrance movement, so the lines land in the right place.
		const measure = () => {
			const match = box.querySelector<HTMLElement>("[data-match]");
			const result = box.querySelector<HTMLElement>("[data-result]");
			const cards = [...box.querySelectorAll<HTMLElement>("[data-sheet]")];
			if (!match || !result || cards.length < 2) return;
			const middle = match.offsetLeft + match.offsetWidth / 2;
			const floor = Math.max(...cards.map((c) => c.offsetTop + c.offsetHeight));
			const bus = (floor + match.offsetTop) / 2;
			const lines = cards.flatMap((card) => {
				const table = card.querySelector("table");
				const head = card.querySelector("[aria-pressed=true]")?.closest("th");
				if (!table || !head) return [];
				const at =
					table.offsetLeft +
					head.offsetLeft +
					head.offsetWidth / 2 -
					(table.parentElement?.scrollLeft ?? 0);
				const x =
					card.offsetLeft + Math.min(Math.max(at, 24), card.offsetWidth - 24);
				const way = Math.sign(middle - x) || 1;
				const r = Math.min(ROUND, Math.abs(middle - x) / 2);
				return `M${x} ${card.offsetTop + card.offsetHeight}V${bus - r}Q${x} ${bus} ${x + way * r} ${bus}H${middle - way * r}Q${middle} ${bus} ${middle} ${bus + r}V${match.offsetTop}`;
			});
			const down = `M${middle} ${match.offsetTop + match.offsetHeight}V${result.offsetTop}`;
			setPaths([...lines, down]);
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
			className="pointer-events-none absolute inset-0 size-full overflow-visible text-primary"
		>
			<g key={id} fill="none" stroke="currentColor" strokeWidth={2.5}>
				{paths.map((d, i) => (
					<path
						// biome-ignore lint/suspicious/noArrayIndexKey: always first file, second file, result
						key={i}
						d={d}
						pathLength={1}
						className={`join-draw ${i === 2 ? "[animation-delay:480ms]" : i === 0 ? "max-md:hidden" : ""}`}
					/>
				))}
			</g>
		</svg>
	);
}
