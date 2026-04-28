import type { Metadata } from "next";
import GlobalLayout from "@/components/layouts/global-layout";

export const metadata: Metadata = {
	title: "Privacy Policy - Ping Bang",
	description: "Privacy Policy for Ping Bang",
};

export default function PrivacyPolicy() {
	return (
		<GlobalLayout>
			<article className="mx-auto w-full max-w-4xl py-6">
				<h1 className="font-bold text-3xl uppercase tracking-wide">
					Privacy Policy
				</h1>

				<div className="mt-6 flex flex-col gap-6 text-foreground">
					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							1. Information We Collect
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							We collect information you provide directly to us, including your
							username, email address, profile information, and game statistics.
							We also collect data about your gameplay, interactions with other
							users, and device information.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							2. How We Use Your Information
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							We use your information to provide and improve our services,
							including matchmaking, leaderboards, chat functionality, and
							personalized gaming experiences. We also use it to communicate
							with you about updates, security alerts, and support.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							3. Information Sharing
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							We do not sell your personal information. We may share your data
							with service providers who help us operate the platform, comply
							with legal obligations, or protect our rights and users' safety.
							Your public profile and game statistics may be visible to other
							users.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							4. Data Security
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							We implement appropriate technical and organizational measures to
							protect your personal information against unauthorized access,
							alteration, disclosure, or destruction. However, no method of
							transmission over the internet is 100% secure.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							5. Your Rights
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							You have the right to access, update, or delete your personal
							information. You can manage your privacy settings in your account
							preferences. If you wish to exercise these rights, please contact
							us through the settings page.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							6. Cookies and Tracking
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							We use cookies and similar technologies to maintain your session,
							remember your preferences, and analyze platform usage. You can
							control cookies through your browser settings, though some
							features may not function properly without them.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							7. Changes to This Policy
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							We may update this Privacy Policy from time to time. We will
							notify you of any significant changes by posting the new policy on
							this page and updating the effective date.
						</p>
					</section>

					<footer className="mt-4 border-white/10 border-t pt-4 text-muted-foreground text-sm">
						Last updated: April 6, 2026
					</footer>
				</div>
			</article>
		</GlobalLayout>
	);
}
