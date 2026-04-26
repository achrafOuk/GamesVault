import createFetchClient from "openapi-fetch";
import createClient from "openapi-react-query";
import { getApiBaseUrl } from "@/lib/api-base-url";
import { tokenStorage } from "@/lib/token";
import type { paths } from "@/types/api";

const fetchClient = createFetchClient<paths>({
	baseUrl: getApiBaseUrl(),
	credentials: "include",
});

// Add interceptor to include bearer token
fetchClient.use({
	onRequest({ request }) {
		const token = tokenStorage.get();
		if (token) {
			request.headers.set("Authorization", `Bearer ${token}`);
		}
		return request;
	},
});

export const $api = createClient(fetchClient);
