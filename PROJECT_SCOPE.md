# E-Commerce Web Application for Business

## Project Overview

This project delivers a full-stack e-commerce web application designed for two user roles: **Admin** and **Customer**. Admins manage products, orders, users, and promotional offers, while customers browse products, manage carts, place orders, and track deliveries.

## Objectives

- Build a secure, scalable e-commerce platform.
- Support role-based access control for admin and customer workflows.
- Provide complete product, order, and user management.
- Enable promotional offers and product search/filter features.
- Use modern technologies for maintainability and performance.

## Scope of Development

### In Scope
- Full-stack web application with React frontend and Node.js/Express backend.
- JWT-based authentication and protected routes.
- Admin dashboard with CRUD management for orders, products, users, and offers.
- Customer shopping workflow: product listings, search, cart, checkout, and order tracking.
- File uploads for product images using Multer.
- MySQL database managed with Prisma ORM.
- Responsive, clean frontend UI.

### Out of Scope
- Payment gateway integration.
- Native mobile applications.
- Multi-language support.
- Advanced analytics or BI dashboards.
- Real-time chat or messaging features.

## Functional Requirements

### Admin Modules
- Orders: list, detail, update status, delete, search, filter.
- Products: create, update, delete, upload images, manage stock, categories, search.
- Users: list, create, edit, delete, activate/deactivate, search.
- Offers: create, update, delete, assign to products, manage validity.

### Customer Modules
- Dashboard: show offers, search, featured products.
- Products: listing, details, search, category and price filters.
- Cart: add, remove, update quantity, clear, checkout.
- Orders: place new orders, view history, track status, cancel orders.

## Non-Functional Requirements

### Performance
- Load product pages quickly.
- Responsive API performance for CRUD and search operations.

### Security
- JWT authentication with expiration.
- Password hashing using bcrypt.
- Input validation, sanitization, and protection against SQL injection and XSS.
- CORS configuration and secure file uploads.

### Usability
- Responsive design across desktop and mobile.
- Intuitive navigation for both admin and customer users.

### Scalability
- Modular code architecture.
- Database indexing and query optimization.
- Caching-ready design for future enhancements.

## Modules Description

### Admin Modules
- **Orders Module**: End-to-end order management, including status updates and order lifecycle.
- **Product Master Module**: Product catalog control with categories and image handling.
- **Users Master Module**: Administrative user management and access control.
- **Offers Module**: Promotional campaigns with product assignment and timed activation.

### Customer Modules
- **Dashboard**: Offers, search, and featured products overview.
- **Products Module**: Product discovery and filter-driven browsing.
- **Cart Module**: Shopping cart lifecycle and checkout preparation.
- **Orders Module**: Purchase flow and order status visibility.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, React Router, Axios, Material UI |
| Backend | Node.js, Express.js, JWT, bcrypt, Multer |
| Database | MySQL, Prisma ORM |
| Tools | Git, Vite, Postman, Prisma Migrate |

## Database Schema

### Core Tables
- **users**: id, email, password, firstName, lastName, role, isActive.
- **categories**: id, name, description, parentId.
- **products**: id, name, description, price, stockQuantity, categoryId.
- **product_images**: id, productId, imageUrl, isPrimary.
- **offers**: id, name, discountType, discountValue, startDate, endDate.
- **product_offers**: id, productId, offerId.
- **orders**: id, userId, totalAmount, status, shippingAddress.
- **order_items**: id, orderId, productId, quantity, price.
- **cart**: id, userId, productId, quantity.

### Relationships
- Users ↔ Orders: One-to-Many.
- Users ↔ Cart: One-to-Many.
- Categories ↔ Products: One-to-Many.
- Products ↔ ProductImages: One-to-Many.
- Products ↔ Offers: Many-to-Many via ProductOffers.
- Orders ↔ OrderItems: One-to-Many.

## API Scope

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Admin APIs
- `GET /api/admin/orders`
- `GET /api/admin/orders/:id`
- `PUT /api/admin/orders/:id/status`
- `DELETE /api/admin/orders/:id`
- `GET /api/admin/products`
- `POST /api/admin/products`
- `GET /api/admin/products/:id`
- `PUT /api/admin/products/:id`
- `DELETE /api/admin/products/:id`
- `POST /api/admin/products/:id/images`
- `GET /api/admin/users`
- `POST /api/admin/users`
- `PUT /api/admin/users/:id`
- `PUT /api/admin/users/:id/status`
- `GET /api/admin/offers`
- `POST /api/admin/offers`
- `PUT /api/admin/offers/:id`
- `POST /api/admin/offers/:id/products`

### Customer APIs
- `GET /api/customer/products`
- `GET /api/customer/products/search`
- `GET /api/customer/products/:id`
- `GET /api/customer/cart`
- `POST /api/customer/cart`
- `PUT /api/customer/cart/:id`
- `DELETE /api/customer/cart/:id`
- `DELETE /api/customer/cart`
- `POST /api/customer/orders`
- `GET /api/customer/orders`
- `PUT /api/customer/orders/:id/cancel`

## Folder Structure

### Backend
```
backend/
├── src/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── prisma/
│   └── app.js
├── prisma/
├── uploads/
├── .env.example
└── package.json
```

### Frontend
```
frontend/
├── public/
├── src/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── services/
│   └── styles/
├── package.json
└── vite.config.js
```

## Development Phases

1. **Planning & setup**: define requirements, build structure, configure environment.
2. **Backend development**: implement authentication, models, controllers, API routes.
3. **Frontend development**: build UI, pages, state management, and API integration.
4. **Integration & testing**: connect frontend/backend, perform validation and bug fixes.
5. **Deployment**: deploy to production, configure monitoring, and optimize performance.

## Future Enhancements

- Payment gateway integration.
- Product reviews and ratings.
- Wishlist and saved items.
- Email notifications.
- Admin reporting and analytics.
- Mobile application support.

## Security Considerations

- JWT token authentication and authorization.
- Bcrypt password hashing.
- Input validation and sanitization.
- CORS and API rate limiting.
- Secure file uploads with type and size restrictions.

## Deployment Suggestions

- Use Docker for consistent environment.
- Deploy backend and frontend through a CI/CD pipeline.
- Use HTTPS with SSL certificates.
- Host static assets on a CDN.
- Monitor logs and metrics with APM tools.

## Best Practices

- Keep code modular and reusable.
- Use consistent naming conventions.
- Document APIs and components.
- Add unit and integration tests.
- Optimize database queries and cache read-heavy data.
