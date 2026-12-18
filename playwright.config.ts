import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "./tests",
    testMatch: "**/*.spec.ts",
    use: { baseURL: "http://localhost:5187" },
    webServer: {
        command: "npm run dev -- --port 5187 --strictPort",
        url: "http://localhost:5187",
        reuseExistingServer: true,
    },
});
