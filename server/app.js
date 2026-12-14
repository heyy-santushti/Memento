const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");

const { createHub } = require("./services/realtime");
const { createNotifier } = require("./services/notify");
const { createPayments } = require("./services/payments");
const { createLiveEvents } = require("./services/liveEvents");
const { createContext } = require("./context");

function createApp({ db, config, fetchImpl }) {
  const hub = createHub();
  const notifier = createNotifier({ db, hub, config });
  const payments = createPayments(config.razorpay, fetchImpl);
  const live = createLiveEvents(config.liveEventsUrl, fetchImpl);
  const ctx = createContext({ db, config, hub, notifier, payments, live });

  const app = express();
  app.set("trust proxy", 1);
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(compression({ filter: (req, res) => !req.path.includes("/stream") && compression.filter(req, res) }));
  app.use(cors(config.corsOrigins.length ? { origin: config.corsOrigins } : { origin: !config.isProd }));
  app.use(express.json({ limit: "50kb" }));

  app.use("/uploads", express.static(config.uploadDir, { maxAge: "30d", immutable: true }));
  app.use("/api", require("./routes/public")(ctx));
  app.use("/api/auth", require("./routes/auth")(ctx));
  app.use("/api/me", require("./routes/me")(ctx));
  app.use("/api/bookings", require("./routes/bookings")(ctx));
  app.use("/api/admin", require("./routes/admin")(ctx));
  app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

  // In production one server can serve the built frontend as well.
  const dist = path.join(__dirname, "..", "dist");
  if (!config.isTest && fs.existsSync(dist)) {
    app.use(express.static(dist, { index: false }));
    app.get("*", (req, res) => res.sendFile(path.join(dist, "index.html")));
  }

  app.use((err, req, res, _next) => {
    const status = err.status || (err.code === "LIMIT_FILE_SIZE" ? 413 : 500);
    if (status === 500) console.error(err);
    res.status(status).json({ error: status === 500 ? "Something went wrong" : err.message });
  });

  app.locals.ctx = ctx;
  return app;
}

module.exports = { createApp };
