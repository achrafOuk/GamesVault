"use client";

import { useQuery } from "@tanstack/react-query";
import GlobalLayout from "@/components/layouts/global-layout";
import Loader from "@/components/loader";
import { $api } from "@/utils/api";

export default function Home() {
	// const a = $api.queryOptions("get", "/health-check")
	const { data, isPending } = useQuery(
		$api.queryOptions("get", "/health-check"),
	);

	const { mutate } = $api.useMutation("put", "/some-route/{id}", {
		meta: {
			invalidatesQueries: $api.queryOptions("get", "/health-check")
				.queryKey as readonly string[],
		},
	});

	if (isPending) return <Loader />;
	return (
		<GlobalLayout>
			<div className="container max-w-3xl bg-background px-4 px-auto py-2">
				<pre className="overflow-x-auto font-mono text-sm">{data?.name}</pre>
				<div className="grid gap-6">
					<section className="rounded-lg border p-4">
						<h2 className="mb-2 font-medium">API Status</h2>
					</section>
				</div>
				<div>
					{data?.name ? data.name : ""}
					<button
						type="button"
						onClick={() => {
							mutate({
								params: {
									path: {
										id: "11",
									},
								},
								body: {},
							});
							console.log($api.queryOptions("get", "/health-check").queryKey);
						}}
					>
						invalidate
					</button>
				</div>
			</div>
		</GlobalLayout>
	);
}
