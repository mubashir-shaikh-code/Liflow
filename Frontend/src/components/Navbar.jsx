import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiShoppingBag, FiMenu, FiX, FiUser, FiGrid, FiLogOut, FiChevronDown } from 'react-icons/fi';
import { useSelector, useDispatch } from 'react-redux';
import { logout as logoutAction } from '../Redux/Slices/AuthSlice';
import { clearCart } from '../Redux/Slices/CartSlice';

const links = [
  { to: '/home', label: 'Home' },
  { to: '/products', label: 'Shop' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

const Navbar = ({ sup }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    const onClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const go = (path) => {
    navigate(path);
    setDropdownOpen(false);
    setIsOpen(false);
  };

  const logout = () => {
    dispatch(logoutAction());
    dispatch(clearCart());
    setDropdownOpen(false);
    setIsOpen(false);
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `text-[13px] uppercase tracking-[0.15em] transition hover:text-ink ${
      isActive ? 'text-ink' : 'text-neutral-500'
    }`;

  const initials = user?.username ? user.username.charAt(0).toUpperCase() : '?';

  const Avatar = ({ size = 'h-8 w-8' }) =>
    user?.profilePic ? (
      <img src={user.profilePic} alt="Profile" className={`${size} rounded-full object-cover`} />
    ) : (
      <span className={`${size} grid place-items-center rounded-full bg-ink text-xs font-semibold text-white`}>
        {initials}
      </span>
    );

  return (
    <header className="sticky top-0 z-40 bg-white">
      <div className="bg-ink py-2 text-center text-[11px] tracking-[0.2em] text-white uppercase">
        Free shipping on orders over $50 · New arrivals every week
      </div>

      <nav className="relative flex h-[72px] items-center justify-between border-b border-neutral-200 px-5 md:px-14">
        {/* Left: links */}
        <ul className="hidden flex-1 items-center gap-8 md:flex">
          {links.map((l) => (
            <li key={l.to}>
              <NavLink to={l.to} className={linkClass}>
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <button className="text-2xl md:hidden" onClick={() => setIsOpen(!isOpen)} aria-label="Menu">
          {isOpen ? <FiX /> : <FiMenu />}
        </button>

        {/* Center: logo */}
        <Link to="/home" className="absolute left-1/2 -translate-x-1/2 font-serif text-2xl font-bold tracking-[0.15em] md:text-[28px]">
          LIFLOW
        </Link>

        {/* Right: account + cart */}
        <div className="flex flex-1 items-center justify-end gap-6">
          <Link to="/products" className="hidden text-[13px] hover:opacity-70 md:block">Search</Link>
          <div className="hidden md:block" ref={dropdownRef}>
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 text-[13px]"
                >
                  <Avatar />
                  <span className="max-w-[120px] truncate">{user.username}</span>
                  <FiChevronDown className={`transition ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-3 w-52 border border-neutral-200 bg-white py-2 shadow-xl">
                    <button onClick={() => go('/Profile')} className="flex w-full items-center gap-3 px-5 py-2.5 text-sm hover:bg-neutral-50">
                      <FiUser /> Profile
                    </button>
                    <button onClick={() => go('/user-panel')} className="flex w-full items-center gap-3 px-5 py-2.5 text-sm hover:bg-neutral-50">
                      <FiGrid /> User Panel
                    </button>
                    <div className="my-1 border-t border-neutral-100" />
                    <button onClick={logout} className="flex w-full items-center gap-3 px-5 py-2.5 text-sm text-red-600 hover:bg-neutral-50">
                      <FiLogOut /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => navigate('/login')} className="text-[13px] hover:opacity-70">
                Account
              </button>
            )}
          </div>

          <Link to="/cart" className="relative text-xl" aria-label="Cart">
            <FiShoppingBag />
            {sup > 0 && (
              <span className="absolute -top-2 -right-2.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">
                {sup}
              </span>
            )}
          </Link>
        </div>
      </nav>

      {/* Mobile menu */}
      {isOpen && (
        <div className="absolute inset-x-0 top-full border-b border-neutral-200 bg-white px-5 py-6 shadow-lg md:hidden">
          <ul className="space-y-5">
            {links.map((l) => (
              <li key={l.to}>
                <NavLink to={l.to} onClick={() => setIsOpen(false)} className={linkClass}>
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t border-neutral-100 pt-6">
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar size="h-10 w-10" />
                  <span className="text-sm font-medium">{user.username}</span>
                </div>
                <button onClick={() => go('/Profile')} className="flex items-center gap-3 text-sm"><FiUser /> Profile</button>
                <button onClick={() => go('/user-panel')} className="flex items-center gap-3 text-sm"><FiGrid /> User Panel</button>
                <button onClick={logout} className="flex items-center gap-3 text-sm text-red-600"><FiLogOut /> Logout</button>
              </div>
            ) : (
              <button onClick={() => go('/login')} className="btn-dark w-full">Login / Register</button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
