import { tokenStorage } from "@/lib/token";
import { $api } from "@/utils/api";
import { socketManager } from "@/utils/socket-manager";

export const useLogout = () => {
	const { mutate } = $api.useMutation("post", "/auth/logout");

	const logout = () => {
		socketManager.disconnectAll();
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
