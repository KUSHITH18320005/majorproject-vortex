let io;

function init(socketIo) {
  io = socketIo;
}

function emitToAll(event, data) {
  if (io) {
    io.emit(event, data);
  }
}

module.exports = { init, emitToAll };