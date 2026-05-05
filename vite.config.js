import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // React ကို တစ်နေရာတည်းကပဲ ယူဖို့ အတင်းခိုင်းတာပါ
      react: path.resolve("./node_modules/react"),
    },
  },
});
