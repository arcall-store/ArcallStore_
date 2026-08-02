function attachSockets(io) {
  io.on('connection', (socket) => {
    console.log(`[socket] client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`[socket] client disconnected: ${socket.id}`);
    });
  });

  // Elsewhere in the app (pairingController, whatsappService, order webhooks,
  // etc.) call io.emit('bot:status', ...), io.emit('notification', ...), etc.
  // to push realtime updates to every connected dashboard client.
}

module.exports = attachSockets;
