import eslintPluginBetterTailwindcss from "eslint-plugin-better-tailwindcss";
import { defineConfig } from "oxlint";

export default defineConfig({
  rules: {
    "typescript/no-explicit-any": "error",
    "typescript/consistent-type-assertions": [
      "error",
      { assertionStyle: "never" },
    ],
    "typescript/no-non-null-assertion": "error",
    "typescript/ban-ts-comment": ["error", { "ts-expect-error": true }],
    "typescript/no-floating-promises": "error",
    "typescript/no-misused-promises": "error",
    "typescript/no-unsafe-argument": "error",
    "typescript/no-unsafe-assignment": "error",
    "typescript/no-unsafe-call": "error",
    "typescript/no-unsafe-member-access": "error",
    "typescript/no-unsafe-return": "error",
    "typescript/switch-exhaustiveness-check": "error",
    "eslint/no-nested-ternary": "error",
  },
  overrides: [
    {
      files: ["src/**/*.ts"],
      jsPlugins: ["eslint-plugin-better-tailwindcss"],
      rules: {
        ...eslintPluginBetterTailwindcss.configs.recommended.rules,
        // Long class strings stay on one line; the formatter owns line breaks.
        "better-tailwindcss/enforce-consistent-line-wrapping": "off",
      },
    },
  ],
  settings: {
    "better-tailwindcss": {
      entryPoint: "src/index.css",
    },
  },
});
