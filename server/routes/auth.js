const router = require("express").Router;
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { rateLimit } = require("express-rate-limit");
const { bad } = require("../services/pricing");

const EMAIL = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

module.exports = (ctx) => {
  const r = router();
  const { db } = ctx;
  if (!ctx.config.isTest) r.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, message: { error: "Too many attempts, try later" } }));

  r.post("/signup", async (req, res, next) => {
    try {
      const name = String(req.body.name || "").trim().slice(0, 60);
      const email = String(req.body.email || "").trim().toLowerCase();
      const password = String(req.body.password || "");
      const referral = String(req.body.referral || "").trim().toUpperCase();
      if (!name) throw bad("Please enter your name.");
      if (!EMAIL.test(email)) throw bad("Please enter a valid email address.");
      if (password.length < 6) throw bad("Password must contain at least 6 characters.");
      const passwordHash = await bcrypt.hash(password, 10);
      if (db.one("users", (u) => u.email === email)) throw bad("This email is already registered.", 409);
      const referrer = referral ? db.one("users", (u) => u.referralCode === referral) : null;
      if (referral && !referrer) throw bad("That referral code does not exist.");

      const user = db.insert("users", {
        id: ctx.newId(), name, email, passwordHash, role: "user", blocked: false, favorites: [],
        settings: { email: true, sms: false, push: true }, phone: "", avatar: "",
        referralCode: "MEM" + crypto.randomBytes(3).toString("hex").toUpperCase(),
        referredBy: referrer?.id || null, referralUsed: false, rewards: 0,
        membership: "free", createdAt: new Date().toISOString(),
      });
      if (referrer) ctx.notifier.notify(referrer, "Referral joined", `${name} signed up with your code.`);
      res.status(201).json({ token: ctx.sign(user), user: ctx.publicUser(user) });
    } catch (err) {
      next(err);
    }
  });

  r.post("/login", async (req, res, next) => {
    try {
      const email = String(req.body.email || "").trim().toLowerCase();
      const user = db.one("users", (u) => u.email === email);
      const ok = user && (await bcrypt.compare(String(req.body.password || ""), user.passwordHash));
      if (!ok) throw bad("Wrong email or password.", 401);
      if (user.blocked) throw bad("This account has been blocked.", 403);
      res.json({ token: ctx.sign(user), user: ctx.publicUser(user) });
    } catch (err) {
      next(err);
    }
  });

  return r;
};
