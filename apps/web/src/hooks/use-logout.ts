import { useRouter } from "next/navigation";
import { tokenStorage } from "@/lib/token";
import { $api } from "@/utils/api";

export const useLogout = () => {
	const router = useRouter();
	const { mutate } = $api.useMutation("post", "/auth/logout");

	const logout = () => {
		mutate(
			{},
			{
				onSuccess: () => {
					tokenStorage.remove();
					router.push("/game");
					window.location.reload();
				},
				onError: () => {
					// Even on error, clear token and reload
					tokenStorage.remove();
					window.location.reload();
				},
			},
		);
	};

	return { logout };
};
