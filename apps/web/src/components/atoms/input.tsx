import type { InputHTMLAttributes } from "react";

export const Input = ({ ...props }: InputHTMLAttributes<HTMLInputElement>) => {
	return (
		<input
			{...props}
			className={
				"h-10 rounded-xs border border-gray-500 bg-input p-4 text-sm hover:border-gray-300 focus:border-gray-300 focus:outline-none"
			}
		/>
	);
};
