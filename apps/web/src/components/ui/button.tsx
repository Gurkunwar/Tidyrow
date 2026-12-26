import type { ComponentProps } from "react";

/** shadcn/ui button. The look is `.btn` in global.css, which links in Astro pages use too. */
export function Button({
	variant = "default",
	className = "",
	...props
}: ComponentProps<"button"> & { variant?: "default" | "outline" }) {
	return (
		<button
			type="button"
			className={`btn ${variant === "outline" ? "btn-outline" : ""} ${className}`}
			{...props}
		/>
	);
}
