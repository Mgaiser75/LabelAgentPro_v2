import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Determine the API URL based on environment
    'process.env.API_URL': JSON.stringify(process.env.API_URL || 'http://localhost:8000'),
    // Pass through Gemini Key if available (mostly for local demo mode)
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY || '')
  },
  server: {
    port: 7860,
    host: "0.0.0.0"
  }
});