import createFetchClient from "openapi-fetch";
import createClient from "openapi-react-query";
import { getApiBaseUrl } from "@/lib/api-base-url";
import type { paths } from "@/types/api";

const fetchClient = createFetchClient<paths>({
	baseUrl: getApiBaseUrl(),
	credentials: "include",
});

// Add interceptor to include bearer token
fetchClient.use();

export const $api = createClient(fetchClient);
