import { Save } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";

export interface InfosTabProps {
	c: any;
}

export const InfosTab = ({ c }: InfosTabProps) => {
	return (
		<div className="grid grid-cols-2 gap-2 pt-4">
			<div className="flex flex-col gap-2">
				<h3>Profile Information</h3>
				<p className="text-muted-foreground text-xs">
					This is where you can view and edit your profile information.
				</p>
				<Button className="mt-auto w-fit">
					<Save /> Edit Profile
				</Button>
			</div>
			<div className="grid grid-cols-2 gap-2">
				<div className="flex flex-col gap-1">
					<label htmlFor="fullname" className="text-sm">
						Full Name
					</label>
					<Input className="h-9 rounded-none" />
				</div>
				<div className="flex flex-col gap-1">
					<label htmlFor="nickname" className="text-sm">
						Nickname
					</label>
					<Input className="h-9 rounded-none" />
				</div>
				<div className="col-span-2 flex flex-col gap-1">
					<label htmlFor="email" className="text-sm">
						Email
					</label>
					<Input className="h-9 rounded-none" />
				</div>
			</div>
		</div>
	);
};
