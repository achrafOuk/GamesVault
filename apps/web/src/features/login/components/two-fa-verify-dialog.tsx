"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import z from "zod";
import { Input } from "@/components/atoms/input";
import { tokenStorage } from "@/lib/token";
import { $api } from "@/utils/api";
import { AuthLayout } from "./auth-layout";

const twoFaSchema = z.object({
	code: z.string().length(6, "Code must be 6 digits"),
});

interface TwoFaVerifyDialogProps {
	tempToken: string;
}

export const TwoFaVerifyDialog = ({ tempToken }: TwoFaVerifyDialogProps) => {
	const router = useRouter();
	const {
		register,
		handleSubmit,
		formState: { errors, isValid },
		setError,
	} = useForm({
		resolver: zodResolver(twoFaSchema),
		mode: "onChange",
	});

	const verifyMutation = $api.useMutation("post", "/auth/2fa/verify-login");

	const verify = async (data: z.infer<typeof twoFaSchema>) => {
		try {
			const result = await verifyMutation.mutateAsync({
				body: { tempToken, code: data.code },
			});
			if (result.token) {
				tokenStorage.set(result.token);
			}
			router.push("/dashboard");
		} catch {
			setError("code", { message: "Invalid code. Try again." });
		}
	};

	return (
		<AuthLayout
			title="Two-Factor Auth"
			subtitle="Enter the 6-digit code from your authenticator app"
			submitLabel="Verify"
			disabled={!isValid || verifyMutation.isPending}
			onSubmit={handleSubmit(verify)}
			footerText="Lost access?"
			footerLinkText="Contact support"
			footerLinkHref="#"
		>
			<div>
				<Input
					placeholder="000000"
					className="w-full text-center tracking-[0.5em] text-lg"
					maxLength={6}
					autoFocus
					{...register("code")}
				/>
				{errors.code && (
					<p className="mt-1 text-destructive text-xs">
						{errors.code.message}
					</p>
				)}
			</div>
		</AuthLayout>
	);
};
