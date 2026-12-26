import type { ComponentProps } from "react";

// shadcn/ui button, cut to the two styles Unscuff uses. Every size is at least 44px tall for touch.
const variants = {
	default:
		"min-h-13 px-6 text-lg bg-primary text-primary-foreground hover:bg-cloth-deep active:bg-fold disabled:bg-border disabled:text-muted-foreground",
	outline:
		"min-h-11 px-4 border border-primary bg-background text-primary hover:bg-secondary active:bg-match",
};

export function Button({
	variant = "default",
	className = "",
	...props
}: ComponentProps<"button"> & { variant?: keyof typeof variants }) {
	return (
		<button
			type="button"
			className={`inline-flex cursor-pointer items-center justify-center rounded-md font-medium whitespace-nowrap transition-[background-color,scale] duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:active:scale-100 motion-reduce:transition-none ${variants[variant]} ${className}`}
			{...props}
		/>
	);
}
