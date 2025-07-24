import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
// If you see Vite errors about missing optimized chunks, add the problematic package name(s) to the exclude array below.
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: [
      'lucide-react',
      // Add more package names here if you see Vite optimize errors
      // e.g. 'some-problematic-package',
    ],
  },
});
