const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const WebhookSubscription = sequelize.define('WebhookSubscription', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  sourceUrl: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isUrl: true,
    },
  },
  callbackUrl: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isUrl: true,
    },
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
});

WebhookSubscription.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(WebhookSubscription, { foreignKey: 'userId' });

module.exports = WebhookSubscription;
