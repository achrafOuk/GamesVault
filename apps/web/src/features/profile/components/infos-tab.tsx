import { Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { useUser } from "../hooks/use-user";
import { useEffect } from "react";

const infosSchema = z.object({
	nickname: z.string().min(2, "Nickname must be at least 2 characters"),
	fullname: z.string().min(2, "Full name must be at least 2 characters"),
	email: z.email("Invalid email address"),
});

type InfosFormValues = z.infer<typeof infosSchema>;

export interface InfosTabProps {
	userId: number;
}

export const InfosTab = ({ userId }: InfosTabProps) => {
	const { updateInfos, isPending, user } = useUser(userId);

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors }
	} = useForm<InfosFormValues>({
		resolver: zodResolver(infosSchema),
		resetOptions: {
			keepDirtyValues: true,
		}
	});

	useEffect(() => {
		if (user) {
			reset({
				fullname: user.firstName + " " + user.lastName,
				nickname: user.nickname,
				email: user.email,
			});
		}
	}, [user, reset]);

	const onSubmit = (data: InfosFormValues) => {
		updateInfos({
			email: data.email,
			nickname: data.nickname,
		});
	};
	
	return (
		<form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-2 pt-4">
			<div className="flex flex-col gap-2">
				<h3>Profile Information</h3>
				<p className="text-muted-foreground text-xs">
					This is where you can view and edit your profile information.
				</p>
				<Button type="submit" disabled={isPending} className="mt-auto w-fit">
					<Save className="mr-2" /> {isPending ? "Saving..." : "Edit Profile"}
				</Button>
			</div>
			<div className="grid grid-cols-2 gap-2">
				<div className="flex flex-col gap-1">
					<label htmlFor="fullname" className="text-sm">
						Full Name
					</label>
					<Input id="fullname" disabled={true} {...register("fullname")} className="h-9 rounded-none" />
					{errors.fullname && (
						<span className="text-xs text-red-500">{errors.fullname.message}</span>
					)}
				</div>
				<div className="flex flex-col gap-1">
					<label htmlFor="nickname" className="text-sm">
						Nickname
					</label>
					<Input id="nickname" {...register("nickname")} className="h-9 rounded-none" />
					{errors.nickname && (
						<span className="text-xs text-red-500">{errors.nickname.message}</span>
					)}
				</div>
				<div className="col-span-2 flex flex-col gap-1">
					<label htmlFor="email" className="text-sm">
						Email
					</label>
					<Input id="email" {...register("email")} className="h-9 rounded-none" />
					{errors.email && (
						<span className="text-xs text-red-500">{errors.email.message}</span>
					)}
				</div>
			</div>
		</form>
	);
};
