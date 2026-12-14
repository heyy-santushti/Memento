/* Central place for environment variables and production config. */
require("dotenv").config({ quiet: true });
const path = require("path");
const crypto = require("crypto");

const env = process.env;
const isProd = env.NODE_ENV === "production";
const isTest = env.NODE_ENV === "test";

if (isProd && (!env.JWT_SECRET || env.JWT_SECRET.length < 32)) {
  throw new Error("JWT_SECRET (min 32 chars) is required in production");
}

const dataDir = path.resolve(env.DATA_DIR || path.join(__dirname, "..", "data"));

module.exports = {
  isProd,
  isTest,
  port: Number(env.PORT) || 4000,
  corsOrigins: (env.CORS_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean),
  jwtSecret: env.JWT_SECRET || crypto.randomBytes(32).toString("hex"),
  dataDir,
  dbFile: path.join(dataDir, "db.json"),
  uploadDir: path.join(dataDir, "uploads"),
  mongoUri: env.MONGODB_URI || "",
  adminEmail: (env.ADMIN_EMAIL || (isProd ? "" : "admin@memento.local")).toLowerCase(),
  adminPassword: env.ADMIN_PASSWORD || (isProd ? "" : "admin123"),
  razorpay: { keyId: env.RAZORPAY_KEY_ID || "", secret: env.RAZORPAY_KEY_SECRET || "" },
  smtpUrl: env.SMTP_URL || "",
  mailFrom: env.MAIL_FROM || "Memento <no-reply@memento.local>",
  twilio: { sid: env.TWILIO_SID || "", token: env.TWILIO_TOKEN || "", from: env.TWILIO_FROM || "" },
  cloudinary: { cloud: env.CLOUDINARY_CLOUD || "", preset: env.CLOUDINARY_UPLOAD_PRESET || "" },
  vapid: { publicKey: env.VAPID_PUBLIC_KEY || "", privateKey: env.VAPID_PRIVATE_KEY || "" },
  sampleEvents: env.SAMPLE_EVENTS === "on",
  realEvents: env.REAL_EVENTS !== "off",
  liveEventsUrl: env.LIVE_EVENTS_URL === "off" ? "" : env.LIVE_EVENTS_URL || "https://r.jina.ai/https://thestagetime.com/events",
  orderStepSeconds: Number(env.ORDER_STEP_SECONDS) || 25,
};
