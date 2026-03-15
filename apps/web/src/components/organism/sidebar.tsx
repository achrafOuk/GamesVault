import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, {
	type ReactNode,
	startTransition,
	useState,
	ViewTransition,
} from "react";
import { cn } from "@/lib/utils";
import { SidebarProvider, useSidebarContext } from "@/providers/sidebar";

export const SideBar: React.FC<{
	children: ReactNode;
	className?: string;
	state: boolean;
}> & {
	Header: React.FC<{ children: ReactNode }>;
	Group: React.FC<{ children: ReactNode }>;
	Footer: React.FC<{ children: ReactNode }>;
	Element: React.FC<{
		children: ReactNode;
		title: string;
		isActive: boolean;
		href?: string;
		onClick?: () => void;
		className?: string;
	}>;
} = ({ children, className, state }) => {
	const [open, setOpen] = useState(state);
	const value = { open, setOpen };

	return (
		<SidebarProvider value={value}>
			{/** biome-ignore lint/a11y/noStaticElementInteractions: <gg> */}
			{/** biome-ignore lint/a11y/useKeyWithClickEvents: <gg> */}
			<div
				role="overlay"
				onKeyDown={(k) => {
					// if (k.key === "b")
					return k;
				}}
				onClick={() =>
					startTransition(() => {
						setOpen(false);
					})
				}
				className={`fixed inset-0 z-40 bg-black/40 transition-opacity md:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}
        `}
			/>
			<ViewTransition>
				<aside
					className={cn(
						`fixed top-0 left-0 z-50 flex min-h-full flex-col transform bg-background text-gray-300 transition-transform duration-300 ${open ? "min-w-64 translate-x-0" : "-translate-x-full"} border-r md:static md:translate-x-0`,
						className,
					)}
				>
					{children}
				</aside>
			</ViewTransition>
		</SidebarProvider>
	);
};

const SidebarHeader: React.FC<{ children: ReactNode }> = ({ children }) => {
	const { open, setOpen } = useSidebarContext();
	return (
		<div className={"relative flex items-center gap-4 p-7 uppercase font-bold text-2xl"}>
			<Image src="/logo.svg" alt="logo" width={32} height={32} />
			{open && <div>{children}</div>}
			<button
				onClick={() =>
					startTransition(() => {
						setOpen(!open);
					})
				}
				type={"button"}
				className={
					"-mr-2.5 absolute right-0 cursor-pointer rounded-full border-r-2 bg-background"
				}
			>
				{!open ? (
					<ChevronRight className={"h-5 w-5"} />
				) : (
					<ChevronLeft className={"h-5 w-5"} />
				)}
			</button>
		</div>
	);
};

const SidebarGroup: React.FC<{ children: ReactNode }> = ({ children }) => {
	return <div className={"flex w-full grow flex-col gap-2 p-4"}>{children}</div>;
};

const SidebarFooter: React.FC<{ children: ReactNode }> = ({ children }) => {
	return <div className={"p-4"}>{children}</div>;
};

const SidebarElement: React.FC<{
	children: ReactNode;
	title: string;
	isActive: boolean;
	href?: string;
	onClick?: () => void;
	className?: string;
}> = ({ children, title, isActive, href, onClick, className }) => {
	const { open } = useSidebarContext();

	const content = (
		<div
			className={cn(
				"flex cursor-pointer items-center gap-4 rounded-sm p-3 text-sm transition duration-500 hover:scale-105",
				isActive && "bg-primary text-foreground",
				className,
			)}
		>
			{children}
			{open && <p>{title}</p>}
		</div>
	);

	if (onClick) {
		return <button type="button" onClick={onClick} className="w-full">{content}</button>;
	}
	return <Link href={href || "/"}>{content}</Link>;
};

SideBar.Header = SidebarHeader;
SideBar.Group = SidebarGroup;
SideBar.Footer = SidebarFooter;
SideBar.Element = SidebarElement;
