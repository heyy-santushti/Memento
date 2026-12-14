/* Server-Sent Events hub: live seats, capacity, order status, notifications. */
function createHub() {
  const clients = new Set();

  function add(req, res, userId = null) {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.write("retry: 3000\n\n");
    const client = { res, userId };
    clients.add(client);
    const ping = setInterval(() => res.write(": ping\n\n"), 25000);
    req.on("close", () => {
      clearInterval(ping);
      clients.delete(client);
    });
  }

  /* userId omitted = everyone */
  function send(event, userId) {
    const text = `data: ${JSON.stringify(event)}\n\n`;
    for (const c of clients) if (!userId || c.userId === userId) c.res.write(text);
  }

  return { add, send };
}

module.exports = { createHub };
