import type { Metadata } from "next";
import GlobalLayout from "@/components/layouts/global-layout";

export const metadata: Metadata = {
	title: "Terms of Use - Ping Bang",
	description: "Terms of Use for Ping Bang",
};

export default function TermsOfUse() {
	return (
		<GlobalLayout>
			<article className="mx-auto w-full max-w-4xl py-6">
				<h1 className="font-bold text-3xl uppercase tracking-wide">
					Terms of Use
				</h1>

				<div className="mt-6 flex flex-col gap-6 text-foreground">
					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							1. Acceptance of Terms
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							By accessing and using Ping Bang, you accept and agree to be bound
							by these Terms of Use. If you do not agree to these terms, please
							do not use our platform.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							2. User Accounts
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							You are responsible for maintaining the confidentiality of your
							account credentials and for all activities under your account. You
							must provide accurate information and promptly update it as
							needed. You must be at least 13 years old to use this platform.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							3. Acceptable Use
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							You agree not to use Ping Bang to harass, abuse, or harm others;
							cheat or exploit game mechanics; distribute malicious software;
							impersonate others; or violate any applicable laws. We reserve the
							right to suspend or terminate accounts that violate these terms.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							4. Content and Conduct
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							You retain ownership of content you create, but grant us a license
							to use, display, and distribute it on our platform. You are solely
							responsible for your content and conduct. We may remove content or
							suspend users who violate community guidelines.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							5. Intellectual Property
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							All content, features, and functionality of Ping Bang are owned by
							us or our licensors and are protected by intellectual property
							laws. You may not copy, modify, distribute, or reverse engineer
							any part of our platform without permission.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							6. Disclaimers
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							Ping Bang is provided "as is" without warranties of any kind. We
							do not guarantee uninterrupted or error-free service. We are not
							liable for any damages arising from your use of the platform,
							including data loss, game interruptions, or disputes with other
							users.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							7. Limitation of Liability
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							To the maximum extent permitted by law, we shall not be liable for
							any indirect, incidental, special, or consequential damages
							arising from your use of Ping Bang, even if we have been advised
							of the possibility of such damages.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							8. Modifications to Service
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							We reserve the right to modify, suspend, or discontinue any aspect
							of Ping Bang at any time without notice. We may also update these
							Terms of Use periodically. Continued use of the platform
							constitutes acceptance of updated terms.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							9. Termination
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							We may terminate or suspend your account immediately, without
							prior notice, for any reason, including violation of these Terms
							of Use. Upon termination, your right to use the platform will
							cease immediately.
						</p>
					</section>

					<section className="flex flex-col gap-3">
						<h2 className="font-bold text-primary text-xl uppercase tracking-wide">
							10. Governing Law
						</h2>
						<p className="text-muted-foreground leading-relaxed">
							These Terms of Use are governed by and construed in accordance
							with applicable laws. Any disputes arising from these terms or
							your use of Ping Bang shall be resolved through binding
							arbitration.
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
