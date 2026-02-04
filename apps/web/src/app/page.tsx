"use client";

import { type a, JOE_SUCKS } from "@ft_transcendence/shared";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import GlobalLayout from "@/components/layouts/global-layout";

const mySchema = z.object({
	name: z.string().min(1, { message: "error sdd" }),
	age: z.number(),
	title: z.string().min(1, { message: "sss" }),
});

export default function Home() {
	const {
		handleSubmit,
		formState: { isValid, errors },
		control,
	} = useForm({
		resolver: zodResolver(mySchema),
		reValidateMode: "onChange",
		defaultValues: {
			name: "",
			age: 1,
		},
	});

	const dd: a = {
		a: "",
		b: 0,
	};

	return (
		<GlobalLayout>
			{JOE_SUCKS}
			<div className={"h-full w-full bg-red-300 p-10"} />
			<form
				onSubmit={handleSubmit((data) => {
					console.log(data.name);
				})}
			>
				<Controller
					render={({ field, fieldState }) => (
						<Input {...field} aria-invalid={fieldState.invalid} />
					)}
					control={control}
					name={"name"}
				/>
				{errors["name"] && <p>{errors["name"].message}</p>}
				<p>hello world</p>
				<Button variant={"glow"}>sss</Button>
			</form>
		</GlobalLayout>
	);
}
