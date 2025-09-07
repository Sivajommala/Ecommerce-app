const express = require('express');
const jwt = require('jsonwebtoken');
const { Cart, CartItem } = require('../models/Cart');
const Item = require('../models/Item');

const router = express.Router();

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userData = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Auth failed' });
  }
};

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    let cart = await Cart.findOne({
      where: { userId: req.userData.userId },
      include: [{ model: CartItem, include: [{ model: Item, as: 'item' }] }],
    });
    if (!cart) {
      cart = await Cart.create({ userId: req.userData.userId });
    }
    res.json({ items: cart.CartItems || [] });
  } catch (err) {
    console.error('Get cart error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/add', async (req, res) => {
  const { itemId, quantity = 1 } = req.body;
  try {
    if (!itemId || Number(quantity) < 1) {
      return res.status(400).json({ message: 'Invalid itemId or quantity' });
    }
    let cart = await Cart.findOne({ where: { userId: req.userData.userId } });
    if (!cart) {
      cart = await Cart.create({ userId: req.userData.userId });
    }
    let cartItem = await CartItem.findOne({ where: { cartId: cart.id, itemId } });
    if (cartItem) {
      cartItem.quantity += Number(quantity);
      await cartItem.save();
    } else {
      cartItem = await CartItem.create({ cartId: cart.id, itemId, quantity: Number(quantity) });
    }
    const updatedCart = await Cart.findByPk(cart.id, {
      include: [{ model: CartItem, include: [{ model: Item, as: 'item' }] }],
    });
    res.json({ items: updatedCart.CartItems || [] });
  } catch (err) {
    console.error('Add to cart error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/remove', async (req, res) => {
  const { itemId, quantity } = req.body;
  console.log('Received remove request:', { itemId, quantity }); // Debug
  try {
    if (!itemId) {
      console.log('Missing itemId');
      return res.status(400).json({ message: 'Item ID is required' });
    }
    const cart = await Cart.findOne({ where: { userId: req.userData.userId } });
    if (!cart) {
      console.log('Cart not found for user:', req.userData.userId);
      return res.status(404).json({ message: 'Cart not found' });
    }
    const cartItem = await CartItem.findOne({ where: { cartId: cart.id, itemId } });
    if (!cartItem) {
      console.log('Item not found in cart:', itemId);
      return res.status(404).json({ message: 'Item not found in cart' });
    }
    if (quantity && Number(quantity) > 0) {
      console.log('Processing partial removal, current quantity:', cartItem.quantity, 'to remove:', quantity);
      if (Number(quantity) > cartItem.quantity) {
        console.log('Invalid quantity, requested:', quantity, 'available:', cartItem.quantity);
        return res.status(400).json({ message: `Cannot remove ${quantity} items; only ${cartItem.quantity} in cart` });
      }
      cartItem.quantity -= Number(quantity);
      console.log('New quantity:', cartItem.quantity);
      if (cartItem.quantity <= 0) {
        console.log('Removing item entirely due to zero or negative quantity');
        await cartItem.destroy();
      } else {
        await cartItem.save();
      }
    } else {
      console.log('No valid quantity provided, removing item entirely');
      await cartItem.destroy();
    }
    const updatedCart = await Cart.findByPk(cart.id, {
      include: [{ model: CartItem, include: [{ model: Item, as: 'item' }] }],
    });
    res.json({ items: updatedCart ? updatedCart.CartItems : [] });
  } catch (err) {
    console.error('Remove from cart error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;