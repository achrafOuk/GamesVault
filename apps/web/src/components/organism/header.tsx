import { useQueryClient } from "@tanstack/react-query";
import { Pixelify_Sans, Tomorrow } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useObservable } from "@/hooks/use-observable";
import { getApiBaseUrl } from "@/lib/api-base-url";
import { cn } from "@/lib/utils";
import type { components } from "@/types/api";
import { $api } from "@/utils/api";
import { dateDifference } from "@/utils/date-difference";

export const tomorrowSans = Tomorrow({
	weight: "500",
	variable: "--font-tomorrow",
	subsets: ["latin"],
});

export const pixelify = Pixelify_Sans({
	weight: ["400", "500"],
	subsets: ["latin"],
	variable: "--pixelify-sans",
	preload: false,
});

interface HeaderProps {
	title: string;
	nickname?: string;
	profilePic?: string | null;
}

const NotificationBadge = ({ count }: { count: string }) => {
	// if (count === "0") {
	// 	// biome-ignore lint/complexity/noUselessFragments: no need to return anything
	// 	return <></>;
	// }
	return (
		<div
			className={cn(
				"absolute top-[-8px] left-[20px] h-[20px] w-[20px] rounded-full text-center text-[12px]",
				"cursor-pointer bg-primary text-white",
			)}
		>
			{count}
		</div>
	);
};

type Notifications = components["schemas"]["NotificationDto"];

const NotificationsList = ({
	notifications,
}: {
	notifications: Notifications[];
}) => {
	return (
		<div className="flex flex-col">
			{notifications.map((notification: Notifications) => (
				<Link
					href="#"
					key={notification.id}
					className="flex flex-col border-b-2"
				>
					<p>{notification.message}</p>
					<p>{dateDifference(notification.createdAt)}</p>
				</Link>
			))}
		</div>
	);
};

const NotificationsScrollable = () => {
	const limit = 10;
	const {
		data: notificationsData,
		isLoading,
		error,
		hasNextPage,
		fetchNextPage,
		isFetchingNextPage,
	} = $api.useInfiniteQuery(
		"get",
		"/notifications",
		{
			query: {
				page: 1,
				limit: limit,
			},
		},
		{
			initialPageParam: 1,
			getNextPageParam: (lastPage) => {
				const { page, totalPages } = lastPage.meta;
				return page < totalPages ? page + 1 : undefined;
			},
		},
	);
	const notificationsQuery = $api.queryOptions("get", "/notifications", {
		query: {
			page: 1,
			limit: limit,
		},
	});
	const queryClient = useQueryClient();
	const loadMoreRef = useObservable({ hasNextPage, fetchNextPage });

	useEffect(() => {
		const eventSource = new EventSource(
			`${getApiBaseUrl()}/notifications/stream`,
			{
				withCredentials: true, // only if using cookies for auth
			},
		);
		if (!notificationsData) {
			return;
		}
		eventSource.onmessage = (event) => {
			// const new_notification = JSON.parse(event.data);
			// // add new notification to query cache
			// updateInfiniteItemsCache(
			// 	queryClient,
			// 	notificationsQuery.queryKey,
			// 	notificationsData,
			// 	new_notification,
			// 	"first",
			// 	limit,
			// );
			queryClient.invalidateQueries({
				queryKey: notificationsQuery.queryKey,
			});
		};
		eventSource.onerror = (event) => {
			console.error(event);
		};
		return () => eventSource.close();
	}, [notificationsQuery.queryKey, queryClient, notificationsData]);

	const notifications =
		notificationsData?.pages.flatMap((page) => page.data) || [];

	return (
		<div className="absolute top-10 right-0 h-[200px] max-h-[200px] w-[300px] bg-background">
			<div className="bg-white/10 p-2">Notifciations</div>
			<div className="max-h-[200px] overflow-y-auto bg-background">
				{isLoading && <div>Loading...</div>}
				{error && (
					<div>
						An error occurred while fetching notifications, please try again
						later.
					</div>
				)}
				{!isLoading && !error && (
					<NotificationsList notifications={notifications} />
				)}
				{isFetchingNextPage ? (
					<div>Loading...</div>
				) : (
					<div ref={loadMoreRef}></div>
				)}
				{!error && hasNextPage && <div ref={loadMoreRef} />}
			</div>
		</div>
	);
};

export const Header: React.FC<HeaderProps> = ({
	title,
	nickname,
	profilePic,
	// level,
}) => {
	// const { notifications, unreadCount, markAllAsRead } = useNotifications();
	const menuRef = useRef<HTMLDivElement>(null);
	const [openNotifications, setOpenNotifications] = useState<boolean>(false);
	const {
		data: counter,
		isError,
		isLoading,
	} = $api.useQuery("get", "/notifications/unread/count");
	const [notificationCounter, setNotificationCounter] = useState<string>("0");

	useEffect(() => {
		const eventSource = new EventSource(
			`${getApiBaseUrl()}/notifications/stream`,
			{
				withCredentials: true,
			},
		);

		console.log("Setting up EventSource for notifications stream");
		eventSource.onmessage = (event) => {
			console.log("Received notification event", { event });
			const result = JSON.parse(event.data);
			setNotificationCounter((_) => result.count);
		};
		console.log("EventSource setup complete");
		eventSource.onerror = (event) => {
			console.error(event);
		};

		return () => {
			eventSource.close();
		};
	}, []);

	// get default notification counter from backend
	useEffect(() => {
		if (!isLoading && !isError && counter) {
			setNotificationCounter((_) => counter.count);
		}
	}, [isLoading, isError, counter]);
	const { mutate: markAllAsRead } = $api.useMutation(
		"post",
		"/notifications/read",
	);

	async function toggleNotifications() {
		setOpenNotifications((_) => !openNotifications);
		if (openNotifications) {
			await markAllAsRead({});
		}
		setNotificationCounter("0");
	}

	return (
		<header
			className={`sticky top-0 flex items-center justify-between border-white/10 border-b p-7 max-lg:p-2 ${tomorrowSans.className} z-1000 bg-background/10 uppercase backdrop-blur-md`}
		>
			<div className="flex items-center gap-2 text-xl max-md:text-sm">
				{title}
			</div>
			{nickname && (
				<div className="flex items-center gap-2">
					<span
						className={
							"rounded-full bg-white/10 px-4 py-1.5 font-bold text-sm max-md:text-xs"
						}
					>
						{nickname}
					</span>
					<div className="relative" ref={menuRef}>
						<NotificationBadge count={notificationCounter} />
						{profilePic ? (
							<Image
								src={profilePic}
								alt={nickname}
								width={44}
								height={44}
								className="rounded-full object-cover"
								onClick={() => toggleNotifications()}
							/>
						) : (
							<Image
								src="/header/profile default header.jpg"
								alt="Default avatar"
								width={44}
								height={44}
								className="rounded-full object-cover"
								onClick={() => toggleNotifications()}
							/>
						)}
						{openNotifications && <NotificationsScrollable />}
					</div>
				</div>
			)}
		</header>
	);
};
