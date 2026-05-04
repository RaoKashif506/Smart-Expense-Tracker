# Smart Expense Tracker

A full-stack application for tracking expenses and income with intelligent analytics and beautiful dashboards.

## Tech Stack

- **Frontend**: Next.js 16 + React 19 + TypeScript + Tailwind CSS + shadcn/ui
- **Backend**: Express.js + TypeScript + Node.js
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT-based with bcrypt password hashing
- **State Management**: React Query (TanStack Query) + React Context
- **Monorepo**: pnpm workspaces

## Project Structure

```
├── apps/
│   ├── web/                 # Next.js frontend
│   │   ├── app/             # App router pages
│   │   ├── components/      # React components
│   │   ├── lib/             # Utilities and hooks
│   │   └── public/          # Static assets
│   └── api/                 # Express backend
│       ├── src/
│       │   ├── routes/      # API endpoints
│       │   ├── controllers/ # Business logic
│       │   ├── models/      # MongoDB schemas
│       │   ├── middleware/  # Express middleware
│       │   ├── utils/       # Helper functions
│       │   └── types/       # TypeScript types
│       └── server.ts        # Express app entry
├── packages/
│   └── shared-types/        # Shared TypeScript types
└── pnpm-workspace.yaml      # Monorepo configuration
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and pnpm
- MongoDB (local or cloud instance)

### Installation

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Configure environment variables**:

   **Backend** (`apps/api/.env.local`):
   ```env
   MONGODB_URI=mongodb://localhost:27017/expense-tracker
   JWT_SECRET=your-secret-key-here-change-in-production
   JWT_EXPIRATION=7d
   PORT=3001
   NODE_ENV=development
   CORS_ORIGIN=http://localhost:3000
   ```

   **Frontend** (`apps/web/.env.local`):
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001
   ```

3. **Seed database with categories**:
   ```bash
   cd apps/api
   pnpm seed
   ```

4. **Start development servers**:

   Option A (run all at once):
   ```bash
   pnpm dev
   ```

   Option B (run separately):
   ```bash
   # Terminal 1 - Frontend
   pnpm web

   # Terminal 2 - Backend
   pnpm api
   ```

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## Features

### Authentication
- User signup and login with secure password hashing
- JWT-based token authentication
- Protected routes requiring authentication
- User profile management

### Transactions
- Add, edit, and delete expenses and income
- Categorize transactions with predefined categories
- Add notes and descriptions
- Filter and search transactions
- Date-based filtering

### Dashboard
- Current balance display
- Monthly income and expense summary
- Month-over-month comparison with percentage change
- Spending trend chart (last 30 days)
- Category breakdown pie chart
- Quick access to recent transactions

### User Management
- Update profile information
- Change password
- Logout

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Transactions
- `POST /api/transactions` - Create transaction
- `GET /api/transactions` - List transactions (with filtering)
- `GET /api/transactions/:id` - Get single transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction
- `GET /api/transactions/categories/list` - Get all categories

### Dashboard
- `GET /api/dashboard/summary` - Get financial summary
- `GET /api/dashboard/chart-data` - Get spending trend data
- `GET /api/dashboard/category-breakdown` - Get spending by category

### User Management
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/password` - Change password

## Database Schema

### Users Collection
- `_id`: ObjectId (primary key)
- `email`: String (unique, lowercase)
- `fullName`: String
- `passwordHash`: String
- `createdAt`: Date
- `updatedAt`: Date

### Transactions Collection
- `_id`: ObjectId
- `userId`: ObjectId (reference to User)
- `type`: String (expense | income)
- `amount`: Number
- `category`: String
- `description`: String
- `date`: Date
- `notes`: String (optional)
- `createdAt`: Date
- `updatedAt`: Date

### Categories Collection
- `_id`: ObjectId
- `name`: String (unique)
- `type`: String (expense | income)
- `icon`: String (Lucide icon name)
- `color`: String (hex color)
- `description`: String (optional)

## Development

### Running Tests
```bash
# TODO: Add test suite
```

### Building for Production
```bash
# Build both frontend and backend
pnpm build

# Or build individually
cd apps/web && pnpm build
cd apps/api && pnpm build
```

### Code Quality
```bash
# Lint all packages
pnpm lint
```

## Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set environment variables:
   - `NEXT_PUBLIC_API_URL=<your-api-url>`
3. Deploy

### Backend (Vercel, Railway, Render, etc.)
1. Set environment variables on hosting platform
2. Deploy to your preferred hosting service
3. Update frontend `.env.local` with deployed API URL

## Security Considerations

- Passwords are hashed with bcrypt (10 rounds)
- JWT tokens expire after configured duration (default 7 days)
- CORS is configured to only accept requests from frontend origin
- MongoDB connection strings should never be committed
- API tokens should not be logged
- Consider using httpOnly cookies for token storage in production

## Known Limitations

- Single-user accounts (no multi-user workspaces)
- No recurring transactions automation
- No budget tracking or alerts
- No receipt image uploads
- No data export functionality
- No mobile app (web-only currently)

## Future Enhancements

- Recurring transaction automation
- Budget tracking with alerts
- Receipt image uploads and OCR
- Multi-currency support
- Data export (CSV, PDF)
- Spending goals and targets
- Real-time notifications
- Mobile app version
- Advanced analytics and insights
- Transaction tagging and advanced filtering

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Built with v0.app** - An AI-powered code generation tool by Vercel
