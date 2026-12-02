import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const page = (name: string): string => fileURLToPath(new URL(name, import.meta.url));

export default defineConfig({
  base: "/agawata-lucent-transporter/",
  build: {
    rollupOptions: {
      input: {
        index: page("index.html"),
        app: page("app.html"),
        components: page("components.html"),
      },
    },
  },
});
