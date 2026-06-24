import './config/env.js';

import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import * as socketHandler from './sockets/socketHandler.js';
import logger from './config/logger.js';

const PORT = process.env.PORT || 5001;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

socketHandler.init(io);

server.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});
