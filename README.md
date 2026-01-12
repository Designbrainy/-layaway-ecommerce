# Layaway E-commerce Platform

A goal-based e-commerce platform where customers save towards purchases via a wallet system. Products can only be purchased when wallet balance meets or exceeds product price.

> **⚠️ Important Scope Clarifications**
> - **Wallet is store credit only** - funds cannot be withdrawn
> - **No withdrawals** - once deposited, funds can only be used for purchases
> - **Single vendor MVP** - this is a single-store implementation
> - **No credit/loans/BNPL** - customers must save the full amount before purchase

## Tech Stack

- **Backend**: Node.js, Express, Prisma ORM, PostgreSQL
- **Frontend**: React, Vite, React Router
- **Payments**: Paystack
- **Authentication**: JWT

## Project Structure

```
E-commerce/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   └── seed.js             # Sample data
│   ├── src/
│   │   ├── index.js            # Express server
│   │   ├── lib/prisma.js       # Prisma client
│   │   ├── middleware/auth.js  # JWT auth
│   │   ├── services/           # Business logic layer
│   │   │   ├── wallet.service.js
│   │   │   ├── order.service.js
│   │   │   └── payment.service.js
│   │   ├── webhooks/           # Payment webhooks
│   │   │   └── paystack.js
│   │   └── routes/             # HTTP handlers
│   │       ├── auth.js
│   │       ├── wallet.js
│   │       ├── products.js
│   │       ├── orders.js
│   │       └── admin.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx             # Router
    │   ├── index.css           # Design system
    │   ├── context/AuthContext.jsx
    │   ├── layouts/            # Page layouts
    │   │   ├── UserLayout.jsx
    │   │   └── AdminLayout.jsx
    │   ├── components/
    │   └── pages/
    ├── package.json
    └── vercel.json
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Paystack account (for payment processing)

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database URL and Paystack keys

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:push

# Seed sample data (optional)
npm run prisma:seed

# Start development server
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 3. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

### Test Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@layaway.com | admin123 |
| User | user@test.com | user123 |

## Environment Variables

### Backend (.env)

```
DATABASE_URL=postgresql://user:password@host:5432/database
JWT_SECRET=your-secret-key
PAYSTACK_SECRET_KEY=sk_test_xxx
FRONTEND_URL=http://localhost:5173
PORT=3000
```

### Frontend (.env)

```
VITE_API_URL=http://localhost:3000/api
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register new user (creates wallet)
- `POST /api/auth/login` - Login, returns JWT
- `GET /api/auth/me` - Get current user

### Wallet
- `GET /api/wallet` - Get balance
- `GET /api/wallet/transactions` - Transaction history
- `POST /api/wallet/fund` - Initialize Paystack payment
- `POST /api/wallet/verify` - Verify payment and credit wallet

### Webhooks
- `POST /webhooks/paystack` - Paystack payment notifications (isolated endpoint)

### Products
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Orders
- `GET /api/orders` - Get user's orders
- `POST /api/orders` - Create order (wallet payment)
- `PATCH /api/orders/:id/status` - Update status (admin)

### Admin
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - List all users
- `GET /api/admin/wallets` - List all wallets
- `GET /api/admin/orders` - List all orders
- `GET /api/admin/products` - List all products

## Architecture Notes

### Services Layer

Business logic is centralized in the `services/` directory:

- **wallet.service.js** - All wallet operations (credit, debit, balance checks)
- **order.service.js** - Order creation with wallet enforcement
- **payment.service.js** - Paystack API integration

This ensures:
- Wallet logic is never duplicated
- Atomic transactions for money operations
- Easy auditing and debugging

### Webhooks

Payment webhooks are isolated in `webhooks/` directory:
- Separate from API routes
- Dedicated signature validation
- Clean security boundaries

## Deployment

### Backend (Render)

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set build command: `npm install && npx prisma generate && npx prisma db push`
4. Set start command: `npm start`
5. Add environment variables

### Frontend (Vercel)

1. Import project to Vercel
2. Set root directory to `frontend`
3. Add `VITE_API_URL` environment variable pointing to your backend URL
4. Deploy

### Database (Neon/Supabase)

1. Create a PostgreSQL database
2. Copy the connection string
3. Add to backend environment as `DATABASE_URL`

## Key Features

- **Wallet is store credit only** - No withdrawals allowed
- **Wallet-based purchasing** - No credit, no loans - save first, buy when ready
- **Progress tracking** - Visual progress toward purchase goals
- **Purchase enforcement** - Buy button disabled until wallet balance is sufficient
- **Atomic transactions** - Safe wallet debit and order creation
- **Admin dashboard** - Manage products, orders, users, and wallets

## License

MIT
