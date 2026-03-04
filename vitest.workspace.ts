import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      // Web app - React components and hooks
      {
        test: {
          name: "web",
          root: "./apps/web",
          include: ["**/*.test.{ts,tsx}"],
          environment: "jsdom",
        },
      },
      // Utils package - shared utilities
      {
        test: {
          name: "utils",
          root: "./packages/utils",
          include: ["**/*.test.ts"],
          environment: "node",
        },
      },
    ],
  },
});
