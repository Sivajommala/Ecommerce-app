import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const AddItem = () => {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    category: '',
    imageUrl: ''
  });
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    if (!formData.imageUrl.startsWith('/images/')) {
      setError('Image path must start with /images/ (e.g., /images/item1.jpg)');
      return;
    }
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post('http://localhost:5000/api/items', formData, config);
      console.log('Item added:', formData);
      navigate('/items');
    } catch (err) {
      console.error('Error adding item:', err.response?.data || err.message);
      setError('Failed to add item. Please try again.');
    }
  };

  return (
    <div className="container mt-5">
      <h2>Add New Item</h2>
      {error && <p className="text-danger">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <input
            type="text"
            name="name"
            className="form-control"
            placeholder="Item Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <input
            type="number"
            name="price"
            className="form-control"
            placeholder="Price"
            value={formData.price}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            required
          />
        </div>
        <div className="mb-3">
          <input
            type="text"
            name="category"
            className="form-control"
            placeholder="Category"
            value={formData.category}
            onChange={handleChange}
            required
          />
        </div>
        <div className="mb-3">
          <input
            type="text"
            name="imageUrl"
            className="form-control"
            placeholder="Image Path (e.g., /images/item1.jpg)"
            value={formData.imageUrl}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary">Add Item</button>
        <button type="button" className="btn btn-secondary ms-2" onClick={() => navigate('/items')}>
          Back to Items
        </button>
      </form>
    </div>
  );
};

export default AddItem;