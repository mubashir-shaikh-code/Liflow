// src/components/Home.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PostProduct from './PostProduct';
import { useAllProducts } from '../Redux/Slices/ProductSlice';

// Design photos are stored locally in public/images

const categoryTiles = [
  { name: 'Womens Clothing', title: 'Women', sub: 'Clothing', img: '/images/women.jpg' },
  { name: 'Mens Clothing', title: 'Men', sub: 'Clothing', img: '/images/men.jpg' },
  { name: 'Electronics', title: 'Electronics', sub: 'Gadgets', img: '/images/electronics.jpg' },
];

const perks = [
  { title: 'Free shipping', text: 'On orders over $50' },
  { title: 'Easy returns', text: 'Cancel anytime before dispatch' },
  { title: 'Verified sellers', text: 'Every product is reviewed' },
  { title: 'Secure checkout', text: 'Your data stays safe' },
];

const Home = () => {
  const [showModal, setShowModal] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const { data: productsData = {}, isLoading, isError, error } = useAllProducts(1);
  const allProducts = Array.isArray(productsData.products) ? productsData.products : [];

  const handlePostClick = () => {
    if (!user) {
      alert('Please login first to post a product.');
      navigate('/login');
      return;
    }
    setShowModal(true);
  };

  return (
    <div className="w-full">
      {/* Hero */}
      <section className="relative h-[640px] w-full overflow-hidden">
        <img src="/images/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.6),rgba(0,0,0,0)_70%)]" />
        <div className="absolute top-1/2 left-[8%] z-10 max-w-[540px] -translate-y-1/2 pr-6 text-white">
          <p className="eyebrow mb-[18px] tracking-[0.25em]">New season collection</p>
          <h1 className="font-serif text-5xl leading-[1.02] font-semibold md:text-[68px]">
            Find your style. Shop with ease.
          </h1>
          <p className="mt-5 mb-8 text-[17px] text-white/90">
            Fashion and electronics from trusted sellers, all in one place.
          </p>
          <Link to="/products" className="btn-light">Shop now</Link>
        </div>
      </section>

      {/* Categories */}
      <section className="px-5 py-20 md:px-14">
        <div className="mb-9 flex items-end justify-between">
          <h2 className="font-serif text-4xl font-semibold">Shop by category</h2>
          <Link to="/products" className="border-b border-ink pb-1 text-[13px] tracking-[0.15em] uppercase">
            View all
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {categoryTiles.map((c) => (
            <Link
              key={c.name}
              to="/products"
              state={{ category: c.name }}
              className="group relative block h-[420px] overflow-hidden md:h-[520px]"
            >
              <img src={c.img} alt={c.title} className="h-full w-full object-cover transition duration-[600ms] group-hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-[30px] text-white">
                <span className="block font-serif text-[30px] font-semibold">{c.title}</span>
                <span className="eyebrow">{c.sub}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New arrivals */}
      <section className="px-5 pb-20 md:px-14">
        <h2 className="mb-10 text-center font-serif text-4xl font-semibold">New arrivals</h2>

        {isLoading && <p className="text-center text-neutral-500">Loading products...</p>}
        {isError && <p className="text-center text-red-600">{error?.message || 'Failed to load products.'}</p>}
        {!isLoading && !isError && allProducts.length === 0 && (
          <p className="text-center text-neutral-500">No products found.</p>
        )}

        {!isLoading && !isError && allProducts.length > 0 && (
          <div className="grid grid-cols-2 gap-5 md:gap-7 lg:grid-cols-4">
            {allProducts.slice(0, 4).map((product, i) => (
              <Link to="/products" key={product._id} className="group block">
                <div className="relative h-[280px] overflow-hidden bg-cream md:h-[380px]">
                  {i === 0 && (
                    <span className="absolute top-3 left-3 z-10 bg-white px-2.5 py-1 text-[11px] tracking-wider uppercase">New</span>
                  )}
                  {product.image && (
                    <img src={product.image} alt={product.description} className="h-full w-full object-cover" />
                  )}
                  <div className="absolute inset-x-3 bottom-3 translate-y-2.5 bg-white py-3 text-center text-xs font-semibold tracking-[0.15em] uppercase opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    View product
                  </div>
                </div>
                <p className="mt-4 text-[11px] tracking-[0.15em] text-neutral-400 uppercase">{product.category}</p>
                <p className="mt-1.5 truncate">{product.description}</p>
                <p className="mt-1 font-semibold">${product.price}</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Sell on LiFlow */}
      <section className="grid min-h-[560px] md:grid-cols-2">
        <div className="flex flex-col justify-center bg-sand px-6 py-16 md:p-20">
          <p className="eyebrow mb-[18px] text-neutral-500">Sell on LiFlow</p>
          <h2 className="font-serif text-4xl font-semibold">Have something to sell?</h2>
          <p className="mt-[18px] mb-[30px] max-w-[420px] leading-[1.7] text-neutral-600">
            Post your product in a minute. Our team reviews it and puts it live for thousands of shoppers.
          </p>
          <button onClick={handlePostClick} className="btn-dark self-start">Post a product</button>
        </div>
        <div className="h-[360px] md:h-auto">
          <img src="/images/sell.jpg" alt="" className="h-full w-full object-cover" />
        </div>
      </section>

      {/* Perks */}
      <section className="grid grid-cols-2 gap-5 border-b border-neutral-200 px-5 py-10 text-center md:grid-cols-4 md:px-14">
        {perks.map((p) => (
          <div key={p.title}>
            <b className="mb-1 block text-sm font-semibold">{p.title}</b>
            <span className="text-[13px] text-neutral-500">{p.text}</span>
          </div>
        ))}
      </section>

      <PostProduct
        show={showModal}
        onClose={() => setShowModal(false)}
        onPosted={() => {
          setShowModal(false);
          window.location.href = '/products';
        }}
      />
    </div>
  );
};

export default Home;
