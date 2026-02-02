import {useQuery} from "@tanstack/react-query";
import {$api} from "@/utils/api";

export const useInviteFriends = () => {
	const friendsQuery = $api.queryOptions("get", "/friends");

	const { data: friends = [] } = useQuery({
		...friendsQuery,
	});

	return { friends };
};
