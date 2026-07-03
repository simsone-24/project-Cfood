import { useEffect, useMemo, useState } from 'react';
import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import { addToCart } from '../services/cartService';
import { getOrders } from '../services/orderService';

const historyStatuses = ['delivered', 'cancelled', 'returned'];

const formatPrice = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(Number(value || 0));

const formatDate = (value) => new Date(value).toLocaleDateString('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

const downloadInvoice = (order) => {
  const lines = [
    `Invoice for order #${order.id}`,
    `Date: ${formatDate(order.createdAt)}`,
    `Status: ${order.status}`,
    `Total: ${formatPrice(order.totalAmount)}`,
    `Payment: ${order.paymentMethod || 'cod'}`,
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `invoice-${order.id}.txt`;
  link.click();
  URL.revokeObjectURL(url);
};

const PurchaseHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => {
    getOrders()
      .then((response) => setOrders(response.data.orders || []))
      .catch(() => setError('Unable to load purchase history'))
      .finally(() => setLoading(false));
  }, []);

  const historyOrders = useMemo(() => orders.filter((order) => {
    const isHistory = historyStatuses.includes(order.status);
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return isHistory && matchesStatus;
  }), [orders, statusFilter]);

  const buyAgain = async (order) => {
    await Promise.all((order.orderItems || []).map((item) => addToCart({ productId: item.productId, quantity: item.quantity })));
  };

  return (
    <main className="page-content customer-shell purchase-history-page">
      <section className="customer-hero compact modern-customer-hero">
        <div>
          <p>Completed activity</p>
          <h1>Purchase history</h1>
          <span>Delivered, cancelled, and returned orders stay here for invoices and quick reorders.</span>
        </div>
      </section>

      <section className="history-toolbar">
        <div>
          <ReceiptLongOutlinedIcon fontSize="small" />
          <strong>{historyOrders.length} records</strong>
        </div>
        <label>
          <FilterAltOutlinedIcon fontSize="small" />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All history</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="returned">Returned</option>
          </select>
        </label>
      </section>

      {error && <p className="error-message">{error}</p>}

      {loading ? (
        <section className="history-grid">
          {Array.from({ length: 4 }).map((_, index) => <div key={index} className="products-skeleton-card" />)}
        </section>
      ) : historyOrders.length ? (
        <section className="history-grid">
          {historyOrders.map((order) => {
            const firstItem = order.orderItems?.[0];
            const product = firstItem?.product;

            return (
              <article key={order.id} className="history-order-card">
                <img src={product?.images?.[0]?.imageUrl || `https://placehold.co/180x160?text=${encodeURIComponent(product?.name || 'Order')}`} alt={product?.name || 'Order item'} />
                <div>
                  <span className={`order-status ${order.status}`}>{order.status}</span>
                  <h2>Order #{order.id}</h2>
                  <p>{product?.name || 'Seafood order'}{order.orderItems?.length > 1 ? ` +${order.orderItems.length - 1} more` : ''}</p>
                  <dl>
                    <div><dt>Date</dt><dd>{formatDate(order.createdAt)}</dd></div>
                    <div><dt>Total</dt><dd>{formatPrice(order.totalAmount)}</dd></div>
                  </dl>
                </div>
                <div className="history-actions">
                  <button type="button" className="btn btn-primary" onClick={() => buyAgain(order)}>
                    <AddShoppingCartOutlinedIcon fontSize="small" /> Buy Again
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => downloadInvoice(order)}>
                    <DownloadOutlinedIcon fontSize="small" /> Invoice
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="empty-state">
          <h2>No purchase history yet</h2>
          <p>Delivered, cancelled, and returned orders will appear here.</p>
        </div>
      )}
    </main>
  );
};

export default PurchaseHistory;
