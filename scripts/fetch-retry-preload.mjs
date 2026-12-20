// Build-time global fetch retry wrapper loaded via NODE_OPTIONS=--import.
// Prevents a single transient proxy/TLS reset from aborting Astro remote image generation.
const nativeFetch = globalThis.fetch;

if (typeof nativeFetch === "function") {
	const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504]);
	const MAX_ATTEMPTS = 4;

	globalThis.fetch = async function fetchWithRetry(input, init) {
		const method = (
			init?.method ||
			(input instanceof Request ? input.method : "GET")
		).toUpperCase();
		const canRetry =
			(method === "GET" || method === "HEAD") && !init?.body;

		if (!canRetry) {
			return nativeFetch.call(this, input, init);
		}

		let lastError;
		for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
			try {
				const reqInput = input instanceof Request ? input.clone() : input;
				const response = await nativeFetch.call(this, reqInput, init);
				if (!RETRYABLE_STATUS.has(response.status) || attempt === MAX_ATTEMPTS) {
					return response;
				}
				await response.body?.cancel?.().catch(() => {});
				lastError = new Error(`HTTP ${response.status}`);
			} catch (error) {
				if (init?.signal?.aborted) throw error;
				lastError = error;
				if (attempt === MAX_ATTEMPTS) throw error;
			}
			const delayMs = 1000 * 2 ** (attempt - 1);
			await new Promise((resolve) => setTimeout(resolve, delayMs));
		}
		throw lastError;
	};
}
