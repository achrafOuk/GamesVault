import { $api } from "@/utils/api";

export function useTwoFaActions() {
	const generateMutation = $api.useMutation("post", "/auth/2fa/generate");
	const enableMutation = $api.useMutation("post", "/auth/2fa/enable");
	const disableMutation = $api.useMutation("post", "/auth/2fa/disable");

	return {
		generate: generateMutation.mutateAsync,
		enable: (code: string) => enableMutation.mutateAsync({ body: { code } }),
		disable: (code: string) => disableMutation.mutateAsync({ body: { code } }),
		isPending:
			generateMutation.isPending ||
			enableMutation.isPending ||
			disableMutation.isPending,
	};
}
