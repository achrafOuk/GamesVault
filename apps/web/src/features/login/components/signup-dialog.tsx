import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { tokenStorage } from "@/lib/token";
import { $api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";

const signupSchema = z
	.object({
		fullName: z.string().min(1, "Full name is required"),
		nickname: z.string().min(1, "Nickname is required"),
		email: z.string().email("Invalid email address"),
		password: z.string().min(6, "Password must be at least 6 characters"),
		confirmPassword: z.string().min(1, "Please confirm your password"),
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
								router.push("/game");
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

	const inputClass =
		"w-full border-0 bg-white/5 py-3 text-sm placeholder:text-muted-foreground/50 placeholder:text-xs placeholder:uppercase placeholder:tracking-widest";

	return (
		<div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
			<div className="flex w-full max-w-[900px] overflow-hidden rounded-lg shadow-2xl">
				{/* Left side - Form */}
				<div className="flex w-full flex-col justify-center gap-8 bg-background/80 p-10 backdrop-blur-sm md:w-1/2">
					<div className="flex items-center gap-3">
						<Image src="/logo.svg" alt="Logo" width={50} height={50} />
						<span className="font-bold text-3xl uppercase tracking-wide">Ping Bang</span>
					</div>

					<div>
						<h1 className="font-bold text-3xl uppercase tracking-wide">
							Sign Up
						</h1>
						<p className="mt-1 text-primary text-sm">
							Use your account to continue
						</p>
					</div>

					<form
						className="flex flex-col gap-4"
						onSubmit={handleSubmit(signup)}
					>
						<div className="flex flex-col gap-3">
							<div>
								<Input
									placeholder="FULL NAME"
									className={inputClass}
									{...register("fullName")}
								/>
								{errors.fullName && (
									<p className="mt-1 text-red-500 text-xs">
										{errors.fullName.message}
									</p>
								)}
							</div>
							<div>
								<Input
									placeholder="NICKNAME"
									className={inputClass}
									{...register("nickname")}
								/>
								{errors.nickname && (
									<p className="mt-1 text-red-500 text-xs">
										{errors.nickname.message}
									</p>
								)}
							</div>
							<div>
								<Input
									placeholder="EMAIL"
									type="email"
									className={inputClass}
									{...register("email")}
								/>
								{errors.email && (
									<p className="mt-1 text-red-500 text-xs">
										{errors.email.message}
									</p>
								)}
							</div>
							<div>
								<Input
									placeholder="PASSWORD"
									type="password"
									className={inputClass}
									{...register("password")}
								/>
								{errors.password && (
									<p className="mt-1 text-red-500 text-xs">
										{errors.password.message}
									</p>
								)}
							</div>
							<div>
								<Input
									placeholder="RETYPE PASSWORD"
									type="password"
									className={inputClass}
									{...register("confirmPassword")}
								/>
								{errors.confirmPassword && (
									<p className="mt-1 text-red-500 text-xs">
										{errors.confirmPassword.message}
									</p>
								)}
							</div>
						</div>

						{serverError && (
							<p className="text-red-500 text-sm">{serverError}</p>
						)}

						<Button
							disabled={!isValid || isPending}
							type="submit"
							className="flex w-full items-center justify-between rounded-sm bg-primary px-5 py-3 font-bold text-sm uppercase tracking-wider text-white"
						>
							<span>
								{isPending ? "Creating account..." : "Proceed to Game"}
							</span>
							<ArrowRight className="h-4 w-4" />
						</Button>
					</form>

					<div className="flex items-center gap-3">
						<div className="h-px flex-1 bg-white/10" />
						<span className="text-muted-foreground text-xs uppercase tracking-widest">
							Or
						</span>
						<div className="h-px flex-1 bg-white/10" />
					</div>

					<div className="flex flex-col gap-3">
						<button
							type="button"
							className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-white/10 bg-white/5 px-4 py-3 text-sm transition-colors hover:bg-white/10"
						>
							<svg className="h-4 w-4" viewBox="0 0 24 24">
								<title>Google</title>
								<path
									fill="#4285F4"
									d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
								/>
								<path
									fill="#34A853"
									d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
								/>
								<path
									fill="#FBBC05"
									d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
								/>
								<path
									fill="#EA4335"
									d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
								/>
							</svg>
							<span>Log in with Google</span>
						</button>
						<button
							type="button"
							className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-white/10 bg-white/5 px-4 py-3 text-sm transition-colors hover:bg-white/10"
						>
							<span className="font-bold text-base">42</span>
							<span>Log in with Intra 42</span>
						</button>
					</div>

					<p className="text-center text-muted-foreground text-sm">
						Already have an account?{" "}
						<Link href="/" className="text-primary hover:underline">
							Sign in
						</Link>
					</p>
				</div>

				{/* Right side - Illustration */}
				<div className="relative hidden md:block md:w-1/2">
					<Image
						src="/login/signup.png"
						alt="Game illustration"
						fill
						className="object-cover"
					/>
				</div>
			</div>
		</div>
	);
};
