let clients = [];
export const sseStream = (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive'
  });
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true, at: new Date().toISOString() })}\n\n`);
  const client = { id: Date.now(), res };
  clients.push(client);
  req.on('close', () => { clients = clients.filter(c => c.id !== client.id); });
};

export const broadcastSSE = (event, data) => {
  for (const c of clients) {
    c.res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  }
};
