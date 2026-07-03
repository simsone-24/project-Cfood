import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import RemoveOutlinedIcon from '@mui/icons-material/RemoveOutlined';
import { clearCart, getCart, removeCartItem, updateCartItem } from '../services/cartService';
import { placeOrder } from '../services/orderService';

const formatPrice = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(Number(value || 0));

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [shippingAddress, setShippingAddress] = useState(localStorage.getItem('customerAddress') || '');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [saved, setSaved] = useState([]);

  const loadCart = async () => {
    setLoading(true);
    try {
      const response = await getCart();
      setCart(response.data.cart || []);
    } catch {
      setError('Unable to load cart');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const handleQuantityChange = async (itemId, quantity) => {
    const nextQuantity = Math.max(1, Number(quantity));
    const response = await updateCartItem(itemId, { quantity: nextQuantity });
    setCart((current) => current.map((item) => (item.id === itemId ? { ...item, ...response.data.cartItem, product: item.product } : item)));
  };

  const handleRemove = async (itemId) => {
    await removeCartItem(itemId);
    setCart((current) => current.filter((item) => item.id !== itemId));
  };

  const saveForLater = (item) => {
    setSaved((current) => [...current, item]);
    handleRemove(item.id);
  };

  const handleCheckout = async () => {
    setError('');
    try {
      localStorage.setItem('customerAddress', shippingAddress);
      await placeOrder({ shippingAddress, paymentMethod });
      await clearCart();
      setCart([]);
      setSaved([]);
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to place order');
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  const shipping = subtotal > 0 ? 0 : 0;
  const total = subtotal + shipping;

  return (
    <main className="page-content customer-shell">
      <section className="customer-hero compact">
        <div>
          <p>Checkout</p>
          <h1>Shopping cart</h1>
        </div>
        <Link to="/" className="btn btn-secondary">Continue shopping</Link>
      </section>

      {loading ? (
        <div className="loading">Loading cart</div>
      ) : cart.length === 0 ? (
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <p>Products you add will appear here with real-time totals.</p>
          <Link to="/" className="btn btn-primary">Browse products</Link>
        </div>
      ) : (
        <section className="cart-layout">
          <div className="cart-list">
            {cart.map((item) => (
              <article key={item.id} className="cart-item-row">
                <img src={item.product.images?.[0]?.imageUrl || `https://placehold.co/160x160?text=${encodeURIComponent(item.product.name)}`} alt={item.product.name} />
                <div>
                  <h2>{item.product.name}</h2>
                  <p>{formatPrice(item.product.price)}</p>
                  <div className="cart-quantity-control" aria-label={`Quantity for ${item.product.name}`}>
                    <button type="button" onClick={() => handleQuantityChange(item.id, item.quantity - 1)} disabled={item.quantity <= 1} aria-label="Decrease quantity">
                      <RemoveOutlinedIcon fontSize="small" />
                    </button>
                    <input type="number" min="1" value={item.quantity} onChange={(event) => handleQuantityChange(item.id, event.target.value)} />
                    <button type="button" onClick={() => handleQuantityChange(item.id, item.quantity + 1)} aria-label="Increase quantity">
                      <AddOutlinedIcon fontSize="small" />
                    </button>
                  </div>
                </div>
                <strong>{formatPrice(Number(item.product.price) * item.quantity)}</strong>
                <div className="cart-row-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => saveForLater(item)}>Save for later</button>
                  <button type="button" className="btn btn-danger" onClick={() => handleRemove(item.id)}><DeleteOutlineOutlinedIcon fontSize="small" /> Remove</button>
                </div>
              </article>
            ))}

            {saved.length > 0 && (
              <section className="customer-panel">
                <h2>Saved for later</h2>
                {saved.map((item) => <p key={item.id}>{item.product.name}</p>)}
              </section>
            )}
          </div>

          <aside className="checkout-card">
            <h2>Order summary</h2>
            <dl>
              <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
              <div><dt>Shipping</dt><dd>Free</dd></div>
              <div className="total-row"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
            </dl>

            <label>
              Delivery address
              <textarea value={shippingAddress} onChange={(event) => setShippingAddress(event.target.value)} placeholder="Enter full delivery address" />
            </label>

            <label>
              Payment method
              <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}>
                <option value="cod">Cash on Delivery</option>
                <option value="upi">UPI</option>
                <option value="card">Credit/Debit Card</option>
                <option value="netbanking">Net Banking</option>
              </select>
            </label>

            {error && <p className="error-message">{error}</p>}
            <button type="button" className="btn btn-primary" onClick={handleCheckout} disabled={!shippingAddress.trim()}>Proceed to checkout</button>
          </aside>
        </section>
      )}
    </main>
  );
};

export default Cart;
