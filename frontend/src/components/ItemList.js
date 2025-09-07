import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ItemList = () => {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ minPrice: '', maxPrice: '', category: '' });
  const [error, setError] = useState(null);
  const [animatingItemId, setAnimatingItemId] = useState(null);
  const [messageItemId, setMessageItemId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchItems = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('No token found, redirecting to login');
        navigate('/login');
        return;
      }
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const params = new URLSearchParams(filters).toString();
        console.log('Fetching items with params:', params);
        const res = await axios.get(`http://localhost:5000/api/items?${params}`, config);
        console.log('Items fetched:', res.data);
        if (!Array.isArray(res.data) || res.data.length === 0) {
          console.warn('No items received or invalid response');
          setError('No items available. Add items to display them.');
        } else {
          setItems(res.data);
          setError(null);
        }
      } catch (err) {
        console.error('Error fetching items:', err.response?.data || err.message);
        setError('Failed to load items. Please try again.');
      }
    };
    fetchItems();
  }, [filters, navigate]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const addToCart = async (itemId) => {
    setAnimatingItemId(itemId);
    setMessageItemId(itemId);
    setTimeout(() => {
      setAnimatingItemId(null);
      setMessageItemId(null);
    }, 2000); // Match message animation duration
    const token = localStorage.getItem('token');
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post('http://localhost:5000/api/cart/add', { itemId, quantity: 1 }, config);
      console.log(`Added 1 item (ID: ${itemId}) to cart`);
    } catch (err) {
      console.error('Add to cart error:', err.response?.data || err.message);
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
      <h2>Items</h2>
      <div className="mb-3">
        <button className="btn btn-primary me-2" onClick={() => navigate('/cart')}>Go to Cart</button>
        <button className="btn btn-success me-2" onClick={() => navigate('/add-item')}>Add New Item</button>
        <button className="btn btn-secondary" onClick={logout}>Logout</button>
      </div>
      <div className="mb-3">
        <input
          name="minPrice"
          className="form-control d-inline-block w-auto me-2"
          placeholder="Min Price"
          value={filters.minPrice}
          onChange={handleFilterChange}
        />
        <input
          name="maxPrice"
          className="form-control d-inline-block w-auto me-2"
          placeholder="Max Price"
          value={filters.maxPrice}
          onChange={handleFilterChange}
        />
        <input
          name="category"
          className="form-control d-inline-block w-auto"
          placeholder="Category"
          value={filters.category}
          onChange={handleFilterChange}
        />
      </div>
      {error ? (
        <p className="text-danger">{error}</p>
      ) : items.length === 0 ? (
        <p>No items match the current filters.</p>
      ) : (
        <div className="row">
          {items.map((item) => (
            <div key={item.id} className="col-md-4 mb-3">
              <div className="card h-100" style={{ position: 'relative' }}>
                <img
                  src={item.imageUrl}
                  className="card-img-top"
                  alt={item.name}
                  style={{ height: '200px', objectFit: 'cover' }}
                  onError={(e) => handleImageError(e, item.name)}
                />
                <div className="card-body">
                  <h5 className="card-title">{item.name}</h5>
                  <p className="card-text">Price: ${item.price}</p>
                  <p className="card-text">Category: {item.category}</p>
                  <div style={{ position: 'relative' }}>
                    <button
                      className={`btn btn-primary btn-add-to-cart ${animatingItemId === item.id ? 'animate' : ''}`}
                      onClick={() => addToCart(item.id)}
                    >
                      Add to Cart
                    </button>
                    {messageItemId === item.id && (
                      <span className="added-message">Added to Cart</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ItemList;