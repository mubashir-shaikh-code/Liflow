import React, { useState, useEffect } from "react";
import axios from "axios";
import { FiX } from "react-icons/fi";
import { API_ROOT } from '../config';

const API_BASE_URL = `${API_ROOT}/api`;

const ProductModal = ({ product, onClose }) => {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    if (!product) return;

    const fetchReviews = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_BASE_URL}/products/${product.id}/reviews`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setReviews(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error("Error fetching reviews:", err);
        setReviews([]);
      }
    };

    fetchReviews();
  }, [product]);

  const handleSubmit = async () => {
    if (rating === 0) return alert("Please select a rating!");
    if (!review.trim()) return alert("Please write a review!");

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${API_BASE_URL}/products/${product.id}/reviews`,
        { rating, review },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const res = await axios.get(`${API_BASE_URL}/products/${product.id}/reviews`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReviews(Array.isArray(res.data) ? res.data : []);
      setRating(0);
      setReview("");
    } catch (err) {
      console.error("Error submitting review:", err);
    }
  };

  if (!product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto bg-white" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 grid h-10 w-10 place-items-center bg-white text-xl hover:bg-neutral-100"
          aria-label="Close"
        >
          <FiX />
        </button>

        <div className="grid md:grid-cols-2">
          <div className="h-[360px] bg-cream md:h-auto md:min-h-[580px]">
            <img src={product.image} alt={product.description} className="h-full w-full object-cover" />
          </div>

          <div className="p-7 md:p-10">
            <p className="text-[11px] tracking-[0.15em] text-neutral-400 uppercase">{product.category}</p>
            <h2 className="mt-3 font-serif text-4xl font-semibold">{product.description}</h2>
            <p className="mt-4 text-2xl font-semibold">${product.price}</p>

            <div className="mt-6 border-y border-neutral-200 py-4 text-sm">
              <span className="text-neutral-500">Seller email: </span>
              {product.userId?.email || product.userEmail || "Not available"}
            </div>

            <div className="mt-8">
              <h3 className="text-xs font-medium tracking-[0.15em] uppercase">Rate this product</h3>
              <div className="mt-3 mb-4 flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`text-2xl ${star <= rating ? "text-ink" : "text-neutral-300 hover:text-neutral-500"}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Write your review..."
                rows={3}
                className="field resize-none"
              />
              <button onClick={handleSubmit} className="btn-dark mt-3">Submit review</button>
            </div>

            <div className="mt-10">
              <h3 className="text-xs font-medium tracking-[0.15em] uppercase">Reviews</h3>
              {reviews.length === 0 ? (
                <p className="mt-3 text-sm text-neutral-500">No reviews yet.</p>
              ) : (
                <div className="mt-2 divide-y divide-neutral-100">
                  {reviews.map((r, i) => (
                    <div key={i} className="py-4">
                      <p className="text-sm tracking-widest">
                        {"★".repeat(r.rating)}
                        <span className="text-neutral-300">{"★".repeat(5 - r.rating)}</span>
                      </p>
                      <p className="mt-1.5 text-sm text-neutral-700">{r.review}</p>
                      <small className="mt-1 block text-xs text-neutral-400">— {r.username || r.userEmail}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
