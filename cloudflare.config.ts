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
				// Local placeholder UUIDv4; replace with your real ID from `npx cf d1 create wedding-invitations-db` before deploying.
				id: "11111111-1111-4111-8111-111111111111",
			}),
			ADMIN_PASSWORD: bindings.secret(),
			SESSION_SECRET: bindings.secret(),
		},
	},
});
