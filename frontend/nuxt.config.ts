export default defineNuxtConfig({
  telemetry: false,
  compatibilityDate: '2025-01-01',
  runtimeConfig: {
    public: {
      apiUrl: process.env.NUXT_PUBLIC_API_URL || 'http://127.0.0.1:14505',
    },
  },
});
