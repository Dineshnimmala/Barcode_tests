import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  base: "/", // keep base as root
  plugins: [react()],
  optimizeDeps: {
    exclude: ["lucide-react"], // optional exclude
  },
});
