let io = null;

export const init = (socketIoInstance) => {
  io = socketIoInstance;
  
  io.on('connection', (socket) => {
    socket.on('disconnect', () => {
      // Handle cleanup if needed
    });
  });
};

export const emit = (event, data) => {
  if (io) {
    io.emit(event, data);
  }
};
