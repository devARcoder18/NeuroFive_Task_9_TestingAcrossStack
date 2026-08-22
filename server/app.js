const express = require("express");
const cors = require("cors");
const dashboardRoutes = require("./routes/dashboard");

/**
 * Builds and returns the configured Express app WITHOUT connecting to
 * MongoDB or starting a listener. Split out from server.js so it can be
 * imported directly by Supertest in the test suite (server.js still owns
 * connectDB() + app.listen() for normal running of the app).
 */
function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
  app.use(express.json());

  app.get("/api/health", (req, res) => {
    res.json({ success: true, message: "PulseBoard API is running." });
  });

  app.use("/api/dashboard", dashboardRoutes);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found." });
  });

  // Central error handler
  app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(err.status || 500).json({
      success: false,
      message: err.status ? err.message : "Something went wrong on the server.",
    });
  });

  return app;
}

module.exports = createApp;
