const axios = require('axios');

const BACKEND_URL = 'http://localhost:5000';
const SUBSCRIPTION_ID = process.argv[2]; // Pass subscription ID as argument

if (!SUBSCRIPTION_ID) {
  console.error('Please provide a subscription ID as an argument.');
  console.log('Usage: node simulator.js <subscription_id>');
  process.exit(1);
}

const simulateEvent = async () => {
  const events = ['order_created', 'payment_success', 'user_updated'];
  const eventType = events[Math.floor(Math.random() * events.length)];
  
  const payload = {
    event: eventType,
    data: {
      id: Math.floor(Math.random() * 10000),
      timestamp: new Date().toISOString(),
      message: `Test event for ${eventType}`,
    }
  };

  try {
    console.log(`Sending ${eventType} event to subscription ${SUBSCRIPTION_ID}...`);
    const response = await axios.post(`${BACKEND_URL}/api/webhooks/events/${SUBSCRIPTION_ID}`, {
      eventType,
      payload
    });
    console.log('Response:', response.status, response.data);
  } catch (error) {
    console.error('Error sending event:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
  }
};

// Send an event every 10 seconds
console.log(`Starting webhook simulator for subscription ${SUBSCRIPTION_ID}`);
console.log('Press Ctrl+C to stop');

simulateEvent(); // Send one immediately
setInterval(simulateEvent, 10000);
