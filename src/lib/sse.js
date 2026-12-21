// SSE: tell every open page to refetch after any write
const clients = new Set();

export const stream = (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.flushHeaders();
  clients.add(res);
  req.on('close', () => clients.delete(res));
};

export const notifyOnWrite = (req, res, next) => {
  if (req.method !== 'GET') res.on('finish', () => clients.forEach((c) => c.write('data: change\n\n')));
  next();
};
