import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import tailwind from "eslint-plugin-tailwindcss";

// Sparkle icons are banned by ../DESIGN_RULES.md. Screens not yet redesigned
// still use them, so they warn everywhere and fail in redesigned folders.
const noSparkles = (severity) => ({
  "no-restricted-imports": [
    severity,
    {
      paths: [
        {
          name: "lucide-react",
          importNames: ["Sparkle", "Sparkles", "Wand", "Wand2", "WandSparkles"],
          message: "No sparkle or wand icons. See DESIGN_RULES.md section 5.",
        },
      ],
    },
  ],
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  tailwind.configs.recommended,
  {
    plugins: {
      tailwindcss: tailwind,
    },
    settings: {
      tailwindcss: {
        css: "src/app/globals.css",
      },
    },
    rules: {
      "tailwindcss/no-custom-classname": "off",
      "tailwindcss/no-unnecessary-arbitrary-value": "off",
      "tailwindcss/no-contradicting-classname": "off",
      "tailwindcss/classnames-order": "warn",
      "tailwindcss/enforces-shorthand": "warn",
    },
  },
  { rules: noSparkles("warn") },
  {
    files: [
      "src/app/page.tsx",
      "src/components/landing/**",
      "src/components/navigation/**",
      "src/components/ui/Navbar.tsx",
      "src/components/ui/Footer.tsx",
    ],
    rules: noSparkles("error"),
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;

