// From Hairline UI (MIT, hairlineui.com). Only the parts RadioGroup uses.
import { useSyncExternalStore } from "react";

export const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
/** Thrown things (indicators, thumbs): a slight overshoot on transform only. */
export const EASE_THROW = "cubic-bezier(0.34, 1.36, 0.64, 1)";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (notify: () => void) => {
	const media = window.matchMedia(query);
	media.addEventListener("change", notify);
	return () => media.removeEventListener("change", notify);
};
export const useInteractionReducedMotion = () =>
	useSyncExternalStore(
		subscribe,
		() => window.matchMedia(query).matches,
		() => false,
	);
