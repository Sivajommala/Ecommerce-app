import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
  const [cart, setCart] = useState({ items: [] });
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCart = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('No token found, redirecting to login');
        navigate('/login');
        return;
      }
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        console.log('Fetching cart');
        const res = await axios.get('http://localhost:5000/api/cart', config);
        console.log('Cart data:', res.data);
        if (!res.data.items || res.data.items.length === 0) {
          console.warn('No cart items received');
          setError('Your cart is empty.');
        } else {
          setCart(res.data);
          setError(null);
        }
      } catch (err) {
        console.error('Fetch cart error:', err.response?.data || err.message);
        setError('Failed to load cart. Please try again.');
      }
    };
    fetchCart();
  }, [navigate]);

  const openRemoveModal = (itemId, currentQuantity) => {
    setSelectedItemId(itemId);
    setQuantity(1);
    setShowModal(true);
    console.log('Opening remove modal for itemId:', itemId, 'currentQuantity:', currentQuantity);
  };

  const removeFromCart = async () => {
    const cartItem = cart.items.find(item => item.item && item.item.id === selectedItemId);
    if (!cartItem) {
      console.error('Item not found in cart');
      setShowModal(false);
      return;
    }
    if (quantity < 1) {
      console.error('Quantity must be at least 1');
      return;
    }
    if (quantity > cartItem.quantity) {
      console.error(`Cannot remove ${quantity} items; only ${cartItem.quantity} in cart`);
      return;
    }
    const token = localStorage.getItem('token');
    try {
      const payload = { itemId: selectedItemId, quantity: Number(quantity) };
      console.log('Sending remove request:', payload);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.post('http://localhost:5000/api/cart/remove', payload, config);
      console.log('Remove response:', res.data);
      setCart(res.data);
      setShowModal(false);
    } catch (err) {
      console.error('Remove error:', err.response?.data || err.message);
      setError('Failed to remove item from cart. Please try again.');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleImageError = (e, itemName) => {
    console.error(`Failed to load image for ${itemName}: ${e.target.src}`);
    e.target.src = '/images/fallback.jpg';
  };

  return (
    <div className="container">
      <h2>Cart</h2>
      <div className="mb-3">
        <button className="btn btn-primary me-2" onClick={() => navigate('/items')}>Back to Items</button>
        <button className="btn btn-secondary" onClick={logout}>Logout</button>
      </div>
      {error ? (
        <p className="text-danger">{error}</p>
      ) : cart.items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <div className="row">
          {cart.items.map((cartItem, index) => (
            cartItem.item ? (
              <div key={index} className="col-md-4 mb-3">
                <div className="card h-100">
                  <img
                    src={cartItem.item.imageUrl}
                    className="card-img-top"
                    alt={cartItem.item.name}
                    style={{ height: '200px', objectFit: 'cover' }}
                    onError={(e) => handleImageError(e, cartItem.item.name)}
                  />
                  <div className="card-body">
                    <h5 className="card-title">{cartItem.item.name}</h5>
                    <p className="card-text">Quantity: {cartItem.quantity}</p>
                    <p className="card-text">Price: ${cartItem.item.price}</p>
                    <p className="card-text">Total: ${(cartItem.item.price * cartItem.quantity).toFixed(2)}</p>
                    <button
                      className="btn btn-danger"
                      onClick={() => openRemoveModal(cartItem.item.id, cartItem.quantity)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : null
          ))}
        </div>
      )}

      {/* Bootstrap Modal for Quantity Removal */}
      <div className={`modal fade ${showModal ? 'show d-block' : ''}`} tabIndex="-1" style={{ backgroundColor: showModal ? 'rgba(0,0,0,0.5)' : 'transparent' }}>
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Remove from Cart</h5>
              <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
            </div>
            <div className="modal-body">
              <label htmlFor="quantity" className="form-label">Quantity to Remove</label>
              <input
                type="number"
                id="quantity"
                className="form-control"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                min="1"
                max={cart.items.find(item => item.item && item.item.id === selectedItemId)?.quantity || 1}
                required
              />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="button" className="btn btn-danger" onClick={removeFromCart}>Remove</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;