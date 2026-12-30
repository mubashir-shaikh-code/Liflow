import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FiClock, FiCheckCircle, FiTruck, FiLogOut } from 'react-icons/fi';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { logout as logoutAction } from '../Redux/Slices/AuthSlice';
import { clearCart } from '../Redux/Slices/CartSlice';
import PostProduct from './PostProduct';
import { Sidebar, Table, Td, Thumb, StatusPill, SmallBtn, PageHead } from './PanelUI';
import { API_ROOT } from '../config';

// API calls
const fetchUserProducts = async () => {
  const token = localStorage.getItem('token');
  const res = await axios.get(`${API_ROOT}/api/products/user`, { headers: { Authorization: `Bearer ${token}` } });
  return res.data;
};

const fetchUserOrders = async () => {
  const token = localStorage.getItem('token');
  const res = await axios.get(`${API_ROOT}/api/orders/user`, { headers: { Authorization: `Bearer ${token}` } });
  return res.data;
};

const requestOrderCancellationAPI = async (orderId) => {
  const token = localStorage.getItem('token');
  await axios.patch(`${API_ROOT}/api/orders/cancel/${orderId}`, {}, { headers: { Authorization: `Bearer ${token}` } });
};

const deleteProductAPI = async (productId) => {
  const token = localStorage.getItem('token');
  await axios.delete(`${API_ROOT}/api/products/${productId}`, { headers: { Authorization: `Bearer ${token}` } });
};

const UserPanel = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const user = useSelector((state) => state.auth.user);
  const [selectedTab, setSelectedTab] = useState('pending');
  const [editingProduct, setEditingProduct] = useState(null);

  const { data: products = [], isError: productError } = useQuery({
    queryKey: ['userProducts'],
    queryFn: fetchUserProducts,
    enabled: !!user,
  });

  const { data: orders = [], isError: orderError } = useQuery({
    queryKey: ['userOrders'],
    queryFn: fetchUserOrders,
    enabled: !!user,
  });

  const cancelOrderMutation = useMutation({
    mutationFn: requestOrderCancellationAPI,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['userOrders'] }),
  });

  const deleteProductMutation = useMutation({
    mutationFn: deleteProductAPI,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['userProducts'] }),
  });

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  const logout = () => {
    dispatch(logoutAction());
    dispatch(clearCart());
    localStorage.clear();
    navigate('/');
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
  };

  const handleDelete = (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    deleteProductMutation.mutate(productId);
  };

  const handleCancelRequest = (orderId) => {
    cancelOrderMutation.mutate(orderId);
  };

  const pending = products.filter((p) => p.status === 'pending');
  const approved = products.filter((p) => p.status === 'approved');
  const visibleOrders = orders;

  const renderProductTable = (list, isPending) => (
    <Table
      head={['Product', 'Price', 'Category', 'Status', ...(isPending ? ['Actions'] : [])]}
      empty="No products found."
    >
      {list.map((product) => (
        <tr key={product.id} className="hover:bg-neutral-50">
          <Td>
            <div className="flex items-center gap-4">
              <Thumb src={product.image} />
              <span className="max-w-[260px] truncate">{product.description}</span>
            </div>
          </Td>
          <Td className="font-semibold">${product.price}</Td>
          <Td className="text-neutral-500">{product.category}</Td>
          <Td><StatusPill status={product.status || 'pending'} /></Td>
          {isPending && (
            <Td>
              <div className="flex gap-2">
                <SmallBtn onClick={() => handleEdit(product)}>Edit</SmallBtn>
                <SmallBtn variant="danger" onClick={() => handleDelete(product.id)}>Delete</SmallBtn>
              </div>
            </Td>
          )}
        </tr>
      ))}
    </Table>
  );

  const renderOrdersTable = () => (
    <Table head={['Product', 'Paid price', 'Status', 'Cancel']} empty="No orders found.">
      {visibleOrders.map((order) => (
        <tr key={order.id} className="hover:bg-neutral-50">
          <Td>
            <div className="flex items-center gap-4">
              <Thumb src={order.image} />
              <span className="max-w-[260px] truncate">{order.description}</span>
            </div>
          </Td>
          <Td className="font-semibold">${order.orderPrice}</Td>
          <Td><StatusPill status={order.status || 'pending'} /></Td>
          <Td>
            {order.cancelApproved ? (
              <span className="text-xs text-neutral-400">—</span>
            ) : order.cancelRequest ? (
              <span className="text-xs tracking-wider text-amber-700 uppercase">Requested</span>
            ) : (
              <SmallBtn variant="danger" onClick={() => handleCancelRequest(order.id)}>Request cancel</SmallBtn>
            )}
          </Td>
        </tr>
      ))}
    </Table>
  );

  const titles = {
    pending: ['My pending products', 'Products waiting for admin approval.'],
    approved: ['My approved products', 'Products that are live in the store.'],
    orders: ['My orders', 'Track your orders and request cancellations.'],
  };

  const renderContent = () => {
    if (productError || orderError) return <p className="text-red-600">Failed to load data.</p>;
    if (selectedTab === 'pending') return renderProductTable(pending, true);
    if (selectedTab === 'approved') return renderProductTable(approved, false);
    return renderOrdersTable();
  };

  return (
    <div className="flex min-h-[calc(100vh-106px)] flex-col bg-neutral-50 md:flex-row">
      <Sidebar
        title="My Product Panel"
        selected={selectedTab}
        onSelect={setSelectedTab}
        onLogout={logout}
        logoutIcon={<FiLogOut />}
        items={[
          { key: 'pending', label: 'Pending products', icon: <FiClock />, count: pending.length },
          { key: 'approved', label: 'Approved products', icon: <FiCheckCircle />, count: approved.length },
          { key: 'orders', label: 'My orders', icon: <FiTruck />, count: visibleOrders.length },
        ]}
      />
      <main className="min-w-0 flex-1 p-6 md:p-10">
        <PageHead title={titles[selectedTab][0]} sub={titles[selectedTab][1]} />
        {renderContent()}
      </main>

      {editingProduct && (
        <PostProduct
          key={editingProduct.id}
          show
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSaved={() => queryClient.invalidateQueries({ queryKey: ['userProducts'] })}
        />
      )}
    </div>
  );
};

export default UserPanel;
