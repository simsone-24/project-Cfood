import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import NotificationsNoneOutlinedIcon from '@mui/icons-material/NotificationsNoneOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import { addToCart } from '../services/cartService';
import { fetchCategories, fetchProducts } from '../services/productService';
import { getCart } from '../services/cartService';
import { getOrders } from '../services/orderService';
import { useAuth } from '../context/AuthContext';

const formatPrice = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(Number(value || 0));

const getRating = (product) => {
  const reviews = product.reviews || [];
  if (!reviews.length) {
    return 4.5;
  }
  return reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviews.length;
};

const getProductQuantityText = (product) => (
  product.quantity && product.unit
    ? `${product.quantity} ${product.unit}`
    : (
  product.quantityText
  || product.packageSize
  || product.weight
  || product.unit
  || product.size
  || '1 Kg'
    )
);

const getStoredWishlist = () => {
  const stored = JSON.parse(localStorage.getItem('wishlist') || '[]');
  return Array.isArray(stored) ? stored : [stored].filter(Boolean);
};

const getDashboardGridStyle = (count) => ({
  '--dashboard-grid-columns': Math.min(Math.max(count, 1), 4),
});

const ProductCard = ({ product, onProtectedAction }) => {
  const rating = getRating(product);
  const roundedRating = Math.round(rating);
  const categoryName = product.category?.name || 'Seafood';
  const quantityText = getProductQuantityText(product);

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-image" aria-label={`View ${product.name}`}>
        <img src={product.images?.[0]?.imageUrl || `https://placehold.co/600x420/f1f5f9/0f172a?text=${encodeURIComponent(product.name)}`} alt={product.name} />
      </Link>
      <div className="product-info">
        <div className="product-card-header">
          <span className="category-badge">{categoryName}</span>
          <span className="product-quantity">{quantityText}</span>
        </div>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-rating-modern" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
          <span className="rating-stars" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, index) => (
              <StarRoundedIcon key={index} className={index < roundedRating ? 'filled' : ''} fontSize="small" />
            ))}
          </span>
          <strong>{rating.toFixed(1)}</strong>
        </div>
        <div className="product-price">{formatPrice(product.price)}</div>
        <div className="product-actions">
          <button type="button" className="btn btn-primary" onClick={() => onProtectedAction('cart', product)}>
            <AddShoppingCartOutlinedIcon fontSize="small" /> Add to Cart
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => onProtectedAction('buy', product)}>
            <BoltOutlinedIcon fontSize="small" /> Buy Now
          </button>
        </div>
      </div>
    </article>
  );
};

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const initialSearch = params.get('search') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState(initialSearch);
  const [categoryId, setCategoryId] = useState('');
  const [availability, setAvailability] = useState('all');
  const [price, setPrice] = useState('all');
  const [rating, setRating] = useState('all');
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState({ cartCount: 0, recentOrders: [] });
  const [previewProduct, setPreviewProduct] = useState(null);
  const [wishlistIds, setWishlistIds] = useState(getStoredWishlist);

  const loadProducts = async (next = {}) => {
    setLoading(true);
    const priceParams = next.price === 'under1000'
      ? { maxPrice: 1000 }
      : next.price === '1000to5000'
        ? { minPrice: 1000, maxPrice: 5000 }
        : next.price === 'above5000'
          ? { minPrice: 5000 }
          : {};

    try {
      const response = await fetchProducts({
        search: next.query || undefined,
        categoryId: next.categoryId || undefined,
        availability: next.availability === 'inStock' ? 'inStock' : undefined,
        ...priceParams,
      });
      setProducts(response.data.products || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories().then((response) => setCategories(response.data.categories || []));
  }, []);

  useEffect(() => {
    setQuery(initialSearch);
    loadProducts({ query: initialSearch, categoryId, availability, price });
  }, [initialSearch]);

  useEffect(() => {
    if (!user) {
      setDashboard({ cartCount: 0, recentOrders: [] });
      return;
    }

    Promise.all([getCart(), getOrders()])
      .then(([cartResponse, orderResponse]) => {
        const cart = cartResponse.data.cart || [];
        const orders = orderResponse.data.orders || [];
        setDashboard({
          cart,
          orders,
          cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
          recentOrders: orders.slice(0, 3),
        });
      })
      .catch(() => setDashboard({ cartCount: 0, recentOrders: [] }));
  }, [user]);

  const filteredProducts = useMemo(() => {
    if (rating === 'all') {
      return products;
    }
    return products.filter((product) => getRating(product) >= Number(rating));
  }, [products, rating]);

  const featuredProducts = filteredProducts.slice(0, 4);
  const categoryGroups = categories.map((category) => ({
    ...category,
    products: filteredProducts.filter((product) => product.categoryId === category.id).slice(0, 4),
  })).filter((group) => group.products.length > 0);

  const submitSearch = (event) => {
    event.preventDefault();
    loadProducts({ query, categoryId, availability, price });
  };

  const updateFilter = (key, value) => {
    const next = {
      query,
      categoryId,
      availability,
      price,
      [key]: value,
    };
    if (key === 'categoryId') setCategoryId(value);
    if (key === 'availability') setAvailability(value);
    if (key === 'price') setPrice(value);
    if (key === 'rating') setRating(value);
    if (key !== 'rating') loadProducts(next);
  };

  const handleProtectedAction = async (type, product) => {
    if (!user) {
      navigate('/login', { state: { message: 'Please login or register to continue.' } });
      return;
    }
    if (type === 'wishlist') {
      const list = getStoredWishlist();
      const nextList = [...new Set([...list, product.id])];
      localStorage.setItem('wishlist', JSON.stringify(nextList));
      setWishlistIds(nextList);
      return;
    }
    await addToCart({ productId: product.id, quantity: 1 });
    navigate(type === 'buy' ? '/cart' : '/cart');
  };

  const removeFromWishlist = (productId) => {
    const nextList = wishlistIds.filter((id) => String(id) !== String(productId));
    localStorage.setItem('wishlist', JSON.stringify(nextList));
    setWishlistIds(nextList);
  };

  if (user) {
    const orders = dashboard.orders || [];
    const activeOrders = orders.filter((order) => !['delivered', 'cancelled'].includes(order.status)).slice(0, 3);
    const deliveredOrders = orders.filter((order) => order.status === 'delivered').slice(0, 2);
    const cancelledOrders = orders.filter((order) => order.status === 'cancelled').slice(0, 1);
    const purchaseHistory = [...deliveredOrders, ...cancelledOrders].slice(0, 3);
    const totalPurchases = orders.filter((order) => order.status === 'delivered').length;
    const wishlistProducts = filteredProducts.filter((product) => wishlistIds.map(String).includes(String(product.id))).slice(0, 3);
    const nextDeliveryDate = (order) => {
      const date = new Date(order.updatedAt || order.createdAt || Date.now());
      date.setDate(date.getDate() + 2);
      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    };
    const normalizeStatus = (status) => (status === 'pending' ? 'ordered' : status || 'ordered');
    const summaryCards = [
      { label: 'Active Orders', value: activeOrders.length, icon: AssignmentTurnedInOutlinedIcon, tone: 'blue' },
      { label: 'Cart Items', value: dashboard.cartCount, icon: LocalMallOutlinedIcon, tone: 'green' },
      { label: 'Wishlist Items', value: wishlistIds.length, icon: FavoriteBorderOutlinedIcon, tone: 'rose' },
      { label: 'Total Purchases', value: totalPurchases, icon: PaymentsOutlinedIcon, tone: 'amber' },
    ];
    const categoryImages = [
      'https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&w=320&q=80',
      'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=320&q=80',
      'https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=320&q=80',
      'https://images.unsplash.com/photo-1606756790138-261d2b21cd75?auto=format&fit=crop&w=320&q=80',
      'https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?auto=format&fit=crop&w=320&q=80',
      'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=320&q=80',
    ];
    const fallbackCategories = ['Fish', 'Prawns', 'Crabs', 'Shellfish', 'Squid', 'Dry Fish'].map((name, index) => ({
      id: name,
      name,
      imageUrl: categoryImages[index],
    }));
    const categoryTiles = (categories.length ? categories : fallbackCategories).map((category, index) => ({
      ...category,
      image: category.imageUrl || category.image || categoryImages[index % categoryImages.length],
    }));
    const promoBanners = [
      {
        title: 'Fresh coastal catch',
        text: 'Premium fish, prawns, and crab packed cold for everyday cooking.',
        image: 'https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?auto=format&fit=crop&w=1200&q=80',
      },
      {
        title: 'Weekend seafood basket',
        text: 'Curated family combos with chef-grade cuts and quick delivery.',
        image: 'https://images.unsplash.com/photo-1604909052743-94e838986d24?auto=format&fit=crop&w=1200&q=80',
      },
      {
        title: 'Prawns and shellfish deals',
        text: 'Seasonal favorites with chilled packing on every order.',
        image: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=1200&q=80',
      },
    ];
    const visibleCategoryTiles = categoryTiles.slice(0, 4);
    const recentProducts = filteredProducts.slice(0, 4);
    const dashboardProducts = filteredProducts.slice(0, 8);
    const dealProduct = filteredProducts[0];

    return (
      <main className="page-content customer-dashboard-page">
        <section className="dashboard-topbar">
          <div>
            <p>Customer Dashboard</p>
            <h1>Welcome back, {user.firstName}</h1>
          </div>
          <div className="dashboard-top-actions">
            <button type="button" aria-label="Notifications"><NotificationsNoneOutlinedIcon fontSize="small" /></button>
            <div className="dashboard-user-avatar">{user.firstName?.[0] || 'C'}</div>
          </div>
        </section>

        <form className="dashboard-search" onSubmit={submitSearch}>
          <SearchOutlinedIcon fontSize="small" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search seafood products, categories, or offers" />
          <button type="submit">Search</button>
        </form>

        <section className="dashboard-summary-clean" aria-label="Dashboard summary">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <article key={card.label} className={`summary-card ${card.tone}`}>
                <div>
                  <span>{card.label}</span>
                  <strong>{card.value}</strong>
                </div>
                <Icon fontSize="small" />
              </article>
            );
          })}
        </section>

        <section className="dashboard-banner-row" aria-label="Seafood promotions">
          {promoBanners.map((banner) => (
            <article key={banner.title} className="dashboard-promo-banner">
              <img src={banner.image} alt="" />
              <div>
                <span>Fresh market offer</span>
                <h2>{banner.title}</h2>
                <p>{banner.text}</p>
                <a href="#products">Shop deals</a>
              </div>
            </article>
          ))}
        </section>

        <section className="dashboard-grid-clean">
          <div className="dashboard-main-column">
            <section className="dashboard-card-clean" id="recently-viewed">
              <div className="dashboard-section-head">
                <div>
                  <p>Recently viewed</p>
                  <h2>Seafood picks</h2>
                </div>
                <a href="#products">View all</a>
              </div>
              <div className="recent-product-row" style={getDashboardGridStyle(loading ? 4 : recentProducts.length)}>
                {loading ? Array.from({ length: 4 }).map((_, index) => <div key={index} className="mini-skeleton" />) : recentProducts.map((product) => (
                  <article key={product.id} className="recent-product-card">
                    <img src={product.images?.[0]?.imageUrl || `https://placehold.co/180x140?text=${encodeURIComponent(product.name)}`} alt={product.name} />
                    <div>
                      <strong>{product.name}</strong>
                      <span>{formatPrice(product.price)} - {getRating(product).toFixed(1)}</span>
                      <button type="button" onClick={() => handleProtectedAction('cart', product)}>Add</button>
                    </div>
                  </article>
                ))}
                {!loading && recentProducts.length === 0 && <div className="empty-compact">No products found yet.</div>}
              </div>
            </section>

            <section className="dashboard-card-clean">
              <div className="dashboard-section-head">
                <div>
                  <p>Categories</p>
                  <h2>Shop by type</h2>
                </div>
              </div>
              <div className="dashboard-category-grid" style={getDashboardGridStyle(visibleCategoryTiles.length)}>
                {visibleCategoryTiles.map((category) => (
                  <button
                    type="button"
                    key={category.id || category.name}
                    className={String(categoryId) === String(category.id) ? 'active' : ''}
                    onClick={() => updateFilter('categoryId', categories.length ? String(category.id) : '')}
                  >
                    <img src={category.image} alt={category.name} />
                    <span>{category.name}</span>
                  </button>
                ))}
              </div>
            </section>

            <section id="products" className="dashboard-card-clean dashboard-products-section">
              <div className="dashboard-section-head">
                <div>
                  <p>Fresh products</p>
                  <h2>{categoryId ? 'Filtered seafood picks' : 'Recommended for you'}</h2>
                </div>
                <Link to="/products">View all</Link>
              </div>
              {loading ? (
                <section className="product-grid dashboard-product-grid">
                  {Array.from({ length: 8 }).map((_, index) => <div key={index} className="product-skeleton" />)}
                </section>
              ) : dashboardProducts.length ? (
                <section className="product-grid dashboard-product-grid">
                  {dashboardProducts.map((product) => (
                    <ProductCard key={product.id} product={product} onProtectedAction={handleProtectedAction} />
                  ))}
                </section>
              ) : (
                <div className="empty-compact">No products found. Try another search or category.</div>
              )}
            </section>

            <section className="dashboard-card-clean deal-card-clean">
              <div>
                <p>Best deal</p>
                <h2>{dealProduct?.name || 'Fresh seafood basket'}</h2>
                <span>{dealProduct ? formatPrice(dealProduct.price) : 'Seasonal offer'}</span>
              </div>
              <button type="button" onClick={() => dealProduct && handleProtectedAction('buy', dealProduct)}>Buy Now</button>
            </section>

            <section className="dashboard-preview-grid">
              <div className="dashboard-card-clean">
                <div className="dashboard-section-head">
                  <div>
                    <p>Latest active orders</p>
                    <h2>Orders preview</h2>
                  </div>
                  <Link to="/orders">View orders</Link>
                </div>
                <div className="order-preview-list">
                  {activeOrders.length ? activeOrders.map((order) => {
                    const firstItem = order.orderItems?.[0];
                    const product = firstItem?.product;
                    const status = normalizeStatus(order.status);

                    return (
                      <article key={order.id}>
                        <img src={product?.images?.[0]?.imageUrl || `https://placehold.co/72x72?text=${encodeURIComponent(product?.name || 'Order')}`} alt={product?.name || 'Order item'} />
                        <div>
                          <strong>Order #{order.id}</strong>
                          <span>{product?.name || 'Seafood order'}</span>
                          <em>Delivery {nextDeliveryDate(order)}</em>
                        </div>
                        <b className={`status-badge ${status}`}>{status}</b>
                      </article>
                    );
                  }) : (
                    <div className="empty-compact dashboard-empty">
                      <AssignmentTurnedInOutlinedIcon fontSize="small" />
                      <strong>No active orders yet</strong>
                      <Link to="#products">Start shopping</Link>
                    </div>
                  )}
                </div>
              </div>

              <div className="dashboard-card-clean">
                <div className="dashboard-section-head">
                  <div>
                    <p>Recent activity</p>
                    <h2>Purchase history</h2>
                  </div>
                  <HistoryOutlinedIcon fontSize="small" />
                </div>
                <div className="history-preview-list">
                  {purchaseHistory.length ? purchaseHistory.map((order) => {
                    const firstItem = order.orderItems?.[0];
                    const product = firstItem?.product;
                    const isCancelled = order.status === 'cancelled';

                    return (
                      <article key={order.id}>
                        <div>
                          <strong>{product?.name || `Order #${order.id}`}</strong>
                          <span>{isCancelled ? 'Cancelled product' : 'Recently delivered'}</span>
                        </div>
                        <button type="button" onClick={() => firstItem && addToCart({ productId: firstItem.productId, quantity: 1 })}>
                          Buy Again
                        </button>
                      </article>
                    );
                  }) : (
                    <div className="empty-compact">Delivered and cancelled orders will appear here.</div>
                  )}
                </div>
              </div>
            </section>

            <section id="wishlist" className="dashboard-card-clean">
              <div className="dashboard-section-head">
                <div>
                  <p>{wishlistIds.length} saved items</p>
                  <h2>Wishlist</h2>
                </div>
              </div>
              <div className="wishlist-preview-row">
                {wishlistProducts.length ? wishlistProducts.map((product) => (
                  <article key={product.id}>
                    <img src={product.images?.[0]?.imageUrl || `https://placehold.co/92x92?text=${encodeURIComponent(product.name)}`} alt={product.name} />
                    <div>
                      <strong>{product.name}</strong>
                      <span>{formatPrice(product.price)}</span>
                    </div>
                    <button type="button" onClick={() => handleProtectedAction('cart', product)}>Add</button>
                    <button type="button" className="remove-wishlist-btn" onClick={() => removeFromWishlist(product.id)} aria-label={`Remove ${product.name} from wishlist`}>
                      <CloseOutlinedIcon fontSize="small" />
                    </button>
                  </article>
                )) : (
                  <div className="empty-compact">Your favorite products will appear here.</div>
                )}
              </div>
            </section>

            <section id="feedback" className="dashboard-card-clean feedback-clean">
              <div>
                <p>Feedback</p>
                <h2>Tell us about your seafood experience</h2>
              </div>
              <Link to="/profile">Send feedback</Link>
            </section>
          </div>

          {/* <aside className="dashboard-side-column">
            <section className="dashboard-card-clean">
              <div className="dashboard-section-head">
                <div>
                  <p>Order status</p>
                  <h2>Tracking</h2>
                </div>
              </div>
              <div className="status-list-clean">
                {statusCounts.map((item) => (
                  <div key={item.status}>
                    <span className={`status-dot ${item.status}`} />
                    <strong>{item.status}</strong>
                    <em>{item.count}</em>
                  </div>
                ))}
              </div>
            </section>

            <section className="dashboard-card-clean cart-summary-clean">
              <div className="dashboard-section-head">
                <div>
                  <p>Cart summary</p>
                  <h2>Ready to checkout</h2>
                </div>
              </div>
              {cartPreview ? (
                <>
                  <div className="cart-mini-item">
                    <img src={cartPreview.product.images?.[0]?.imageUrl || `https://placehold.co/80x80?text=${encodeURIComponent(cartPreview.product.name)}`} alt={cartPreview.product.name} />
                    <div>
                      <strong>{cartPreview.product.name}</strong>
                      <span>Qty {cartPreview.quantity}</span>
                    </div>
                  </div>
                  <div className="cart-mini-total">
                    <span>Total</span>
                    <strong>{formatPrice(totalCartAmount)}</strong>
                  </div>
                  <Link to="/cart" className="checkout-clean-btn">Checkout</Link>
                </>
              ) : (
                <div className="empty-compact">Your cart is empty.</div>
              )}
            </section>

            <section className="dashboard-card-clean promo-clean">
              <p>Small promotion</p>
              <h2>Fresh catch deal</h2>
              <span>Free chilled packing on orders above INR 2,000.</span>
              <a href="#products">Browse deals</a>
            </section>
          </aside> */}
        </section>
      </main>
    );
  }

  return (
    <main className="page-content customer-shell">
      <section className="customer-hero seafood-hero home-hero">
        <div className="home-hero-copy">
          <p>{user ? `Welcome back, ${user.firstName}` : 'Fresh catch offers'}</p>
          <h1>{user ? 'Your seafood shopping dashboard' : 'Premium seafood delivered fresh to your kitchen'}</h1>
          <span>Explore curated seafood, limited offers, and restaurant-quality ingredients with a clean, fast shopping experience.</span>
          <div className="hero-actions">
            <a href="#products" className="btn btn-primary">Shop Now</a>
            <a href="#categories" className="btn btn-secondary">Explore Categories</a>
          </div>
          <div className="hero-trust-row">
            <span><VerifiedOutlinedIcon fontSize="small" /> Quality checked</span>
            <span><LocalShippingOutlinedIcon fontSize="small" /> Same-day dispatch</span>
            <span><RestaurantOutlinedIcon fontSize="small" /> Chef-grade cuts</span>
          </div>
        </div>
        {user && (
          <div className="dashboard-summary">
            <div><strong>{dashboard.cartCount}</strong><span>Cart items</span></div>
            <div><strong>{dashboard.recentOrders.length}</strong><span>Recent orders</span></div>
            <div><strong>{wishlistIds.length}</strong><span>Wishlist items</span></div>
            <div><strong>{dashboard.recentOrders.filter((order) => order.status === 'delivered').length}</strong><span>Recent purchases</span></div>
          </div>
        )}
        {!user && (
          <div className="hero-floating-card">
            <span>Today&apos;s catch</span>
            <strong>King prawns, salmon cuts, crab baskets</strong>
            <p>Handpicked coastal favorites packed with ice-safe freshness.</p>
          </div>
        )}
      </section>

      <section id="offers" className="offer-strip">
        <article><span>Today</span><strong>Flat 15% on fresh prawns</strong><p>Limited coastal harvest discount.</p></article>
        <article><span>Bundle</span><strong>Chef seafood combo packs</strong><p>Curated meals for family dinners.</p></article>
        <article><span>Delivery</span><strong>Free shipping on premium baskets</strong><p>Chilled delivery for large orders.</p></article>
      </section>

      {categories.length > 0 && (
        <section id="categories" className="category-chip-row">
          <button type="button" className={!categoryId ? 'active' : ''} onClick={() => updateFilter('categoryId', '')}>All</button>
          {categories.map((category) => (
            <button type="button" key={category.id} className={categoryId === String(category.id) ? 'active' : ''} onClick={() => updateFilter('categoryId', String(category.id))}>
              {category.name}
            </button>
          ))}
        </section>
      )}

      <section id="products" className="product-browser">
        <aside className="filter-panel">
          <p>Filters</p>
          <form onSubmit={submitSearch} className="customer-search floating-search">
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search seafood instantly" />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>
          <label>
            Category
            <select value={categoryId} onChange={(event) => updateFilter('categoryId', event.target.value)}>
              <option value="">All categories</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </label>
          <label>
            Price
            <select value={price} onChange={(event) => updateFilter('price', event.target.value)}>
              <option value="all">All prices</option>
              <option value="under1000">Under INR 1,000</option>
              <option value="1000to5000">INR 1,000 - 5,000</option>
              <option value="above5000">Above INR 5,000</option>
            </select>
          </label>
          <label>
            Rating
            <select value={rating} onChange={(event) => updateFilter('rating', event.target.value)}>
              <option value="all">Any rating</option>
              <option value="4">4+ stars</option>
              <option value="3">3+ stars</option>
            </select>
          </label>
          <label>
            Availability
            <select value={availability} onChange={(event) => updateFilter('availability', event.target.value)}>
              <option value="all">Any availability</option>
              <option value="inStock">In stock</option>
            </select>
          </label>
        </aside>

        <div>
          {user && (
            <section className="customer-panel dashboard-strip">
              <div>
                <h2>Recent orders</h2>
                <p>{dashboard.recentOrders.length ? `Last order #${dashboard.recentOrders[0].id} is ${dashboard.recentOrders[0].status}.` : 'Your purchase history will appear here after checkout.'}</p>
              </div>
              <Link to="/profile" className="btn btn-secondary">Profile</Link>
              <Link to="/orders" className="btn btn-secondary">Orders</Link>
            </section>
          )}

          <section className="section-heading">
            <div>
              <p>Featured products</p>
              <h2>Fresh picks</h2>
            </div>
            <select className="sort-select" aria-label="Sort products">
              <option>Newest first</option>
              <option>Price low to high</option>
              <option>Top rated</option>
            </select>
          </section>

          {loading ? (
            <section className="product-grid">
              {Array.from({ length: 4 }).map((_, index) => <div key={index} className="product-skeleton" />)}
            </section>
          ) : featuredProducts.length ? (
            <section className="product-grid">
              {featuredProducts.map((product) => <ProductCard key={product.id} product={product} onProtectedAction={handleProtectedAction} />)}
            </section>
          ) : (
            <div className="empty-state">No products found. Try another search or filter.</div>
          )}
        </div>
      </section>

      {categoryGroups.map((group) => (
        <section key={group.id} className="category-section">
          <div className="section-heading">
            <div>
              <p>Category-wise products</p>
              <h2>{group.name}</h2>
            </div>
          </div>
          <div className="product-grid compact-grid">
            {group.products.map((product) => <ProductCard key={product.id} product={product} onProtectedAction={handleProtectedAction} />)}
          </div>
        </section>
      ))}

      {previewProduct && (
        <div className="quick-preview-backdrop" role="presentation" onMouseDown={() => setPreviewProduct(null)}>
          <section className="quick-preview" role="dialog" aria-label={previewProduct.name} onMouseDown={(event) => event.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setPreviewProduct(null)} aria-label="Close preview">
              <CloseOutlinedIcon fontSize="small" />
            </button>
            <img src={previewProduct.images?.[0]?.imageUrl || `https://placehold.co/600x420/f1f5f9/0f172a?text=${encodeURIComponent(previewProduct.name)}`} alt={previewProduct.name} />
            <div>
              <p className="eyebrow">{previewProduct.category?.name || 'Seafood'}</p>
              <h2>{previewProduct.name}</h2>
              <p>{previewProduct.description || 'Fresh, premium seafood selected for quality.'}</p>
              <strong>{formatPrice(previewProduct.price)}</strong>
              <div className="detail-actions">
                <button type="button" className="btn btn-primary" onClick={() => handleProtectedAction('cart', previewProduct)}>Add to Cart</button>
                <Link className="btn btn-secondary" to={`/products/${previewProduct.id}`}>View Details</Link>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};

export default Home;
