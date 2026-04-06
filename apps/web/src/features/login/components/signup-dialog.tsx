import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { Input } from "@/components/atoms/input";
import { tokenStorage } from "@/lib/token";
import { $api } from "@/utils/api";
import { AuthLayout } from "./auth-layout";

const signupSchema = z
	.object({
		fullName: z.string().min(1, "Full name is required"),
		nickname: z.string().min(1, "Nickname is required"),
		email: z.email("Invalid email address"),
		password: z.string().min(6, "Password must be at least 6 characters"),
		confirmPassword: z.string().min(1, "Please confirm your password"),
		terms: z.boolean().refine((value) => value === true, {
			message: "You must accept the terms and conditions",
		}),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords don't match",
		path: ["confirmPassword"],
	});

type SignupForm = z.infer<typeof signupSchema>;

export const SignupDialog = () => {
	const {
		register,
		handleSubmit,
		formState: { errors, isValid },
	} = useForm<SignupForm>({
		resolver: zodResolver(signupSchema),
		mode: "onChange",
	});
	const router = useRouter();
	const { mutate: registerMutate, isPending } = $api.useMutation(
		"post",
		"/auth/register",
	);
	const { mutate: loginMutate } = $api.useMutation("post", "/auth/login");
	const [serverError, setServerError] = useState<string | null>(null);

	const signup = (data: SignupForm) => {
		setServerError(null);
		const nameParts = data.fullName.trim().split(/\s+/);
		const firstName = nameParts[0];
		const lastName = nameParts.slice(1).join(" ") || firstName;

		registerMutate(
			{
				body: {
					firstName,
					lastName,
					nickname: data.nickname,
					email: data.email,
					password: data.password,
				},
			},
			{
				onSuccess: () => {
					loginMutate(
						{ body: { email: data.email, password: data.password } },
						{
							onSuccess: (loginData: any) => {
								if (
									loginData &&
									typeof loginData === "object" &&
									"token" in loginData
								) {
									tokenStorage.set(loginData.token as string);
								}
								router.push("/dashboard");
							},
							onError: () => {
								router.push("/");
							},
						},
					);
				},
				onError: (error: any) => {
					setServerError(
						error?.message || "Registration failed. Please try again.",
					);
				},
			},
		);
	};

	return (
		<AuthLayout
			title="Sign Up"
			subtitle="Use your account to continue"
			submitLabel={isPending ? "Creating account..." : "Proceed to Game"}
			disabled={!isValid || isPending}
			onSubmit={handleSubmit(signup)}
			footerText="Already have an account?"
			footerLinkText="Sign in"
			footerLinkHref="/"
		>
			<div>
				<Input
					placeholder="Full Name"
					className="w-full"
					{...register("fullName")}
				/>
				{errors.fullName && (
					<p className="mt-1 text-destructive text-xs">
						{errors.fullName.message}
					</p>
				)}
			</div>
			<div>
				<Input
					placeholder="Nickname"
					className="w-full"
					{...register("nickname")}
				/>
				{errors.nickname && (
					<p className="mt-1 text-destructive text-xs">
						{errors.nickname.message}
					</p>
				)}
			</div>
			<div>
				<Input
					placeholder="Email"
					type="email"
					className="w-full"
					{...register("email")}
				/>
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
			<div>
				<Input
					placeholder="Retype Password"
					type="password"
					className="w-full"
					{...register("confirmPassword")}
				/>
				{errors.confirmPassword && (
					<p className="mt-1 text-destructive text-xs">
						{errors.confirmPassword.message}
					</p>
				)}
			</div>
			<div className="flex gap-2 text-sm">
				<input
					aria-invalid={!!errors.terms}
					className="h-4 w-4 rounded-sm border-gray-500 text-primary focus:ring-primary"
					type="checkbox"
					id="terms"
					{...register("terms")}
				/>
				<label htmlFor="terms" className="text-muted-foreground text-sm">
					I agree to the{" "}
					<Link
						target="_blank"
						href="/terms-of-use"
						className="text-primary underline"
					>
						Terms of Use
					</Link>{" "}
					and{" "}
					<Link
						target="_blank"
						href="/privacy-policy"
						className="text-primary underline"
					>
						{" "}
						Privacy Policy
					</Link>
				</label>
			</div>
			{serverError && <p className="text-destructive text-sm">{serverError}</p>}
		</AuthLayout>
	);
};
