import { defineConfig } from "vite";

export default defineConfig({
  server: {
    proxy: {
      "/api/auth": {
        target: "http://127.0.0.1:8001",
        changeOrigin: true,
        rewrite: path =>
          path.replace(/^\/api\/auth/, "")
      }
    }
  }
});
