import "@testing-library/jest-dom/vitest";
import { randomFillSync } from "node:crypto";
import { beforeAll } from "vitest";

// Tauri 公式のモック手順(https://v2.tauri.app/develop/tests/mocking/)にある crypto の補完
beforeAll(() => {
  Object.defineProperty(window, "crypto", {
    value: {
      getRandomValues: (buffer: Uint8Array) => randomFillSync(buffer),
    },
  });
});
