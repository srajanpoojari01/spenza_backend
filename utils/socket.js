let io;

module.exports = {
  init: (httpServer) => {
    io = require('socket.io')(httpServer, {
      cors: {
        origin: '*', // Allows all origins in development
        methods: ['GET', 'POST']
      }
    });
    return io;
  },
  getIo: () => {
    if (!io) {
      console.log('Socket.io not initialized!');
      return null;
    }
    return io;
  }
};
