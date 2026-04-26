import { getApiBaseUrl } from "@/lib/api-base-url";

interface FetchOptions extends RequestInit {
	headers?: Record<string, string>;
}

export async function apiClient<T>(
	endpoint: string,
	options: FetchOptions = {},
): Promise<T> {
	const { headers, ...rest } = options;

	const config: RequestInit = {
		...rest,
		headers: {
			"Content-Type": "application/json",
			...headers,
		},
	};

	const response = await fetch(`${getApiBaseUrl()}${endpoint}`, config);

	if (!response.ok) {
		const errorData = await response.json().catch(() => ({}));
		throw new Error(errorData.message || `API Error: ${response.statusText}`);
	}

	return response.json();
}
