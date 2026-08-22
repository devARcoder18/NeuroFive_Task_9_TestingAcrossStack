const { defineConfig } = require("vitest/config");

module.exports = defineConfig({
  test: {
    environment: "node",
    testTimeout: 10000,
    hookTimeout: 15000,
    globals: true,
  },
});
