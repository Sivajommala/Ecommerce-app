const { Sequelize, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Item = sequelize.define('Item', {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  price: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  imageUrl: {  // New field for image URL
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: 'Items',
  timestamps: false,
});

module.exports = Item;