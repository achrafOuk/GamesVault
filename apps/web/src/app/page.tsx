"use client";

import GlobalLayout from "@/components/layouts/global-layout";
import {useQuery} from "@tanstack/react-query";
import {$api} from "@/utils/api";
import {Controller, useForm} from "react-hook-form";
import {z} from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {Input} from "@/components/atoms/input";

const mySchema = z.object({
	name: z.string().min(1, {message: "error sdd"}),
	age: z.number()
})

export default function Home() {
	const {
		handleSubmit,
		formState: {
			isValid,
			errors,
		},
		control
	} = useForm({
		resolver: zodResolver(mySchema),
		reValidateMode: "onSubmit",
		defaultValues: {
			name: ""
		}
	})


	return (
		<GlobalLayout>
			<div className={"h-full w-full bg-red-300 p-10"} />
			<form onSubmit={handleSubmit((data)=>{
				console.log(data.name)})}>
				<Controller render={({field, formState, fieldState})=> <Input {...field} aria-invalid={fieldState.invalid} />} control={control} name={"name"} />
				{errors["name"] &&  <p>{errors["name"].message}</p>}
				<p>hello world</p>
			</form>
		</GlobalLayout>
	);
}
