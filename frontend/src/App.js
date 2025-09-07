import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Signup from './components/Signup';
import Login from './components/Login';
import ItemList from './components/ItemList';
import Cart from './components/Cart';
import AddItem from './components/AddItem';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/items" element={<ItemList />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/add-item" element={<AddItem />} />
          <Route path="/" element={<Login />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;