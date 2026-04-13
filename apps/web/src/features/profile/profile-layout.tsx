"use client";

import { useState, useEffect, useRef } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import {
    Camera,
    UserPlus,
    UserCheck,
    UserX,
    ShieldOff,
    Shield,
    Search,
    Check,
    X,
} from "lucide-react";
import { $api } from "@/utils/api";
import { profileService } from "@/services/profile.service";
import { friendsService, type FriendUser } from "@/services/friends.service";

const TABS = [
    "Personal Infos",
    "Friends",
] as const;
type Tab = (typeof TABS)[number];

type UserMe = {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    nickname: string;
    profilePic?: string;
    isOnline: boolean;
    isTwoFaEnabled: boolean;
};

type GameStats = {
    wins: number;
    totalGoals: number;
    totalAssists: number;
    totalMatches: number;
    mvpCount: number;
};

export const ProfileLayout = () => {
    const { data: meData, isLoading, refetch } = $api.useQuery("get", "/auth/me");
    const me = meData as UserMe | undefined;

    const { data: gameStatsData } = $api.useQuery(
        "get",
        "/game/stats/{userId}",
        { params: { path: { userId: me?.id || 0 } } },
        { enabled: !!me, staleTime: 0 },
    );
    const gameStats = gameStatsData as GameStats | undefined;

    const [activeTab, setActiveTab] = useState<Tab>("Personal Infos");

    const totalXp = gameStats
        ? gameStats.wins * 3 + gameStats.totalGoals + gameStats.totalAssists
        : 0;
    const level = Math.floor(totalXp / 10) + 1;
    const xpCurrent = totalXp % 10;

    if (isLoading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
        );
    }

    if (!me) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <p className="text-sm text-muted-foreground">Failed to load profile.</p>
            </div>
        );
    }

    return (
        <div className="flex w-full flex-col gap-6">
            <ProfileBanner user={me} level={level} xpCurrent={xpCurrent} onAvatarUpdate={refetch} />
            <ProfileTabs activeTab={activeTab} onTabChange={setActiveTab} />
            <ProfileTabContent
                activeTab={activeTab}
                user={me}
                onProfileUpdate={refetch}
            />
        </div>
    );
};

/* ─── Banner Section ─── */

const ProfileBanner = ({
    user,
    level,
    xpCurrent,
    onAvatarUpdate,
}: {
    user: UserMe;
    level: number;
    xpCurrent: number;
    onAvatarUpdate: () => void;
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const base64 = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
            await profileService.updateProfile(user.id, { profilePic: base64 });
            onAvatarUpdate();
        } catch {
            // silent — could add a toast here
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const initials = user.nickname
        .split(/[\s_-]/)
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    return (
        <section className="relative overflow-hidden rounded-xl border border-border bg-background/40">
            <div className="relative h-32 w-full overflow-hidden md:h-40">
                <div
                    className="absolute inset-0"
                    style={{
                        background:
                            "linear-gradient(135deg, #1a1040 0%, #0d1b3e 30%, #162040 50%, #1a1040 70%, #0d0d2b 100%)",
                    }}
                />
                <svg
                    className="absolute inset-0 h-full w-full opacity-20"
                    viewBox="0 0 800 200"
                    preserveAspectRatio="xMidYMid slice"
                >
                    <defs>
                        <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#c9a84c" />
                            <stop offset="50%" stopColor="#8b6914" />
                            <stop offset="100%" stopColor="#c9a84c" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M0,100 Q100,20 200,100 T400,100 T600,100 T800,100"
                        fill="none"
                        stroke="url(#gold)"
                        strokeWidth="3"
                    />
                    <path
                        d="M0,60 Q150,130 300,60 T600,60 T900,60"
                        fill="none"
                        stroke="url(#gold)"
                        strokeWidth="2"
                    />
                    <path
                        d="M0,140 Q120,70 240,140 T480,140 T720,140"
                        fill="none"
                        stroke="url(#gold)"
                        strokeWidth="2"
                    />
                    <circle
                        cx="200"
                        cy="80"
                        r="30"
                        fill="none"
                        stroke="url(#gold)"
                        strokeWidth="1.5"
                    />
                    <circle
                        cx="500"
                        cy="60"
                        r="40"
                        fill="none"
                        stroke="url(#gold)"
                        strokeWidth="1"
                    />
                    <circle
                        cx="650"
                        cy="120"
                        r="25"
                        fill="none"
                        stroke="url(#gold)"
                        strokeWidth="1.5"
                    />
                </svg>
            </div>

            <div className="relative flex flex-col gap-4 px-6 pb-6 md:flex-row md:items-end md:gap-8">
                <div className="-mt-12 relative z-10 md:-mt-14">
                    <div className="relative">
                        {user.profilePic ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={user.profilePic}
                                alt={user.nickname}
                                className="h-20 w-20 rounded-full border-4 border-background object-cover md:h-24 md:w-24"
                            />
                        ) : (
                            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-background bg-gradient-to-br from-cyan-400 to-blue-600 md:h-24 md:w-24">
                                <span className="text-xl font-bold text-white md:text-2xl">
                                    {initials}
                                </span>
                            </div>
                        )}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            className="hidden"
                            onChange={handleFileChange}
                        />
                        <button
                            type="button"
                            disabled={uploading}
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white transition-transform hover:scale-110 disabled:opacity-60"
                        >
                            {uploading ? (
                                <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            ) : (
                                <Camera className="h-3.5 w-3.5" />
                            )}
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 flex-col gap-0.5 md:pb-1">
                    <h2 className="text-lg font-bold text-foreground md:text-xl">
                        {user.nickname}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        {user.firstName} {user.lastName}
                    </p>
                </div>

                <div className="flex flex-col gap-1.5 md:w-80 md:pb-1">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-primary">
                            Level {level}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                            {xpCurrent}/10 XP
                        </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-primary to-pink-500 transition-all duration-500"
                            style={{ width: `${xpCurrent * 10}%` }}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

/* ─── Tabs ─── */

const ProfileTabs = ({
    activeTab,
    onTabChange,
}: {
    activeTab: Tab;
    onTabChange: (tab: Tab) => void;
}) => (
    <div className="flex gap-1 border-b border-border">
        {TABS.map((tab) => (
            <button
                key={tab}
                type="button"
                onClick={() => onTabChange(tab)}
                className={`relative px-5 py-3 text-xs font-medium transition-colors ${
                    activeTab === tab
                        ? "text-primary"
                        : "text-muted-foreground hover:text-foreground"
                }`}
            >
                {tab}
                {activeTab === tab && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
            </button>
        ))}
    </div>
);

/* ─── Tab Content ─── */

const ProfileTabContent = ({
    activeTab,
    user,
    onProfileUpdate,
}: {
    activeTab: Tab;
    user: UserMe;
    onProfileUpdate: () => void;
}) => {
    switch (activeTab) {
        case "Personal Infos":
            return <PersonalInfosTab user={user} onProfileUpdate={onProfileUpdate} />;
        case "Friends":
            return <FriendsTab />;
        default:
            return null;
    }
};

/* ─── Personal Infos Tab ─── */

const PersonalInfosTab = ({
    user,
    onProfileUpdate,
}: {
    user: UserMe;
    onProfileUpdate: () => void;
}) => {
    const [nickname, setNickname] = useState(user.nickname);
    const [email, setEmail] = useState(user.email);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    useEffect(() => {
        setNickname(user.nickname);
        setEmail(user.email);
    }, [user]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage(null);
        try {
            const updates: { nickname?: string; email?: string } = {};
            if (nickname !== user.nickname) updates.nickname = nickname;
            if (email !== user.email) updates.email = email;
            if (Object.keys(updates).length === 0) {
                setMessage({ type: "success", text: "No changes to save." });
                setSaving(false);
                return;
            }
            await profileService.updateProfile(user.id, updates);
            onProfileUpdate();
            setMessage({ type: "success", text: "Profile updated successfully!" });
        } catch (err: unknown) {
            const message =
                err instanceof Error ? err.message : "Failed to update profile.";
            setMessage({ type: "error", text: message });
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="rounded-xl border border-border bg-background/40 p-6 md:p-8">
            <div className="flex flex-col gap-8 md:flex-row">
                <div className="flex flex-col gap-1 md:w-48">
                    <h3 className="text-sm font-semibold text-foreground">Profile</h3>
                    <p className="text-xs text-muted-foreground">
                        Fill or change your personal infos
                    </p>
                </div>
                <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-5">
                    <div className="grid gap-5 md:grid-cols-2">
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="profile-nickname"
                                className="text-xs font-medium text-foreground"
                            >
                                Nickname
                            </label>
                            <Input
                                id="profile-nickname"
                                value={nickname}
                                onChange={(e) => setNickname(e.target.value)}
                                className="w-full"
                                maxLength={50}
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor="profile-email"
                                className="text-xs font-medium text-foreground"
                            >
                                Email
                            </label>
                            <Input
                                id="profile-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full"
                            />
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button
                            type="submit"
                            variant="glow"
                            className="px-8 py-2.5 text-xs uppercase tracking-[0.15em]"
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </Button>
                        {message && (
                            <span
                                className={`text-xs ${
                                    message.type === "success"
                                        ? "text-green-400"
                                        : "text-red-400"
                                }`}
                            >
                                {message.text}
                            </span>
                        )}
                    </div>
                </form>
            </div>
        </section>
    );
};

/* ═══════════════════════════════════════════════════════
   ─── Friends Tab ───
   ═══════════════════════════════════════════════════════ */

const FriendsTab = () => {
    const [friends, setFriends] = useState<FriendUser[]>([]);
    const [requests, setRequests] = useState<FriendUser[]>([]);
    const [blocked, setBlocked] = useState<FriendUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<FriendUser[]>([]);
    const [searching, setSearching] = useState(false);
    const [actionMsg, setActionMsg] = useState<{
        type: "success" | "error";
        text: string;
    } | null>(null);

    const refresh = async () => {
        try {
            const [f, r, b] = await Promise.all([
                friendsService.getFriends(),
                friendsService.getPendingRequests(),
                friendsService.getBlocked(),
            ]);
            setFriends(f);
            setRequests(r);
            setBlocked(b);
        } catch (err) {
            console.error("Failed to load friends data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refresh();
    }, []);

    // Debounced search
    useEffect(() => {
        if (!searchQuery.trim()) {
            setSearchResults([]);
            setSearching(false);
            return;
        }
        setSearching(true);
        const timer = setTimeout(async () => {
            try {
                const results = await friendsService.searchUsers(searchQuery.trim());
                setSearchResults(results);
            } catch (err) {
                console.error("Search failed:", err);
                setSearchResults([]);
            } finally {
                setSearching(false);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const doAction = async (label: string, action: () => Promise<unknown>) => {
        setActionMsg(null);
        try {
            await action();
            setActionMsg({ type: "success", text: label });
            await refresh();
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : "Action failed";
            setActionMsg({ type: "error", text: message });
        }
    };

    if (loading) {
        return (
            <section className="flex h-48 items-center justify-center rounded-xl border border-border bg-background/40">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </section>
        );
    }

    return (
        <section className="flex flex-col gap-6">
            {/* Action message */}
            {actionMsg && (
                <div
                    className={`rounded-lg px-4 py-2 text-xs ${
                        actionMsg.type === "success"
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                    }`}
                >
                    {actionMsg.text}
                </div>
            )}

            {/* Search users */}
            <div className="rounded-xl border border-border bg-background/40 p-5">
                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor="search-friend"
                        className="text-xs font-medium text-foreground"
                    >
                        Search Users
                    </label>
                    <div className="relative">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            id="search-friend"
                            placeholder="Type a nickname to search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9"
                        />
                    </div>
                </div>

                {/* Search results */}
                {searchQuery.trim() && (
                    <div className="mt-3 divide-y divide-border rounded-lg border border-border">
                        {searching ? (
                            <div className="flex items-center justify-center py-4">
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                                <span className="ml-2 text-xs text-muted-foreground">
                                    Searching...
                                </span>
                            </div>
                        ) : searchResults.length === 0 ? (
                            <p className="py-4 text-center text-xs text-muted-foreground">
                                No users found
                            </p>
                        ) : (
                            searchResults.map((u) => {
                                const isFriend = friends.some((f) => f.id === u.id);
                                const isPending = requests.some((r) => r.id === u.id);
                                const isBlockedUser = blocked.some((b) => b.id === u.id);

                                return (
                                    <FriendCard
                                        key={u.id}
                                        user={u}
                                        subtitle={
                                            isFriend
                                                ? "Already friends"
                                                : isPending
                                                  ? "Request pending"
                                                  : isBlockedUser
                                                    ? "Blocked"
                                                    : u.isOnline
                                                      ? "Online"
                                                      : "Offline"
                                        }
                                        showOnlineIndicator={
                                            !isFriend && !isPending && !isBlockedUser
                                        }
                                    >
                                        {!isFriend && !isPending && !isBlockedUser && (
                                            <IconButton
                                                icon={<UserPlus className="h-3.5 w-3.5" />}
                                                label="Add Friend"
                                                color="green"
                                                onClick={() =>
                                                    doAction("Friend request sent!", () =>
                                                        friendsService.sendRequest(u.id),
                                                    )
                                                }
                                            />
                                        )}
                                        {isFriend && (
                                            <span className="flex items-center gap-1 text-[10px] text-green-400">
                                                <UserCheck className="h-3.5 w-3.5" /> Friends
                                            </span>
                                        )}
                                    </FriendCard>
                                );
                            })
                        )}
                    </div>
                )}
            </div>

            {/* Pending requests */}
            {requests.length > 0 && (
                <FriendsSection title="Pending Requests" count={requests.length}>
                    {requests.map((u) => (
                        <FriendCard key={u.id} user={u} subtitle="wants to be your friend">
                            <IconButton
                                icon={<Check className="h-3.5 w-3.5" />}
                                label="Accept"
                                color="green"
                                onClick={() =>
                                    doAction("Friend request accepted", () =>
                                        friendsService.acceptRequest(u.id),
                                    )
                                }
                            />
                            <IconButton
                                icon={<X className="h-3.5 w-3.5" />}
                                label="Reject"
                                color="red"
                                onClick={() =>
                                    doAction("Friend request rejected", () =>
                                        friendsService.rejectOrRemove(u.id),
                                    )
                                }
                            />
                        </FriendCard>
                    ))}
                </FriendsSection>
            )}

            {/* Friends list */}
            <FriendsSection title="Friends" count={friends.length}>
                {friends.length === 0 ? (
                    <p className="py-6 text-center text-xs text-muted-foreground">
                        No friends yet. Search for users above!
                    </p>
                ) : (
                    friends.map((u) => (
                        <FriendCard
                            key={u.id}
                            user={u}
                            subtitle={u.isOnline ? "Online" : "Offline"}
                            showOnlineIndicator
                        >
                            <IconButton
                                icon={<Shield className="h-3.5 w-3.5" />}
                                label="Block"
                                color="red"
                                onClick={() =>
                                    doAction("User blocked", () => friendsService.block(u.id))
                                }
                            />
                            <IconButton
                                icon={<UserX className="h-3.5 w-3.5" />}
                                label="Remove"
                                color="gray"
                                onClick={() =>
                                    doAction("Friend removed", () =>
                                        friendsService.removeFriend(u.id),
                                    )
                                }
                            />
                        </FriendCard>
                    ))
                )}
            </FriendsSection>

            {/* Blocked users */}
            <FriendsSection title="Blocked Users" count={blocked.length}>
                {blocked.length === 0 ? (
                    <p className="py-6 text-center text-xs text-muted-foreground">
                        No blocked users
                    </p>
                ) : (
                    blocked.map((u) => (
                        <FriendCard key={u.id} user={u} subtitle="Blocked">
                            <IconButton
                                icon={<ShieldOff className="h-3.5 w-3.5" />}
                                label="Unblock"
                                color="green"
                                onClick={() =>
                                    doAction("User unblocked", () => friendsService.unblock(u.id))
                                }
                            />
                        </FriendCard>
                    ))
                )}
            </FriendsSection>
        </section>
    );
};

/* ─── Shared sub-components ─── */

const FriendsSection = ({
    title,
    count,
    children,
}: {
    title: string;
    count: number;
    children: React.ReactNode;
}) => (
    <div className="rounded-xl border border-border bg-background/40">
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">
                {title}
            </h3>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/20 px-1.5 text-[10px] font-bold text-primary">
                {count}
            </span>
        </div>
        <div className="divide-y divide-border">{children}</div>
    </div>
);

const FriendCard = ({
    user,
    subtitle,
    showOnlineIndicator,
    children,
}: {
    user: FriendUser;
    subtitle?: string;
    showOnlineIndicator?: boolean;
    children?: React.ReactNode;
}) => {
    const initials = user.username
        .split(/[\s_-]/)
        .map((p) => p[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

    return (
        <div className="flex items-center gap-4 px-5 py-3">
            <div className="relative">
                {user.image ? (
                    <Image
                        src={user.image}
                        alt={user.username}
                        width={36}
                        height={36}
                        className="h-9 w-9 rounded-full object-cover"
                    />
                ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500">
                        <span className="text-xs font-semibold text-white">{initials}</span>
                    </div>
                )}
                {showOnlineIndicator && user.isOnline && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
                )}
            </div>
            <div className="flex flex-1 flex-col">
                <span className="text-xs font-medium text-foreground">{user.username}</span>
                {subtitle && (
                    <span className="text-[10px] text-muted-foreground">{subtitle}</span>
                )}
            </div>
            <div className="flex items-center gap-1.5">{children}</div>
        </div>
    );
};

const IconButton = ({
    icon,
    label,
    color,
    onClick,
}: {
    icon: React.ReactNode;
    label: string;
    color: "green" | "red" | "gray";
    onClick: () => void;
}) => {
    const colors = {
        green: "bg-green-500/10 text-green-400 hover:bg-green-500/20",
        red: "bg-red-500/10 text-red-400 hover:bg-red-500/20",
        gray: "bg-white/5 text-muted-foreground hover:bg-white/10",
    };

    return (
        <button
            type="button"
            onClick={onClick}
            title={label}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[10px] font-medium transition-colors ${colors[color]}`}
        >
            {icon}
            <span className="hidden md:inline">{label}</span>
        </button>
    );
};

/* ─── Placeholder Tab ─── */

