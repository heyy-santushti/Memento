/*
  Starts the API and the website together. If an old server is still using
  port 4000, the next free port is chosen instead of crashing.
*/
const net = require("net");
const path = require("path");
const { spawn } = require("child_process");

const root = path.join(__dirname, "..");
require("dotenv").config({ path: path.join(root, ".env"), quiet: true });

const isFree = (port) =>
  new Promise((resolve) => {
    const probe = net.createServer();
    probe.once("error", () => resolve(false));
    probe.listen(port, () => probe.close(() => resolve(true)));
  });

async function main() {
  const wanted = Number(process.env.PORT) || 4000;
  let port = wanted;
  while (!(await isFree(port))) port += 1;
  if (port !== wanted) {
    console.log(`\nPort ${wanted} is busy (an older server is probably still running). Using ${port} instead.`);
    console.log("Close the old terminal when you can: two servers on one folder can overwrite each other's data.\n");
  }

  const env = { ...process.env, PORT: String(port), API_PORT: String(port) };
  const vite = path.join(path.dirname(require.resolve("vite/package.json")), "bin", "vite.js");
  const children = [
    spawn(process.execPath, ["server/index.js"], { cwd: root, env, stdio: "inherit" }),
    spawn(process.execPath, process.env.OPEN_BROWSER ? [vite, "--open"] : [vite], { cwd: root, env, stdio: "inherit" }),
  ];

  let stopping = false;
  const stop = (code = 0) => {
    if (stopping) return;
    stopping = true;
    children.forEach((c) => c.kill());
    process.exitCode = code;
  };
  children.forEach((c) => c.on("exit", (code) => stop(code || 0)));
  process.on("SIGINT", () => stop());
  process.on("SIGTERM", () => stop());
}

main();
