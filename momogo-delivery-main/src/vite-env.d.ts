/// <reference types="vite/client" />

interface MomogoRuntimeConfig {
	apiUrl?: string;
}

interface Window {
	__MOMOGO_CONFIG__?: MomogoRuntimeConfig;
}
