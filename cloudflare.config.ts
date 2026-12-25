import { bindings, defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "wedding-invitations",
		compatibilityDate: "2025-04-01",
		entrypoint: "src/index.ts",
		assets: {
			// Ensure Worker routes (including /) take precedence over the legacy root index.html.
			runWorkerFirst: true,
		},
		env: {
			DB: bindings.d1({
				name: "wedding-invitations-db",
				// Local placeholder UUIDv4; replace with your real ID from `npx cf d1 create --name wedding-invitations-db` before deploying.
				id: "1efe9a39-6d4f-4451-8d6b-a3824d3e8ad8",
			}),
			ADMIN_PASSWORD: bindings.secret(),
			SESSION_SECRET: bindings.secret(),
		},
	},
});
