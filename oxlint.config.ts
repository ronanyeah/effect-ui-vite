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
    "typescript/ban-ts-comment": "error",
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
      // Lint any string assigned to a variable whose name ends in `Class`.
      selectors: {
        extends: [{ kind: "variable", name: "^.*Class$" }],
      },
    },
  },
});
