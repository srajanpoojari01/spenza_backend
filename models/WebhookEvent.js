const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const WebhookSubscription = require('./WebhookSubscription');

const WebhookEvent = sequelize.define('WebhookEvent', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  eventType: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  payload: {
    type: DataTypes.JSON,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'SUCCESS', 'FAILED'),
    defaultValue: 'PENDING',
  },
  attempts: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
});

WebhookEvent.belongsTo(WebhookSubscription, { foreignKey: 'subscriptionId' });
WebhookSubscription.hasMany(WebhookEvent, { foreignKey: 'subscriptionId' });

module.exports = WebhookEvent;
