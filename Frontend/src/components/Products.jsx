import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../Redux/Slices/CartSlice';
import { useNavigate, useLocation } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import { useAllProducts } from '../Redux/Slices/ProductSlice';
import ProductModal from './ProductModal';

const categories = ['All', 'Electronics', 'Mens Clothing', 'Womens Clothing'];

const Products = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);

  const [selectedCategory, setSelectedCategory] = useState(
    categories.includes(location.state?.category) ? location.state.category : 'All'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [search, setSearch] = useState(''); // sent to the server shortly after typing stops
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    if (categories.includes(location.state?.category)) {
      setSelectedCategory(location.state.category);
      setCurrentPage(1);
    }
  }, [location.state]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const {
    data: productsData = { products: [], totalPages: 1 },
    isLoading,
    isError,
    error,
  } = useAllProducts(currentPage, selectedCategory === 'All' ? '' : selectedCategory, search);

  const handleAddToCart = (item) => {
    if (!user) {
      alert('Please login first to add items to cart');
      navigate('/login');
      return;
    }
    dispatch(addToCart(item));
  };

  const products = Array.isArray(productsData.products) ? productsData.products : [];

  const goToPage = (page) => {
    if (page >= 1 && page <= productsData.totalPages) setCurrentPage(page);
  };

  return (
    <div className="min-h-screen px-5 pt-16 md:px-14">
      <h1 className="mb-10 text-center font-serif text-4xl font-semibold md:text-5xl">Products</h1>

      {/* Search */}
      <div className="mx-auto mb-8 flex max-w-md items-center border-b border-ink">
        <FiSearch className="text-neutral-400" />
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-transparent px-3 py-3 text-sm outline-none placeholder:text-neutral-400"
        />
      </div>

      {/* Categories */}
      <div className="mb-12 flex flex-wrap justify-center gap-x-7 gap-y-3 text-[13px] tracking-[0.15em] uppercase">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setSelectedCategory(cat);
              setCurrentPage(1);
            }}
            className={`pb-1.5 transition ${
              selectedCategory === cat ? 'border-b-2 border-ink text-ink' : 'border-b-2 border-transparent text-neutral-400 hover:text-ink'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="py-20 text-center text-neutral-500">Loading...</p>
      ) : isError ? (
        <p className="py-20 text-center text-red-600">{error?.message || 'Error fetching products'}</p>
      ) : products.length === 0 ? (
        <p className="py-20 text-center text-neutral-500">No products found.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:gap-x-7 lg:grid-cols-4">
            {products.map((item, i) => (
              <div key={item._id || i} className="group">
                <div className="relative h-[280px] overflow-hidden bg-cream md:h-[380px]">
                  <img
                    src={item.image}
                    alt={item.description || 'Product Image'}
                    onClick={() => setSelectedProduct(item)}
                    className="h-full w-full cursor-pointer object-cover"
                  />
                  <button
                    onClick={() => handleAddToCart(item)}
                    className="absolute inset-x-3 bottom-3 bg-white py-3 text-xs font-semibold tracking-[0.15em] uppercase transition duration-300 hover:bg-ink hover:text-white md:translate-y-2.5 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100"
                  >
                    Add to cart
                  </button>
                </div>
                <p className="mt-4 text-[11px] tracking-[0.15em] text-neutral-400 uppercase">{item.category || 'N/A'}</p>
                <p className="mt-1.5 truncate">{item.description || 'No description'}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-semibold">${item.price ?? 'N/A'}</span>
                  <button
                    onClick={() => setSelectedProduct(item)}
                    className="border-b border-ink pb-0.5 text-[11px] tracking-[0.15em] uppercase hover:opacity-60"
                  >
                    View details
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="mt-16 flex items-center justify-center gap-2 text-sm">
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="h-10 px-4 text-xs tracking-[0.15em] uppercase disabled:opacity-30"
            >
              Prev
            </button>
            {Array.from({ length: productsData.totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => goToPage(i + 1)}
                className={`h-10 w-10 ${currentPage === i + 1 ? 'bg-ink text-white' : 'border border-neutral-200 hover:border-ink'}`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === productsData.totalPages}
              className="h-10 px-4 text-xs tracking-[0.15em] uppercase disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </>
      )}

      {selectedProduct && <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />}
    </div>
  );
};

export default Products;
