import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { fileURLToPath } from "node:url";

// The slides render the app's own components (read only) from web/src, with the app's
// React, Motion and Tailwind theme, so what is on a slide is the product and not a drawing of it.
const web = fileURLToPath(new URL("../../../web/", import.meta.url));

// One self-contained dist/index.html: fonts, pictures, styles and script inline.
// It opens by double-click with no server and no internet, and deploys as a static file.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: [
      { find: /^@\//, replacement: web + "src/" },
      { find: /^react$/, replacement: web + "node_modules/react" },
      { find: /^react\/(.*)$/, replacement: web + "node_modules/react/$1" },
      { find: /^react-dom$/, replacement: web + "node_modules/react-dom" },
      { find: /^react-dom\/(.*)$/, replacement: web + "node_modules/react-dom/$1" },
      { find: /^motion\/(.*)$/, replacement: web + "node_modules/motion/$1" },
    ],
  },
  server: { fs: { allow: [fileURLToPath(new URL("../../../", import.meta.url))] } },
  build: { outDir: "dist", emptyOutDir: true },
});
