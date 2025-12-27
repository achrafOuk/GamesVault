import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { SidebarProvider, useSidebarContext } from "@/providers/sidebar";

export const SideBar: React.FC<{ children: ReactNode; className?: string, state: boolean }> & {
	Header: React.FC<{ children: ReactNode }>;
	Group: React.FC<{ children: ReactNode }>;
	Element: React.FC<{
		children: ReactNode;
		title: string;
		isActive: boolean;
		href: string;
	}>;
} = ({ children, className, state }) => {
	const [open, setOpen] = useState(state);
	const value = { open, setOpen };

	return (
		<SidebarProvider value={value}>
			<motion.aside
				className={cn("border-r", className)}
				animate={{
					width: open ? "280px" : "auto",
				}}
				transition={{ duration: 0.5 }}
				initial={false}
			>
				{children}
			</motion.aside>
		</SidebarProvider>
	);
};

const SidebarHeader: React.FC<{ children: ReactNode }> = ({ children }) => {
	const { open, setOpen } = useSidebarContext();
	return (
		<div className={"relative flex items-center gap-4 border-b p-6 uppercase"}>
			<Image src="/logo.svg" alt="logo" width={32} height={32} />
			{open && <div>{children}</div>}
			<button
				onClick={() => setOpen(!open)}
				type={"button"}
				className={
					"translate-0 absolute right-0 mr-[-10px] transform cursor-pointer rounded-full border-r-2 bg-background"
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
	const { open } = useSidebarContext();

	const containerVariants = {
		open: {
			transition: {
				staggerChildren: 0.05,
			},
		},
		closed: {
			transition: {
				staggerChildren: 0.03,
				staggerDirection: -1,
			},
		},
	};

	return (
		<motion.div
			className={"flex w-full flex-col gap-2 p-4"}
			variants={containerVariants}
			initial={false}
			animate={open ? "open" : "closed"}
		>
			{children}
		</motion.div>
	);
};

const SidebarElement: React.FC<{
	children: ReactNode;
	title: string;
	isActive: boolean;
	href: string;
}> = ({ children, title, isActive, href }) => {
	const { open } = useSidebarContext();

	const itemVariants = {
		open: {
			opacity: 1,
			x: 0,
		},
		closed: {
			opacity: 1,
			x: 0,
		},
	};

	return (
		<Link href={href}>
			<motion.div
				className={cn(
					"flex cursor-pointer items-center gap-4 rounded-sm p-3 text-secondary text-sm transition-colors duration-200",
					isActive && "bg-primary text-foreground",
				)}
				variants={itemVariants}
				whileHover={{ scale: 1.02 }}
				whileTap={{ scale: 0.98 }}
				transition={{ duration: 0.1 }}
			>
				{children}
				{open && <p>{title}</p>}
			</motion.div>
		</Link>
	);
};

SideBar.Header = SidebarHeader;
SideBar.Group = SidebarGroup;
SideBar.Element = SidebarElement;
