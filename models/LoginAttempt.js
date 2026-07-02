const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const LoginAttempt = sequelize.define('LoginAttempt', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  identifier: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: 'Email o IP del usuario'
  },
  attempts: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false
  },
  lockedUntil: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Fecha hasta la cual está bloqueado'
  },
  lastAttempt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false
  }
}, {
  tableName: 'login_attempts',
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['identifier']
    }
  ]
});

module.exports = LoginAttempt;
