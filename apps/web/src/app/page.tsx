"use client";

import GlobalLayout from "@/components/layouts/global-layout";
import {useQuery} from "@tanstack/react-query";
import {$api} from "@/utils/api";
import {Controller, useForm} from "react-hook-form";
import {z} from "zod";
import {zodResolver} from "@hookform/resolvers/zod";
import {Input} from "@/components/atoms/input";
import {data} from "autoprefixer";
import {Button} from "@/components/atoms/button";

const mySchema = z.object({
	name: z.string().min(1, {message: "error sdd"}),
	age: z.number(),
	title: z.string().min(1, {message: "sss"}),
})

export default function Home() {
	const {
		handleSubmit,
		formState: {
			isValid,
			errors,
		},
		register,
		setValue,
		getValues,
		control
	} = useForm({
		resolver: zodResolver(mySchema),
		reValidateMode: "onChange",
		defaultValues: {
			name: "",
			age: 1,
		}
	})


	return (
		<GlobalLayout>
			<div className={"h-full w-full bg-red-300 p-10"} />
			<form onSubmit={handleSubmit((data)=>{
				console.log(data.name)})}>
				<Controller render={({field, fieldState})=>
					<Input {...field} aria-invalid={fieldState.invalid} />}
							control={control} name={"name"}
				/>
				{errors["name"] &&  <p>{errors["name"].message}</p>}
				<p>hello world</p>
				<Button variant={"glow"}>sss</Button>
			</form>
		</GlobalLayout>
	);
}
