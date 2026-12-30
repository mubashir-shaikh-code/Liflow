import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiMinus, FiPlus } from 'react-icons/fi';
import { removeFromCart, addToCart } from '../Redux/Slices/CartSlice';
import { usePlaceOrder } from '../Redux/Slices/OrderSlice';

const Cart = ({ clear }) => {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.cartItems);
  const [orderPlaced, setOrderPlaced] = React.useState(false);

  const { mutate: placeOrder, isLoading, isError, error } = usePlaceOrder();

  const increment = (item) => {
    dispatch(addToCart(item));
  };

  const decrement = (item) => {
    if (item.quantity > 1) {
      const updatedItem = { ...item, quantity: item.quantity - 1 };
      dispatch(removeFromCart(item._id || item.id));
      if (updatedItem.quantity > 0) dispatch(addToCart(updatedItem));
    } else {
      dispatch(removeFromCart(item._id || item.id));
    }
  };

  const total = () =>
    cartItems.reduce((acc, item) => acc + Number(item.price || 0) * (item.quantity || 1), 0);

  const handlePlaceOrder = async () => {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    if (!token || !user) {
      alert('Please log in to place an order.');
      return;
    }

    try {
      const orderData = {
        items: cartItems.map((item) => ({
          productId: item.id || item._id,
          price: Number(item.price) || 0,
          quantity: item.quantity || 1,
        })),
        totalPrice: total(),
      };

      placeOrder(orderData, {
        onSuccess: () => {
          setOrderPlaced(true);
          clear();
        },
        onError: (err) => {
          console.error('Order placement failed:', err);
          alert(err.response?.data?.error || err.message || 'Something went wrong while placing your order.');
        },
      });
    } catch (err) {
      console.error('Order placement failed:', err);
      alert(err.message || 'Something went wrong while placing your order.');
    }
  };

  return (
    <div className="min-h-[70vh] px-5 pt-16 md:px-14">
      <h1 className="mb-12 text-center font-serif text-4xl font-semibold md:text-5xl">Cart</h1>

      {orderPlaced ? (
        <div className="mx-auto max-w-md py-10 text-center">
          <h2 className="font-serif text-3xl font-semibold">Order placed successfully!</h2>
          <p className="mt-3 text-neutral-500">Visit your Panel for updates.</p>
          <Link to="/user-panel" className="btn-dark mt-8">Go to panel</Link>
        </div>
      ) : cartItems.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-lg text-neutral-500">Your cart is empty</p>
          <Link to="/products" className="btn-dark mt-8">Shop now</Link>
        </div>
      ) : (
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_360px]">
          <div>
            <div className="hidden grid-cols-[1fr_140px_100px] border-b border-ink pb-3 text-[11px] tracking-[0.15em] text-neutral-500 uppercase md:grid">
              <span>Product</span>
              <span className="text-center">Quantity</span>
              <span className="text-right">Total</span>
            </div>
            {cartItems.map((item, index) => (
              <div
                key={item._id || item.id || index}
                className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-neutral-200 py-6 md:grid-cols-[1fr_140px_100px]"
              >
                <div className="flex items-center gap-5">
                  <img src={item.image} alt={item.title || item.description} className="h-28 w-24 shrink-0 bg-cream object-cover" />
                  <div className="min-w-0">
                    <p className="text-[11px] tracking-[0.15em] text-neutral-400 uppercase">{item.category}</p>
                    <p className="mt-1 truncate">{item.title || item.description}</p>
                    <p className="mt-1 text-sm text-neutral-500">${Number(item.price || 0).toFixed(2)}</p>
                  </div>
                </div>
                <div className="flex justify-center">
                  <div className="flex items-center border border-neutral-300">
                    <button onClick={() => decrement(item)} className="grid h-10 w-10 place-items-center hover:bg-neutral-100" aria-label="Decrease"><FiMinus /></button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button onClick={() => increment(item)} className="grid h-10 w-10 place-items-center hover:bg-neutral-100" aria-label="Increase"><FiPlus /></button>
                  </div>
                </div>
                <span className="col-span-2 text-right font-semibold md:col-span-1">
                  ${(Number(item.price || 0) * (item.quantity || 1)).toFixed(2)}
                </span>
              </div>
            ))}
            <button onClick={clear} className="mt-6 border-b border-ink pb-0.5 text-[11px] tracking-[0.15em] uppercase hover:opacity-60">
              Clear cart
            </button>
          </div>

          <aside className="h-fit bg-sand p-8">
            <h2 className="font-serif text-2xl font-semibold">Order summary</h2>
            <div className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600">Total products</span>
                <span>{cartItems.length}</span>
              </div>
              <div className="flex justify-between border-t border-neutral-300 pt-4 text-base font-semibold">
                <span>Total price</span>
                <span>${total().toFixed(2)}</span>
              </div>
            </div>
            <button onClick={handlePlaceOrder} disabled={isLoading} className="btn-dark mt-8 w-full">
              {isLoading ? 'Placing...' : 'Place order'}
            </button>
            {isError && (
              <p className="mt-4 text-sm text-red-600">
                {error?.response?.data?.error || error?.message || 'Order failed. Please try again.'}
              </p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};

export default Cart;
