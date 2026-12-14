/*
  Tiny document store. Reads come from memory, writes are persisted to
  MongoDB (when MONGODB_URI is set) or to a JSON file.
  Changes to memory happen synchronously, so "check then book" cannot be
  interleaved inside one server process. Run a single server instance.
*/
const fs = require("fs");
const path = require("path");

const COLLECTIONS = ["users", "items", "bookings", "reviews", "notifications", "content", "shares", "outbox", "subscriptions"];

function createDb({ file, mongoUri } = {}) {
  const data = Object.fromEntries(COLLECTIONS.map((c) => [c, []]));
  let mongo = null;
  let timer = null;

  function writeFile() {
    clearTimeout(timer);
    timer = null;
    if (!file) return;
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const text = JSON.stringify(data);
      fs.writeFileSync(file + ".tmp", text);
      try {
        fs.renameSync(file + ".tmp", file);
      } catch {
        fs.writeFileSync(file, text); // rename can fail while another program holds the file
      }
    } catch (err) {
      report(err);
    }
  }

  function scheduleWrite() {
    if (file && !mongo && !timer) timer = setTimeout(writeFile, 100);
  }

  function report(err) {
    console.error("Database write failed:", err.message);
  }

  return {
    async connect() {
      if (mongoUri) {
        const { MongoClient } = require("mongodb");
        const client = new MongoClient(mongoUri);
        await client.connect();
        mongo = client.db();
        for (const c of COLLECTIONS) {
          data[c] = await mongo.collection(c).find({}, { projection: { _id: 0 } }).toArray();
        }
      } else if (file && fs.existsSync(file)) {
        Object.assign(data, JSON.parse(fs.readFileSync(file, "utf8")));
      }
      return this;
    },
    all: (c) => data[c],
    get: (c, id) => data[c].find((d) => d.id === id),
    find: (c, fn) => data[c].filter(fn),
    one: (c, fn) => data[c].find(fn),
    insert(c, doc) {
      data[c].push(doc);
      if (mongo) mongo.collection(c).insertOne({ ...doc }).catch(report);
      scheduleWrite();
      return doc;
    },
    update(c, id, patch) {
      const doc = this.get(c, id);
      if (!doc) return null;
      Object.assign(doc, patch);
      if (mongo) mongo.collection(c).replaceOne({ id }, { ...doc }).catch(report);
      scheduleWrite();
      return doc;
    },
    remove(c, id) {
      const i = data[c].findIndex((d) => d.id === id);
      if (i === -1) return false;
      data[c].splice(i, 1);
      if (mongo) mongo.collection(c).deleteOne({ id }).catch(report);
      scheduleWrite();
      return true;
    },
    flush: writeFile,
  };
}

module.exports = { createDb };
