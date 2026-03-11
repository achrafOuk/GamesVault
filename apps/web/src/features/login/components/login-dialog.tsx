import { Button } from "@/components/atoms/button";
import { Input } from "@/components/atoms/input";
import GlobalLayout from "@/components/layouts/global-layout";
import { tokenStorage } from "@/lib/token";
import { $api } from "@/utils/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import z from "zod";

const loginSchema = z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

export const LoginDialog = () => {
    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
    } = useForm({
        resolver: zodResolver(loginSchema),
        mode: "onChange",
    });
    const { mutate } = $api.useMutation("post", "/auth/login");

    const login = (data: z.infer<typeof loginSchema>) => {
        mutate(
            { body: data },
            {
                onSuccess: (data: any) => {
                    // Store the token in localStorage
                    if (data && typeof data === "object" && "token" in data) {
                        tokenStorage.set(data.token as string);
                    }
                    window.location.reload();
                },
                onError: (error) => {
                    window.location.reload();
                    // console.error("Login failed:", error);
                },
            },
        );
    };
    return (
        <GlobalLayout>
            <div className="flex h-full w-full items-center justify-center">
                <form className="flex flex-col gap-3" onSubmit={handleSubmit(login)}>
                    <p className="font-medium text-lg">Please log in to play the game.</p>
                    <div className="flex flex-col gap-2">
                        <div className="flex flex-col gap-1">
                            <label htmlFor="email">email or username</label>
                            <Input id="email" {...register("email")} />
                            {errors.email && (
                                <p className="text-sm text-red-500">{errors.email.message}</p>
                            )}
                        </div>
                        <div className="flex flex-col gap-1">
                            <label htmlFor="password">password</label>
                            <Input id="password" type="password" {...register("password")} />
                            {errors.password && (
                                <p className="text-sm text-red-500">{errors.password.message}</p>
                            )}
                        </div>
                    </div>
                    <Button disabled={!isValid} type="submit">
                        Login
                    </Button>
                </form>
            </div>
        </GlobalLayout>
    );
};
