import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TabsProvider, useTabsContext } from "@/providers/tabs";

interface TabsProps {
	value: string;
	onValueChange: (value: string) => void;
	children: ReactNode;
	className?: string;
}

const TabsRoot = ({ value, onValueChange, children, className }: TabsProps) => {
	return (
		<TabsProvider value={{ value, setValue: onValueChange }}>
			<div className={cn("w-full", className)}>{children}</div>
		</TabsProvider>
	);
};

interface TabsListProps {
	children: ReactNode;
	className?: string;
}

const TabsList = ({ children, className }: TabsListProps) => {
	return (
		<div
			role="tablist"
			className={cn(
				"flex h-10 items-center justify-center rounded-md bg-secondary p-1 text-secondary-foreground",
				className,
			)}
		>
			{children}
		</div>
	);
};

interface TabsTriggerProps {
	value: string;
	children: ReactNode;
	className?: string;
	disabled?: boolean;
}

const TabsTrigger = ({
	value,
	children,
	className,
	disabled,
}: TabsTriggerProps) => {
	const { value: selectedValue, setValue } = useTabsContext();
	const isSelected = selectedValue === value;

	return (
		<button
			type="button"
			role="tab"
			aria-selected={isSelected}
			data-state={isSelected ? "active" : "inactive"}
			disabled={disabled}
			onClick={() => setValue(value)}
			className={cn(
				"inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 font-medium text-sm ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
				isSelected
					? "bg-primary text-primary-foreground shadow-sm"
					: "hover:bg-primary/20",
				className,
			)}
		>
			{children}
		</button>
	);
};

interface TabsContentProps {
	value: string;
	children: ReactNode;
	className?: string;
}

const TabsContent = ({ value, children, className }: TabsContentProps) => {
	const { value: selectedValue } = useTabsContext();

	if (selectedValue !== value) return null;

	return (
		<div
			role="tabpanel"
			className={cn(
				"mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
				className,
			)}
		>
			{children}
		</div>
	);
};

export const Tabs = Object.assign(TabsRoot, {
	List: TabsList,
	Trigger: TabsTrigger,
	Content: TabsContent,
});
