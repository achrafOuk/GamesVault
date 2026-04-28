"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import { useTwoFaActions } from "@/features/dashboard/hooks/use-two-fa";

interface TwoFaSetupProps {
	isTwoFaEnabled: boolean;
	onStatusChange: () => void;
}

export const TwoFaSetup = ({
	isTwoFaEnabled,
	onStatusChange,
}: TwoFaSetupProps) => {
	const [step, setStep] = useState<"idle" | "setup" | "disable">("idle");
	const [qrCode, setQrCode] = useState("");
	const [secret, setSecret] = useState("");
	const [code, setCode] = useState("");
	const [error, setError] = useState("");
	const { generate, enable, disable, isPending } = useTwoFaActions();

	const handleGenerate = async () => {
		setError("");
		try {
			const data = await generate({});
			if (!data)
				return;
			setQrCode(data.qrCodeDataUrl);
			setSecret(data.secret);
			setStep("setup");
		} catch {
			setError("Failed to generate 2FA secret");
		}
	};

	const handleEnable = async () => {
		setError("");
		try {
			await enable(code);
			setStep("idle");
			setCode("");
			setQrCode("");
			setSecret("");
			onStatusChange();
		} catch {
			setError("Invalid code. Try again.");
		}
	};

	const handleDisable = async () => {
		setError("");
		try {
			await disable(code);
			setStep("idle");
			setCode("");
			onStatusChange();
		} catch {
			setError("Invalid code. Try again.");
		}
	};

	const resetStep = () => {
		setStep("idle");
		setCode("");
		setError("");
	};

	return (
		<div className="flex flex-col gap-4 rounded-lg border border-white/10 bg-white/5 p-6">
			<div className="flex items-center justify-between">
				<div>
					<h3 className="font-semibold text-lg">Two-Factor Authentication</h3>
					<p className="text-muted-foreground text-sm">
						{isTwoFaEnabled
							? "2FA is currently enabled on your account"
							: "Add an extra layer of security to your account"}
					</p>
				</div>
				<span
					className={`rounded-full px-3 py-1 font-medium text-xs ${
						isTwoFaEnabled
							? "bg-green-500/20 text-green-400"
							: "bg-yellow-500/20 text-yellow-400"
					}`}
				>
					{isTwoFaEnabled ? "Enabled" : "Disabled"}
				</span>
			</div>

			{step === "idle" && (
				<Button
					onClick={isTwoFaEnabled ? () => setStep("disable") : handleGenerate}
					disabled={isPending}
					className="w-fit rounded-none uppercase"
					variant={isTwoFaEnabled ? "ghost" : "primary"}
				>
					{isPending
						? "Loading..."
						: isTwoFaEnabled
							? "Disable 2FA"
							: "Enable 2FA"}
				</Button>
			)}

			{step === "setup" && (
				<div className="flex flex-col gap-4">
					<p className="text-muted-foreground text-sm">
						Scan this QR code with your authenticator app (Google Authenticator,
						Authy, etc.)
					</p>
					{qrCode && (
						<div className="flex w-fit justify-center rounded-lg bg-white p-4">
							<Image src={qrCode} alt="2FA QR Code" width={200} height={200} />
						</div>
					)}
					<div className="text-sm">
						<p className="text-muted-foreground">
							Or enter this secret manually:
						</p>
						<code className="mt-1 block break-all rounded bg-white/10 px-3 py-2 font-mono text-xs">
							{secret}
						</code>
					</div>
					<div className="flex gap-2">
						<Input
							placeholder="Enter 6-digit code"
							value={code}
							onChange={(e) => setCode(e.target.value)}
							maxLength={6}
							className="w-48"
						/>
						<Button
							onClick={handleEnable}
							disabled={code.length !== 6 || isPending}
							className="rounded-none uppercase"
						>
							{isPending ? "Verifying..." : "Verify & Enable"}
						</Button>
						<Button
							onClick={resetStep}
							variant="outline"
							className="rounded-none uppercase"
						>
							Cancel
						</Button>
					</div>
				</div>
			)}

			{step === "disable" && (
				<div className="flex flex-col gap-3">
					<p className="text-muted-foreground text-sm">
						Enter a code from your authenticator app to disable 2FA
					</p>
					<div className="flex gap-2">
						<Input
							placeholder="Enter 6-digit code"
							value={code}
							onChange={(e) => setCode(e.target.value)}
							maxLength={6}
							className="w-48"
						/>
						<Button
							onClick={handleDisable}
							disabled={code.length !== 6 || isPending}
							variant="primary"
							className="rounded-none uppercase"
						>
							{isPending ? "Verifying..." : "Disable 2FA"}
						</Button>
						<Button
							onClick={resetStep}
							variant="outline"
							className="rounded-none uppercase"
						>
							Cancel
						</Button>
					</div>
				</div>
			)}

			{error && <p className="text-destructive text-sm">{error}</p>}
		</div>
	);
};
