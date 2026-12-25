export const categories = {
	files: {
		name: "Files",
		intro: "Merge, combine, split and convert spreadsheets.",
	},
	cleaning: {
		name: "Cleaning",
		intro: "Fix duplicates, phone numbers, dates and messy text.",
	},
	money: {
		name: "Money and tax",
		intro: "Bank statements, tax numbers and amounts in words.",
	},
	understand: {
		name: "Understand",
		intro: "Check a file for problems or compare two versions.",
	},
	students: {
		name: "Students",
		intro: "Everyday helpers for marks and attendance.",
	},
};

export type Category = keyof typeof categories;
export const categoryIds = Object.keys(categories) as Category[];
