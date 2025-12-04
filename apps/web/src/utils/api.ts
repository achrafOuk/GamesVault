import createFetchClient from "openapi-fetch";
import createClient from "openapi-react-query";
import type { paths } from "@/types/api";

const fetchClient = createFetchClient<paths>({
	baseUrl: process.env.NEXT_PUBLIC_SERVER_URL,
});
export const $api = createClient(fetchClient);
