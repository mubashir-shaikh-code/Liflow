import React, { useState, useEffect } from 'react';
import { FiClock, FiCheckCircle, FiTruck, FiLogOut } from 'react-icons/fi';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { logout as logoutAction } from '../Redux/Slices/AuthSlice';
import { clearCart } from '../Redux/Slices/CartSlice';
import { Sidebar, Table, Td, Thumb, StatusPill, SmallBtn, PageHead } from './PanelUI';
import { API_ROOT } from '../config';

// Fetch APIs
const fetchApprovedProducts = async () => {
  const res = await axios.get(`${API_ROOT}/api/products?limit=500`);
  return Array.isArray(res.data) ? res.data : res.data.products || [];
};

const fetchPendingProducts = async () => {
  const token = localStorage.getItem('token');
  const res = await axios.get(`${API_ROOT}/api/products/pending`, { headers: { Authorization: `Bearer ${token}` } });
  return Array.isArray(res.data) ? res.data : res.data.products || [];
};

const fetchOrders = async () => {
  const token = localStorage.getItem('token');
  const res = await axios.get(`${API_ROOT}/api/orders/admin`, { headers: { Authorization: `Bearer ${token}` } });
  return Array.isArray(res.data) ? res.data : [];
};

// Mutations
const approveProductAPI = async (id) => {
  const token = localStorage.getItem('token');
  const res = await axios.patch(`${API_ROOT}/api/products/approve/${id}`, null, { headers: { Authorization: `Bearer ${token}` } });
  return res.data;
};

const rejectProductAPI = async (id) => {
  const token = localStorage.getItem('token');
  const res = await axios.patch(`${API_ROOT}/api/products/reject/${id}`, null, { headers: { Authorization: `Bearer ${token}` } });
  return res.data;
};

const updateOrderStatusAPI = async ({ orderId, status }) => {
  const token = localStorage.getItem('token');
  await axios.put(`${API_ROOT}/api/orders/admin/${orderId}`, { status }, { headers: { Authorization: `Bearer ${token}` } });
};

const rejectCancellationAPI = async (orderId) => {
  const token = localStorage.getItem('token');
  await axios.patch(`${API_ROOT}/api/orders/cancel/reject/${orderId}`, null, { headers: { Authorization: `Bearer ${token}` } });
};

// Must match the `status` values allowed in the orders table
const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const AdminPanel = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState('pending');
  const [statusMap, setStatusMap] = useState({});

  const { data: approvedProducts = [] } = useQuery({ queryKey: ['approvedProducts'], queryFn: fetchApprovedProducts });
  const { data: pendingProducts = [] } = useQuery({ queryKey: ['pendingProducts'], queryFn: fetchPendingProducts });
  const { data: orders = [] } = useQuery({ queryKey: ['adminOrders'], queryFn: fetchOrders });

  const approveProduct = useMutation({
    mutationFn: approveProductAPI,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingProducts'] });
      queryClient.invalidateQueries({ queryKey: ['approvedProducts'] });
    },
  });

  const rejectProduct = useMutation({
    mutationFn: rejectProductAPI,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pendingProducts'] }),
  });

  const updateOrderStatus = useMutation({
    mutationFn: updateOrderStatusAPI,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['adminOrders'] }),
  });

  const rejectCancellation = useMutation({
    mutationFn: rejectCancellationAPI,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['adminOrders'] }),
    onError: () => alert('Failed to reject cancellation.'),
  });

  useEffect(() => {
    if (localStorage.getItem('isAdmin') !== 'true') navigate('/login');
  }, [navigate]);

  const handleStatusChange = (orderId, status) => {
    setStatusMap((prev) => ({ ...prev, [orderId]: status }));
  };

  const handleUpdateStatus = (orderId) => {
    const status = statusMap[orderId];
    if (status) updateOrderStatus.mutate({ orderId, status });
  };

  const handleApproveCancellation = (orderId) => {
    updateOrderStatus.mutate({ orderId, status: 'Cancelled' });
  };

  const handleRejectCancellation = (orderId) => {
    rejectCancellation.mutate(orderId);
  };

  const logout = () => {
    dispatch(logoutAction());
    dispatch(clearCart());
    localStorage.clear();
    navigate('/');
  };

  const visibleOrders = orders;

  const productCell = (p) => (
    <div className="flex items-center gap-4">
      <Thumb src={p.image} />
      <div className="min-w-0">
        <p className="max-w-[260px] truncate">{p.description || 'N/A'}</p>
        {p.userEmail && <p className="mt-0.5 text-xs text-neutral-400">{p.userEmail}</p>}
      </div>
    </div>
  );

  const renderPendingTable = () => (
    <Table head={['Product', 'Price', 'Category', 'Actions']} empty="No pending products">
      {pendingProducts.map((product) => (
        <tr key={product.id} className="hover:bg-neutral-50">
          <Td>{productCell(product)}</Td>
          <Td className="font-semibold">${product.price || '0.00'}</Td>
          <Td className="text-neutral-500">{product.category || 'N/A'}</Td>
          <Td>
            <div className="flex gap-2">
              <SmallBtn variant="success" onClick={() => approveProduct.mutate(product.id)}>Approve</SmallBtn>
              <SmallBtn variant="danger" onClick={() => rejectProduct.mutate(product.id)}>Reject</SmallBtn>
            </div>
          </Td>
        </tr>
      ))}
    </Table>
  );

  const renderApprovedTable = () => (
    <Table head={['Product', 'Price', 'Category', 'Status']} empty="No approved products">
      {approvedProducts.map((product) => (
        <tr key={product.id} className="hover:bg-neutral-50">
          <Td>{productCell(product)}</Td>
          <Td className="font-semibold">${product.price || '0.00'}</Td>
          <Td className="text-neutral-500">{product.category || 'N/A'}</Td>
          <Td><StatusPill status="approved" /></Td>
        </tr>
      ))}
    </Table>
  );

  const renderOrdersTable = () => (
    <Table head={['Product', 'Price', 'User', 'Status', 'Update', 'Cancel request']} empty="No orders found">
      {visibleOrders.map((order) => (
        <tr key={order.id} className="hover:bg-neutral-50">
          <Td>
            <div className="flex items-center gap-4">
              <Thumb src={order.image} />
              <span className="max-w-[200px] min-w-[70px] truncate">{order.description || order.product?.description || 'N/A'}</span>
            </div>
          </Td>
          <Td className="font-semibold">${order.orderPrice}</Td>
          <Td>
            <p>{order.username || order.user?.username || 'N/A'}</p>
            {order.email && <p className="text-xs text-neutral-400">{order.email}</p>}
          </Td>
          <Td>
            <select
              value={statusMap[order.id] || order.status || 'Pending'}
              onChange={(e) => handleStatusChange(order.id, e.target.value)}
              className="border border-neutral-300 bg-white px-3 py-2 text-sm outline-none focus:border-ink"
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Td>
          <Td>
            <SmallBtn variant="dark" onClick={() => handleUpdateStatus(order.id)}>Update</SmallBtn>
          </Td>
          <Td>
            {order.cancelRequest && !order.cancelApproved ? (
              <div className="flex gap-2">
                <SmallBtn variant="success" onClick={() => handleApproveCancellation(order.id)}>Approve</SmallBtn>
                <SmallBtn variant="danger" onClick={() => handleRejectCancellation(order.id)}>Reject</SmallBtn>
              </div>
            ) : (
              <span className="text-xs text-neutral-400">No request</span>
            )}
          </Td>
        </tr>
      ))}
    </Table>
  );

  const titles = {
    pending: ['Pending products', 'Review products posted by users.'],
    approved: ['Approved products', 'Products that are live in the store.'],
    orders: ['Delivery orders', 'Update order status and handle cancellations.'],
  };

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 md:flex-row">
      <Sidebar
        title="Admin Panel"
        selected={selectedTab}
        onSelect={setSelectedTab}
        onLogout={logout}
        logoutIcon={<FiLogOut />}
        className="md:sticky md:top-0 md:h-screen"
        items={[
          { key: 'pending', label: 'Pending products', icon: <FiClock />, count: pendingProducts.length },
          { key: 'approved', label: 'Approved products', icon: <FiCheckCircle />, count: approvedProducts.length },
          { key: 'orders', label: 'Delivery orders', icon: <FiTruck />, count: visibleOrders.length },
        ]}
      />
      <main className="min-w-0 flex-1 p-6 md:p-10">
        <PageHead title={titles[selectedTab][0]} sub={titles[selectedTab][1]} />
        {selectedTab === 'pending' ? renderPendingTable() : selectedTab === 'approved' ? renderApprovedTable() : renderOrdersTable()}
      </main>
    </div>
  );
};

export default AdminPanel;
