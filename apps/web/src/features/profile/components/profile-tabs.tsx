const TABS = [
	"Personal Infos",
	"Friends",
	"Preferences",
	"Theme",
	"Security",
] as const;
export type Tab = (typeof TABS)[number];

type ProfileTabsProps = {
	activeTab: Tab;
	onTabChange: (tab: Tab) => void;
};

export const ProfileTabs = ({ activeTab, onTabChange }: ProfileTabsProps) => (
	<div className="flex gap-1 border-border border-b">
		{TABS.map((tab) => (
			<button
				key={tab}
				type="button"
				onClick={() => onTabChange(tab)}
				className={`relative px-5 py-3 font-medium text-xs transition-colors ${
					activeTab === tab
						? "text-primary"
						: "text-muted-foreground hover:text-foreground"
				}`}
			>
				{tab}
				{activeTab === tab && (
					<span className="absolute right-0 bottom-0 left-0 h-0.5 bg-primary" />
				)}
			</button>
		))}
	</div>
);
