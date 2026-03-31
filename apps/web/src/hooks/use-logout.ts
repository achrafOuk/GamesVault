import { tokenStorage } from "@/lib/token";
import { $api } from "@/utils/api";

export const useLogout = () => {
	const { mutate } = $api.useMutation("post", "/auth/logout");

	const logout = () => {
		tokenStorage.remove();
		mutate(
			{},
			{
				onSettled: () => {
					window.location.href = "/";
				},
			},
		);
	};

	return { logout };
};
