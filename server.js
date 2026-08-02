require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');

const routes = require('./routes');
const attachSockets = require('./sockets');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_ORIGIN } });

app.set('io', io);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());
app.use(
  rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }) // 100 requests / 15 min per IP
);

app.use('/api', routes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

attachSockets(io);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`ARCALL STORE API listening on port ${PORT}`));
