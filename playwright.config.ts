import { defineConfig, devices } from '@playwright/test';

// Headless Chromium has no GPU: SwiftShader gives MapLibre a software WebGL context.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173/',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: /nowebgl\.spec/,
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
        },
      },
    },
    // Other engines run the "opens or explains" check (anyone with the link may use them).
    { name: 'firefox', testMatch: /browsers\.spec/, use: { ...devices['Desktop Firefox'], launchOptions: { firefoxUserPrefs: { 'webgl.force-enabled': true } } } },
    // WebKit (Safari's engine) needs system libraries: `sudo npx playwright install-deps webkit`, then PW_WEBKIT=1.
    ...(process.env.PW_WEBKIT === '1' ? [{ name: 'webkit', testMatch: /browsers\.spec/, use: { ...devices['Desktop Safari'] } }] : []),
    // No WebGL at all: the fallback message.
    { name: 'chromium-no-webgl', testMatch: /nowebgl\.spec/, use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--disable-3d-apis', '--disable-gpu'] } } },
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
