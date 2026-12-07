import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { functionsMixins } from "vite-plugin-functions-mixins";
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    build: { cssTarget: "esnext" },

	server: {
		host: "0.0.0.0",
		allowedHosts: true,
		// Proxy API calls to the FastAPI backend so the browser only ever
		// talks to this server (works in any deployment environment).
		proxy: {
			"/api": "http://127.0.0.1:8000",
			"/health": "http://127.0.0.1:8000"
		}
	},

	plugins: [
        tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://svelte.dev/docs/kit/adapters for more information about adapters.
			adapter: adapter()
		}),
        functionsMixins({ deps: ["m3-svelte"] })
	]
});
