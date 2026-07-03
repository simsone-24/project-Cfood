import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import { addToCart } from '../services/cartService';
import { fetchProductById, fetchProducts } from '../services/productService';
import { deleteReview, saveReview } from '../services/reviewService';
import { useAuth } from '../context/AuthContext';

const formatPrice = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
}).format(Number(value || 0));

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [selectedImage, setSelectedImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cartMessage, setCartMessage] = useState('');

  const loadProduct = async () => {
    setLoading(true);
    try {
      const response = await fetchProductById(id);
      const loadedProduct = response.data.product;
      setProduct(loadedProduct);
      setSelectedImage(loadedProduct.images?.[0]?.imageUrl || '');
      setQuantity(1);
      setCartMessage('');
      setReview({ rating: 5, comment: '' });
      if (loadedProduct.categoryId) {
        const similarResponse = await fetchProducts({ categoryId: loadedProduct.categoryId });
        setSimilar((similarResponse.data.products || []).filter((item) => item.id !== loadedProduct.id).slice(0, 4));
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to load product');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [id]);

  const ratingAverage = useMemo(() => {
    const reviews = product?.reviews || [];
    if (!reviews.length) return 4.5;
    return reviews.reduce((sum, item) => sum + Number(item.rating), 0) / reviews.length;
  }, [product]);

  const requireLogin = () => {
    navigate('/login', { state: { message: 'Please login or register to continue.' } });
  };

  const handleAddToCart = async (buyNow = false) => {
    if (!user) {
      requireLogin();
      return;
    }
    setCartMessage('');
    await addToCart({ productId: product.id, quantity });
    if (buyNow) {
      navigate('/cart');
      return;
    }
    setCartMessage(`${quantity} item${quantity > 1 ? 's' : ''} added to cart.`);
  };

  const updateQuantity = (nextValue) => {
    const stockQuantity = Number(product?.stockQuantity || 0);
    const maxQuantity = stockQuantity > 0 ? stockQuantity : 99;
    const nextQuantity = Math.min(maxQuantity, Math.max(1, Number(nextValue) || 1));
    setQuantity(nextQuantity);
  };

  const submitReview = async (event) => {
    event.preventDefault();
    if (!user) {
      requireLogin();
      return;
    }
    await saveReview(product.id, review);
    await loadProduct();
  };

  const removeReview = async () => {
    await deleteReview(product.id);
    await loadProduct();
  };

  if (loading) {
    return <main className="page-content"><div className="loading">Loading product</div></main>;
  }

  if (!product) {
    return <main className="page-content"><div className="empty-state">{error || 'Product not found'}</div></main>;
  }

  const stockQuantity = Number(product.stockQuantity || 0);
  const hasStockLimit = stockQuantity > 0;
  const ownReview = product.reviews?.find((item) => item.userId === user?.id);
  const mainImage = selectedImage || product.images?.[0]?.imageUrl || `https://placehold.co/800x800/f1f5f9/0f172a?text=${encodeURIComponent(product.name)}`;
  const totalPrice = Number(product.price || 0) * quantity;

  return (
    <main className="page-content customer-shell product-detail-page">
      {/* Breadcrumb */}
      <nav className="pd-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/products">Products</Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      {/* Main layout: gallery + summary */}
      <section className="pd-layout">
        <div className="pd-gallery">
          <div className="pd-main-image">
            <img src={mainImage} alt={product.name} />
          </div>
          {(product.images || []).length > 1 && (
            <div className="pd-thumb-row">
              {(product.images || []).slice(0, 5).map((image) => (
                <button
                  type="button"
                  key={image.id}
                  className={selectedImage === image.imageUrl ? 'active' : ''}
                  onClick={() => setSelectedImage(image.imageUrl)}
                  aria-label={`View ${product.name} image`}
                >
                  <img src={image.imageUrl} alt={product.name} />
                </button>
              ))}
            </div>
          )}
        </div>

        <section className="pd-summary">
          <div className="pd-summary-top">
            <span className="pd-eyebrow">{product.category?.name || 'Seafood'}</span>
            <button type="button" className="pd-wishlist-btn" onClick={() => (user ? localStorage.setItem('wishlist', product.id) : requireLogin())} aria-label="Add to wishlist">
              <FavoriteBorderOutlinedIcon fontSize="small" />
            </button>
          </div>

          <h1 className="pd-title">{product.name}</h1>

          <div className="pd-rating">
            <strong><StarRoundedIcon fontSize="small" /> {ratingAverage.toFixed(1)}</strong>
            <span>{product.reviews?.length || 0} reviews</span>
          </div>

          <p className="pd-description">{product.description || 'Fresh premium seafood selected for everyday cooking.'}</p>

          <div className="pd-price-block">
            <div className="pd-price">{formatPrice(product.price)}</div>
            <div className={`pd-stock ${hasStockLimit ? '' : 'in-stock'}`}>
              <span className="pd-stock-dot" />
              {hasStockLimit ? `${stockQuantity} in stock` : 'In stock'}
            </div>
          </div>

          <div className="pd-divider" />

          <div className="pd-assurance">
            <span><VerifiedOutlinedIcon fontSize="small" /> Quality checked</span>
            <span><LocalShippingOutlinedIcon fontSize="small" /> Chilled delivery</span>
          </div>

          <div className="pd-quantity">
            <span>Quantity</span>
            <div className="pd-quantity-stepper">
              <button type="button" onClick={() => updateQuantity(quantity - 1)} disabled={quantity <= 1}>−</button>
              <input type="number" min="1" max={hasStockLimit ? stockQuantity : 99} value={quantity} onChange={(event) => updateQuantity(event.target.value)} />
              <button type="button" onClick={() => updateQuantity(quantity + 1)} disabled={hasStockLimit && quantity >= stockQuantity}>+</button>
            </div>
          </div>

          <div className="pd-total-row">
            <span>Total</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>

          <div className="pd-actions">
            <button type="button" className="pd-add-btn" onClick={() => handleAddToCart(false)}>
              <AddShoppingCartOutlinedIcon fontSize="small" /> Add to Cart
            </button>
            <button type="button" className="pd-buy-btn" onClick={() => handleAddToCart(true)}>
              <BoltOutlinedIcon fontSize="small" /> Buy Now
            </button>
          </div>
          {cartMessage && <p className="pd-cart-msg">{cartMessage}</p>}
          {error && <p className="pd-error-msg">{error}</p>}
        </section>
      </section>

      {/* Reviews Section */}
      <section className="pd-reviews-section">
        <h2>Ratings & Reviews</h2>

        {/* Review Form for logged-in users who haven't reviewed yet */}
        {user && !ownReview && (
          <form className="pd-review-form" onSubmit={submitReview}>
            <h3>Write a review</h3>
            <div className="pd-review-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <button type="button" key={star} className={review.rating >= star ? 'active' : ''} onClick={() => setReview({ ...review, rating: star })}>
                  <StarRoundedIcon />
                </button>
              ))}
            </div>
            <textarea
              placeholder="Share your experience…"
              value={review.comment}
              onChange={(event) => setReview({ ...review, comment: event.target.value })}
              rows={3}
            />
            <button type="submit" className="pd-submit-review">Submit Review</button>
          </form>
        )}

        {/* Own review */}
        {ownReview && (
          <article className="pd-review-card pd-own-review">
            <div className="pd-review-header">
              <div className="pd-reviewer-avatar">{(user?.firstName?.[0] || 'Y').toUpperCase()}</div>
              <div>
                <strong>Your review</strong>
                <span>{new Date(ownReview.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
              </div>
            </div>
            <div className="pd-review-rating">
              {Array.from({ length: 5 }).map((_, i) => (
                <StarRoundedIcon key={i} className={i < ownReview.rating ? 'filled' : ''} fontSize="small" />
              ))}
              <span>{ownReview.rating} / 5</span>
            </div>
            <p>{ownReview.comment || 'No comment added.'}</p>
            <button type="button" className="pd-delete-review" onClick={removeReview}>Delete review</button>
          </article>
        )}

        {/* Other reviews */}
        <div className="pd-review-list">
          {(product.reviews || []).filter((item) => item.id !== ownReview?.id).length > 0
            ? (product.reviews || []).filter((item) => item.id !== ownReview?.id).map((item) => (
              <article key={item.id} className="pd-review-card">
                <div className="pd-review-header">
                  <div className="pd-reviewer-avatar">{(item.user?.firstName?.[0] || 'C').toUpperCase()}</div>
                  <div>
                    <strong>{item.user?.firstName || 'Customer'}</strong>
                    <span>{new Date(item.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </div>
                </div>
                <div className="pd-review-rating">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <StarRoundedIcon key={i} className={i < item.rating ? 'filled' : ''} fontSize="small" />
                  ))}
                  <span>{item.rating} / 5</span>
                </div>
                <p>{item.comment || 'No comment added.'}</p>
              </article>
            ))
            : !ownReview && <p className="pd-no-reviews">No reviews yet. Be the first to review!</p>
          }
        </div>
      </section>

      {/* Similar Products */}
      {similar.length > 0 && (
        <section className="pd-similar-section">
          <div className="pd-similar-header">
            <p>Similar products</p>
            <h2>You May Also Like</h2>
          </div>
          <div className="pd-similar-grid">
            {similar.map((item) => (
              <Link key={item.id} to={`/products/${item.id}`} className="pd-similar-card">
                <img src={item.images?.[0]?.imageUrl || `https://placehold.co/240x180?text=${encodeURIComponent(item.name)}`} alt={item.name} />
                <strong>{item.name}</strong>
                <span>{formatPrice(item.price)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

export default ProductDetails;
