"use client";
import { Button } from "@/components/atoms/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { SendHorizontal } from "lucide-react";
import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const messageSchema = z.object({
	message: z
		.string()
		.trim()
		.min(1, "Message is required")
		.max(100, "Message must be less than 100 characters"),
});

type MessageFormValues = z.infer<typeof messageSchema>;

export function WriteBox({
	handleSendMessage,
}: {
	handleSendMessage: (message: string) => boolean;
}) {
	const onSubmit = (data: MessageFormValues) => {
		const isSent = handleSendMessage(data.message);
		if (!isSent) {
			form.setError("message", {
				message: "Failed to send message, please try again.",
			});
		}
		form.reset();
	};

	const form = useForm<MessageFormValues>({
		resolver: zodResolver(messageSchema),
		defaultValues: {
			message: "",
		},
	});

	return (
		<>
			<form
				onSubmit={form.handleSubmit(onSubmit)}
				className="flex max-w-7xl mx-auto rounded-xl"
			>
				<input
					{...form.register("message")}
					className="w-full h-10  bg-white/10 p-2 text-white rounded-none focus:outline-none"
					placeholder="Write your message"
				/>
				<Button
					variant="outline"
					type="submit"
					className=" bg-white/10 rounded-none border-none text-white hover:bg-white/10! text-xl "
				>
					<SendHorizontal size={150} className="text-white" />
				</Button>
			</form>
			{form.formState.errors.message && (
				<p className="text-red-500 text-sm ml-2">
					{form.formState.errors.message?.message}
				</p>
			)}
		</>
	);
}
