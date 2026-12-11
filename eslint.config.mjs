import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    settings: {
      next: {
        rootDir: "frontend/",
      },
    },
  },
  globalIgnores([
    "frontend/.next/**",
    "frontend/out/**",
    "frontend/build/**",
    "frontend/next-env.d.ts",
  ]),
]);

export default eslintConfig;
