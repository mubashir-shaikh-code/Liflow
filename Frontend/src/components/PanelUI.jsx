// Shared building blocks for the User and Admin panels (styling only)
import React from 'react';

export const Sidebar = ({ title, items, selected, onSelect, onLogout, logoutIcon, className = '' }) => (
  <aside className={`flex w-full shrink-0 flex-col border-neutral-200 bg-white md:w-64 md:border-r ${className}`}>
    <div className="px-7 pt-8 pb-2">
      <div className="font-serif text-2xl font-bold tracking-[0.15em]">LIFLOW</div>
      <p className="eyebrow mt-1 text-neutral-400">{title}</p>
    </div>
    <nav className="flex gap-1 overflow-x-auto px-4 py-6 md:flex-col">
      {items.map((it) => (
        <button
          key={it.key}
          onClick={() => onSelect(it.key)}
          className={`flex shrink-0 items-center gap-3 px-4 py-3 text-left text-sm transition ${
            selected === it.key ? 'bg-ink text-white' : 'text-neutral-600 hover:bg-neutral-100 hover:text-ink'
          }`}
        >
          <span className="text-base">{it.icon}</span>
          <span className="flex-1">{it.label}</span>
          {it.count !== undefined && (
            <span className={`text-xs ${selected === it.key ? 'text-white/70' : 'text-neutral-400'}`}>{it.count}</span>
          )}
        </button>
      ))}
      <button
        onClick={onLogout}
        className="flex shrink-0 items-center gap-3 px-4 py-3 text-left text-sm text-red-600 transition hover:bg-red-50 md:mt-6"
      >
        <span className="text-base">{logoutIcon}</span>
        Logout
      </button>
    </nav>
  </aside>
);

export const Table = ({ head, children, empty, colSpan }) => (
  <div className="overflow-x-auto border border-neutral-200 bg-white">
    <table className="w-full min-w-[640px] text-left text-sm">
      <thead>
        <tr className="border-b border-neutral-200 bg-neutral-50">
          {head.map((h) => (
            <th key={h} className="px-5 py-3.5 text-[11px] font-medium tracking-[0.15em] text-neutral-500 uppercase">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-neutral-100">
        {React.Children.count(children) > 0 ? (
          children
        ) : (
          <tr>
            <td colSpan={colSpan || head.length} className="px-5 py-14 text-center text-neutral-400">
              {empty}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

export const Td = ({ children, className = '' }) => <td className={`px-5 py-4 align-middle ${className}`}>{children}</td>;

export const Thumb = ({ src }) =>
  src ? (
    <img src={src} alt="" className="h-14 w-12 bg-cream object-cover" />
  ) : (
    <span className="grid h-14 w-12 place-items-center bg-cream text-[10px] text-neutral-400">N/A</span>
  );

const statusStyles = {
  pending: 'bg-amber-50 text-amber-700',
  approved: 'bg-emerald-50 text-emerald-700',
  processing: 'bg-blue-50 text-blue-700',
  shipped: 'bg-indigo-50 text-indigo-700',
  delivered: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-red-50 text-red-700',
};

export const StatusPill = ({ status }) => {
  const s = (status || 'pending').toString();
  return (
    <span className={`inline-block px-2.5 py-1 text-[11px] font-medium tracking-wider uppercase ${statusStyles[s.toLowerCase()] || 'bg-neutral-100 text-neutral-600'}`}>
      {s}
    </span>
  );
};

export const SmallBtn = ({ variant = 'outline', className = '', ...props }) => {
  const styles = {
    dark: 'bg-ink text-white hover:bg-neutral-800',
    outline: 'border border-neutral-300 hover:border-ink',
    danger: 'border border-red-200 text-red-600 hover:bg-red-50',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700',
  };
  return (
    <button
      {...props}
      className={`px-3.5 py-2 text-[11px] font-semibold tracking-[0.1em] uppercase transition disabled:opacity-50 ${styles[variant]} ${className}`}
    />
  );
};

export const PageHead = ({ title, sub }) => (
  <div className="mb-8">
    <h1 className="font-serif text-3xl font-semibold md:text-4xl">{title}</h1>
    {sub && <p className="mt-2 text-sm text-neutral-500">{sub}</p>}
  </div>
);
