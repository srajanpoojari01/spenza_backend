const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const authMiddleware = require('../middleware/auth');
const webhookController = require('../controllers/webhookController');

const router = express.Router();

router.post(
  '/subscribe',
  authMiddleware,
  [
    body('sourceUrl', 'Source URL is required and must be a valid URL').isURL(),
    body('callbackUrl', 'Callback URL is required and must be a valid URL').isURL(),
  ],
  validate,
  webhookController.subscribe
);

router.get('/', authMiddleware, webhookController.getSubscriptions);

router.delete('/:id', authMiddleware, webhookController.cancelSubscription);

// This route receives the actual webhook event. No auth required as it's from external source
router.post('/events/:subscriptionId', webhookController.receiveEvent);

module.exports = router;
