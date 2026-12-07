import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite configuration. Nothing special is needed for this project.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: true },
});
