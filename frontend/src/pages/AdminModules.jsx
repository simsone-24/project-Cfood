import { useEffect, useMemo, useState } from 'react';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined';
import KeyboardArrowLeftOutlinedIcon from '@mui/icons-material/KeyboardArrowLeftOutlined';
import KeyboardArrowRightOutlinedIcon from '@mui/icons-material/KeyboardArrowRightOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import api from '../services/api';

const PAGE_SIZE = 6;

const formatCurrency = (value) => (
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))
);

const formatDate = (value) => {
  if (!value) {
    return '-';
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
};

const toDateInput = (value) => {
  if (!value) {
    return '';
  }

  return new Date(value).toISOString().slice(0, 10);
};

const StatusBadge = ({ active, children }) => (
  <span className={`admin-status ${active ? 'is-active' : 'is-muted'}`}>
    {children || (active ? 'Active' : 'Inactive')}
  </span>
);

const ModuleHeader = ({ eyebrow, title, children }) => (
  <section className="admin-page-heading">
    <div>
      <p>{eyebrow}</p>
      <h1>{title}</h1>
    </div>
    {children}
  </section>
);

const EmptyState = ({ label }) => (
  <div className="admin-empty-state">{label}</div>
);

const IconText = ({ icon: Icon, children }) => (
  <>
    <Icon fontSize="small" />
    <span>{children}</span>
  </>
);

const ActionIconButton = ({ label, icon: Icon, className = '', ...props }) => (
  <button type="button" className={`admin-icon-btn ${className}`} aria-label={label} title={label} {...props}>
    <Icon fontSize="small" />
  </button>
);

const TableControls = ({
  search,
  onSearch,
  filter,
  onFilter,
  filterOptions,
  page,
  totalPages,
  totalItems,
  onPageChange,
}) => (
  <div className="admin-table-controls">
    <label className="admin-search-field">
      <SearchOutlinedIcon fontSize="small" />
      <input
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        placeholder="Search records"
      />
    </label>

    <label className="admin-filter-field">
      <FilterAltOutlinedIcon fontSize="small" />
      <select value={filter} onChange={(event) => onFilter(event.target.value)}>
        {filterOptions.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>

    <div className="admin-pagination" aria-label="Table pagination">
      <span>{totalItems} records</span>
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
        <KeyboardArrowLeftOutlinedIcon fontSize="small" />
      </button>
      <strong>{page} / {totalPages}</strong>
      <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages} aria-label="Next page">
        <KeyboardArrowRightOutlinedIcon fontSize="small" />
      </button>
    </div>
  </div>
);

const getPageItems = (items, page) => items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

const getTotalPages = (items) => Math.max(1, Math.ceil(items.length / PAGE_SIZE));

const textIncludes = (value, search) => String(value || '').toLowerCase().includes(search.toLowerCase());

const DetailList = ({ items }) => (
  <dl className="admin-detail-list">
    {items.map((item) => (
      <div key={item.label}>
        <dt>{item.label}</dt>
        <dd>{item.value || '-'}</dd>
      </div>
    ))}
  </dl>
);

const AdminModal = ({ title, children, onClose }) => (
  <div className="admin-modal-backdrop" role="presentation" onMouseDown={onClose}>
    <section className="admin-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(event) => event.stopPropagation()}>
      <div className="admin-modal-header">
        <h2>{title}</h2>
        <button type="button" className="admin-modal-close" onClick={onClose} aria-label="Close modal">
          <CloseOutlinedIcon fontSize="small" />
        </button>
      </div>
      {children}
    </section>
  </div>
);

export const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editStatus, setEditStatus] = useState('pending');
  const [modalMode, setModalMode] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/admin/orders');
      setOrders(response.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    await api.put(`/admin/orders/${orderId}/status`, { status });
    setOrders((items) => items.map((order) => (
      order.id === orderId ? { ...order, status } : order
    )));
  };

  const viewOrder = async (orderId) => {
    const response = await api.get(`/admin/orders/${orderId}`);
    setSelectedOrder(response.data.order);
    setModalMode('view');
  };

  const editOrder = async (order) => {
    const response = await api.get(`/admin/orders/${order.id}`);
    setSelectedOrder(response.data.order);
    setEditStatus(response.data.order.status);
    setModalMode('edit');
  };

  const saveOrderStatus = async (event) => {
    event.preventDefault();
    await updateStatus(selectedOrder.id, editStatus);
    setSelectedOrder((order) => ({ ...order, status: editStatus }));
    setModalMode(null);
  };

  const deleteOrder = async (orderId) => {
    await api.delete(`/admin/orders/${orderId}`);
    setOrders((items) => items.filter((order) => order.id !== orderId));
  };

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const matchesSearch = [
      order.id,
      order.user?.firstName,
      order.user?.lastName,
      order.user?.email,
      order.status,
      order.totalAmount,
    ].some((value) => textIncludes(value, search));
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  }), [orders, search, statusFilter]);

  const totalPages = getTotalPages(filteredOrders);
  const visibleOrders = getPageItems(filteredOrders, Math.min(page, totalPages));
  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changeFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  return (
    <>
      <ModuleHeader eyebrow="Manage customer purchases" title="Orders" />

      <section className="admin-panel">
        {error && <p className="admin-alert">{error}</p>}
        {loading ? (
          <EmptyState label="Loading orders..." />
        ) : (
          <>
            <TableControls
              search={search}
              onSearch={changeSearch}
              filter={statusFilter}
              onFilter={changeFilter}
              filterOptions={[
                { value: 'all', label: 'All statuses' },
                { value: 'pending', label: 'Pending' },
                { value: 'processing', label: 'Processing' },
                { value: 'shipped', label: 'Shipped' },
                { value: 'delivered', label: 'Delivered' },
                { value: 'cancelled', label: 'Cancelled' },
              ]}
              page={Math.min(page, totalPages)}
              totalPages={totalPages}
              totalItems={filteredOrders.length}
              onPageChange={(nextPage) => setPage(Math.min(Math.max(nextPage, 1), totalPages))}
            />
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleOrders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.user?.firstName} {order.user?.lastName}</td>
                      <td>{formatCurrency(order.totalAmount)}</td>
                      <td>
                        <select
                          value={order.status}
                          onChange={(event) => updateStatus(order.id, event.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>{formatDate(order.createdAt)}</td>
                      <td className="admin-actions">
                        <ActionIconButton label="View order" icon={VisibilityOutlinedIcon} onClick={() => viewOrder(order.id)} />
                        <ActionIconButton label="Edit order" icon={EditOutlinedIcon} onClick={() => editOrder(order)} />
                        <ActionIconButton label="Delete order" icon={DeleteOutlineIcon} className="danger" onClick={() => deleteOrder(order.id)} />
                      </td>
                    </tr>
                  ))}
                  {visibleOrders.length === 0 && (
                    <tr>
                      <td colSpan="6">
                        <EmptyState label="No orders found." />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>

      {modalMode === 'view' && selectedOrder && (
        <AdminModal title={`Order #${selectedOrder.id}`} onClose={() => setModalMode(null)}>
          <div className="admin-modal-body">
            <DetailList
              items={[
                { label: 'Customer', value: `${selectedOrder.user?.firstName || ''} ${selectedOrder.user?.lastName || ''}`.trim() },
                { label: 'Email', value: selectedOrder.user?.email },
                { label: 'Total', value: formatCurrency(selectedOrder.totalAmount) },
                { label: 'Status', value: selectedOrder.status },
                { label: 'Shipping Address', value: selectedOrder.shippingAddress },
                { label: 'Created', value: formatDate(selectedOrder.createdAt) },
              ]}
            />
            <h3>Items</h3>
            <div className="admin-table-wrap">
              <table className="admin-table compact">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Qty</th>
                    <th>Price</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedOrder.orderItems || []).map((item) => (
                    <tr key={item.id}>
                      <td>{item.product?.name || `Product #${item.productId}`}</td>
                      <td>{item.quantity}</td>
                      <td>{formatCurrency(item.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </AdminModal>
      )}

      {modalMode === 'edit' && selectedOrder && (
        <AdminModal title={`Edit Order #${selectedOrder.id}`} onClose={() => setModalMode(null)}>
          <form className="admin-form-panel admin-modal-form" onSubmit={saveOrderStatus}>
            <label>
              Order Status
              <select value={editStatus} onChange={(event) => setEditStatus(event.target.value)}>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </label>
            <div className="admin-modal-actions">
              <button type="button" className="admin-secondary-btn" onClick={() => setModalMode(null)}>
                <IconText icon={CloseOutlinedIcon}>Cancel</IconText>
              </button>
              <button type="submit">
                <IconText icon={SaveOutlinedIcon}>Save Changes</IconText>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </>
  );
};

export const AdminProducts = () => {
  const initialForm = {
    name: '',
    description: '',
    price: '',
    quantity: '',
    unit: 'kg',
    categoryId: '',
    isActive: true,
    imageFile: null,
  };
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [imagePreview, setImagePreview] = useState('');

  const loadProducts = async () => {
    setLoading(true);
    const [productsResponse, categoriesResponse] = await Promise.all([
      api.get('/admin/products'),
      api.get('/admin/categories'),
    ]);
    setProducts(productsResponse.data.products || []);
    setCategories(categoriesResponse.data.categories || []);
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    setForm((current) => ({ ...current, imageFile: file }));
    setImagePreview(file ? URL.createObjectURL(file) : '');
  };

  const getProductPayload = () => ({
    name: form.name,
    description: form.description,
    price: form.price,
    quantity: form.quantity,
    unit: form.unit,
    categoryId: form.categoryId,
    isActive: form.isActive,
  });

  const uploadProductImage = async (productId) => {
    if (!form.imageFile) {
      return;
    }

    const data = new FormData();
    data.append('images', form.imageFile);
    await api.post(`/admin/products/${productId}/images`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  };

  const createProduct = async (event) => {
    event.preventDefault();
    setMessage('');
    const response = await api.post('/admin/products', getProductPayload());
    await uploadProductImage(response.data.product.id);
    setForm(initialForm);
    setImagePreview('');
    setMessage('Product created successfully.');
    setModalMode(null);
    loadProducts();
  };

  const openCreateProduct = () => {
    setForm(initialForm);
    setImagePreview('');
    setSelectedProduct(null);
    setModalMode('create');
  };

  const viewProduct = async (productId) => {
    const response = await api.get(`/admin/products/${productId}`);
    setSelectedProduct(response.data.product);
    setModalMode('view');
  };

  const editProduct = async (productId) => {
    const response = await api.get(`/admin/products/${productId}`);
    const product = response.data.product;
    setSelectedProduct(product);
    setForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price || '',
      quantity: product.quantity || '',
      unit: product.unit || 'kg',
      categoryId: product.categoryId || '',
      isActive: Boolean(product.isActive),
      imageFile: null,
    });
    setImagePreview(product.images?.[0]?.imageUrl || '');
    setModalMode('edit');
  };

  const updateProduct = async (event) => {
    event.preventDefault();
    await api.put(`/admin/products/${selectedProduct.id}`, getProductPayload());
    await uploadProductImage(selectedProduct.id);
    setForm(initialForm);
    setImagePreview('');
    setSelectedProduct(null);
    setMessage('Product updated successfully.');
    setModalMode(null);
    loadProducts();
  };

  const setProductStatus = async (product, isActive) => {
    await api.put(`/admin/products/${product.id}`, {
      name: product.name,
      description: product.description,
      price: product.price,
      quantity: product.quantity,
      unit: product.unit,
      categoryId: product.categoryId,
      isActive,
    });
    setProducts((items) => items.map((item) => (
      item.id === product.id ? { ...item, isActive } : item
    )));
  };

  const deleteProduct = async (productId) => {
    await api.delete(`/admin/products/${productId}`);
    setProducts((items) => items.filter((product) => product.id !== productId));
  };

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesSearch = [
      product.name,
      product.description,
      product.category?.name,
      product.price,
      product.quantity,
      product.unit,
    ].some((value) => textIncludes(value, search));
    const matchesStatus = statusFilter === 'all'
      || (statusFilter === 'active' && product.isActive)
      || (statusFilter === 'inactive' && !product.isActive);

    return matchesSearch && matchesStatus;
  }), [products, search, statusFilter]);

  const totalPages = getTotalPages(filteredProducts);
  const visibleProducts = getPageItems(filteredProducts, Math.min(page, totalPages));
  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changeFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  return (
    <>
      <ModuleHeader eyebrow="Manage catalog inventory" title="Products">
        <button type="button" className="admin-create-btn" onClick={openCreateProduct}>
          <IconText icon={AddCircleOutlineIcon}>Create New Product</IconText>
        </button>
      </ModuleHeader>

      <section className="admin-module-stack">
        <section className="admin-panel">
          <h2>Product List</h2>
          {message && <p className="admin-success">{message}</p>}
          {loading ? (
            <EmptyState label="Loading products..." />
          ) : (
            <>
              <TableControls
                search={search}
                onSearch={changeSearch}
                filter={statusFilter}
                onFilter={changeFilter}
                filterOptions={[
                  { value: 'all', label: 'All products' },
                  { value: 'active', label: 'Active only' },
                  { value: 'inactive', label: 'Inactive only' },
                ]}
                page={Math.min(page, totalPages)}
                totalPages={totalPages}
                totalItems={filteredProducts.length}
                onPageChange={(nextPage) => setPage(Math.min(Math.max(nextPage, 1), totalPages))}
              />
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Quantity</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleProducts.map((product) => (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td>{product.category?.name || '-'}</td>
                        <td>{formatCurrency(product.price)}</td>
                        <td>{product.quantity || 1} {product.unit || 'kg'}</td>
                        <td><StatusBadge active={product.isActive}>{product.isActive ? 'Available' : 'Not Available'}</StatusBadge></td>
                        <td className="admin-actions">
                          <ActionIconButton label="View product" icon={VisibilityOutlinedIcon} onClick={() => viewProduct(product.id)} />
                          <ActionIconButton label="Edit product" icon={EditOutlinedIcon} onClick={() => editProduct(product.id)} />
                          <ActionIconButton
                            label={product.isActive ? 'Deactivate product' : 'Activate product'}
                            icon={product.isActive ? HighlightOffOutlinedIcon : CheckCircleOutlineIcon}
                            onClick={() => setProductStatus(product, !product.isActive)}
                          />
                          <ActionIconButton label="Delete product" icon={DeleteOutlineIcon} className="danger" onClick={() => deleteProduct(product.id)} />
                        </td>
                      </tr>
                    ))}
                    {visibleProducts.length === 0 && (
                      <tr>
                        <td colSpan="6">
                          <EmptyState label="No products found." />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </section>

      {modalMode === 'view' && selectedProduct && (
        <AdminModal title={selectedProduct.name} onClose={() => setModalMode(null)}>
          <div className="admin-modal-body">
            <DetailList
              items={[
                { label: 'Product ID', value: `#${selectedProduct.id}` },
                { label: 'Category', value: selectedProduct.category?.name },
                { label: 'Price', value: formatCurrency(selectedProduct.price) },
                { label: 'Quantity', value: `${selectedProduct.quantity || 1} ${selectedProduct.unit || 'kg'}` },
                { label: 'Stock Status', value: selectedProduct.isActive ? 'Available' : 'Not Available' },
                { label: 'Created', value: formatDate(selectedProduct.createdAt) },
                { label: 'Description', value: selectedProduct.description },
              ]}
            />
            {selectedProduct.images?.[0]?.imageUrl && (
              <img className="admin-product-preview" src={selectedProduct.images[0].imageUrl} alt={selectedProduct.name} />
            )}
          </div>
        </AdminModal>
      )}

      {(modalMode === 'create' || modalMode === 'edit') && (
        <AdminModal title={modalMode === 'create' ? 'Create New Product' : 'Edit Product'} onClose={() => setModalMode(null)}>
          <form className="admin-form-panel admin-modal-form" onSubmit={modalMode === 'create' ? createProduct : updateProduct}>
            <label>
              Product Name
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
            <label>
              Description
              <textarea name="description" value={form.description} onChange={handleChange} />
            </label>
            <div className="admin-form-row">
              <label>
                Price
                <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} required />
              </label>
              <label>
                Quantity
                <input name="quantity" type="number" min="0" step="0.01" value={form.quantity} onChange={handleChange} required />
              </label>
            </div>
            <div className="admin-form-row">
              <label>
                Unit
                <select name="unit" value={form.unit} onChange={handleChange}>
                  <option value="g">Gram (g)</option>
                  <option value="kg">Kilogram (kg)</option>
                </select>
              </label>
              <label>
                Stock Status
                <select name="isActive" value={form.isActive ? 'available' : 'not_available'} onChange={(event) => setForm({ ...form, isActive: event.target.value === 'available' })}>
                  <option value="available">Available</option>
                  <option value="not_available">Not Available</option>
                </select>
              </label>
            </div>
            <label>
              Category
              <select name="categoryId" value={form.categoryId} onChange={handleChange}>
                <option value="">No category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label>
              Product Image
              <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp" onChange={handleImageChange} />
            </label>
            {imagePreview && (
              <img className="admin-product-preview" src={imagePreview} alt="Product preview" />
            )}
            <div className="admin-modal-actions">
              <button type="button" className="admin-secondary-btn" onClick={() => setModalMode(null)}>
                <IconText icon={CloseOutlinedIcon}>Cancel</IconText>
              </button>
              <button type="submit">
                <IconText icon={modalMode === 'create' ? AddCircleOutlineIcon : SaveOutlinedIcon}>
                  {modalMode === 'create' ? 'Create Product' : 'Save Changes'}
                </IconText>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </>
  );
};

export const AdminUsers = () => {
  const initialForm = {
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    role: 'customer',
    isActive: true,
  };
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    const response = await api.get('/admin/users');
    setUsers(response.data.users || []);
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const createUser = async (event) => {
    event.preventDefault();
    await api.post('/admin/users', form);
    setForm(initialForm);
    setModalMode(null);
    loadUsers();
  };

  const openCreateUser = () => {
    setForm(initialForm);
    setSelectedUser(null);
    setModalMode('create');
  };

  const viewUser = async (userId) => {
    const response = await api.get(`/admin/users/${userId}`);
    setSelectedUser(response.data.user);
    setModalMode('view');
  };

  const editUser = async (userId) => {
    const response = await api.get(`/admin/users/${userId}`);
    const user = response.data.user;
    setSelectedUser(user);
    setForm({
      email: user.email || '',
      password: '',
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      role: user.role || 'customer',
      isActive: Boolean(user.isActive),
    });
    setModalMode('edit');
  };

  const updateUser = async (event) => {
    event.preventDefault();
    await api.put(`/admin/users/${selectedUser.id}`, {
      firstName: form.firstName,
      lastName: form.lastName,
      role: form.role,
      isActive: form.isActive,
    });
    setForm(initialForm);
    setSelectedUser(null);
    setModalMode(null);
    loadUsers();
  };

  const setUserStatus = async (userId, isActive) => {
    await api.put(`/admin/users/${userId}/status`, { isActive });
    setUsers((items) => items.map((user) => (
      user.id === userId ? { ...user, isActive } : user
    )));
  };

  const deleteUser = async (userId) => {
    await api.delete(`/admin/users/${userId}`);
    setUsers((items) => items.filter((user) => user.id !== userId));
  };

  const filteredUsers = useMemo(() => users.filter((user) => {
    const matchesSearch = [
      user.firstName,
      user.lastName,
      user.email,
      user.role,
    ].some((value) => textIncludes(value, search));
    const matchesFilter = roleFilter === 'all'
      || user.role === roleFilter
      || (roleFilter === 'active' && user.isActive)
      || (roleFilter === 'inactive' && !user.isActive);

    return matchesSearch && matchesFilter;
  }), [users, search, roleFilter]);

  const totalPages = getTotalPages(filteredUsers);
  const visibleUsers = getPageItems(filteredUsers, Math.min(page, totalPages));
  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changeFilter = (value) => {
    setRoleFilter(value);
    setPage(1);
  };

  return (
    <>
      <ModuleHeader eyebrow="Manage registered accounts" title="Users">
        <button type="button" className="admin-create-btn" onClick={openCreateUser}>
          <IconText icon={AddCircleOutlineIcon}>Create New User</IconText>
        </button>
      </ModuleHeader>

      <section className="admin-module-stack">
        <section className="admin-panel">
          <h2>User List</h2>
          {loading ? (
            <EmptyState label="Loading users..." />
          ) : (
            <>
              <TableControls
                search={search}
                onSearch={changeSearch}
                filter={roleFilter}
                onFilter={changeFilter}
                filterOptions={[
                  { value: 'all', label: 'All users' },
                  { value: 'admin', label: 'Admins' },
                  { value: 'customer', label: 'Customers' },
                  { value: 'active', label: 'Active only' },
                  { value: 'inactive', label: 'Inactive only' },
                ]}
                page={Math.min(page, totalPages)}
                totalPages={totalPages}
                totalItems={filteredUsers.length}
                onPageChange={(nextPage) => setPage(Math.min(Math.max(nextPage, 1), totalPages))}
              />
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleUsers.map((user) => (
                      <tr key={user.id}>
                        <td>{user.firstName} {user.lastName}</td>
                        <td>{user.email}</td>
                        <td>{user.role}</td>
                        <td><StatusBadge active={user.isActive} /></td>
                        <td className="admin-actions">
                          <ActionIconButton label="View user" icon={VisibilityOutlinedIcon} onClick={() => viewUser(user.id)} />
                          <ActionIconButton label="Edit user" icon={EditOutlinedIcon} onClick={() => editUser(user.id)} />
                          <ActionIconButton
                            label={user.isActive ? 'Deactivate user' : 'Activate user'}
                            icon={user.isActive ? HighlightOffOutlinedIcon : CheckCircleOutlineIcon}
                            onClick={() => setUserStatus(user.id, !user.isActive)}
                          />
                          <ActionIconButton label="Delete user" icon={DeleteOutlineIcon} className="danger" onClick={() => deleteUser(user.id)} />
                        </td>
                      </tr>
                    ))}
                    {visibleUsers.length === 0 && (
                      <tr>
                        <td colSpan="5">
                          <EmptyState label="No users found." />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </section>

      {modalMode === 'view' && selectedUser && (
        <AdminModal title={`${selectedUser.firstName} ${selectedUser.lastName}`} onClose={() => setModalMode(null)}>
          <div className="admin-modal-body">
            <DetailList
              items={[
                { label: 'User ID', value: `#${selectedUser.id}` },
                { label: 'Email', value: selectedUser.email },
                { label: 'Role', value: selectedUser.role },
                { label: 'Status', value: selectedUser.isActive ? 'Active' : 'Inactive' },
                { label: 'Created', value: formatDate(selectedUser.createdAt) },
              ]}
            />
          </div>
        </AdminModal>
      )}

      {(modalMode === 'create' || modalMode === 'edit') && (
        <AdminModal title={modalMode === 'create' ? 'Create New User' : 'Edit User'} onClose={() => setModalMode(null)}>
          <form className="admin-form-panel admin-modal-form" onSubmit={modalMode === 'create' ? createUser : updateUser}>
            <div className="admin-form-row">
              <label>
                First Name
                <input value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} required />
              </label>
              <label>
                Last Name
                <input value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} required />
              </label>
            </div>
            <label>
              Email
              <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required disabled={modalMode === 'edit'} />
            </label>
            {modalMode === 'create' && (
              <label>
                Password
                <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Defaults to password123" />
              </label>
            )}
            <label>
              Role
              <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
                <option value="customer">Customer</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label className="admin-check-label">
              <input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} />
              Active user
            </label>
            <div className="admin-modal-actions">
              <button type="button" className="admin-secondary-btn" onClick={() => setModalMode(null)}>
                <IconText icon={CloseOutlinedIcon}>Cancel</IconText>
              </button>
              <button type="submit">
                <IconText icon={modalMode === 'create' ? AddCircleOutlineIcon : SaveOutlinedIcon}>
                  {modalMode === 'create' ? 'Create User' : 'Save Changes'}
                </IconText>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </>
  );
};

export const AdminOffers = () => {
  const initialForm = {
    name: '',
    description: '',
    discountType: 'percentage',
    discountValue: '',
    startDate: '',
    endDate: '',
    isActive: true,
  };
  const [offers, setOffers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadOffers = async () => {
    setLoading(true);
    const response = await api.get('/admin/offers');
    setOffers(response.data.offers || []);
    setLoading(false);
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const createOffer = async (event) => {
    event.preventDefault();
    await api.post('/admin/offers', form);
    setForm(initialForm);
    setModalMode(null);
    loadOffers();
  };

  const openCreateOffer = () => {
    setForm(initialForm);
    setSelectedOffer(null);
    setModalMode('create');
  };

  const viewOffer = async (offerId) => {
    const response = await api.get(`/admin/offers/${offerId}`);
    setSelectedOffer(response.data.offer);
    setModalMode('view');
  };

  const editOffer = async (offerId) => {
    const response = await api.get(`/admin/offers/${offerId}`);
    const offer = response.data.offer;
    setSelectedOffer(offer);
    setForm({
      name: offer.name || '',
      description: offer.description || '',
      discountType: offer.discountType || 'percentage',
      discountValue: offer.discountValue || '',
      startDate: toDateInput(offer.startDate),
      endDate: toDateInput(offer.endDate),
      isActive: Boolean(offer.isActive),
    });
    setModalMode('edit');
  };

  const updateOffer = async (event) => {
    event.preventDefault();
    await api.put(`/admin/offers/${selectedOffer.id}`, form);
    setForm(initialForm);
    setSelectedOffer(null);
    setModalMode(null);
    loadOffers();
  };

  const setOfferStatus = async (offer, isActive) => {
    await api.put(`/admin/offers/${offer.id}`, {
      name: offer.name,
      description: offer.description,
      discountType: offer.discountType,
      discountValue: offer.discountValue,
      startDate: offer.startDate,
      endDate: offer.endDate,
      isActive,
    });
    setOffers((items) => items.map((item) => (
      item.id === offer.id ? { ...item, isActive } : item
    )));
  };

  const deleteOffer = async (offerId) => {
    await api.delete(`/admin/offers/${offerId}`);
    setOffers((items) => items.filter((offer) => offer.id !== offerId));
  };

  const filteredOffers = useMemo(() => offers.filter((offer) => {
    const matchesSearch = [
      offer.name,
      offer.description,
      offer.discountType,
      offer.discountValue,
    ].some((value) => textIncludes(value, search));
    const matchesStatus = statusFilter === 'all'
      || (statusFilter === 'active' && offer.isActive)
      || (statusFilter === 'inactive' && !offer.isActive);

    return matchesSearch && matchesStatus;
  }), [offers, search, statusFilter]);

  const totalPages = getTotalPages(filteredOffers);
  const visibleOffers = getPageItems(filteredOffers, Math.min(page, totalPages));
  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changeFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  return (
    <>
      <ModuleHeader eyebrow="Manage discounts and campaigns" title="Offers">
        <button type="button" className="admin-create-btn" onClick={openCreateOffer}>
          <IconText icon={AddCircleOutlineIcon}>Create New Offer</IconText>
        </button>
      </ModuleHeader>

      <section className="admin-module-stack">
        <section className="admin-panel">
          <h2>Offer List</h2>
          {loading ? (
            <EmptyState label="Loading offers..." />
          ) : (
            <>
              <TableControls
                search={search}
                onSearch={changeSearch}
                filter={statusFilter}
                onFilter={changeFilter}
                filterOptions={[
                  { value: 'all', label: 'All offers' },
                  { value: 'active', label: 'Active only' },
                  { value: 'inactive', label: 'Inactive only' },
                ]}
                page={Math.min(page, totalPages)}
                totalPages={totalPages}
                totalItems={filteredOffers.length}
                onPageChange={(nextPage) => setPage(Math.min(Math.max(nextPage, 1), totalPages))}
              />
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Discount</th>
                      <th>Period</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleOffers.map((offer) => (
                      <tr key={offer.id}>
                        <td>{offer.name}</td>
                        <td>
                          {offer.discountType === 'percentage'
                            ? `${offer.discountValue}%`
                            : formatCurrency(offer.discountValue)}
                        </td>
                        <td>{formatDate(offer.startDate)} - {formatDate(offer.endDate)}</td>
                        <td><StatusBadge active={offer.isActive} /></td>
                        <td className="admin-actions">
                          <ActionIconButton label="View offer" icon={VisibilityOutlinedIcon} onClick={() => viewOffer(offer.id)} />
                          <ActionIconButton label="Edit offer" icon={EditOutlinedIcon} onClick={() => editOffer(offer.id)} />
                          <ActionIconButton
                            label={offer.isActive ? 'Deactivate offer' : 'Activate offer'}
                            icon={offer.isActive ? HighlightOffOutlinedIcon : CheckCircleOutlineIcon}
                            onClick={() => setOfferStatus(offer, !offer.isActive)}
                          />
                          <ActionIconButton label="Delete offer" icon={DeleteOutlineIcon} className="danger" onClick={() => deleteOffer(offer.id)} />
                        </td>
                      </tr>
                    ))}
                    {visibleOffers.length === 0 && (
                      <tr>
                        <td colSpan="5">
                          <EmptyState label="No offers found." />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </section>

      {modalMode === 'view' && selectedOffer && (
        <AdminModal title={selectedOffer.name} onClose={() => setModalMode(null)}>
          <div className="admin-modal-body">
            <DetailList
              items={[
                { label: 'Offer ID', value: `#${selectedOffer.id}` },
                {
                  label: 'Discount',
                  value: selectedOffer.discountType === 'percentage'
                    ? `${selectedOffer.discountValue}%`
                    : formatCurrency(selectedOffer.discountValue),
                },
                { label: 'Period', value: `${formatDate(selectedOffer.startDate)} - ${formatDate(selectedOffer.endDate)}` },
                { label: 'Status', value: selectedOffer.isActive ? 'Active' : 'Inactive' },
                { label: 'Products Assigned', value: selectedOffer.productOffers?.length || 0 },
                { label: 'Description', value: selectedOffer.description },
              ]}
            />
          </div>
        </AdminModal>
      )}

      {(modalMode === 'create' || modalMode === 'edit') && (
        <AdminModal title={modalMode === 'create' ? 'Create New Offer' : 'Edit Offer'} onClose={() => setModalMode(null)}>
          <form className="admin-form-panel admin-modal-form" onSubmit={modalMode === 'create' ? createOffer : updateOffer}>
            <label>
              Offer Name
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
            <label>
              Description
              <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            </label>
            <div className="admin-form-row">
              <label>
                Discount Type
                <select value={form.discountType} onChange={(event) => setForm({ ...form, discountType: event.target.value })}>
                  <option value="percentage">Percentage</option>
                  <option value="fixed">Fixed</option>
                </select>
              </label>
              <label>
                Value
                <input type="number" min="0" step="0.01" value={form.discountValue} onChange={(event) => setForm({ ...form, discountValue: event.target.value })} required />
              </label>
            </div>
            <div className="admin-form-row">
              <label>
                Start Date
                <input type="date" value={form.startDate} onChange={(event) => setForm({ ...form, startDate: event.target.value })} required />
              </label>
              <label>
                End Date
                <input type="date" value={form.endDate} onChange={(event) => setForm({ ...form, endDate: event.target.value })} required />
              </label>
            </div>
            <label className="admin-check-label">
              <input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} />
              Active offer
            </label>
            <div className="admin-modal-actions">
              <button type="button" className="admin-secondary-btn" onClick={() => setModalMode(null)}>
                <IconText icon={CloseOutlinedIcon}>Cancel</IconText>
              </button>
              <button type="submit">
                <IconText icon={modalMode === 'create' ? AddCircleOutlineIcon : SaveOutlinedIcon}>
                  {modalMode === 'create' ? 'Create Offer' : 'Save Changes'}
                </IconText>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </>
  );
};

export const AdminProductCategories = () => {
  const initialForm = {
    name: '',
    isActive: true,
  };
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadCategories = async () => {
    setLoading(true);
    const response = await api.get('/admin/categories');
    setCategories(response.data.categories || []);
    setLoading(false);
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreateCategory = () => {
    setForm(initialForm);
    setSelectedCategory(null);
    setModalMode('create');
  };

  const viewCategory = async (categoryId) => {
    const response = await api.get(`/admin/categories/${categoryId}`);
    setSelectedCategory(response.data.category);
    setModalMode('view');
  };

  const editCategory = async (categoryId) => {
    const response = await api.get(`/admin/categories/${categoryId}`);
    const category = response.data.category;
    setSelectedCategory(category);
    setForm({
      name: category.name || '',
      isActive: Boolean(category.isActive),
    });
    setModalMode('edit');
  };

  const createCategory = async (event) => {
    event.preventDefault();
    setMessage('');
    await api.post('/admin/categories', form);
    setForm(initialForm);
    setModalMode(null);
    setMessage('Category created successfully.');
    loadCategories();
  };

  const updateCategory = async (event) => {
    event.preventDefault();
    await api.put(`/admin/categories/${selectedCategory.id}`, form);
    setForm(initialForm);
    setSelectedCategory(null);
    setModalMode(null);
    setMessage('Category updated successfully.');
    loadCategories();
  };

  const setCategoryStatus = async (category, isActive) => {
    await api.put(`/admin/categories/${category.id}`, {
      name: category.name,
      isActive,
    });
    setCategories((items) => items.map((item) => (
      item.id === category.id ? { ...item, isActive } : item
    )));
  };

  const deleteCategory = async (categoryId) => {
    await api.delete(`/admin/categories/${categoryId}`);
    setCategories((items) => items.filter((category) => category.id !== categoryId));
  };

  const filteredCategories = useMemo(() => categories.filter((category) => {
    const matchesSearch = [
      category.name,
    ].some((value) => textIncludes(value, search));
    const matchesStatus = statusFilter === 'all'
      || (statusFilter === 'active' && category.isActive)
      || (statusFilter === 'inactive' && !category.isActive);

    return matchesSearch && matchesStatus;
  }), [categories, search, statusFilter]);

  const totalPages = getTotalPages(filteredCategories);
  const visibleCategories = getPageItems(filteredCategories, Math.min(page, totalPages));
  const changeSearch = (value) => {
    setSearch(value);
    setPage(1);
  };
  const changeFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  return (
    <>
      <ModuleHeader eyebrow="Product catalog master data" title="Product Category Master">
        <button type="button" className="admin-create-btn" onClick={openCreateCategory}>
          <IconText icon={AddCircleOutlineIcon}>Create New Category</IconText>
        </button>
      </ModuleHeader>

      <section className="admin-module-stack">
        <section className="admin-panel">
          <h2>Category List</h2>
          {message && <p className="admin-success">{message}</p>}
          {loading ? (
            <EmptyState label="Loading categories..." />
          ) : (
            <>
              <TableControls
                search={search}
                onSearch={changeSearch}
                filter={statusFilter}
                onFilter={changeFilter}
                filterOptions={[
                  { value: 'all', label: 'All categories' },
                  { value: 'active', label: 'Active only' },
                  { value: 'inactive', label: 'Inactive only' },
                ]}
                page={Math.min(page, totalPages)}
                totalPages={totalPages}
                totalItems={filteredCategories.length}
                onPageChange={(nextPage) => setPage(Math.min(Math.max(nextPage, 1), totalPages))}
              />
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleCategories.map((category) => (
                      <tr key={category.id}>
                        <td>{category.name}</td>
                        <td><StatusBadge active={category.isActive} /></td>
                        <td className="admin-actions">
                          <ActionIconButton label="View category" icon={VisibilityOutlinedIcon} onClick={() => viewCategory(category.id)} />
                          <ActionIconButton label="Edit category" icon={EditOutlinedIcon} onClick={() => editCategory(category.id)} />
                          <ActionIconButton
                            label={category.isActive ? 'Deactivate category' : 'Activate category'}
                            icon={category.isActive ? HighlightOffOutlinedIcon : CheckCircleOutlineIcon}
                            onClick={() => setCategoryStatus(category, !category.isActive)}
                          />
                          <ActionIconButton label="Delete category" icon={DeleteOutlineIcon} className="danger" onClick={() => deleteCategory(category.id)} />
                        </td>
                      </tr>
                    ))}
                    {visibleCategories.length === 0 && (
                      <tr>
                        <td colSpan="3">
                          <EmptyState label="No categories found." />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </section>

      {modalMode === 'view' && selectedCategory && (
        <AdminModal title={selectedCategory.name} onClose={() => setModalMode(null)}>
          <div className="admin-modal-body">
            <DetailList
              items={[
                { label: 'Category ID', value: `#${selectedCategory.id}` },
                { label: 'Status', value: selectedCategory.isActive ? 'Active' : 'Inactive' },
                { label: 'Created', value: formatDate(selectedCategory.createdAt) },
              ]}
            />
          </div>
        </AdminModal>
      )}

      {(modalMode === 'create' || modalMode === 'edit') && (
        <AdminModal title={modalMode === 'create' ? 'Create New Category' : 'Edit Category'} onClose={() => setModalMode(null)}>
          <form className="admin-form-panel admin-modal-form" onSubmit={modalMode === 'create' ? createCategory : updateCategory}>
            <label>
              Category Name
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
            <label className="admin-check-label">
              <input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} />
              Active category
            </label>
            <div className="admin-modal-actions">
              <button type="button" className="admin-secondary-btn" onClick={() => setModalMode(null)}>
                <IconText icon={CloseOutlinedIcon}>Cancel</IconText>
              </button>
              <button type="submit">
                <IconText icon={modalMode === 'create' ? AddCircleOutlineIcon : SaveOutlinedIcon}>
                  {modalMode === 'create' ? 'Create Category' : 'Save Changes'}
                </IconText>
              </button>
            </div>
          </form>
        </AdminModal>
      )}
    </>
  );
};

export const AdminSettings = () => {
  const { userName, currentDate } = useMemo(() => ({
    userName: localStorage.getItem('adminDisplayName') || 'ShopHub Admin',
    currentDate: formatDate(new Date()),
  }), []);
  const [storeName, setStoreName] = useState(localStorage.getItem('adminStoreName') || 'ShopHub');
  const [currency, setCurrency] = useState(localStorage.getItem('adminCurrency') || 'INR');
  const [saved, setSaved] = useState(false);

  const saveSettings = (event) => {
    event.preventDefault();
    localStorage.setItem('adminStoreName', storeName);
    localStorage.setItem('adminCurrency', currency);
    setSaved(true);
  };

  return (
    <>
      <ModuleHeader eyebrow="Configure admin preferences" title="Settings" />

      <section className="admin-module-grid settings-grid">
        <form className="admin-form-panel" onSubmit={saveSettings}>
          <h2>Store Settings</h2>
          {saved && <p className="admin-success">Settings saved locally.</p>}
          <label>
            Store Name
            <input value={storeName} onChange={(event) => setStoreName(event.target.value)} />
          </label>
          <label>
            Currency
            <select value={currency} onChange={(event) => setCurrency(event.target.value)}>
              <option value="INR">INR</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
            </select>
          </label>
          <button type="submit">
            <IconText icon={SaveOutlinedIcon}>Save Settings</IconText>
          </button>
        </form>

        <section className="admin-panel admin-settings-card">
          <h2>Admin Workspace</h2>
          <dl>
            <div>
              <dt>Display</dt>
              <dd>{userName}</dd>
            </div>
            <div>
              <dt>Access</dt>
              <dd>Administrator</dd>
            </div>
            <div>
              <dt>Today</dt>
              <dd>{currentDate}</dd>
            </div>
          </dl>
        </section>
      </section>
    </>
  );
};
