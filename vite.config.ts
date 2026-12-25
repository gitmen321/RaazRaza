import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync } from "node:fs";
export default defineConfig({
  plugins: [react()],
  define: {
    "import.meta.env.RESUME": JSON.stringify(
      existsSync("public/resume/Muhammad_Raz_Master_Resume.pdf"),
    ),
  },
});
