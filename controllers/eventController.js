const WebhookEvent = require('../models/WebhookEvent');
const WebhookSubscription = require('../models/WebhookSubscription');

exports.getEvents = async (req, res, next) => {
  try {
    const events = await WebhookEvent.findAll({
      include: [
        {
          model: WebhookSubscription,
          where: { userId: req.user.id },
          attributes: ['id', 'sourceUrl', 'callbackUrl'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
};
