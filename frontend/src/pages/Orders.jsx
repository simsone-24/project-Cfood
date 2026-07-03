import { useEffect, useState } from 'react';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import RouteOutlinedIcon from '@mui/icons-material/RouteOutlined';
import { cancelOrder, getOrders } from '../services/orderService';

const formatPrice = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(Number(value || 0));

const activeStatuses = ['pending', 'processing', 'packed', 'shipped', 'out_for_delivery'];
const steps = [
  { value: 'pending', label: 'Ordered' },
  { value: 'processing', label: 'Processing' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
];

const normalizeStatus = (status) => (status === 'pending' ? 'pending' : status || 'pending');

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    try {
      const response = await getOrders();
      setOrders(response.data.orders || []);
    } catch {
      setError('Unable to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleCancel = async (orderId) => {
    await cancelOrder(orderId);
    await loadOrders();
  };

  const activeOrders = orders.filter((order) => activeStatuses.includes(normalizeStatus(order.status)));

  return (
    <main className="page-content customer-shell">
      <section className="customer-hero compact modern-customer-hero">
        <div>
          <p>Active deliveries</p>
          <h1>My orders</h1>
          <span>Track orders from ordered to out for delivery. Completed activity moves to purchase history.</span>
        </div>
      </section>

      {loading ? (
        <div className="loading">Loading orders</div>
      ) : activeOrders.length === 0 ? (
        <div className="empty-state">
          <h2>No active orders</h2>
          <p>Ordered, processing, packed, shipped, and out-for-delivery orders will appear here.</p>
        </div>
      ) : (
        <section className="order-stack">
          {activeOrders.map((order) => {
            const status = normalizeStatus(order.status);
            const currentStep = steps.findIndex((step) => step.value === status);
            const canCancel = ['pending', 'processing'].includes(order.status);
            const firstItem = order.orderItems?.[0];
            const product = firstItem?.product;

            return (
              <article key={order.id} className="order-card active-order-card">
                <img src={product?.images?.[0]?.imageUrl || `https://placehold.co/180x160?text=${encodeURIComponent(product?.name || 'Order')}`} alt={product?.name || 'Order item'} />
                <div className="order-head">
                  <div>
                    <p>Order #{order.id}</p>
                    <h2>{product?.name || 'Seafood order'}</h2>
                    <span>{new Date(order.createdAt).toLocaleDateString()} - {order.paymentMethod || 'cod'}</span>
                  </div>
                  <strong className={`order-status ${status}`}>{steps.find((step) => step.value === status)?.label || status}</strong>
                </div>

                <div className="order-progress active-order-progress">
                  {steps.map((step, index) => <span key={step.value} className={index <= currentStep ? 'done' : ''}>{step.label}</span>)}
                </div>

                <div className="order-items">
                  {(order.orderItems || []).map((item) => (
                    <div key={item.id}>
                      <span>{item.product?.name || 'Product'}</span>
                      <span>{item.quantity} x {formatPrice(item.price)}</span>
                    </div>
                  ))}
                </div>

                {order.shippingAddress && <p className="muted">Delivery: {order.shippingAddress}</p>}

                <div className="order-actions">
                  <button type="button" className="btn btn-secondary">
                    <RouteOutlinedIcon fontSize="small" /> Track order
                  </button>
                  <span className="order-total-chip"><Inventory2OutlinedIcon fontSize="small" /> {formatPrice(order.totalAmount)}</span>
                  <span className="order-total-chip"><LocalShippingOutlinedIcon fontSize="small" /> Cold packed</span>
                  {canCancel && <button type="button" className="btn btn-danger" onClick={() => handleCancel(order.id)}>Cancel order</button>}
                </div>
              </article>
            );
          })}
        </section>
      )}
      {error && <p className="error-message">{error}</p>}
    </main>
  );
};

export default Orders;
