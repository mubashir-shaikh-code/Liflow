import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="mt-20 border-t border-neutral-200">
      <div className="grid gap-10 px-5 py-16 text-sm text-neutral-500 md:grid-cols-[2fr_1fr_1fr_1fr] md:px-14">
        <div>
          <div className="mb-4 font-serif text-[28px] font-bold tracking-[0.15em] text-ink">LIFLOW</div>
          <p className="max-w-xs leading-relaxed">
            Affordable prices and quality products from trusted sellers.
          </p>
        </div>
        <div>
          <h4 className="mb-4 text-xs font-medium tracking-[0.15em] text-ink uppercase">Shop</h4>
          <ul className="space-y-2.5">
            <li><Link to="/products" state={{ category: 'Womens Clothing' }} className="hover:text-ink">Women</Link></li>
            <li><Link to="/products" state={{ category: 'Mens Clothing' }} className="hover:text-ink">Men</Link></li>
            <li><Link to="/products" state={{ category: 'Electronics' }} className="hover:text-ink">Electronics</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-xs font-medium tracking-[0.15em] text-ink uppercase">Help</h4>
          <ul className="space-y-2.5">
            <li><Link to="/contact" className="hover:text-ink">Contact</Link></li>
            <li><Link to="/about" className="hover:text-ink">About</Link></li>
            <li><Link to="/user-panel" className="hover:text-ink">My orders</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-xs font-medium tracking-[0.15em] text-ink uppercase">Follow</h4>
          <ul className="space-y-2.5">
            <li><a href="https://www.facebook.com/Daraz.pk" target="_blank" rel="noopener noreferrer" className="hover:text-ink">Facebook</a></li>
            <li><a href="https://www.instagram.com/daraz.pk/" target="_blank" rel="noopener noreferrer" className="hover:text-ink">Instagram</a></li>
            <li><a href="https://wa.me/+923158915792" target="_blank" rel="noopener noreferrer" className="hover:text-ink">WhatsApp</a></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-neutral-200 py-5 text-center text-xs text-neutral-400">
        &copy; 2025 LiFlow. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
