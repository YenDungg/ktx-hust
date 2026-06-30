const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const http = require('http');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');

const app = require('./src/app');
const db = require('./src/config/database');
const { initDatabase } = db;

const PORT = process.env.PORT || 8001;

async function startServer() {
  await initDatabase();

  const chatService = require('./src/services/chat.service');
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Not authenticated'));

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = db
        .prepare('SELECT user_id, username, full_name, user_type FROM users WHERE user_id = ?')
        .get(decoded.userId);
      if (!user) return next(new Error('Account does not exist'));
      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.user.full_name} (${socket.user.user_type})`);

    const channels = db
      .prepare('SELECT channel_id FROM channel_members WHERE user_id = ?')
      .all(socket.user.user_id);
    channels.forEach((channel) => socket.join(`channel_${channel.channel_id}`));

    socket.on('join_channel', (channelId) => {
      const member = db
        .prepare('SELECT * FROM channel_members WHERE channel_id = ? AND user_id = ?')
        .get(channelId, socket.user.user_id);
      if (member) {
        socket.join(`channel_${channelId}`);
      }
    });

    socket.on('send_message', (data) => {
      const { channelId, content, message_type, attachment_url } = data;
      try {
        const message = chatService.sendMessage(
          Number(channelId),
          socket.user.user_id,
          { content, message_type, attachment_url }
        );
        io.to(`channel_${channelId}`).emit('new_message', { channelId, message });
      } catch (err) {
        socket.emit('message_error', { error: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.user.full_name}`);
    });
  });

  server.listen(PORT, () => {
    console.log(`Server KTX running on port ${PORT}`);
    console.log(`REST API: http://localhost:${PORT}/api`);
    console.log(`Health: http://localhost:${PORT}/health`);
    console.log('Socket.io: listening for chat events');
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = app;
