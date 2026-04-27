import { useQuery, useQueryClient } from "@tanstack/react-query";
import { $api } from "@/utils/api";

function convertToBase64(file: File): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.readAsDataURL(file);
		reader.onload = () => resolve(reader.result as string);
		reader.onerror = (error) => reject(error);
	});
}

export const useUser = (userId?: number | null) => {
	const userQueryOptions = $api.queryOptions("get", "/users/{id}", {
		params: {
			path: { id: String(userId || 0) },
		},
	});
	const userQuery = useQuery({
		...userQueryOptions,
		enabled: !!userId,
		staleTime: Number.POSITIVE_INFINITY,
	});

	const { mutate, isPending } = $api.useMutation("patch", "/users");

	const updateImage = async (image: File) => {
		if (image.size > 5 * 1024 * 1024) {
			throw new Error("Image size must be less than 5MB");
		}
		const base64Image = await convertToBase64(image);

		mutate(
			{
				body: {
					profilePic: base64Image,
				},
			},
			{
				onSuccess: () => {
					userQuery.refetch();
				},
			},
		);
	};

	const updateInfos = async (infos: { email?: string; nickname?: string }) => {
		mutate(
			{
				body: {
					...infos,
				},
			},
			{
				onSuccess: () => {
					userQuery.refetch();
				},
			},
		);
	};

	return {
		user: userQuery.data,
		userLoading: userQuery.isLoading,
		userError: userQuery.error,
		updateImage,
		updateInfos,
		isPending,
	};
};
