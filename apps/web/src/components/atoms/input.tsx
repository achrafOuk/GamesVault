import type {InputHTMLAttributes} from "react";
import {cn} from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    className?: string;
}

export const Input = ({className, ...props}: InputProps) => {
    return (
        <input
            {...props}
            className={cn(
                "h-10 rounded-xs border border-gray-500 bg-input p-4 text-sm hover:border-gray-300 focus:border-gray-300 focus:outline-none",
                className,
            )}
        />
    );
};