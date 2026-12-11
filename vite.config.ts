/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // 用相對路徑，放在 GitHub Pages 的子路徑（/starbucks_test/）也能正常載入
  base: './',
  plugins: [react()],
  test: { environment: 'node' },
});
