const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const { startSSESubscriber } = require('./services/sseSubscriber');
const socketEmitter = require('./services/socketEmitter');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());

socketEmitter.init(io);

io.on('connection', (socket) => {
  console.log("🟢 Dashboard connected");
});

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  console.log(`🚀 SOC Backend running on ${PORT}`);

  const API_KEY = process.env.TARGET_API_KEY;

  if (API_KEY) {
    startSSESubscriber(API_KEY);
  } else {
    console.log("❌ API KEY missing");
  }
});