import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import z from "zod";
import { Input } from "@/components/atoms/input";
import { tokenStorage } from "@/lib/token";
import { $api } from "@/utils/api";
import { AuthLayout } from "./auth-layout";

const loginSchema = z.object({
	email: z.email("Invalid email address"),
	password: z.string().min(1, "Password is required"),
});

export const LoginDialog = () => {
	const {
		register,
		handleSubmit,
		formState: { errors, isValid },
	} = useForm({
		resolver: zodResolver(loginSchema),
		mode: "onBlur",
	});
	const router = useRouter();
	const { mutate, isPending } = $api.useMutation("post", "/auth/login");

	const login = (data: z.infer<typeof loginSchema>) => {
		mutate(
			{ body: data },
			{
				onSuccess: (data: any) => {
					if (data && typeof data === "object" && "token" in data) {
						tokenStorage.set(data.token as string);
					}
					router.push("/game");
				},
			},
		);
	};

	return (
		<AuthLayout
			title="Sign In"
			subtitle="Use your account to continue"
			submitLabel="Proceed to Game"
			disabled={!isValid || isPending}
			onSubmit={handleSubmit(login)}
			footerText="Don't have an account?"
			footerLinkText="Sign up"
			footerLinkHref="/signup"
		>
			<div>
				<Input placeholder="Email" className="w-full" {...register("email")} />
				{errors.email && (
					<p className="mt-1 text-destructive text-xs">
						{errors.email.message}
					</p>
				)}
			</div>
			<div>
				<Input
					placeholder="Password"
					type="password"
					className="w-full"
					{...register("password")}
				/>
				{errors.password && (
					<p className="mt-1 text-destructive text-xs">
						{errors.password.message}
					</p>
				)}
			</div>
		</AuthLayout>
	);
};
