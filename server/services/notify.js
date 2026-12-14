/*
  In-app + web push + email + SMS. Without SMTP / Twilio keys the message is
  stored in the "outbox" so you can read it in the app instead.
*/
const crypto = require("crypto");
const webpush = require("web-push");
const nodemailer = require("nodemailer");

function createNotifier({ db, hub, config }) {
  const vapid = config.vapid.publicKey && config.vapid.privateKey ? config.vapid : webpush.generateVAPIDKeys();
  webpush.setVapidDetails("mailto:admin@memento.local", vapid.publicKey, vapid.privateKey);
  const transport = config.smtpUrl ? nodemailer.createTransport(config.smtpUrl) : null;

  function outbox(userId, channel, to, subject, text) {
    db.insert("outbox", { id: crypto.randomUUID(), userId, channel, to, subject, text, createdAt: new Date().toISOString() });
  }

  async function email(user, subject, text) {
    if (user.settings?.email === false) return;
    if (!transport) return outbox(user.id, "email", user.email, subject, text);
    await transport.sendMail({ from: config.mailFrom, to: user.email, subject, text });
  }

  async function sms(user, text) {
    if (!user.settings?.sms || !user.phone) return;
    const { sid, token, from } = config.twilio;
    if (!sid) return outbox(user.id, "sms", user.phone, "SMS", text);
    await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: { Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64") },
      body: new URLSearchParams({ To: user.phone, From: from, Body: text }),
    });
  }

  function notify(user, title, body, link = "/dashboard") {
    const note = { id: crypto.randomUUID(), userId: user.id, title, body, link, read: false, createdAt: new Date().toISOString() };
    db.insert("notifications", note);
    hub.send({ type: "notification", note }, user.id);
    if (user.settings?.push !== false) {
      for (const s of db.find("subscriptions", (x) => x.userId === user.id)) {
        webpush.sendNotification(s.subscription, JSON.stringify({ title, body, link })).catch((err) => {
          if (err.statusCode === 404 || err.statusCode === 410) db.remove("subscriptions", s.id);
        });
      }
    }
  }

  const safe = (p) => p.catch((e) => console.error("Message not sent:", e.message));

  return {
    publicKey: vapid.publicKey,
    notify,
    email: (u, s, t) => safe(email(u, s, t)),
    sms: (u, t) => safe(sms(u, t)),
  };
}

module.exports = { createNotifier };
