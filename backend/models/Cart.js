const { Sequelize, DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');
const Item = require('./Item');

const Cart = sequelize.define('Cart', {
  userId: {
    type: DataTypes.INTEGER,
    references: {
      model: User,
      key: 'id',
    },
    allowNull: false,
  },
}, {
  tableName: 'Carts',
  timestamps: false,
});

const CartItem = sequelize.define('CartItem', {
  cartId: {
    type: DataTypes.INTEGER,
    references: {
      model: Cart,
      key: 'id',
    },
    allowNull: false,
  },
  itemId: {
    type: DataTypes.INTEGER,
    references: {
      model: Item,
      key: 'id',
    },
    allowNull: false,
  },
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
}, {
  tableName: 'CartItems',
  timestamps: false,
});

Cart.hasMany(CartItem, { foreignKey: 'cartId' });
CartItem.belongsTo(Item, { foreignKey: 'itemId', as: 'item' }); // Add alias 'item'
Cart.belongsTo(User, { foreignKey: 'userId' });

module.exports = { Cart, CartItem };