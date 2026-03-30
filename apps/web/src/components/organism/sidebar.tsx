import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { type ReactNode, useState } from "react";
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
			{/* biome-ignore lint/a11y/noStaticElementInteractions: overlay */}
			{/* biome-ignore lint/a11y/useKeyWithClickEvents: overlay */}
			<div
				onKeyDown={(k) => k}
				onClick={() => setOpen(false)}
				className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 md:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
			/>
			<aside
				className={cn(
					"flex flex-col overflow-visible border-white/10 border-r transition-all duration-300 ease-in-out md:static",
					open ? "w-64" : "w-20",
					className,
				)}
			>
				<div className="sticky top-0 flex grow flex-col">{children}</div>
			</aside>
			<button
				onClick={() => setOpen(!open)}
				type="button"
				className={cn(
					"-translate-y-1/2 fixed top-[43%] z-50 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white text-gray-800 transition-all duration-300",
					open ? "left-61" : "left-16",
				)}
			>
				{!open ? (
					<ChevronRight className="h-3.5 w-3.5" strokeWidth={4} />
				) : (
					<ChevronLeft className="h-3.5 w-3.5" strokeWidth={4} />
				)}
			</button>
		</SidebarProvider>
	);
};

const SidebarHeader: React.FC<{ children: ReactNode }> = ({ children }) => {
	const { open, setOpen } = useSidebarContext();
	return (
		<div
			className={cn(
				"flex items-center font-bold text-2xl uppercase",
				open ? "gap-4 py-9 pt-15 pr-9 pl-5" : "justify-center px-2 py-9 pt-12",
			)}
		>
			<Image
				src="/logo.svg"
				alt="logo"
				width={40}
				height={40}
				className="shrink-0"
			/>
			{open && <div className="whitespace-nowrap">{children}</div>}
		</div>
	);
};

const SidebarGroup: React.FC<{ children: ReactNode }> = ({ children }) => {
	const { open } = useSidebarContext();
	return (
		<div
			className={cn("flex w-full flex-col gap-6 p-4", !open && "items-center")}
		>
			{children}
		</div>
	);
};

const SidebarFooter: React.FC<{ children: ReactNode }> = ({ children }) => {
	const { open } = useSidebarContext();
	return (
		<div
			className={cn("flex w-full flex-col gap-0 p-4", !open && "items-center")}
		>
			{children}
		</div>
	);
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
				"flex cursor-pointer items-center rounded-sm p-3 text-sm transition duration-500 hover:scale-105",
				open ? "gap-4" : "justify-center",
				isActive && "bg-primary text-foreground",
				className,
			)}
		>
			<span className="shrink-0">{children}</span>
			{open && <p className="whitespace-nowrap">{title}</p>}
		</div>
	);

	if (onClick) {
		return (
			<button type="button" onClick={onClick} className="w-full">
				{content}
			</button>
		);
	}
	return <Link href={href || "/"}>{content}</Link>;
};

SideBar.Header = SidebarHeader;
SideBar.Group = SidebarGroup;
SideBar.Footer = SidebarFooter;
SideBar.Element = SidebarElement;
