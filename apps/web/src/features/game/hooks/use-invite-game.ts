import { useCallback } from "react";
import { $api } from "@/utils/api";

export const useInviteGame = () => {
	const { mutate: invite } = $api.useMutation(
		"post",
		"/match-making/invite/{invitedId}",
	);

	const inviteToTeam = useCallback(
		(invitedId: number) => {
			return invite({
				params: {
					path: {
						invitedId: invitedId,
					},
				},
			});
		},
		[invite],
	);

	return { inviteToTeam };
};
