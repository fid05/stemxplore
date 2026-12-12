import { defineConfig, type Alias } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // `--mode demo` builds the GitHub Pages demo: Firebase is swapped for a fake
  // version that keeps data in the visitor's browser (see src/demo/).
  const demo = mode === "demo";
  const fake = (file: string) => path.resolve(__dirname, "src/demo/fake", file);

  const demoAliases: Alias[] = demo
    ? [
        { find: /^firebase\/app$/, replacement: fake("app.ts") },
        { find: /^@?firebase\/auth$/, replacement: fake("auth.ts") },
        { find: /^@?firebase\/firestore$/, replacement: fake("firestore.ts") },
        { find: /^firebase\/storage$/, replacement: fake("storage.ts") },
      ]
    : [];

  return {
    // GitHub Pages serves the demo from https://<user>.github.io/stemxplore/
    base: demo ? "/stemxplore/" : "/",
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: [...demoAliases, { find: "@", replacement: path.resolve(__dirname, "./src") }],
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules")) {
              return id.toString().split("node_modules/")[1].split("/")[0].toString();
            }
          },
        },
      },
    },
  };
});
