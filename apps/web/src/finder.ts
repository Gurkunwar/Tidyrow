import { find } from "./search";

const MAX_RESULTS = 5;

/** Live search over tool links that are already in the page. Used by the home page and the header. */
export function finder(root: HTMLElement, onChange = () => {}) {
	const input = root.querySelector<HTMLInputElement>("input");
	const list = root.querySelector<HTMLElement>("[data-list]");
	const status = root.querySelector<HTMLElement>("[role=status]");
	if (!input || !list || !status) return;
	const idle = status.textContent;
	const items = [...list.querySelectorAll<HTMLElement>("[data-name]")];
	const tools = items.map((el) => ({
		el,
		name: el.dataset.name ?? "",
		words: el.dataset.words ?? "",
	}));

	const update = () => {
		const found = find(input.value, tools);
		const shown = found?.slice(0, MAX_RESULTS).map(({ el }) => el);
		root.toggleAttribute("data-searching", !!shown);
		for (const el of items)
			el.hidden = shown ? !shown.includes(el) : !("start" in el.dataset);
		list.append(...(shown ?? items));
		if (!found || !shown) status.textContent = idle;
		else if (found.length === 0)
			status.textContent = `No tool for “${input.value.trim()}” yet`;
		else if (found.length > MAX_RESULTS)
			status.textContent = `Best ${MAX_RESULTS} of ${found.length} tools`;
		else
			status.textContent = `${found.length} ${found.length === 1 ? "tool" : "tools"} found`;
		onChange();
	};

	input.addEventListener("input", update);
	// Enter opens the best match.
	input.form?.addEventListener("submit", (event) => {
		event.preventDefault();
		update();
		if (root.hasAttribute("data-searching"))
			list.querySelector<HTMLAnchorElement>("li:not([hidden]) a")?.click();
	});
	// Coming back to the page can restore old text in the box.
	addEventListener("pageshow", update);
}
