// src/Redux/store.js
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './Slices/CartSlice';
import authReducer from './Slices/AuthSlice';

const Store = configureStore({
  reducer: {
    cart: cartReducer,
    auth: authReducer,
  },
});

// Keep the cart in localStorage so a page refresh doesn't empty it
let lastCart = Store.getState().cart.cartItems;
Store.subscribe(() => {
  const { cartItems } = Store.getState().cart;
  if (cartItems !== lastCart) {
    lastCart = cartItems;
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }
});

export default Store;
