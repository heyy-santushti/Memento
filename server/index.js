const config = require("./config");
const { createDb } = require("./db");
const { seed } = require("./seed");
const { createApp } = require("./app");

async function main() {
  const db = await createDb({ file: config.dbFile, mongoUri: config.mongoUri }).connect();
  await seed(db, config);
  const app = createApp({ db, config });

  setInterval(app.locals.ctx.tick, 5000);
  const server = app.listen(config.port, () => {
    console.log(`Memento API on http://localhost:${config.port} (${config.mongoUri ? "MongoDB" : "JSON file"} database)`);
    console.log(`Payments: ${config.razorpay.keyId ? "Razorpay" : "demo mode"} | Email: ${config.smtpUrl ? "SMTP" : "outbox"}`);
    if (!config.isProd) console.log(`Admin login: ${config.adminEmail} / ${config.adminPassword}`);
  });

  server.on("error", (err) => {
    if (err.code !== "EADDRINUSE") throw err;
    console.error(`Port ${config.port} is already in use. Stop the other server or set PORT in .env.`);
    process.exit(1);
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      db.flush();
      process.exit(0);
    });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
