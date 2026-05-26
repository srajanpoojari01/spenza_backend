const express = require('express');
const authMiddleware = require('../middleware/auth');
const eventController = require('../controllers/eventController');

const router = express.Router();

router.get('/', authMiddleware, eventController.getEvents);

module.exports = router;
