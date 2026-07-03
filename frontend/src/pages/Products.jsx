import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import { addToCart } from '../services/cartService';
import { fetchCategories, fetchProducts } from '../services/productService';
import { useAuth } from '../context/AuthContext';

const formatPrice = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(Number(value || 0));

const getRating = (product) => {
  const reviews = product.reviews || [];
  if (!reviews.length) return 4.5;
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

const Products = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState('');
  const [availability, setAvailability] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState(getStoredWishlist);

  const loadProducts = async (next = {}) => {
    setLoading(true);
    const nextPrice = next.priceRange ?? priceRange;
    const priceParams = nextPrice === 'under1000'
      ? { maxPrice: 1000 }
      : nextPrice === '1000to5000'
        ? { minPrice: 1000, maxPrice: 5000 }
        : nextPrice === 'above5000'
          ? { minPrice: 5000 }
          : {};

    try {
      const response = await fetchProducts({
        search: next.query || undefined,
        categoryId: next.categoryId || undefined,
        availability: (next.availability ?? availability) === 'inStock' ? 'inStock' : undefined,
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
    loadProducts({ query: initialSearch, categoryId: activeCategory, availability, priceRange });
  }, [initialSearch]);

  const submitSearch = (event) => {
    event.preventDefault();
    const params = {};
    if (query.trim()) params.search = query.trim();
    setSearchParams(params);
    loadProducts({ query: query.trim(), categoryId: activeCategory, availability, priceRange });
  };

  const selectCategory = (categoryId) => {
    setActiveCategory(categoryId);
    loadProducts({ query, categoryId, availability, priceRange });
  };

  const clearFilters = () => {
    setQuery('');
    setActiveCategory('');
    setAvailability('all');
    setPriceRange('all');
    setSearchParams({});
    loadProducts({ query: '', categoryId: '', availability: 'all', priceRange: 'all' });
  };

  const updateFilter = (key, value) => {
    if (key === 'availability') setAvailability(value);
    if (key === 'priceRange') setPriceRange(value);
    loadProducts({
      query,
      categoryId: activeCategory,
      availability: key === 'availability' ? value : availability,
      priceRange: key === 'priceRange' ? value : priceRange,
    });
  };

  const requireLogin = () => {
    navigate('/login', { state: { message: 'Please login or register to continue.' } });
  };

  const toggleWishlist = (product) => {
    if (!user) {
      requireLogin();
      return;
    }

    const exists = wishlistIds.map(String).includes(String(product.id));
    const nextList = exists
      ? wishlistIds.filter((id) => String(id) !== String(product.id))
      : [...new Set([...wishlistIds, product.id])];
    localStorage.setItem('wishlist', JSON.stringify(nextList));
    setWishlistIds(nextList);
  };

  const handleAddToCart = async (product, redirect = false) => {
    if (!user) {
      requireLogin();
      return;
    }
    await addToCart({ productId: product.id, quantity: 1 });
    if (redirect) navigate('/cart');
  };

  const sortedProducts = useMemo(() => {
    const items = [...products];
    if (sortBy === 'priceLow') {
      return items.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    }
    if (sortBy === 'priceHigh') {
      return items.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }
    if (sortBy === 'rating') {
      return items.sort((a, b) => getRating(b) - getRating(a));
    }
    return items.sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
  }, [products, sortBy]);

  const productCountLabel = useMemo(() => {
    if (loading) return 'Loading fresh products';
    return `${sortedProducts.length} ${sortedProducts.length === 1 ? 'product' : 'products'} found`;
  }, [loading, sortedProducts.length]);

  return (
    <main className="page-content products-page">
      {/* Breadcrumb */}
      <nav className="products-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Products</span>
      </nav>

      {/* Page Header - single clean header, no duplicate */}
      <section className="products-page-header">
        <div>
          <p className="products-page-eyebrow">Fresh seafood market</p>
          <h1>Premium Seafood Products</h1>
        </div>
        <span className="products-count-pill">{productCountLabel}</span>
      </section>

      {/* Filter Bar */}
      <section className="products-filter-bar" id="categories">
        <div className="products-toolbar">
          <form className="products-search" onSubmit={submitSearch}>
            <SearchOutlinedIcon fontSize="small" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search fish, prawns, crab, offers…"
            />
            <button type="submit">Search</button>
          </form>

          <div className="products-controls" aria-label="Product filters and sorting">
            <label>
              <TuneOutlinedIcon fontSize="small" />
              <select value={availability} onChange={(event) => updateFilter('availability', event.target.value)} aria-label="Filter by availability">
                <option value="all">All stock</option>
                <option value="inStock">In stock</option>
              </select>
            </label>
            <label>
              <select value={priceRange} onChange={(event) => updateFilter('priceRange', event.target.value)} aria-label="Filter by price">
                <option value="all">All prices</option>
                <option value="under1000">Under ₹1,000</option>
                <option value="1000to5000">₹1,000 – ₹5,000</option>
                <option value="above5000">Above ₹5,000</option>
              </select>
            </label>
            <label>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort products">
                <option value="newest">Newest</option>
                <option value="rating">Top rated</option>
                <option value="priceLow">Price: low</option>
                <option value="priceHigh">Price: high</option>
              </select>
            </label>
          </div>
        </div>

        <div className="products-category-row" aria-label="Product categories">
          <button type="button" className={!activeCategory ? 'active' : ''} onClick={() => selectCategory('')}>
            All
          </button>
          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={String(activeCategory) === String(category.id) ? 'active' : ''}
              onClick={() => selectCategory(String(category.id))}
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      {/* Product Grid */}
      {loading ? (
        <section className="products-grid">
          {Array.from({ length: 8 }).map((_, index) => <div key={index} className="products-skeleton-card" />)}
        </section>
      ) : sortedProducts.length ? (
        <section className="products-grid">
          {sortedProducts.map((product, index) => {
            const rating = getRating(product);
            const roundedRating = Math.round(rating);
            const quantityText = getProductQuantityText(product);
            const isWished = wishlistIds.map(String).includes(String(product.id));

            return (
              <article key={product.id} className="modern-product-card" style={{ animationDelay: `${index * 0.04}s` }}>
                <button
                  type="button"
                  className={`modern-wishlist-btn${isWished ? ' is-saved' : ''}`}
                  onClick={() => toggleWishlist(product)}
                  aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  {isWished ? <FavoriteRoundedIcon fontSize="small" /> : <FavoriteBorderOutlinedIcon fontSize="small" />}
                </button>

                <Link to={`/products/${product.id}`} className="modern-product-image" aria-label={`View ${product.name}`}>
                  <img src={product.images?.[0]?.imageUrl || `https://placehold.co/520x420/f1f5f9/0f172a?text=${encodeURIComponent(product.name)}`} alt={product.name} />
                </Link>

                <div className="modern-product-body">
                  <div className="modern-product-topline">
                    <span className="modern-category-chip">{product.category?.name || 'Seafood'}</span>
                    <span className="modern-qty-label">{quantityText}</span>
                  </div>

                  <Link to={`/products/${product.id}`} className="modern-product-name">{product.name}</Link>

                  <div className="modern-rating-row" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
                    <span className="modern-stars">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <StarRoundedIcon key={i} className={i < roundedRating ? 'filled' : ''} fontSize="small" />
                      ))}
                    </span>
                    <span className="modern-rating-value">{rating.toFixed(1)}</span>
                  </div>

                  <div className="modern-product-price">{formatPrice(product.price)}</div>

                  <div className="modern-card-actions">
                    <button type="button" className="modern-cart-btn" onClick={() => handleAddToCart(product)}>
                      <AddShoppingCartOutlinedIcon fontSize="small" /> Add to Cart
                    </button>
                    <button type="button" className="modern-buy-btn" onClick={() => handleAddToCart(product, true)}>
                      <BoltOutlinedIcon fontSize="small" /> Buy Now
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="products-empty-state">
          <div className="empty-state-icon">🐟</div>
          <h2>No products found</h2>
          <p>Try a different search term or browse all categories.</p>
          <button type="button" onClick={clearFilters}>
            View all products
          </button>
        </section>
      )}
    </main>
  );
};

export default Products;
