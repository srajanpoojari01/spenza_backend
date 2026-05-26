const axios = require('axios');
const WebhookSubscription = require('../models/WebhookSubscription');
const WebhookEvent = require('../models/WebhookEvent');
const { getIo } = require('../utils/socket');

exports.subscribe = async (req, res, next) => {
  try {
    const { sourceUrl, callbackUrl } = req.body;
    const userId = req.user.id;

    // Check if subscription already exists for this user and sourceUrl
    const existingSub = await WebhookSubscription.findOne({
      where: { userId, sourceUrl, isActive: true },
    });

    if (existingSub) {
      return res.status(400).json({ error: 'You are already subscribed to this source URL' });
    }

    const subscription = await WebhookSubscription.create({
      sourceUrl,
      callbackUrl,
      userId,
    });

    res.status(201).json(subscription);
  } catch (err) {
    next(err);
  }
};

exports.getSubscriptions = async (req, res, next) => {
  try {
    const subscriptions = await WebhookSubscription.findAll({
      where: { userId: req.user.id },
    });
    res.json(subscriptions);
  } catch (err) {
    next(err);
  }
};

exports.cancelSubscription = async (req, res, next) => {
  try {
    const subscription = await WebhookSubscription.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!subscription) {
      return res.status(404).json({ error: 'Subscription not found' });
    }

    subscription.isActive = false;
    await subscription.save();

    res.json({ message: 'Subscription cancelled successfully' });
  } catch (err) {
    next(err);
  }
};

exports.receiveEvent = async (req, res, next) => {
  try {
    const { subscriptionId } = req.params;
    const { eventType, payload } = req.body;

    if (!eventType || !payload) {
      return res.status(400).json({ error: 'eventType and payload are required' });
    }

    const subscription = await WebhookSubscription.findByPk(subscriptionId);

    if (!subscription || !subscription.isActive) {
      return res.status(404).json({ error: 'Active subscription not found' });
    }

    const event = await WebhookEvent.create({
      eventType,
      payload,
      subscriptionId,
      status: 'PENDING',
    });

    // Process webhook async
    processWebhook(event.id, subscription.callbackUrl, payload, subscription.userId);

    res.status(202).json({ message: 'Event received', eventId: event.id });
  } catch (err) {
    next(err);
  }
};

// Retry mechanism for webhook processing
const processWebhook = async (eventId, callbackUrl, payload, userId) => {
  const MAX_RETRIES = 3;
  let attempt = 0;
  let success = false;

  while (attempt < MAX_RETRIES && !success) {
    attempt++;
    try {
      await WebhookEvent.update({ attempts: attempt }, { where: { id: eventId } });
      
      const response = await axios.post(callbackUrl, payload, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 5000, // 5 seconds timeout
      });

      if (response.status >= 200 && response.status < 300) {
        success = true;
        await WebhookEvent.update({ status: 'SUCCESS' }, { where: { id: eventId } });
      } else {
        throw new Error(`Failed with status ${response.status}`);
      }
    } catch (error) {
      console.error(`Attempt ${attempt} failed for event ${eventId}: ${error.message}`);
      if (attempt >= MAX_RETRIES) {
        await WebhookEvent.update({ status: 'FAILED' }, { where: { id: eventId } });
      } else {
        // Wait before retrying (exponential backoff could be added here)
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
  }

  // Notify frontend via Socket.io
  const updatedEvent = await WebhookEvent.findByPk(eventId);
  const io = getIo();
  if (io) {
    io.to(`user_${userId}`).emit('webhookEvent', updatedEvent);
  }
};
