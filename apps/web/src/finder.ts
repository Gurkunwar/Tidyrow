import { find } from "./search";

const MAX_RESULTS = 5;

/** Live search over tool links that are already in the page. */
export function finder(root: HTMLElement) {
	const input = root.querySelector<HTMLInputElement>("input");
	const list = root.querySelector<HTMLElement>("[data-list]");
	const status = root.querySelector<HTMLElement>("[role=status]");
	if (!input || !list || !status) return;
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
		for (const el of items) el.hidden = !shown?.includes(el);
		list.append(...(shown ?? []));
		if (!found) status.textContent = "";
		else if (found.length === 0)
			status.textContent = `No tool for “${input.value.trim()}” yet`;
		else if (found.length > MAX_RESULTS)
			status.textContent = `Best ${MAX_RESULTS} of ${found.length} tools`;
		else
			status.textContent = `${found.length} ${found.length === 1 ? "tool" : "tools"} found`;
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
