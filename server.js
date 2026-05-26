require('dotenv').config();
const http = require('http');
const app = require('./app');
const sequelize = require('./config/database');
const socket = require('./utils/socket');

// Import models to ensure they are registered with Sequelize
require('./models/User');
require('./models/WebhookSubscription');
require('./models/WebhookEvent');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

// Initialize Socket.io
const io = socket.init(server);

io.on('connection', (socket) => {
  console.log('Client connected');
  
  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined their room`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');
    
    // Sync models with database
    // Using alter: true will update the tables to match the models without dropping them
    await sequelize.sync({ alter: true });
    console.log('Database synced.');

    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
};

startServer();
