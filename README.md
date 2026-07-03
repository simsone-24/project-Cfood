# E-Commerce Web Application

A full-stack e-commerce application with React frontend and Node.js/Express backend.

## Features

- ✅ User authentication (Admin and Customer roles) - Login/Register implemented
- User registration and login
- Product management with categories
- Product detail pages and search/filter support
- Shopping cart management and checkout flow
- Order history and tracking pages
- Admin dashboard
- File upload for product images

## Available Pages

### Customer Pages
- Home - Product showcase and featured items
- Login - User authentication
- Register - New user registration
- Product Details - Individual product view
- Cart - Shopping cart management
- Orders - Order history and tracking

### Admin Pages
- Admin Dashboard - Overview and management access
- Not Found - 404 error page

### Common Pages
- Not Found - 404 error page

## Tech Stack

### Backend
- Node.js
- Express.js
- SQLite
- Prisma ORM
- JWT Authentication
- Multer for file uploads

### Frontend
- React
- React Router
- Redux Toolkit
- Material-UI
- Axios

## API Documentation

### Authentication
- `POST /api/auth/register` - Register a new user
  - Request: `{ "name": "string", "email": "string", "password": "string", "role": "customer" }`
  - Response: `{ "token": "string", "user": {...} }`
- `POST /api/auth/login` - User login
  - Request: `{ "email": "string", "password": "string" }`
  - Response: `{ "token": "string", "user": {...} }`
- `GET /api/auth/me` - Get current user info (requires auth)

### Admin APIs
- `GET /api/admin/orders` - Get all orders
- `GET /api/admin/orders/:id` - Get order details
- `PUT /api/admin/orders/:id/status` - Update order status
- `DELETE /api/admin/orders/:id` - Delete order
- `GET /api/admin/products` - Get all products
- `POST /api/admin/products` - Create new product
- `GET /api/admin/products/:id` - Get product details
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product
- `POST /api/admin/products/:id/images` - Upload product images
- `GET /api/admin/users` - Get all users
- `POST /api/admin/users` - Create new user
- `GET /api/admin/users/:id` - Get user details
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `PUT /api/admin/users/:id/status` - Activate/deactivate user
- `GET /api/admin/offers` - Get all offers
- `GET /api/admin/offers/:id` - Get offer details
- `POST /api/admin/offers` - Create new offer
- `PUT /api/admin/offers/:id` - Update offer
- `DELETE /api/admin/offers/:id` - Delete offer
- `POST /api/admin/offers/:id/products` - Assign products to offer
- `GET /api/admin/categories` - Get all categories
- `GET /api/admin/categories/:id` - Get category details
- `POST /api/admin/categories` - Create new category
- `PUT /api/admin/categories/:id` - Update category
- `DELETE /api/admin/categories/:id` - Delete category

### Customer APIs
- `GET /api/customer/products` - Get all products (with pagination, filters)
- `GET /api/customer/products/search` - Search products
- `GET /api/customer/products/:id` - Get product details
- `GET /api/customer/categories` - Get all categories
- `GET /api/customer/cart` - Get user's cart
- `POST /api/customer/cart` - Add item to cart
- `PUT /api/customer/cart/:id` - Update cart item quantity
- `DELETE /api/customer/cart/:id` - Remove item from cart
- `DELETE /api/customer/cart` - Clear cart
- `POST /api/customer/orders` - Place new order
- `GET /api/customer/orders` - Get user's orders
- `GET /api/customer/orders/:id` - Get order details
- `PUT /api/customer/orders/:id/cancel` - Cancel order

## Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation

1. Clone the repository
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

### Database Setup

The application uses SQLite for development. The database file will be created automatically.

1. Run Prisma migrations:
   ```bash
   cd backend
   npx prisma migrate dev
   ```

### Running the Application

1. Start the backend server:
   ```bash
   cd backend
   npm start
   ```

2. Start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

The application will be available at:
- Frontend: http://localhost:3000 (or next available port)
- Backend API: http://localhost:5000

## Project Structure

```
project/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   └── ...
│   ├── prisma/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── ...
│   └── package.json
└── README.md
```

## API Documentation

API endpoints will be documented here as they are implemented.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

This project is licensed under the ISC License.