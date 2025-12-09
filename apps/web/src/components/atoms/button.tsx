import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	children: ReactNode;
	className?: string;
	variant?: "primary" | "secondary" | "outline" | "ghost" | "glow";
	ref?: Ref<HTMLButtonElement> | null;
}

export const Button = ({
	children,
	className,
	variant = "primary",
	type = "button",
	ref = null,
	...props
}: ButtonProps) => {
	const variants = {
		primary: "bg-primary text-foreground hover:opacity-90",
		secondary: "bg-secondary text-foreground hover:opacity-90",
		outline: "border-2 border-secondary  text-secondary hover:opacity-90",
		ghost: "bg-transparent text-primary hover:opacity-90",
		glow: "bg-primary text-foreground shadow-lg shadow-primary/60 transition duration-500 hover:shadow-none",
	} as const;

	return (
		<button
			type={type}
			ref={ref}
			className={cn(
				"flex cursor-pointer select-none items-center gap-2 rounded-sm p-2 px-4 font-medium text-sm transition-colors duration-200 focus:outline-none",
				variants[variant],
				className,
			)}
			{...props}
		>
			{children}
		</button>
	);
};
